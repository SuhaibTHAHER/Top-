// App.jsx — Main Customer View
const { useState, useEffect, useMemo, useCallback } = React;

const GREEN = '#8CC63F';
const TEAL  = '#1F9FB3';
const DARK  = '#2d3436';

const fmt = (n) => `₪${Number(n).toFixed(2)}`;

const CAT_BG = {
  dairy:'#e8f5e9', snacks:'#fff8e1', produce:'#f1f8e9',
  beverages:'#e3f2fd', bakery:'#fef9e7', meat:'#fce4ec', grains:'#fafaf0',
};

const CAT_ICON_COLOR = {
  dairy:'#7cb342', snacks:'#ffa726', produce:'#66bb6a',
  beverages:'#42a5f5', bakery:'#ff8f00', meat:'#ef5350', grains:'#8d6e63',
};

const RECIPES = [
  { name:'مقلوبة',      needs:['دجاج طازج','أرز بسمتي','باذنجان','بصل أصفر','زيت زيتون'] },
  { name:'سلطة طازجة', needs:['بندورة طازجة','خيار بلدي','لبنة بلدية','خبز عربي'] },
  { name:'معكرونة',    needs:['معكرونة','بندورة طازجة','بصل أصفر','زيت زيتون'] },
  { name:'شاكشوكة',   needs:['بندورة طازجة','بصل أصفر','زيت زيتون','خبز عربي'] },
];

function getSmartSuggestion(cart, products) {
  const cartNames = Object.keys(cart).map(id => {
    const p = products.find(x => x.id === Number(id));
    return p ? p.name : '';
  });
  for (const recipe of RECIPES) {
    const have    = recipe.needs.filter(n => cartNames.some(c => c.includes(n.split(' ')[0])));
    const missing = recipe.needs.filter(n => !cartNames.some(c => c.includes(n.split(' ')[0])));
    if (have.length >= 2 && missing.length > 0 && missing.length <= 3) {
      return { recipe: recipe.name, missing: missing.slice(0, 2) };
    }
  }
  return null;
}

// ── Product image / placeholder ───────────────────────────────────────────
function ProductThumb({ product, size = 130, iconSize = 56 }) {
  const bg       = CAT_BG[product.category]       || '#f5f5f5';
  const iconColor= CAT_ICON_COLOR[product.category]|| '#bbb';
  const CatIcon  = window.CAT_ICONS && window.CAT_ICONS[product.category];

  if (product.image) {
    return (
      <div style={{ height: size, overflow: 'hidden', background: bg }}>
        <img
          src={product.image} alt={product.name}
          style={{ width:'100%', height:'100%', objectFit:'cover', display:'block' }}
        />
      </div>
    );
  }
  return (
    <div style={{
      height: size, background: bg,
      display:'flex', alignItems:'center', justifyContent:'center',
    }}>
      {CatIcon ? <CatIcon size={iconSize} color={iconColor}/> : null}
    </div>
  );
}

// ── ProductCard ───────────────────────────────────────────────────────────
function ProductCard({ product, onAdd, onFav, isFav, inCart }) {
  const [added, setAdded] = useState(false);
  const finalPrice = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;

  const handleAdd = () => {
    onAdd(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1300);
  };

  return (
    <div style={{
      background: '#fff', borderRadius: 18, overflow: 'hidden',
      boxShadow: '0 2px 14px rgba(0,0,0,0.07)',
      transition: 'transform 0.2s, box-shadow 0.2s',
      position: 'relative', display: 'flex', flexDirection: 'column',
    }}
    onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-4px)'; e.currentTarget.style.boxShadow = '0 10px 28px rgba(0,0,0,0.12)'; }}
    onMouseLeave={e => { e.currentTarget.style.transform = ''; e.currentTarget.style.boxShadow = '0 2px 14px rgba(0,0,0,0.07)'; }}
    >
      {product.discount > 0 && (
        <div style={{
          position:'absolute', top:10, left:10, zIndex:2,
          background:'#e74c3c', color:'#fff',
          borderRadius:20, padding:'3px 10px',
          fontSize:12, fontWeight:800,
          display:'flex', alignItems:'center', gap:4,
        }}>
          <TagIcon size={11} color="#fff"/>
          -{product.discount}%
        </div>
      )}

      <button onClick={() => onFav(product.id)} style={{
        position:'absolute', top:8, right:8, zIndex:2,
        background:'rgba(255,255,255,0.92)', border:'none',
        borderRadius:'50%', width:34, height:34, cursor:'pointer',
        display:'flex', alignItems:'center', justifyContent:'center',
        boxShadow:'0 1px 6px rgba(0,0,0,0.12)', transition:'transform 0.15s',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.25)'}
      onMouseLeave={e => e.currentTarget.style.transform = ''}
      >
        <HeartIcon size={17} color={isFav ? '#e74c3c' : '#ccc'} filled={isFav}/>
      </button>

      <ProductThumb product={product} size={130} iconSize={56}/>

      <div style={{ padding:'14px 14px 13px', flex:1, display:'flex', flexDirection:'column', gap:6 }}>
        <div style={{ fontWeight:700, fontSize:15, color:DARK, lineHeight:1.3 }}>{product.name}</div>
        <div style={{ fontSize:12, color:'#999', flex:1 }}>{product.desc}</div>
        <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginTop:4 }}>
          <div style={{ display:'flex', flexDirection:'column' }}>
            <span style={{ fontWeight:900, fontSize:18, color:GREEN }}>{fmt(finalPrice)}</span>
            {product.discount > 0 && (
              <span style={{ fontSize:12, color:'#bbb', textDecoration:'line-through' }}>{fmt(product.price)}</span>
            )}
          </div>
          <button onClick={handleAdd} style={{
            background: added ? '#27ae60' : GREEN,
            color:'#fff', border:'none', borderRadius:11,
            padding:'8px 16px', fontFamily:'Tajawal, sans-serif',
            fontSize:13, fontWeight:700, cursor:'pointer',
            transition:'all 0.2s', whiteSpace:'nowrap',
            display:'flex', alignItems:'center', gap:5,
          }}>
            {added
              ? <><CheckIcon size={14} color="#fff"/> أُضيف</>
              : inCart > 0
                ? <><PlusIcon size={14} color="#fff"/> ({inCart})</>
                : <><PlusIcon size={14} color="#fff"/> أضف</>
            }
          </button>
        </div>
      </div>
    </div>
  );
}

// ── CartDrawer ─────────────────────────────────────────────────────────────
function CartDrawer({ cart, products, onClose, onUpdate, storeOpen, smartTip }) {
  const items = Object.entries(cart).map(([id, qty]) => ({
    product: products.find(p => p.id === Number(id)), qty,
  })).filter(x => x.product);

  const total = items.reduce((sum, { product, qty }) => {
    const price = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
    return sum + price * qty;
  }, 0);

  return (
    <div style={{ position:'fixed', inset:0, zIndex:1000, display:'flex' }}>
      <div onClick={onClose} style={{ flex:1, background:'rgba(0,0,0,0.4)', cursor:'pointer' }} />
      <div style={{
        width:360, background:'#fff', display:'flex', flexDirection:'column',
        boxShadow:'-4px 0 24px rgba(0,0,0,0.15)',
        animation:'drawerIn 0.28s ease',
      }}>
        <div style={{
          padding:'18px 20px 16px', borderBottom:'1px solid #f0f0f0',
          display:'flex', alignItems:'center', justifyContent:'space-between',
        }}>
          <h2 style={{ fontSize:19, fontWeight:900, color:DARK, display:'flex', alignItems:'center', gap:8 }}>
            <CartIcon size={22} color={DARK}/> السلة
          </h2>
          <button onClick={onClose} style={{
            background:'#f5f5f5', border:'none', borderRadius:'50%',
            width:36, height:36, cursor:'pointer',
            display:'flex', alignItems:'center', justifyContent:'center',
          }}>
            <XIcon size={18} color="#888"/>
          </button>
        </div>

        <div style={{ flex:1, overflowY:'auto', padding:16, display:'flex', flexDirection:'column', gap:12 }}>
          {items.length === 0 ? (
            <div style={{ textAlign:'center', padding:'50px 20px', color:'#ccc' }}>
              <CartIcon size={56} color="#e0e0e0"/>
              <p style={{ fontWeight:600, fontSize:15, marginTop:14, color:'#bbb' }}>السلة فارغة</p>
            </div>
          ) : items.map(({ product, qty }) => {
            const price  = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
            const bg     = CAT_BG[product.category] || '#f5f5f5';
            const icolor = CAT_ICON_COLOR[product.category] || '#bbb';
            const CatIco = window.CAT_ICONS && window.CAT_ICONS[product.category];
            return (
              <div key={product.id} style={{
                display:'flex', gap:12, alignItems:'center',
                background:'#f9fafb', borderRadius:14, padding:12,
              }}>
                <div style={{
                  width:46, height:46, borderRadius:10, flexShrink:0,
                  background: bg, overflow:'hidden',
                  display:'flex', alignItems:'center', justifyContent:'center',
                }}>
                  {product.image
                    ? <img src={product.image} alt={product.name} style={{ width:'100%', height:'100%', objectFit:'cover' }}/>
                    : CatIco ? <CatIco size={26} color={icolor}/> : null
                  }
                </div>
                <div style={{ flex:1 }}>
                  <div style={{ fontSize:14, fontWeight:700, color:DARK }}>{product.name}</div>
                  <div style={{ fontSize:13, color:GREEN, fontWeight:800 }}>{fmt(price)}</div>
                </div>
                <div style={{ display:'flex', alignItems:'center', gap:8 }}>
                  <button onClick={() => onUpdate(product.id, qty - 1)} style={{
                    width:28, height:28, borderRadius:'50%',
                    border:`1.5px solid ${GREEN}`, background:'#fff',
                    color:GREEN, cursor:'pointer',
                    display:'flex', alignItems:'center', justifyContent:'center',
                  }}>
                    <MinusIcon size={14} color={GREEN}/>
                  </button>
                  <span style={{ width:22, textAlign:'center', fontWeight:800, fontSize:15 }}>{qty}</span>
                  <button onClick={() => onUpdate(product.id, qty + 1)} style={{
                    width:28, height:28, borderRadius:'50%',
                    background:GREEN, border:'none',
                    color:'#fff', cursor:'pointer',
                    display:'flex', alignItems:'center', justifyContent:'center',
                  }}>
                    <PlusIcon size={14} color="#fff"/>
                  </button>
                </div>
              </div>
            );
          })}

          {smartTip && items.length > 0 && (
            <div style={{
              background:'linear-gradient(135deg, #e3f2fd, #e8f5e9)',
              border:'1.5px solid #b2dfdb', borderRadius:14, padding:'14px 16px',
            }}>
              <div style={{ fontSize:13, fontWeight:800, color:TEAL, marginBottom:6, display:'flex', alignItems:'center', gap:6 }}>
                <BrainIcon size={15} color={TEAL}/>
                اقتراح ذكي — {smartTip.recipe}
              </div>
              <div style={{ fontSize:12, color:'#555', lineHeight:1.6 }}>
                أضف <strong>{smartTip.missing.join(' و ')}</strong> لتكمل هذه الوجبة!
              </div>
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div style={{ padding:'16px 20px', borderTop:'1px solid #f0f0f0' }}>
            <div style={{ display:'flex', justifyContent:'space-between', marginBottom:14, fontSize:15, fontWeight:800, color:DARK }}>
              <span>الإجمالي</span>
              <span style={{ color:GREEN, fontSize:18 }}>{fmt(total)}</span>
            </div>
            <button style={{
              width:'100%', padding:'13px',
              background: storeOpen ? GREEN : '#ccc',
              color:'#fff', border:'none', borderRadius:13,
              fontFamily:'Tajawal, sans-serif', fontSize:15, fontWeight:800,
              cursor: storeOpen ? 'pointer' : 'not-allowed',
              transition:'background 0.2s',
              display:'flex', alignItems:'center', justifyContent:'center', gap:8,
            }}>
              {storeOpen
                ? <><ShoppingBagIcon size={18} color="#fff"/> إتمام الطلب</>
                : <><LockIcon size={18} color="#fff"/> المتجر مغلق</>
              }
            </button>
          </div>
        )}
      </div>
    </div>
  );
}

// ── Toast notification ─────────────────────────────────────────────────────
function Toast({ message, onDone }) {
  useEffect(() => { const t = setTimeout(onDone, 3000); return () => clearTimeout(t); }, [message]);
  return (
    <div style={{
      position:'fixed', bottom:28, left:'50%', transform:'translateX(-50%)',
      background:DARK, color:'#fff', padding:'12px 26px',
      borderRadius:30, fontSize:14, fontWeight:700,
      boxShadow:'0 4px 24px rgba(0,0,0,0.22)', zIndex:5000,
      animation:'toastUp 0.3s ease', whiteSpace:'nowrap',
    }}>{message}</div>
  );
}

// ── Main App ───────────────────────────────────────────────────────────────
function App() {
  const [products,    setProducts]    = useState(window.INITIAL_PRODUCTS);
  const [storeOpen,   setStoreOpen]   = useState(true);
  const [cart,        setCart]        = useState({});
  const [favorites,   setFavorites]   = useState(new Set());
  const [view,        setView]        = useState('customer');
  const [selectedCat, setSelectedCat] = useState('all');
  const [search,      setSearch]      = useState('');
  const [showFavs,    setShowFavs]    = useState(false);
  const [cartOpen,    setCartOpen]    = useState(false);
  const [showAI,      setShowAI]      = useState(false);
  const [toast,       setToast]       = useState(null);

  const cartCount = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0), [cart]);
  const smartTip  = useMemo(() => Object.keys(cart).length > 0 ? getSmartSuggestion(cart, products) : null, [cart, products]);

  const showToast = useCallback((msg) => setToast(msg), []);

  const addToCart = useCallback((product) => {
    setCart(prev => ({ ...prev, [product.id]: (prev[product.id] || 0) + 1 }));
    showToast(`أُضيف ${product.name} إلى السلة`);
  }, [showToast]);

  const updateCart = useCallback((id, qty) => {
    if (qty <= 0) setCart(prev => { const c = { ...prev }; delete c[id]; return c; });
    else setCart(prev => ({ ...prev, [id]: qty }));
  }, []);

  const toggleFav = useCallback((id) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); showToast('أُزيل من المفضلة'); }
      else { next.add(id); showToast('أُضيف إلى المفضلة'); }
      return next;
    });
  }, [showToast]);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (showFavs)                   list = list.filter(p => favorites.has(p.id));
    else if (selectedCat !== 'all') list = list.filter(p => p.category === selectedCat);
    if (search) {
      const q = search.toLowerCase();
      list = list.filter(p => p.name.toLowerCase().includes(q));
    }
    return list;
  }, [products, selectedCat, search, showFavs, favorites]);

  if (view === 'admin') {
    return (
      <AdminPanel
        products={products} setProducts={setProducts}
        storeOpen={storeOpen} setStoreOpen={setStoreOpen}
        onExit={() => setView('customer')}
      />
    );
  }

  return (
    <div style={{ minHeight:'100vh', background:'#f4f6f8', fontFamily:'Tajawal, sans-serif' }}>
      <style>{`
        @keyframes drawerIn { from { transform: translateX(100%); } to { transform: translateX(0); } }
        @keyframes toastUp  { from { opacity:0; transform:translateX(-50%) translateY(12px); } to { opacity:1; transform:translateX(-50%) translateY(0); } }
        @keyframes pulseDot { 0%,100% { opacity:1; } 50% { opacity:0.35; } }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width:5px; height:5px; }
        ::-webkit-scrollbar-thumb { background: ${GREEN}; border-radius:4px; }
      `}</style>

      {/* ── Status bar ── */}
      <div style={{
        background: storeOpen ? GREEN : '#e74c3c',
        color:'#fff', textAlign:'center',
        padding:'5px 16px', fontSize:13, fontWeight:700,
        display:'flex', alignItems:'center', justifyContent:'center', gap:8,
      }}>
        <span style={{
          width:8, height:8, borderRadius:'50%', background:'#fff',
          display:'inline-block',
          animation: storeOpen ? 'pulseDot 2s infinite' : 'none',
        }} />
        {storeOpen ? 'المتجر مفتوح الآن' : 'المتجر مغلق حالياً — سيعود قريباً'}
      </div>

      {/* ── Header ── */}
      <header style={{
        background:'#fff', boxShadow:'0 2px 14px rgba(0,0,0,0.08)',
        position:'sticky', top:0, zIndex:200,
      }}>
        <div style={{
          maxWidth:1200, margin:'0 auto',
          padding:'12px 20px',
          display:'flex', alignItems:'center', gap:14,
        }}>
          {/* Logo */}
          <div style={{ display:'flex', alignItems:'center', gap:10, flexShrink:0, cursor:'default' }}>
            <div style={{
              width:46, height:46, borderRadius:13,
              background:`linear-gradient(135deg, ${GREEN}, ${TEAL})`,
              display:'flex', alignItems:'center', justifyContent:'center',
            }}>
              <CartIcon size={24} color="#fff"/>
            </div>
            <div style={{ lineHeight:1.1 }}>
              <div style={{ fontWeight:900, fontSize:16, color:DARK }}>Top Quality</div>
              <div style={{ fontWeight:600, fontSize:11, color:TEAL, letterSpacing:'0.5px' }}>SUPER MARKET</div>
            </div>
          </div>

          {/* Search */}
          <div style={{ flex:1, position:'relative' }}>
            <div style={{ position:'absolute', right:12, top:'50%', transform:'translateY(-50%)', pointerEvents:'none' }}>
              <SearchIcon size={17} color="#bbb"/>
            </div>
            <input
              value={search}
              onChange={e => { setSearch(e.target.value); setShowFavs(false); setSelectedCat('all'); }}
              placeholder="ابحث عن منتج..."
              style={{
                width:'100%', padding:'10px 16px 10px 16px',
                paddingRight:40,
                border:'2px solid #eef0f2', borderRadius:12,
                fontFamily:'Tajawal, sans-serif', fontSize:14, color:DARK,
                outline:'none', transition:'border-color 0.2s',
                background:'#f8f9fa',
              }}
              onFocus={e => e.target.style.borderColor = GREEN}
              onBlur={e => e.target.style.borderColor = '#eef0f2'}
            />
          </div>

          {/* Action buttons */}
          <div style={{ display:'flex', gap:8, alignItems:'center', flexShrink:0 }}>
            <button onClick={() => { setShowFavs(!showFavs); setSearch(''); setSelectedCat('all'); }} style={{
              background: showFavs ? '#fce4ec' : '#f4f6f8',
              border:'none', borderRadius:11, padding:'9px 13px',
              cursor:'pointer', display:'flex', alignItems:'center', gap:6,
              color: showFavs ? '#e74c3c' : '#888', transition:'all 0.18s',
            }}>
              <HeartIcon size={18} color={showFavs ? '#e74c3c' : '#888'} filled={showFavs}/>
              {favorites.size > 0 && (
                <span style={{
                  background:'#e74c3c', color:'#fff', borderRadius:'50%',
                  width:18, height:18, fontSize:10, fontWeight:900,
                  display:'flex', alignItems:'center', justifyContent:'center',
                }}>{favorites.size}</span>
              )}
            </button>

            <button onClick={() => setCartOpen(true)} style={{
              background: cartCount > 0 ? GREEN : '#f4f6f8',
              border:'none', borderRadius:11, padding:'9px 16px',
              cursor:'pointer', display:'flex', alignItems:'center', gap:8,
              fontFamily:'Tajawal, sans-serif', fontWeight:800, fontSize:14,
              color: cartCount > 0 ? '#fff' : '#888', transition:'all 0.2s',
            }}>
              <CartIcon size={18} color={cartCount > 0 ? '#fff' : '#888'}/>
              {cartCount > 0 && <span>{cartCount}</span>}
            </button>

            <button onClick={() => setView('admin')} title="لوحة الإدارة" style={{
              background:'#f4f6f8', border:'none', borderRadius:11,
              padding:'9px 12px', cursor:'pointer',
              color:'#888', transition:'all 0.18s',
              display:'flex', alignItems:'center', justifyContent:'center',
            }}
            onMouseEnter={e => { e.currentTarget.style.background = '#e8f5e9'; e.currentTarget.querySelector('svg').style.stroke = GREEN; }}
            onMouseLeave={e => { e.currentTarget.style.background = '#f4f6f8'; e.currentTarget.querySelector('svg').style.stroke = '#888'; }}
            >
              <SettingsIcon size={19} color="#888"/>
            </button>
          </div>
        </div>

        {/* Category tabs */}
        {!showFavs && !search && (
          <div style={{
            display:'flex', gap:8, padding:'0 20px 12px',
            overflowX:'auto', maxWidth:1200, margin:'0 auto',
          }}>
            {window.CATEGORIES.map(cat => {
              const CatIco = window.CAT_ICONS && window.CAT_ICONS[cat.id];
              const active = selectedCat === cat.id;
              return (
                <button key={cat.id} onClick={() => setSelectedCat(cat.id)} style={{
                  background: active ? GREEN : '#f4f6f8',
                  color: active ? '#fff' : '#555',
                  border:'none', borderRadius:22, padding:'7px 16px',
                  cursor:'pointer', fontFamily:'Tajawal, sans-serif',
                  fontSize:13, fontWeight: active ? 800 : 600,
                  whiteSpace:'nowrap', flexShrink:0, transition:'all 0.18s',
                  display:'flex', alignItems:'center', gap:6,
                }}>
                  {CatIco && <CatIco size={15} color={active ? '#fff' : '#777'}/>}
                  {cat.name}
                </button>
              );
            })}
          </div>
        )}
      </header>

      {/* ── Main ── */}
      <main style={{ maxWidth:1200, margin:'0 auto', padding:'24px 20px 100px' }}>
        {(showFavs || search) && (
          <div style={{ marginBottom:18, display:'flex', alignItems:'center', gap:10 }}>
            <h2 style={{ fontSize:19, fontWeight:900, color:DARK, display:'flex', alignItems:'center', gap:8 }}>
              {showFavs
                ? <><HeartIcon size={20} color="#e74c3c" filled/> المفضلة</>
                : <><SearchIcon size={20} color={DARK}/> نتائج "{search}"</>
              }
            </h2>
            <span style={{
              background: GREEN + '18', color:GREEN, borderRadius:20,
              padding:'3px 12px', fontSize:13, fontWeight:700,
            }}>{filteredProducts.length} منتج</span>
          </div>
        )}

        {filteredProducts.length === 0 ? (
          <div style={{ textAlign:'center', padding:'70px 20px', color:'#ccc' }}>
            <SearchIcon size={64} color="#ddd"/>
            <p style={{ fontSize:18, fontWeight:700, color:'#bbb', marginTop:16 }}>لا توجد نتائج</p>
            <p style={{ fontSize:14, color:'#ddd', marginTop:6 }}>جرب كلمة بحث مختلفة</p>
          </div>
        ) : (
          <div style={{
            display:'grid',
            gridTemplateColumns:'repeat(auto-fill, minmax(210px, 1fr))',
            gap:20,
          }}>
            {filteredProducts.map(product => (
              <ProductCard
                key={product.id}
                product={product}
                onAdd={addToCart}
                onFav={toggleFav}
                isFav={favorites.has(product.id)}
                inCart={cart[product.id] || 0}
              />
            ))}
          </div>
        )}
      </main>

      {/* ── Floating AI Button ── */}
      <button onClick={() => setShowAI(true)} style={{
        position:'fixed', bottom:28, left:28, zIndex:500,
        background:`linear-gradient(135deg, ${TEAL}, #0b7d96)`,
        color:'#fff', border:'none', borderRadius:26,
        padding:'14px 22px', cursor:'pointer',
        fontFamily:'Tajawal, sans-serif', fontSize:15, fontWeight:800,
        display:'flex', alignItems:'center', gap:9,
        boxShadow:`0 6px 24px rgba(31,159,179,0.45)`,
        transition:'transform 0.2s',
      }}
      onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'}
      onMouseLeave={e => e.currentTarget.style.transform = ''}
      >
        <BotIcon size={20} color="#fff"/>
        مساعد ذكي
      </button>

      {/* ── Overlays ── */}
      {cartOpen && (
        <CartDrawer
          cart={cart} products={products}
          onClose={() => setCartOpen(false)}
          onUpdate={updateCart}
          storeOpen={storeOpen}
          smartTip={smartTip}
        />
      )}

      {showAI && <AIChat products={products} cart={cart} onClose={() => setShowAI(false)} />}

      {toast && <Toast message={toast} onDone={() => setToast(null)} />}
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
