import { useState, useEffect, useRef } from 'react';
import type { Product, Coupon, UserProfile, FreeGiftConfig } from '@/types';
import { TEAL, GREEN, DARK, BULK_DEALS, FREE_DELIVERY_MIN, CAT_BG, CAT_IC } from '@/lib/constants';
import { fmt } from '@/lib/formatters';
import { CAT_ICONS } from '@/components/ui/icons';
import {
  CartIcon, XIcon, PlusIcon, MinusIcon, CheckIcon,
  GiftIcon, PercentIcon, WhatsAppIcon, UserIcon,
  ShoppingBagIcon, LockIcon, BrainIcon,
} from '@/components/ui/icons';
import { CheckoutModal } from '@/components/checkout/CheckoutModal';

interface CartDrawerProps {
  cart: Record<number, number>;
  products: Product[];
  onClose: () => void;
  onUpdate: (id: number, qty: number) => void;
  storeOpen: boolean;
  smartTip: Product | null;
  appliedCoupon: (Coupon & { code: string }) | null;
  onApplyCoupon: (c: Coupon & { code: string }) => void;
  onRemoveCoupon: () => void;
  onCheckout: (data?: Record<string, unknown>) => void;
  coupons: Record<string, Coupon>;
  userProfile: UserProfile;
  loyaltyPoints: number;
  waNumber: string;
  freeGiftConfig: FreeGiftConfig;
  isGuest: boolean;
}

export function CartDrawer({
  cart, products, onClose, onUpdate, storeOpen, smartTip: _smartTip,
  appliedCoupon, onApplyCoupon, onRemoveCoupon, onCheckout,
  coupons, userProfile, loyaltyPoints, waNumber, freeGiftConfig, isGuest,
}: CartDrawerProps) {
  void _smartTip; // reserved for future use
  const [showCheckout, setShowCheckout] = useState(false);
  const [cartNotes,    setCartNotes]    = useState<Record<number, string>>({});
  const [openNoteId,   setOpenNoteId]   = useState<number | null>(null);
  const [useLoyalty,   setUseLoyalty]   = useState(false);
  const [giftAdded,    setGiftAdded]    = useState(false);
  const [aiTip,        setAiTip]        = useState<{ recipe: string; products: Product[] } | null>(null);
  const [aiTipLoading, setAiTipLoading] = useState(false);
  const aiTipKey = useRef('');

  const items = Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find(p => p.id === Number(id)), qty }))
    .filter((x): x is { product: Product; qty: number } => !!x.product);

  // ── AI tip ──────────────────────────────────────────────────────────
  useEffect(() => {
    if (items.length < 1) return;
    const key = items.map(i => i.product.id).sort().join(',');
    if (key === aiTipKey.current) return;
    aiTipKey.current = key;
    setAiTip(null);
    setAiTipLoading(true);
    let cancelled = false;
    const callGroq = (window as unknown as Record<string, unknown>).callGroq as ((msgs: unknown[], max: number) => Promise<string>) | undefined;
    if (!callGroq) { setAiTipLoading(false); return; }
    const cartDesc = items.map(i => `${i.product.name}(${i.qty})`).join('،');
    const cartCats = new Set(items.map(i => i.product.category));
    const relevant = products
      .map(p => ({ p, s: (cartCats.has(p.category) ? 5 : 0) + (p.featured ? 3 : 0) + (p.discount > 0 ? 2 : 0) }))
      .sort((a, b) => b.s - a.s).slice(0, 80).map(x => x.p);
    const prodList = relevant.map(p => `${p.name}₪${p.price}`).join('|');
    callGroq([
      { role: 'system', content: 'أنت مساعد تسوق. أجب بـ JSON فقط بدون markdown أو شرح.' },
      { role: 'user',   content: `إجمالي المنتجات: ${products.length}\nسلة العميل: ${cartDesc}\nأبرز المنتجات المتاحة(${relevant.length}): ${prodList}\n\nاقترح وصفة واحدة مناسبة للسلة مع 2 منتجات ناقصة من القائمة فقط.\nJSON فقط:\n{"recipe":"اسم الوصفة","missing":["منتج1","منتج2"]}` },
    ], 120)
      .then(text => {
        if (cancelled) return;
        const clean = text.replace(/```json?|```/g, '').trim();
        const json  = JSON.parse(clean) as { recipe: string; missing: string[] };
        const norm  = (n: string) => (n || '').replace(/[أإآا]/g, 'ا').replace(/ة/g, 'ه').replace(/ى/g, 'ي').trim();
        const missingProds = (json.missing || [])
          .map(name => products.find(p => norm(p.name).includes(norm(name)) || norm(name).includes(norm(p.name))))
          .filter((p): p is Product => !!p);
        if (missingProds.length > 0) setAiTip({ recipe: json.recipe, products: missingProds });
      })
      .catch(() => {})
      .finally(() => { if (!cancelled) setAiTipLoading(false); });
    return () => { cancelled = true; };
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items.map(i => i.product.id).sort().join(',')]);

  // ── Totals ──────────────────────────────────────────────────────────
  const total = items.reduce((s, { product, qty }) => {
    const unitPrice = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
    const deal = BULK_DEALS.find(d => d.productId === product.id && d.bundlePrice);
    if (deal && qty >= deal.minQty) {
      const bundles   = Math.floor(qty / deal.minQty);
      const remainder = qty % deal.minQty;
      return s + (bundles * (deal.bundlePrice ?? 0)) + (remainder * unitPrice);
    }
    return s + unitPrice * qty;
  }, 0);
  const totalOriginal    = items.reduce((s, { product, qty }) => s + product.price * qty, 0);
  const savings          = totalOriginal - total;
  const [couponInput,    setCouponInput]   = useState('');
  const [couponError,    setCouponError]   = useState('');
  const couponDiscount   = appliedCoupon
    ? (appliedCoupon.isPercent ? total * appliedCoupon.value / 100 : Math.min(appliedCoupon.value, total))
    : 0;
  const loyaltyDiscount  = useLoyalty && loyaltyPoints > 0
    ? Math.min(loyaltyPoints, Math.floor(Math.max(0, total - couponDiscount)))
    : 0;
  const finalTotal = Math.max(0, total - couponDiscount - loyaltyDiscount);

  const applyCoupon = () => {
    const code = couponInput.trim().toUpperCase();
    if (!coupons || !coupons[code]) { setCouponError('كود الخصم غير صحيح'); return; }
    const c = coupons[code];
    if (c.minOrder && total < c.minOrder) { setCouponError(`الحد الأدنى للطلب ₪${c.minOrder}`); return; }
    if (c.expiresAt && new Date(c.expiresAt) < new Date()) { setCouponError('انتهت صلاحية هذا الكوبون'); return; }
    if (c.maxUses != null && c.usedCount >= c.maxUses) { setCouponError('انتهت استخدامات هذا الكوبون'); return; }
    onApplyCoupon({ code, ...c });
    setCouponInput(''); setCouponError('');
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 1000, display: 'flex' }}>
      <div onClick={onClose} style={{ flex: 1, background: 'rgba(0,0,0,0.4)', cursor: 'pointer' }}/>
      <div style={{ width: 380, maxWidth: '92vw', background: 'var(--surface)', display: 'flex', flexDirection: 'column', boxShadow: '-4px 0 24px rgba(0,0,0,0.15)', animation: 'drawerIn 0.28s ease' }}>

        {/* Header */}
        <div style={{ background: 'linear-gradient(135deg,#08a6cb,#0b8aaa)', padding: '18px 20px 16px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <CartIcon size={22} color="#fff"/>
            <div>
              <div style={{ color: '#fff', fontWeight: 900, fontSize: 17, fontFamily: "'Cairo',sans-serif" }}>السلة</div>
              <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>راجع طلبك قبل الإتمام</div>
            </div>
          </div>
          <button onClick={onClose} aria-label="إغلاق السلة" style={{ background: 'rgba(255,255,255,0.18)', border: 'none', borderRadius: '50%', width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <XIcon size={17} color="#fff"/>
          </button>
        </div>

        {/* Items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 12 }}>
          {items.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '60px 20px', color: '#ccc', animation: 'fadeIn 0.4s ease' }}>
              <div style={{ width: 80, height: 80, borderRadius: '50%', background: 'rgba(8,166,203,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px' }}>
                <CartIcon size={40} color="#d0d5dd"/>
              </div>
              <p style={{ fontWeight: 800, fontSize: 16, color: '#9ca3af', marginBottom: 6 }}>السلة فارغة</p>
              <p style={{ fontSize: 13, color: '#bbb', lineHeight: 1.6 }}>أضف منتجات من المتجر وستظهر هنا</p>
            </div>
          ) : items.map(({ product, qty }) => {
            const price  = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
            const bg     = CAT_BG[product.category] || '#f5f5f5';
            const ic     = CAT_IC[product.category] || '#bbb';
            const CatIco = CAT_ICONS[product.category as keyof typeof CAT_ICONS];
            return (
              <div key={product.id} style={{ background: 'var(--surface2)', borderRadius: 14, padding: 12 }}>
                <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                  <div style={{ width: 46, height: 46, borderRadius: 10, flexShrink: 0, background: bg, overflow: 'hidden', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    {product.image
                      ? <img src={product.image} alt={product.name} loading="lazy" style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
                      : CatIco ? <CatIco size={26} color={ic}/> : null
                    }
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontSize: 14, fontWeight: 700, color: 'var(--text)' }}>{product.name}</div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontSize: 13, color: GREEN, fontWeight: 800 }}>{fmt(price)}</span>
                      <button onClick={() => setOpenNoteId(openNoteId === product.id ? null : product.id)}
                        style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: cartNotes[product.id] ? TEAL : '#ccc', fontFamily: 'Almarai,sans-serif', fontWeight: 700, padding: 0, display: 'flex', alignItems: 'center', gap: 3 }}>
                        📝{cartNotes[product.id]
                          ? <span style={{ fontSize: 11, color: TEAL }}> ملاحظة ✓</span>
                          : <span style={{ fontSize: 11 }}> أضف ملاحظة</span>
                        }
                      </button>
                    </div>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                    <button onClick={() => onUpdate(product.id, qty - 1)} className="tq-btn-press"
                      style={{ width: 34, height: 34, borderRadius: '50%', border: `1.5px solid ${GREEN}`, background: 'var(--surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MinusIcon size={15} color={GREEN}/>
                    </button>
                    <span style={{ width: 26, textAlign: 'center', fontWeight: 900, fontSize: 16 }}>{qty}</span>
                    <button onClick={() => { if (product.stock > 0 && qty >= product.stock) return; onUpdate(product.id, qty + 1); }} className="tq-btn-press"
                      style={{ width: 34, height: 34, borderRadius: '50%', background: (product.stock > 0 && qty >= product.stock) ? '#ccc' : GREEN, border: 'none', cursor: (product.stock > 0 && qty >= product.stock) ? 'not-allowed' : 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PlusIcon size={15} color="#fff"/>
                    </button>
                  </div>
                </div>
                {openNoteId === product.id && (
                  <div style={{ marginTop: 8 }}>
                    <textarea
                      value={cartNotes[product.id] || ''} onChange={e => setCartNotes(prev => ({ ...prev, [product.id]: e.target.value }))}
                      placeholder="ملاحظة خاصة (مثال: بدون بصل، مقطّع شرائح...)" rows={2}
                      style={{ width: '100%', padding: '8px 10px', border: '1.5px solid #e0e0e0', borderRadius: 9, fontFamily: 'Almarai,sans-serif', fontSize: 12, resize: 'none', outline: 'none', color: DARK }}
                      onFocus={e => e.target.style.borderColor = TEAL} onBlur={e => e.target.style.borderColor = '#e0e0e0'}/>
                  </div>
                )}
              </div>
            );
          })}

          {/* AI tip */}
          {items.length > 0 && (aiTipLoading || aiTip) && (
            <div style={{ background: 'linear-gradient(135deg,#e3f2fd,#e8f5e9)', border: '1.5px solid #b2dfdb', borderRadius: 14, padding: '14px 16px' }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: TEAL, marginBottom: 8, display: 'flex', alignItems: 'center', gap: 6 }}>
                <BrainIcon size={15} color={TEAL}/>
                {aiTipLoading ? 'يحلل سلتك...' : `اقتراح ذكي — ${aiTip?.recipe}`}
              </div>
              {aiTipLoading ? (
                <div style={{ display: 'flex', gap: 5, padding: '4px 0' }}>
                  {[0, 1, 2].map(i => (
                    <div key={i} style={{ width: 7, height: 7, borderRadius: '50%', background: TEAL, opacity: 0.5, animation: `aiDot 1.2s ${i * 0.2}s ease-in-out infinite` }}/>
                  ))}
                </div>
              ) : aiTip && (
                <>
                  <div style={{ fontSize: 12, color: '#555', marginBottom: 10 }}>أضف هذه المنتجات لتكمل الوجبة:</div>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: 7 }}>
                    {aiTip.products.map(p => {
                      const eff = p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price;
                      return (
                        <div key={p.id} style={{ display: 'flex', alignItems: 'center', gap: 8, background: 'rgba(255,255,255,0.8)', borderRadius: 10, padding: '7px 10px' }}>
                          <span style={{ fontSize: 13, fontWeight: 700, color: '#333', flex: 1 }}>{p.name}</span>
                          <span style={{ fontSize: 12, fontWeight: 800, color: GREEN }}>₪{eff.toFixed(2)}</span>
                          <button onClick={() => onUpdate(p.id, (cart[p.id] || 0) + 1)}
                            style={{ background: cart[p.id] ? GREEN : TEAL, color: '#fff', border: 'none', borderRadius: 8, padding: '5px 12px', cursor: 'pointer', fontSize: 12, fontWeight: 800, fontFamily: 'Almarai,sans-serif', whiteSpace: 'nowrap', flexShrink: 0 }}>
                            {cart[p.id] ? `(${cart[p.id]}) +` : '+ أضف'}
                          </button>
                        </div>
                      );
                    })}
                    {aiTip.products.length > 1 && (
                      <button onClick={() => aiTip.products.forEach(p => onUpdate(p.id, (cart[p.id] || 0) + 1))}
                        style={{ width: '100%', marginTop: 2, background: `linear-gradient(135deg,${TEAL},${GREEN})`, color: '#fff', border: 'none', borderRadius: 10, padding: '8px', cursor: 'pointer', fontSize: 13, fontWeight: 800, fontFamily: 'Almarai,sans-serif' }}>
                        🛒 أضف الكل للسلة
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        {items.length > 0 && (
          <div style={{ padding: '16px 20px', borderTop: '1px solid var(--border)' }}>
            {/* Free delivery progress */}
            {(() => {
              const remaining = Math.max(0, FREE_DELIVERY_MIN - finalTotal);
              const pct = Math.min(100, (finalTotal / FREE_DELIVERY_MIN) * 100);
              return remaining > 0 ? (
                <div style={{ marginBottom: 12, background: '#f8fafb', borderRadius: 12, padding: '10px 14px', border: '1px solid #e8ecf0' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, fontWeight: 700, color: '#666', marginBottom: 7 }}>
                    <span>🚚 أضف <span style={{ color: GREEN, fontWeight: 900 }}>{fmt(remaining)}</span> للتوصيل المجاني</span>
                    <span style={{ color: GREEN }}>{Math.round(pct)}%</span>
                  </div>
                  <div style={{ height: 6, background: '#e0e0e0', borderRadius: 3, overflow: 'hidden' }}>
                    <div style={{ height: '100%', background: `linear-gradient(90deg,${GREEN},${TEAL})`, borderRadius: 3, width: `${pct}%`, transition: 'width 0.5s ease' }}/>
                  </div>
                </div>
              ) : (
                <div style={{ marginBottom: 12, background: '#e8f5e9', borderRadius: 12, padding: '10px 14px', border: '1px solid #a5d6a7', display: 'flex', alignItems: 'center', gap: 8 }}>
                  <span style={{ fontSize: 18 }}>🎉</span>
                  <span style={{ fontSize: 13, fontWeight: 800, color: '#2e7d32' }}>حصلت على توصيل مجاني!</span>
                </div>
              );
            })()}

            {/* Free gift */}
            {freeGiftConfig?.enabled && freeGiftConfig?.productId && (() => {
              const giftProd = products.find(p => p.id === freeGiftConfig.productId);
              if (!giftProd) return null;
              const eligible  = finalTotal >= freeGiftConfig.minOrder;
              const remaining = freeGiftConfig.minOrder - finalTotal;
              return eligible ? (
                <div style={{ marginBottom: 12, background: 'linear-gradient(135deg,#fff8e1,#fff3cd)', border: '1.5px solid #f9a825', borderRadius: 14, padding: '12px 14px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span style={{ fontSize: 20 }}>🎁</span>
                    <div>
                      <div style={{ fontSize: 13, fontWeight: 900, color: '#e65100' }}>تهانينا! أنت مؤهل لهدية مجانية</div>
                      <div style={{ fontSize: 12, color: '#bf360c', marginTop: 1 }}>{giftProd.name}</div>
                    </div>
                  </div>
                  {!giftAdded ? (
                    <button onClick={() => setGiftAdded(true)}
                      style={{ width: '100%', background: '#f57f17', color: '#fff', border: 'none', borderRadius: 10, padding: '8px 0', fontFamily: 'Almarai,sans-serif', fontSize: 13, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6 }}>
                      <GiftIcon size={15} color="#fff"/> أضف هديتك المجانية
                    </button>
                  ) : (
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, background: '#fff', borderRadius: 10, padding: '7px 12px', fontSize: 13, fontWeight: 700, color: '#2e7d32' }}>
                      <CheckIcon size={14} color="#27ae60"/> تمت إضافة الهدية إلى طلبك!
                    </div>
                  )}
                </div>
              ) : (
                <div style={{ marginBottom: 12, background: '#fffde7', border: '1px dashed #f9a825', borderRadius: 12, padding: '9px 13px' }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: '#f57f17', display: 'flex', alignItems: 'center', gap: 6 }}>
                    <GiftIcon size={13} color="#f57f17"/>
                    أضف <strong style={{ color: '#e65100' }}>{fmt(remaining)}</strong> أخرى للحصول على <strong>{giftProd.name}</strong> مجاناً!
                  </div>
                </div>
              );
            })()}

            {/* Savings */}
            {savings > 0 && (
              <div style={{ marginBottom: 12, background: '#e8f5e9', borderRadius: 12, padding: '10px 14px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, fontWeight: 700, color: '#2e7d32', marginBottom: 6 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 5 }}><PercentIcon size={13} color="#27ae60"/> وفّرت اليوم</span>
                  <span style={{ fontSize: 15, color: '#27ae60' }}>{fmt(savings)}</span>
                </div>
                <div style={{ height: 6, background: '#c8e6c9', borderRadius: 3, overflow: 'hidden' }}>
                  <div style={{ height: '100%', background: 'linear-gradient(90deg,#27ae60,#66bb6a)', borderRadius: 3, width: `${Math.min((savings / totalOriginal) * 300, 100)}%`, transition: 'width 0.5s ease' }}/>
                </div>
              </div>
            )}

            {/* Coupon */}
            <div style={{ marginBottom: 12 }}>
              {appliedCoupon ? (
                <div style={{ background: '#e8f5e9', borderRadius: 10, padding: '8px 12px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 13, fontWeight: 700, color: '#2e7d32' }}>🎟 {appliedCoupon.label}</span>
                  <button onClick={onRemoveCoupon} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 20, lineHeight: 1, color: '#e74c3c', padding: '0 2px' }}>×</button>
                </div>
              ) : (
                <div style={{ display: 'flex', gap: 7 }}>
                  <input value={couponInput} onChange={e => { setCouponInput(e.target.value); setCouponError(''); }}
                    onKeyDown={e => e.key === 'Enter' && applyCoupon()}
                    placeholder="كود الخصم"
                    style={{ flex: 1, padding: '8px 12px', border: `2px solid ${couponError ? '#e74c3c' : '#e0e0e0'}`, borderRadius: 9, fontFamily: 'Almarai,sans-serif', fontSize: 13, outline: 'none' }}/>
                  <button onClick={applyCoupon} style={{ background: GREEN, color: '#fff', border: 'none', borderRadius: 9, padding: '8px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 13, fontWeight: 700 }}>تطبيق</button>
                </div>
              )}
              {couponError && <p style={{ fontSize: 12, color: '#e74c3c', marginTop: 4, marginBottom: 0 }}>{couponError}</p>}
            </div>

            {couponDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13, color: '#e74c3c', fontWeight: 700 }}>
                <span>خصم الكوبون</span><span>-{fmt(couponDiscount)}</span>
              </div>
            )}

            {/* Loyalty */}
            {loyaltyPoints > 0 && (
              <div style={{ marginBottom: 10, background: '#fffde7', borderRadius: 10, padding: '10px 13px', border: '1px solid #f9e44a' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: useLoyalty && loyaltyDiscount > 0 ? 5 : 0 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, color: '#e67e22' }}>
                    <GiftIcon size={14} color="#e67e22"/> نقاط الولاء ({loyaltyPoints.toLocaleString('ar-EG')})
                  </div>
                  <button onClick={() => setUseLoyalty(u => !u)}
                    style={{ position: 'relative', width: 40, height: 22, background: useLoyalty ? '#f39c12' : '#ccc', border: 'none', borderRadius: 11, cursor: 'pointer', transition: 'background 0.25s', flexShrink: 0 }}>
                    <span style={{ position: 'absolute', top: 3, width: 16, height: 16, borderRadius: '50%', background: '#fff', transition: 'all 0.25s', ...(useLoyalty ? { left: 3 } : { right: 3 }) }}/>
                  </button>
                </div>
                {useLoyalty && loyaltyDiscount > 0 && <div style={{ fontSize: 12, color: '#27ae60', fontWeight: 700 }}>خصم {fmt(loyaltyDiscount)} — 1 نقطة = 1₪</div>}
                {useLoyalty && loyaltyDiscount === 0 && <div style={{ fontSize: 12, color: '#aaa', fontWeight: 600 }}>لا يمكن تطبيق النقاط (أقل من الحد الأدنى)</div>}
              </div>
            )}
            {loyaltyDiscount > 0 && (
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 6, fontSize: 13, color: '#f39c12', fontWeight: 700 }}>
                <span>🎁 خصم نقاط الولاء</span><span>-{fmt(loyaltyDiscount)}</span>
              </div>
            )}

            {/* Total */}
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 14, fontSize: 15, fontWeight: 800, color: DARK }}>
              <span>الإجمالي</span><span style={{ color: GREEN, fontSize: 18 }}>{fmt(finalTotal)}</span>
            </div>

            {/* WhatsApp */}
            {waNumber && items.length > 0 && (
              <a href={`https://wa.me/${waNumber.replace(/\D/g, '')}?text=${encodeURIComponent(`🛒 طلبي من Top Quality Super Market:\n\n${items.map(({ product, qty }) => { const p = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price; return `• ${product.name} ×${qty} — ${fmt(p * qty)}`; }).join('\n')}\n\n💰 الإجمالي: ${fmt(finalTotal)}\n\nأريد تأكيد هذا الطلب`)}`}
                target="_blank" rel="noopener noreferrer"
                style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, background: '#e8f5e9', border: '1.5px solid #a5d6a7', borderRadius: 12, padding: '10px 14px', textDecoration: 'none', fontFamily: 'Almarai,sans-serif', fontSize: 13, fontWeight: 700, color: '#2e7d32', marginBottom: 10 }}>
                <WhatsAppIcon size={16} fill="#25D366"/> أرسل طلبك عبر واتساب
              </a>
            )}

            {/* Guest warning */}
            {isGuest && (
              <div style={{ background: '#fff8e1', border: '1.5px solid #ffd54f', borderRadius: 12, padding: '11px 14px', marginBottom: 10, fontSize: 13, color: '#e65100', fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
                🔐 سجّل دخولك لإتمام الطلب والاستمتاع بنقاط الولاء
              </div>
            )}

            {/* Checkout button */}
            <button
              onClick={storeOpen && !isGuest ? () => setShowCheckout(true) : isGuest ? () => onCheckout() : undefined}
              style={{ width: '100%', padding: '13px', background: isGuest ? 'linear-gradient(135deg,#f97316,#f59e0b)' : storeOpen ? 'linear-gradient(135deg,#96cb3f,#7fb82e)' : '#ccc', color: '#fff', border: 'none', borderRadius: 13, fontFamily: 'Almarai,sans-serif', fontSize: 15, fontWeight: 800, cursor: (storeOpen || isGuest) ? 'pointer' : 'not-allowed', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: storeOpen && !isGuest ? '0 4px 16px rgba(150,203,63,0.4)' : isGuest ? '0 4px 16px rgba(249,115,22,0.35)' : 'none' }}>
              {isGuest
                ? <><UserIcon size={18} color="#fff"/> سجّل الدخول للطلب</>
                : storeOpen
                  ? <><ShoppingBagIcon size={18} color="#fff"/> إتمام الطلب</>
                  : <><LockIcon size={18} color="#fff"/> المتجر مغلق</>
              }
            </button>

            {showCheckout && (
              <CheckoutModal
                cart={cart} products={products}
                appliedCoupon={appliedCoupon} userProfile={userProfile || {}}
                onConfirm={data => {
                  onCheckout({ ...data, loyaltyUsed: loyaltyDiscount, cartNotes });
                  setShowCheckout(false);
                  setUseLoyalty(false);
                  setCartNotes({});
                }}
                onClose={() => setShowCheckout(false)}
              />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
