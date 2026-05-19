// AIChat.jsx — Floating AI Assistant
const { useState, useRef, useEffect } = React;

const TEAL = '#1F9FB3';

const QUICK_ACTIONS = [
  { label: 'وصفة من السلة',  prompt: 'ما الوصفات التي أستطيع تحضيرها من المنتجات في سلتي الحالية؟' },
  { label: 'ميزانية 50 شيكل', prompt: 'معي 50 شيكل فقط، اقترح لي أفضل مشتريات لوجبات متكاملة ومغذية' },
  { label: 'خيارات صحية',   prompt: 'ما هي أفضل المنتجات الصحية المتوفرة وكيف أدمجها في وجبات يومية؟' },
  { label: 'سناك للأمسية',  prompt: 'أريد مسليات وسناكات مميزة للجلوس ومشاهدة فيلم الليلة' },
  { label: 'سلة ذكية',      prompt: 'بناءً على ما في سلتي، ماذا ينقصني لتكتمل وجبة لذيذة؟' },
];

function TypingDots() {
  return (
    <div style={{ display:'flex', gap:5, padding:'4px 0' }}>
      {[0,1,2].map(i => (
        <div key={i} style={{
          width:8, height:8, borderRadius:'50%',
          background:'rgba(255,255,255,0.8)',
          animation:`aiDot 1.2s ${i * 0.2}s ease-in-out infinite`,
        }}/>
      ))}
    </div>
  );
}

function Message({ msg }) {
  const isUser = msg.role === 'user';
  return (
    <div style={{ display:'flex', justifyContent: isUser ? 'flex-start' : 'flex-end', marginBottom:10 }}>
      {!isUser && (
        <div style={{
          width:30, height:30, borderRadius:'50%',
          background:'linear-gradient(135deg, #1F9FB3, #0e7fa0)',
          display:'flex', alignItems:'center', justifyContent:'center',
          flexShrink:0, alignSelf:'flex-end', marginLeft:8,
        }}>
          <BotIcon size={16} color="#fff"/>
        </div>
      )}
      <div style={{
        maxWidth:'78%',
        background: isUser ? '#f0f7ff' : 'linear-gradient(135deg, #1F9FB3, #0b7d96)',
        color: isUser ? '#2d3436' : '#fff',
        borderRadius: isUser ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
        padding:'10px 14px',
        fontSize:14, lineHeight:1.65,
        whiteSpace:'pre-wrap',
        boxShadow: isUser ? 'none' : '0 2px 8px rgba(31,159,179,0.25)',
      }}>
        {msg.content}
      </div>
    </div>
  );
}

function AIChat({ products, cart, onClose }) {
  const [messages, setMessages] = useState([{
    role:'assistant',
    content:'أهلاً وسهلاً! أنا مساعدك الذكي في Top Quality Super Market.\n\nأقدر أساعدك بـ:\n- وصفات من المنتجات المتاحة\n- تخطيط الميزانية\n- اقتراحات ذكية للسلة\n- اختيارات صحية\n\nكيف أقدر أخدمك اليوم؟',
  }]);
  const [input,   setInput]   = useState('');
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);
  const inputRef  = useRef(null);

  useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [messages, loading]);

  const buildContext = () => {
    const pList = products.map(p =>
      `${p.name} (${p.price}₪${p.discount > 0 ? ', خصم ' + p.discount + '%' : ''})`
    ).join(' | ');
    const cartItems = Object.entries(cart || {}).map(([id, qty]) => {
      const p = products.find(x => x.id === Number(id));
      return p ? `${p.name} x${qty}` : null;
    }).filter(Boolean).join('، ');

    return `أنت مساعد ذكي لسوبرماركت "Top Quality Super Market".
المنتجات المتاحة: ${pList}.
${cartItems ? `السلة الحالية للعميل: ${cartItems}.` : 'السلة فارغة حالياً.'}
مهمتك: مساعدة العميل بوصفات، تخطيط ميزانية، اقتراحات ذكية للسلة، اختيارات صحية.
أجب بالعربية بأسلوب ودود ومختصر. إذا ذكرت منتجات، اذكر سعرها.`;
  };

  const send = async (text) => {
    const msg = (text !== undefined ? text : input).trim();
    if (!msg || loading) return;
    setMessages(prev => [...prev, { role:'user', content:msg }]);
    setInput('');
    setLoading(true);
    try {
      const resp = await window.claude.complete({
        messages: [{ role:'user', content: buildContext() + '\n\nسؤال العميل: ' + msg }]
      });
      setMessages(prev => [...prev, { role:'assistant', content:resp }]);
    } catch {
      setMessages(prev => [...prev, { role:'assistant', content:'عذراً، حدث خطأ في الاتصال. حاول مرة أخرى.' }]);
    }
    setLoading(false);
    setTimeout(() => inputRef.current && inputRef.current.focus(), 100);
  };

  return (
    <div style={{
      position:'fixed', inset:0, zIndex:3000,
      display:'flex', alignItems:'center', justifyContent:'center',
      background:'rgba(0,0,0,0.55)', backdropFilter:'blur(4px)',
    }} onClick={e => e.target === e.currentTarget && onClose()}>

      <style>{`
        @keyframes aiDot {
          0%, 60%, 100% { transform: translateY(0); opacity: 0.6; }
          30% { transform: translateY(-7px); opacity: 1; }
        }
        @keyframes aiSlideUp {
          from { opacity: 0; transform: translateY(20px) scale(0.97); }
          to   { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      <div style={{
        background:'#fff', borderRadius:22,
        width:430, maxWidth:'95vw', maxHeight:'88vh',
        display:'flex', flexDirection:'column',
        boxShadow:'0 24px 64px rgba(0,0,0,0.22)',
        overflow:'hidden', animation:'aiSlideUp 0.28s ease',
      }}>
        {/* Header */}
        <div style={{
          background:'linear-gradient(135deg, #1F9FB3 0%, #0b7d96 100%)',
          padding:'18px 20px',
          display:'flex', alignItems:'center', justifyContent:'space-between',
          flexShrink:0,
        }}>
          <div style={{ display:'flex', alignItems:'center', gap:12 }}>
            <div style={{
              width:44, height:44, borderRadius:14,
              background:'rgba(255,255,255,0.18)',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <BotIcon size={24} color="#fff"/>
            </div>
            <div>
              <div style={{ color:'#fff', fontWeight:800, fontSize:16 }}>المساعد الذكي</div>
              <div style={{ color:'rgba(255,255,255,0.65)', fontSize:12, display:'flex', alignItems:'center', gap:5 }}>
                <span style={{ width:6, height:6, borderRadius:'50%', background:'#a8ff78', display:'inline-block' }}/>
                Top Quality AI · يعمل الآن
              </div>
            </div>
          </div>
          <button onClick={onClose} style={{
            background:'rgba(255,255,255,0.18)', border:'none',
            borderRadius:'50%', width:34, height:34,
            color:'#fff', cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <XIcon size={17} color="#fff"/>
          </button>
        </div>

        {/* Quick actions */}
        <div style={{
          display:'flex', gap:7, padding:'10px 14px',
          overflowX:'auto', background:'#f7fafb',
          borderBottom:'1px solid #eef2f3', flexShrink:0,
        }}>
          {QUICK_ACTIONS.map((q, i) => (
            <button key={i} onClick={() => send(q.prompt)} disabled={loading} style={{
              background:'#fff', border:'1.5px solid #e4edef',
              borderRadius:20, padding:'6px 13px',
              fontFamily:'Tajawal, sans-serif', fontSize:12, fontWeight:600,
              cursor: loading ? 'not-allowed' : 'pointer',
              whiteSpace:'nowrap', color:'#555',
              transition:'all 0.18s', flexShrink:0,
            }}
            onMouseEnter={e => { if (!loading) { e.currentTarget.style.background = TEAL; e.currentTarget.style.color = '#fff'; e.currentTarget.style.borderColor = TEAL; } }}
            onMouseLeave={e => { e.currentTarget.style.background = '#fff'; e.currentTarget.style.color = '#555'; e.currentTarget.style.borderColor = '#e4edef'; }}
            >{q.label}</button>
          ))}
        </div>

        {/* Messages */}
        <div ref={scrollRef} style={{ flex:1, overflowY:'auto', padding:'16px 16px 8px' }}>
          {messages.map((m, i) => <Message key={i} msg={m}/>)}
          {loading && (
            <div style={{ display:'flex', justifyContent:'flex-end', marginBottom:10 }}>
              <div style={{ background:'linear-gradient(135deg, #1F9FB3, #0b7d96)', borderRadius:'16px 4px 16px 16px', padding:'10px 16px' }}>
                <TypingDots/>
              </div>
            </div>
          )}
        </div>

        {/* Input */}
        <div style={{
          padding:'12px 14px 14px', borderTop:'1px solid #eef2f3',
          display:'flex', gap:8, flexShrink:0, background:'#fff',
        }}>
          <input
            ref={inputRef}
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); send(); } }}
            placeholder="اكتب سؤالك هنا..."
            disabled={loading}
            style={{
              flex:1, padding:'10px 14px',
              border:'2px solid #e4edef', borderRadius:12,
              fontFamily:'Tajawal, sans-serif', fontSize:14,
              outline:'none', transition:'border-color 0.2s',
              color:'#333', background: loading ? '#f5f5f5' : '#fff',
            }}
            onFocus={e => e.target.style.borderColor = TEAL}
            onBlur={e => e.target.style.borderColor = '#e4edef'}
          />
          <button onClick={() => send()} disabled={loading || !input.trim()} style={{
            background: (!loading && input.trim()) ? TEAL : '#d0d0d0',
            color:'#fff', border:'none', borderRadius:12,
            width:44, height:44, flexShrink:0,
            cursor: (!loading && input.trim()) ? 'pointer' : 'not-allowed',
            display:'flex', alignItems:'center', justifyContent:'center',
            transition:'background 0.2s',
          }}>
            <ArrowUpIcon size={18} color="#fff"/>
          </button>
        </div>
      </div>
    </div>
  );
}

Object.assign(window, { AIChat });
