// Vercel Serverless Function — GROQ AI Proxy
// يحمي مفتاح GROQ API ويمنع إساءة الاستخدام
// لتشغيله: أضف GROQ_KEY في Vercel → Settings → Environment Variables
// اختياري: ALLOWED_ORIGINS = نطاقات إضافية مفصولة بفواصل (مثل نطاقك الخاص)

const GROQ_URL   = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';
const MAX_TOKENS = 400;

// حدود الطلب
const MAX_MESSAGES        = 25;
const MAX_MESSAGE_CHARS   = 8000;   // رسالة النظام تحمل قائمة المنتجات فتحتاج مساحة
const MAX_TOTAL_CHARS     = 24000;
const ALLOWED_ROLES       = new Set(['system', 'user', 'assistant']);

// النطاقات المسموح لها باستدعاء الخدمة من المتصفح
const BASE_ORIGINS = [
  'https://top-eight-jade.vercel.app',
  'http://localhost:5173',
  'http://localhost:3000',
];
const ALLOWED_ORIGINS = new Set([
  ...BASE_ORIGINS,
  ...(process.env.ALLOWED_ORIGINS || '').split(',').map(s => s.trim()).filter(Boolean),
]);

// Rate limiting بسيط عبر Map في الذاكرة
// ملاحظة: في البيئة Serverless كل instance لها ذاكرة مستقلة
// للـ rate limiting الحقيقي استخدم Vercel KV أو Upstash Redis
const ipLastRequest = new Map();
const IP_COOLDOWN_MS = 1500;
const MAP_MAX_SIZE   = 5000;

function pruneRateMap(now) {
  if (ipLastRequest.size < MAP_MAX_SIZE) return;
  for (const [ip, t] of ipLastRequest) {
    if (now - t > IP_COOLDOWN_MS * 10) ipLastRequest.delete(ip);
  }
}

export default async function handler(req, res) {
  const origin = req.headers.origin;
  const originAllowed = !origin || ALLOWED_ORIGINS.has(origin);

  // CORS — السماح فقط لنطاقاتك
  if (origin && originAllowed) {
    res.setHeader('Access-Control-Allow-Origin', origin);
    res.setHeader('Vary', 'Origin');
  }
  res.setHeader('Access-Control-Allow-Methods', 'POST, OPTIONS');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  if (req.method === 'OPTIONS') {
    return res.status(originAllowed ? 204 : 403).end();
  }

  // السماح فقط بـ POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // رفض الطلبات القادمة من متصفح على نطاق غير معروف
  if (!originAllowed) {
    return res.status(403).json({ error: 'Origin not allowed' });
  }

  // التحقق من المفتاح
  const GROQ_KEY = process.env.GROQ_KEY;
  if (!GROQ_KEY) {
    console.error('[AI-Proxy] GROQ_KEY environment variable not set');
    return res.status(500).json({ error: 'AI service not configured' });
  }

  // Rate limiting — منع الطلبات المتكررة جداً
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  pruneRateMap(now);
  const lastReq = ipLastRequest.get(ip) || 0;
  if (now - lastReq < IP_COOLDOWN_MS) {
    return res.status(429).json({ error: 'انتظر لحظة قبل إرسال رسالة أخرى' });
  }
  ipLastRequest.set(ip, now);

  // التحقق من جسم الطلب
  let body;
  try {
    body = typeof req.body === 'string' ? JSON.parse(req.body) : req.body;
  } catch {
    return res.status(400).json({ error: 'Invalid request body' });
  }

  const { messages } = body || {};
  if (!Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages required' });
  }
  if (messages.length > MAX_MESSAGES) {
    return res.status(400).json({ error: 'Too many messages in session' });
  }

  // تنظيف الرسائل: أدوار مسموحة فقط، نص فقط، رسالة نظام واحدة في البداية
  let totalChars = 0;
  const cleanMessages = [];
  for (let i = 0; i < messages.length; i++) {
    const m = messages[i];
    if (!m || typeof m.content !== 'string' || !ALLOWED_ROLES.has(m.role)) {
      return res.status(400).json({ error: 'Invalid message' });
    }
    if (m.role === 'system' && i !== 0) {
      return res.status(400).json({ error: 'Invalid message' });
    }
    if (m.content.length > MAX_MESSAGE_CHARS) {
      return res.status(400).json({ error: 'Message too long' });
    }
    totalChars += m.content.length;
    if (totalChars > MAX_TOTAL_CHARS) {
      return res.status(400).json({ error: 'Conversation too long' });
    }
    cleanMessages.push({ role: m.role, content: m.content });
  }
  if (!cleanMessages.some(m => m.role === 'user')) {
    return res.status(400).json({ error: 'messages required' });
  }

  // إرسال الطلب لـ GROQ من الخادم (المفتاح لا يصل للمتصفح أبداً)
  // النموذج والحدود تحددها الخادم فقط، ولا تؤخذ من الطلب
  try {
    const groqRes = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages: cleanMessages,
        max_tokens: MAX_TOKENS,
        temperature: 0.7,
      }),
    });

    if (!groqRes.ok) {
      const err = await groqRes.text();
      console.error('[AI-Proxy] GROQ error:', groqRes.status, err);
      return res.status(groqRes.status).json({
        error: 'AI service error',
        detail: groqRes.status
      });
    }

    const data = await groqRes.json();
    return res.status(200).json(data);

  } catch (err) {
    console.error('[AI-Proxy] Fetch error:', err.message);
    return res.status(500).json({ error: 'Failed to reach AI service' });
  }
}
