// AdminPanel.jsx — Full Admin Interface
const { useState, useRef } = React;

const G = '#8CC63F';
const T = '#1F9FB3';
const D = '#2d3436';

const EMPTY_FORM = { name:'', category:'dairy', price:'', discount:'0', desc:'', stock:'', image: null };

const CAT_BG = {
  dairy:'#e8f5e9', snacks:'#fff8e1', produce:'#f1f8e9',
  beverages:'#e3f2fd', bakery:'#fef9e7', meat:'#fce4ec', grains:'#fafaf0',
};
const CAT_ICON_COLOR = {
  dairy:'#7cb342', snacks:'#ffa726', produce:'#66bb6a',
  beverages:'#42a5f5', bakery:'#ff8f00', meat:'#ef5350', grains:'#8d6e63',
};

function StatCard({ label, value, icon, color }) {
  return (
    <div style={{
      background: '#fff', borderRadius: 16, padding: '20px 24px',
      boxShadow: '0 2px 12px rgba(0,0,0,0.07)',
      display: 'flex', alignItems: 'center', gap: 16,
    }}>
      <div style={{
        width: 52, height: 52, borderRadius: 14,
        background: color + '18',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
      }}>{icon}</div>
      <div>
        <div style={{ fontSize: 28, fontWeight: 900, color: D }}>{value}</div>
        <div style={{ fontSize: 13, color: '#888', fontWeight: 500 }}>{label}</div>
      </div>
    </div>
  );
}

// ── Image Upload Area ──────────────────────────────────────────────────────
function ImageUpload({ value, onChange }) {
  const fileRef = useRef();
  const [drag, setDrag] = useState(false);

  const handleFile = (file) => {
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = (e) => onChange(e.target.result);
    reader.readAsDataURL(file);
  };

  const onDrop = (e) => {
    e.preventDefault();
    setDrag(false);
    handleFile(e.dataTransfer.files[0]);
  };

  return (
    <div>
      <input
        ref={fileRef} type="file" accept="image/*"
        style={{ display:'none' }}
        onChange={e => handleFile(e.target.files[0])}
      />
      {value ? (
        <div style={{ position:'relative', borderRadius:12, overflow:'hidden', border:'2px solid #e0e0e0' }}>
          <img src={value} alt="صورة المنتج" style={{ width:'100%', height:180, objectFit:'cover', display:'block' }}/>
          <div style={{ position:'absolute', bottom:0, left:0, right:0, padding:'10px 14px', background:'linear-gradient(transparent, rgba(0,0,0,0.55))', display:'flex', justifyContent:'space-between', alignItems:'center' }}>
            <span style={{ color:'#fff', fontSize:13, fontWeight:600 }}>صورة المنتج</span>
            <div style={{ display:'flex', gap:8 }}>
              <button onClick={() => fileRef.current.click()} style={{
                background:'rgba(255,255,255,0.9)', border:'none', borderRadius:8,
                padding:'5px 10px', cursor:'pointer', fontSize:12, fontWeight:700, color:D,
                display:'flex', alignItems:'center', gap:4,
              }}>
                <ImageIcon size={13} color={D}/> تغيير
              </button>
              <button onClick={() => onChange(null)} style={{
                background:'rgba(231,76,60,0.9)', border:'none', borderRadius:8,
                padding:'5px 10px', cursor:'pointer', fontSize:12, fontWeight:700, color:'#fff',
                display:'flex', alignItems:'center', gap:4,
              }}>
                <TrashIcon size={13} color="#fff"/> حذف
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div
          onClick={() => fileRef.current.click()}
          onDragOver={e => { e.preventDefault(); setDrag(true); }}
          onDragLeave={() => setDrag(false)}
          onDrop={onDrop}
          style={{
            border:`2px dashed ${drag ? G : '#d0d0d0'}`,
            borderRadius:12, padding:'32px 16px',
            textAlign:'center', cursor:'pointer',
            background: drag ? G + '08' : '#fafafa',
            transition:'all 0.2s',
          }}
        >
          <UploadIcon size={32} color={drag ? G : '#bbb'}/>
          <p style={{ marginTop:10, fontSize:14, fontWeight:700, color: drag ? G : '#888' }}>
            اسحب صورة هنا أو انقر للاختيار
          </p>
          <p style={{ marginTop:4, fontSize:12, color:'#bbb' }}>JPG، PNG، WEBP — حتى 5 MB</p>
        </div>
      )}
    </div>
  );
}

// ── Product Form Modal ─────────────────────────────────────────────────────
function ProductFormModal({ initial, onSave, onCancel }) {
  const [form, setForm] = useState(initial
    ? { name:initial.name, category:initial.category, price:String(initial.price), discount:String(initial.discount), desc:initial.desc, stock:String(initial.stock), image: initial.image || null }
    : EMPTY_FORM
  );
  const set = (k, v) => setForm(f => ({ ...f, [k]: v }));

  const inputStyle = {
    width: '100%', padding: '9px 13px',
    border: '1.5px solid #e0e0e0', borderRadius: 10,
    fontFamily: 'Tajawal, sans-serif', fontSize: 14, color: D,
    outline: 'none', transition: 'border-color 0.2s',
    background:'#fff',
  };
  const labelStyle = { fontSize: 13, fontWeight: 700, color: '#555', marginBottom: 5, display: 'block' };

  const handleSave = () => {
    if (!form.name || !form.price || !form.stock) return;
    onSave({
      ...form,
      price:    parseFloat(form.price)    || 0,
      discount: parseInt(form.discount)   || 0,
      stock:    parseInt(form.stock)      || 0,
    });
  };

  const valid = !!(form.name && form.price && form.stock);

  return (
    <div style={{
      position: 'fixed', inset: 0, zIndex: 4000,
      background: 'rgba(0,0,0,0.5)', backdropFilter: 'blur(4px)',
      display: 'flex', alignItems: 'center', justifyContent: 'center',
    }}>
      <div style={{
        background: '#fff', borderRadius: 20, width: 520, maxWidth: '95vw',
        maxHeight: '92vh', overflowY: 'auto',
        boxShadow: '0 24px 60px rgba(0,0,0,0.2)',
      }}>
        <div style={{
          padding: '20px 24px', borderBottom: '1px solid #f0f0f0',
          display: 'flex', justifyContent: 'space-between', alignItems: 'center',
          position: 'sticky', top: 0, background: '#fff', zIndex: 1,
        }}>
          <h2 style={{ fontSize: 18, fontWeight: 800, color: D, display:'flex', alignItems:'center', gap:8 }}>
            {initial
              ? <><PencilIcon size={18} color={T}/> تعديل المنتج</>
              : <><PlusIcon size={18} color={G}/> إضافة منتج جديد</>
            }
          </h2>
          <button onClick={onCancel} style={{
            background: '#f5f5f5', border: 'none', borderRadius: '50%',
            width: 34, height: 34, cursor: 'pointer',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <XIcon size={16} color="#888"/>
          </button>
        </div>

        <div style={{ padding: '20px 24px', display: 'flex', flexDirection: 'column', gap: 18 }}>
          {/* Image upload */}
          <div>
            <label style={labelStyle}>
              <span style={{ display:'flex', alignItems:'center', gap:6 }}>
                <ImageIcon size={14} color="#555"/> صورة المنتج
              </span>
            </label>
            <ImageUpload value={form.image} onChange={v => set('image', v)}/>
          </div>

          {/* Name */}
          <div>
            <label style={labelStyle}>اسم المنتج *</label>
            <input value={form.name} onChange={e => set('name', e.target.value)}
              placeholder="مثال: حليب كامل الدسم" style={inputStyle}
              onFocus={e => e.target.style.borderColor = G}
              onBlur={e => e.target.style.borderColor = '#e0e0e0'} />
          </div>

          {/* Category */}
          <div>
            <label style={labelStyle}>التصنيف *</label>
            <select value={form.category} onChange={e => set('category', e.target.value)}
              style={{ ...inputStyle, cursor: 'pointer' }}>
              {window.CATEGORIES.filter(c => c.id !== 'all').map(c => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Description */}
          <div>
            <label style={labelStyle}>الوصف</label>
            <input value={form.desc} onChange={e => set('desc', e.target.value)}
              placeholder="مثال: 1 لتر · طازج يومياً" style={inputStyle}
              onFocus={e => e.target.style.borderColor = G}
              onBlur={e => e.target.style.borderColor = '#e0e0e0'} />
          </div>

          {/* Price + Discount + Stock */}
          <div style={{ display: 'flex', gap: 12 }}>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>السعر (₪) *</label>
              <input type="number" value={form.price} onChange={e => set('price', e.target.value)}
                placeholder="0.00" step="0.5" min="0" style={inputStyle}
                onFocus={e => e.target.style.borderColor = G}
                onBlur={e => e.target.style.borderColor = '#e0e0e0'} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>الخصم (%)</label>
              <input type="number" value={form.discount} onChange={e => set('discount', e.target.value)}
                placeholder="0" min="0" max="90" style={inputStyle}
                onFocus={e => e.target.style.borderColor = G}
                onBlur={e => e.target.style.borderColor = '#e0e0e0'} />
            </div>
            <div style={{ flex: 1 }}>
              <label style={labelStyle}>المخزون *</label>
              <input type="number" value={form.stock} onChange={e => set('stock', e.target.value)}
                placeholder="0" min="0" style={inputStyle}
                onFocus={e => e.target.style.borderColor = G}
                onBlur={e => e.target.style.borderColor = '#e0e0e0'} />
            </div>
          </div>

          {/* Actions */}
          <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
            <button onClick={onCancel} style={{
              flex: 1, padding: '11px',
              background: '#f5f5f5', border: 'none', borderRadius: 12,
              fontFamily: 'Tajawal, sans-serif', fontSize: 14, fontWeight: 700,
              cursor: 'pointer', color: '#666',
            }}>إلغاء</button>
            <button onClick={handleSave} disabled={!valid} style={{
              flex: 2, padding: '11px',
              background: valid ? G : '#ccc',
              border: 'none', borderRadius: 12,
              fontFamily: 'Tajawal, sans-serif', fontSize: 14, fontWeight: 700,
              cursor: valid ? 'pointer' : 'not-allowed', color: '#fff',
              display:'flex', alignItems:'center', justifyContent:'center', gap:6,
            }}>
              {initial
                ? <><CheckIcon size={16} color="#fff"/> حفظ التعديلات</>
                : <><PlusIcon size={16} color="#fff"/> إضافة المنتج</>
              }
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

// ── Admin Panel ────────────────────────────────────────────────────────────
function AdminPanel({ products, setProducts, storeOpen, setStoreOpen, onExit }) {
  const [tab,           setTab]           = useState('dashboard');
  const [editProduct,   setEditProduct]   = useState(null);
  const [showAdd,       setShowAdd]       = useState(false);
  const [search,        setSearch]        = useState('');
  const [toast,         setToast]         = useState(null);
  const [deleteConfirm, setDeleteConfirm] = useState(null);
  const nextId = useRef(Math.max(...products.map(p => p.id)) + 1);

  const showToast = (msg, color = G) => { setToast({ msg, color }); setTimeout(() => setToast(null), 3000); };

  const handleAddProduct = (form) => {
    setProducts(prev => [...prev, { ...form, id: nextId.current++ }]);
    setShowAdd(false);
    showToast('تم إضافة المنتج بنجاح');
  };

  const handleEditProduct = (form) => {
    setProducts(prev => prev.map(p => p.id === editProduct.id ? { ...p, ...form } : p));
    setEditProduct(null);
    showToast('تم تعديل المنتج بنجاح');
  };

  const handleDelete = (id) => {
    setProducts(prev => prev.filter(p => p.id !== id));
    setDeleteConfirm(null);
    showToast('تم حذف المنتج', '#e74c3c');
  };

  const filteredProds  = products.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()));
  const catCounts      = window.CATEGORIES.filter(c => c.id !== 'all').map(c => ({ ...c, count: products.filter(p => p.category === c.id).length }));
  const discountedCount= products.filter(p => p.discount > 0).length;
  const lowStockCount  = products.filter(p => p.stock < 15).length;

  const sideItems = [
    { id:'dashboard', label:'لوحة التحكم', icon: <BarChartIcon size={18}/> },
    { id:'products',  label:'المنتجات',    icon: <PackageIcon  size={18}/> },
    { id:'settings',  label:'الإعدادات',   icon: <SettingsIcon size={18}/> },
  ];

  return (
    <div style={{ minHeight:'100vh', background:'#f4f6f8', display:'flex', fontFamily:'Tajawal, sans-serif' }}>
      {/* Toast */}
      {toast && (
        <div style={{
          position:'fixed', bottom:24, left:'50%', transform:'translateX(-50%)',
          background:toast.color, color:'#fff', padding:'12px 28px',
          borderRadius:30, fontSize:14, fontWeight:700,
          boxShadow:'0 4px 20px rgba(0,0,0,0.2)', zIndex:9999,
        }}>{toast.msg}</div>
      )}

      {/* Sidebar */}
      <div style={{
        width:220, background:'#fff', flexShrink:0,
        boxShadow:'2px 0 12px rgba(0,0,0,0.07)',
        display:'flex', flexDirection:'column', minHeight:'100vh',
      }}>
        <div style={{
          padding:'22px 20px', borderBottom:'1px solid #f0f0f0',
          display:'flex', alignItems:'center', gap:10,
        }}>
          <div style={{
            width:38, height:38, background:`linear-gradient(135deg, ${G}, ${T})`,
            borderRadius:10, display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <CartIcon size={20} color="#fff"/>
          </div>
          <div>
            <div style={{ fontWeight:900, fontSize:13, color:D }}>Top Quality</div>
            <div style={{ fontSize:11, color:'#888' }}>لوحة الإدارة</div>
          </div>
        </div>

        <nav style={{ padding:'12px 10px', flex:1 }}>
          {sideItems.map(s => (
            <button key={s.id} onClick={() => setTab(s.id)} style={{
              width:'100%', padding:'11px 14px',
              background: tab === s.id ? G + '18' : 'transparent',
              border:'none', borderRadius:10,
              display:'flex', alignItems:'center', gap:10,
              cursor:'pointer', fontFamily:'Tajawal, sans-serif',
              fontSize:14, fontWeight: tab === s.id ? 700 : 500,
              color: tab === s.id ? G : '#555', marginBottom:4,
              transition:'all 0.18s', textAlign:'right',
            }}>
              <span style={{ color: tab === s.id ? G : '#999' }}>{s.icon}</span>
              {s.label}
            </button>
          ))}
        </nav>

        <div style={{ padding:'12px 10px', borderTop:'1px solid #f0f0f0' }}>
          <button onClick={onExit} style={{
            width:'100%', padding:'10px 14px',
            background:'#fff3e0', border:'none', borderRadius:10,
            cursor:'pointer', fontFamily:'Tajawal, sans-serif',
            fontSize:13, fontWeight:700, color:'#e67e22',
            display:'flex', alignItems:'center', gap:8,
          }}>
            <StoreIcon size={16} color="#e67e22"/> العودة للمتجر
          </button>
        </div>
      </div>

      {/* Main content */}
      <div style={{ flex:1, padding:28, overflowY:'auto' }}>

        {/* DASHBOARD */}
        {tab === 'dashboard' && (
          <div>
            <h1 style={{ fontSize:22, fontWeight:900, color:D, marginBottom:24, display:'flex', alignItems:'center', gap:10 }}>
              <BarChartIcon size={22} color={D}/> لوحة التحكم
            </h1>
            <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:16, marginBottom:28 }}>
              <StatCard label="إجمالي المنتجات" value={products.length}    icon={<PackageIcon  size={26} color={T}/>}          color={T}/>
              <StatCard label="منتجات بخصم"      value={discountedCount}   icon={<TagIcon      size={26} color="#e67e22"/>}     color="#e67e22"/>
              <StatCard label="مخزون منخفض"      value={lowStockCount}     icon={<AlertIcon    size={26} color="#e74c3c"/>}     color="#e74c3c"/>
              <StatCard label="التصنيفات"        value={window.CATEGORIES.length - 1} icon={<LayersIcon size={26} color={G}/>} color={G}/>
            </div>

            <div style={{ background:'#fff', borderRadius:16, padding:24, boxShadow:'0 2px 12px rgba(0,0,0,0.07)', marginBottom:24 }}>
              <h2 style={{ fontSize:16, fontWeight:800, color:D, marginBottom:18, display:'flex', alignItems:'center', gap:8 }}>
                <LayersIcon size={17} color={D}/> توزيع المنتجات بالتصنيف
              </h2>
              <div style={{ display:'flex', flexDirection:'column', gap:10 }}>
                {catCounts.map(c => {
                  const CatIco   = window.CAT_ICONS && window.CAT_ICONS[c.id];
                  const iconColor= CAT_ICON_COLOR[c.id] || '#888';
                  return (
                    <div key={c.id} style={{ display:'flex', alignItems:'center', gap:12 }}>
                      <span style={{ width:24 }}>{CatIco && <CatIco size={20} color={iconColor}/>}</span>
                      <span style={{ width:130, fontSize:13, color:'#555', fontWeight:600 }}>{c.name}</span>
                      <div style={{ flex:1, height:8, background:'#f0f0f0', borderRadius:4, overflow:'hidden' }}>
                        <div style={{
                          height:'100%', borderRadius:4,
                          background:`linear-gradient(90deg, ${G}, ${T})`,
                          width:`${(c.count / products.length) * 100}%`,
                          transition:'width 0.4s ease',
                        }}/>
                      </div>
                      <span style={{ fontSize:13, fontWeight:700, color:D, width:28, textAlign:'center' }}>{c.count}</span>
                    </div>
                  );
                })}
              </div>
            </div>

            {lowStockCount > 0 && (
              <div style={{ background:'#fff3e0', border:'1.5px solid #ffe0b2', borderRadius:14, padding:'16px 20px' }}>
                <h3 style={{ fontSize:14, fontWeight:800, color:'#e67e22', marginBottom:10, display:'flex', alignItems:'center', gap:6 }}>
                  <AlertIcon size={16} color="#e67e22"/> منتجات ذات مخزون منخفض (أقل من 15)
                </h3>
                <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                  {products.filter(p => p.stock < 15).map(p => (
                    <span key={p.id} style={{
                      background:'#fff', borderRadius:20, padding:'4px 12px',
                      fontSize:13, fontWeight:600, color:'#e67e22',
                      border:'1px solid #ffcc80',
                    }}>{p.name} ({p.stock})</span>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* PRODUCTS */}
        {tab === 'products' && (
          <div>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:20 }}>
              <h1 style={{ fontSize:22, fontWeight:900, color:D, display:'flex', alignItems:'center', gap:10 }}>
                <PackageIcon size={22} color={D}/> إدارة المنتجات
              </h1>
              <button onClick={() => setShowAdd(true)} style={{
                background:G, color:'#fff', border:'none',
                borderRadius:12, padding:'10px 20px',
                fontFamily:'Tajawal, sans-serif', fontSize:14, fontWeight:700,
                cursor:'pointer', display:'flex', alignItems:'center', gap:8,
              }}>
                <PlusIcon size={16} color="#fff"/> إضافة منتج
              </button>
            </div>

            <div style={{ position:'relative', marginBottom:16 }}>
              <div style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)' }}>
                <SearchIcon size={16} color="#bbb"/>
              </div>
              <input value={search} onChange={e => setSearch(e.target.value)}
                placeholder="ابحث عن منتج..."
                style={{
                  width:'100%', padding:'10px 16px 10px 16px', paddingRight:38,
                  border:'2px solid #e0e0e0', borderRadius:12,
                  fontFamily:'Tajawal, sans-serif', fontSize:14,
                  outline:'none', color:D, transition:'border-color 0.2s',
                }}
                onFocus={e => e.target.style.borderColor = G}
                onBlur={e => e.target.style.borderColor = '#e0e0e0'}
              />
            </div>

            <div style={{ background:'#fff', borderRadius:16, overflow:'hidden', boxShadow:'0 2px 12px rgba(0,0,0,0.07)' }}>
              <div style={{
                display:'grid', gridTemplateColumns:'56px 1fr 110px 80px 70px 80px 110px',
                padding:'12px 16px', background:'#f8f9fa',
                fontSize:12, fontWeight:800, color:'#888', gap:8,
                borderBottom:'1px solid #f0f0f0',
              }}>
                <span></span>
                <span>المنتج</span>
                <span>التصنيف</span>
                <span>السعر</span>
                <span>الخصم</span>
                <span>المخزون</span>
                <span>إجراءات</span>
              </div>

              {filteredProds.map((p, idx) => {
                const cat     = window.CATEGORIES.find(c => c.id === p.category);
                const bg      = CAT_BG[p.category] || '#f5f5f5';
                const icolor  = CAT_ICON_COLOR[p.category] || '#bbb';
                const CatIco  = window.CAT_ICONS && window.CAT_ICONS[p.category];
                return (
                  <div key={p.id} style={{
                    display:'grid', gridTemplateColumns:'56px 1fr 110px 80px 70px 80px 110px',
                    padding:'12px 16px', gap:8, alignItems:'center',
                    borderBottom: idx < filteredProds.length - 1 ? '1px solid #f8f9fa' : 'none',
                    transition:'background 0.15s',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fffe'}
                  onMouseLeave={e => e.currentTarget.style.background = ''}
                  >
                    <div style={{
                      width:44, height:44, borderRadius:10, flexShrink:0,
                      background: bg, overflow:'hidden',
                      display:'flex', alignItems:'center', justifyContent:'center',
                    }}>
                      {p.image
                        ? <img src={p.image} alt={p.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                        : CatIco ? <CatIco size={24} color={icolor}/> : null
                      }
                    </div>
                    <div>
                      <div style={{ fontWeight:700, fontSize:14, color:D }}>{p.name}</div>
                      <div style={{ fontSize:12, color:'#aaa' }}>{p.desc}</div>
                    </div>
                    <span style={{
                      fontSize:12, fontWeight:600, color:T,
                      background:T + '12', padding:'3px 8px', borderRadius:20,
                      width:'fit-content',
                    }}>{cat ? cat.name : p.category}</span>
                    <span style={{ fontWeight:800, color:G, fontSize:14 }}>₪{p.price.toFixed(2)}</span>
                    <span style={{ fontWeight:700, fontSize:13, color: p.discount > 0 ? '#e74c3c' : '#ccc' }}>
                      {p.discount > 0 ? `-${p.discount}%` : '—'}
                    </span>
                    <span style={{ fontWeight:700, fontSize:13, color: p.stock < 15 ? '#e74c3c' : '#27ae60' }}>
                      {p.stock}
                    </span>
                    <div style={{ display:'flex', gap:6 }}>
                      <button onClick={() => setEditProduct(p)} style={{
                        background:T + '18', border:'none', borderRadius:8,
                        padding:'7px 10px', cursor:'pointer',
                        display:'flex', alignItems:'center', justifyContent:'center',
                      }}>
                        <PencilIcon size={15} color={T}/>
                      </button>
                      <button onClick={() => setDeleteConfirm(p)} style={{
                        background:'#fce4ec', border:'none', borderRadius:8,
                        padding:'7px 10px', cursor:'pointer',
                        display:'flex', alignItems:'center', justifyContent:'center',
                      }}>
                        <TrashIcon size={15} color="#e74c3c"/>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
            <div style={{ marginTop:12, fontSize:13, color:'#888', textAlign:'left' }}>
              {filteredProds.length} من {products.length} منتج
            </div>
          </div>
        )}

        {/* SETTINGS */}
        {tab === 'settings' && (
          <div>
            <h1 style={{ fontSize:22, fontWeight:900, color:D, marginBottom:24, display:'flex', alignItems:'center', gap:10 }}>
              <SettingsIcon size={22} color={D}/> إعدادات المتجر
            </h1>
            <div style={{ background:'#fff', borderRadius:16, padding:28, boxShadow:'0 2px 12px rgba(0,0,0,0.07)', maxWidth:500 }}>
              <h2 style={{ fontSize:16, fontWeight:800, color:D, marginBottom:20, display:'flex', alignItems:'center', gap:8 }}>
                <StoreIcon size={17} color={D}/> حالة المتجر
              </h2>
              <div style={{
                display:'flex', alignItems:'center', justifyContent:'space-between',
                padding:'16px 20px',
                background: storeOpen ? '#e8f5e9' : '#fce4ec',
                borderRadius:14, marginBottom:16,
                border:`2px solid ${storeOpen ? G : '#e74c3c'}`,
              }}>
                <div>
                  <div style={{ fontWeight:800, fontSize:15, color: storeOpen ? '#2e7d32' : '#c62828', display:'flex', alignItems:'center', gap:6 }}>
                    <span style={{ width:8, height:8, borderRadius:'50%', background: storeOpen ? '#27ae60' : '#e74c3c', display:'inline-block' }}/>
                    {storeOpen ? 'المتجر مفتوح الآن' : 'المتجر مغلق حالياً'}
                  </div>
                  <div style={{ fontSize:13, color:'#888', marginTop:3 }}>
                    {storeOpen ? 'العملاء يستطيعون إتمام الطلبات' : 'لن يتمكن العملاء من الشراء'}
                  </div>
                </div>
                <button onClick={() => {
                  setStoreOpen(!storeOpen);
                  showToast(storeOpen ? 'تم إغلاق المتجر' : 'تم فتح المتجر', storeOpen ? '#e74c3c' : G);
                }} style={{
                  background: storeOpen ? '#e74c3c' : G,
                  color:'#fff', border:'none', borderRadius:12,
                  padding:'10px 20px', cursor:'pointer',
                  fontFamily:'Tajawal, sans-serif', fontSize:14, fontWeight:700,
                }}>
                  {storeOpen ? 'إغلاق المتجر' : 'فتح المتجر'}
                </button>
              </div>
              <div style={{ color:'#aaa', fontSize:13 }}>
                يمكنك تغيير حالة المتجر في أي وقت. ستظهر الحالة للعملاء فوراً.
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Modals */}
      {showAdd && <ProductFormModal onSave={handleAddProduct} onCancel={() => setShowAdd(false)} />}
      {editProduct && (
        <ProductFormModal
          initial={editProduct}
          onSave={handleEditProduct}
          onCancel={() => setEditProduct(null)}
        />
      )}
      {deleteConfirm && (
        <div style={{
          position:'fixed', inset:0, zIndex:4000,
          background:'rgba(0,0,0,0.5)', backdropFilter:'blur(4px)',
          display:'flex', alignItems:'center', justifyContent:'center',
        }}>
          <div style={{
            background:'#fff', borderRadius:18, padding:32,
            textAlign:'center', maxWidth:340,
            boxShadow:'0 16px 48px rgba(0,0,0,0.18)',
          }}>
            <div style={{ display:'flex', alignItems:'center', justifyContent:'center', width:64, height:64, borderRadius:'50%', background:'#fce4ec', margin:'0 auto 16px' }}>
              <TrashIcon size={28} color="#e74c3c"/>
            </div>
            <h3 style={{ fontSize:17, fontWeight:800, color:D, marginBottom:8 }}>حذف المنتج</h3>
            <p style={{ color:'#666', fontSize:14, marginBottom:24, lineHeight:1.6 }}>
              هل أنت متأكد من حذف <strong>"{deleteConfirm.name}"</strong>؟<br/>
              لا يمكن التراجع عن هذا الإجراء.
            </p>
            <div style={{ display:'flex', gap:10 }}>
              <button onClick={() => setDeleteConfirm(null)} style={{
                flex:1, padding:'11px', background:'#f5f5f5',
                border:'none', borderRadius:12, cursor:'pointer',
                fontFamily:'Tajawal, sans-serif', fontSize:14, fontWeight:700, color:'#666',
              }}>إلغاء</button>
              <button onClick={() => handleDelete(deleteConfirm.id)} style={{
                flex:1, padding:'11px', background:'#e74c3c',
                border:'none', borderRadius:12, cursor:'pointer',
                fontFamily:'Tajawal, sans-serif', fontSize:14, fontWeight:700, color:'#fff',
              }}>حذف</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

Object.assign(window, { AdminPanel });
