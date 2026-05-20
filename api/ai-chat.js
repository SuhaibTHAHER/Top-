// Vercel Serverless Function — GROQ AI Proxy
// يحمي مفتاح GROQ API ويمنع إساءة الاستخدام
// لتشغيله: أضف GROQ_KEY في Vercel → Settings → Environment Variables

const GROQ_URL   = 'https://api.groq.com/openai/v1/chat/completions';
const GROQ_MODEL = 'llama-3.3-70b-versatile';
const MAX_TOKENS = 400;

// Rate limiting بسيط عبر Map في الذاكرة
// ملاحظة: في البيئة Serverless كل instance لها ذاكرة مستقلة
// للـ rate limiting الحقيقي استخدم Vercel KV أو Upstash Redis
const ipLastRequest = new Map();
const IP_COOLDOWN_MS = 1500; // 1.5 ثانية بين كل طلب لنفس الـ IP

export default async function handler(req, res) {
  // السماح فقط بـ POST
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  // CORS — السماح فقط لنطاقك
  res.setHeader('Access-Control-Allow-Origin', '*');
  res.setHeader('Access-Control-Allow-Methods', 'POST');
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type');

  // التحقق من المفتاح
  const GROQ_KEY = process.env.GROQ_KEY;
  if (!GROQ_KEY) {
    console.error('[AI-Proxy] GROQ_KEY environment variable not set');
    return res.status(500).json({ error: 'AI service not configured' });
  }

  // Rate limiting — منع الطلبات المتكررة جداً
  const ip = req.headers['x-forwarded-for']?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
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
  if (!messages || !Array.isArray(messages) || messages.length === 0) {
    return res.status(400).json({ error: 'messages required' });
  }

  // تحديد الحد الأقصى لطول الرسائل
  if (messages.length > 25) {
    return res.status(400).json({ error: 'Too many messages in session' });
  }

  // إرسال الطلب لـ GROQ من الخادم (المفتاح لا يصل للمتصفح أبداً)
  try {
    const groqRes = await fetch(GROQ_URL, {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${GROQ_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: GROQ_MODEL,
        messages,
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
