import React, { useState } from 'react';
import type { Product, Coupon, UserProfile } from '@/types';
import { TEAL, GREEN, DARK, DEFAULT_DELIVERY_SLOTS, PAYMENT_METHODS, BULK_DEALS } from '@/lib/constants';
import { fmt, lsGet } from '@/lib/formatters';
import { XIcon, CheckIcon } from '@/components/ui/icons';

interface CheckoutModalProps {
  cart: Record<number, number>;
  products: Product[];
  appliedCoupon: (Coupon & { code: string }) | null;
  userProfile: UserProfile;
  onConfirm: (data: { address: string; phone: string; notes: string; slot: string; payment: string }) => void;
  onClose: () => void;
}

export function CheckoutModal({ cart, products, appliedCoupon, userProfile, onConfirm, onClose }: CheckoutModalProps) {
  const DELIVERY_SLOTS = lsGet('tq_delivery_slots', DEFAULT_DELIVERY_SLOTS);
  const MIN_ORDER      = lsGet('tq_min_order', 0);

  const [step,       setStep]       = useState(1);
  const [address,    setAddress]    = useState(userProfile?.address || '');
  const [phone,      setPhone]      = useState(userProfile?.phone   || '');
  const [notes,      setNotes]      = useState('');
  const [fieldError, setFieldError] = useState('');
  const [slot,       setSlot]       = useState(DELIVERY_SLOTS[0]?.id || 'asap');
  const [payment,    setPayment]    = useState('cash');

  const items = Object.entries(cart)
    .map(([id, qty]) => ({ product: products.find(p => p.id === Number(id)), qty }))
    .filter((x): x is { product: Product; qty: number } => !!x.product);

  const subtotal = items.reduce((s, { product, qty }) => {
    const unitPrice = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
    const deal = BULK_DEALS.find(d => d.productId === product.id && d.bundlePrice);
    if (deal && qty >= deal.minQty) {
      const bundles   = Math.floor(qty / deal.minQty);
      const remainder = qty % deal.minQty;
      return s + (bundles * (deal.bundlePrice ?? 0)) + (remainder * unitPrice);
    }
    return s + unitPrice * qty;
  }, 0);

  const couponD = appliedCoupon
    ? (appliedCoupon.isPercent ? subtotal * appliedCoupon.value / 100 : Math.min(appliedCoupon.value, subtotal))
    : 0;
  const total = Math.max(0, subtotal - couponD);

  const STEP_LABELS = ['التوصيل', 'الموعد', 'الدفع'];

  const inputStyle: React.CSSProperties = {
    width: '100%', padding: '11px 14px', border: '2px solid #eef0f2', borderRadius: 11,
    fontFamily: 'Almarai,sans-serif', fontSize: 14, outline: 'none', transition: 'border-color 0.2s',
    boxSizing: 'border-box',
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--surface)', borderRadius: 22, width: 460, maxWidth: '100%', maxHeight: '92vh', overflow: 'hidden', display: 'flex', flexDirection: 'column', boxShadow: '0 24px 64px rgba(0,0,0,0.24)', animation: 'aiSlideUp 0.28s ease' }}>

        {/* Header */}
        <div style={{ background: `linear-gradient(135deg,${GREEN},${TEAL})`, padding: '18px 22px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div>
            <div style={{ color: '#fff', fontWeight: 900, fontSize: 17 }}>إتمام الطلب</div>
            <div style={{ color: 'rgba(255,255,255,0.72)', fontSize: 12, marginTop: 2 }}>خطوة {step} من {STEP_LABELS.length}</div>
          </div>
          <button onClick={onClose} aria-label="إغلاق" style={{ background: 'rgba(255,255,255,0.18)', border: 'none', borderRadius: '50%', width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <XIcon size={17} color="#fff"/>
          </button>
        </div>

        {/* Step indicators */}
        <div style={{ padding: '16px 22px 4px', display: 'flex', alignItems: 'center' }}>
          {STEP_LABELS.map((s, i) => (
            <React.Fragment key={i}>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 3 }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: i + 1 <= step ? 'linear-gradient(135deg,#08a6cb,#0b8aaa)' : '#e0e0e0', color: i + 1 <= step ? '#fff' : '#aaa', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 900, fontSize: 12, transition: 'all 0.3s', boxShadow: i + 1 <= step ? '0 2px 8px rgba(8,166,203,0.4)' : 'none' }}>
                  {i + 1 < step ? <CheckIcon size={13} color="#fff"/> : <span style={{ fontSize: 12 }}>{i + 1}</span>}
                </div>
                <div style={{ fontSize: 11, color: i + 1 <= step ? TEAL : '#bbb', fontWeight: i + 1 === step ? 700 : 400 }}>{s}</div>
              </div>
              {i < STEP_LABELS.length - 1 && (
                <div style={{ flex: 1, height: 2, background: i + 1 < step ? `linear-gradient(90deg,${TEAL},${GREEN})` : '#e0e0e0', margin: '0 6px 16px', transition: 'background 0.3s', borderRadius: 2 }}/>
              )}
            </React.Fragment>
          ))}
        </div>

        {/* Body */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '16px 22px' }}>
          {step === 1 && (
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 14 }}>📍 معلومات التوصيل</h3>
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#666', display: 'block', marginBottom: 5 }}>العنوان الكامل *</label>
                <input value={address} onChange={e => setAddress(e.target.value)} placeholder="الحي، الشارع، رقم المنزل"
                  style={inputStyle} onFocus={e => e.target.style.borderColor = GREEN} onBlur={e => e.target.style.borderColor = '#eef0f2'}/>
              </div>
              <div style={{ marginBottom: 12 }}>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#666', display: 'block', marginBottom: 5 }}>رقم الهاتف</label>
                <input value={phone} onChange={e => setPhone(e.target.value)} placeholder="05X-XXXXXXX" dir="ltr"
                  style={inputStyle} onFocus={e => e.target.style.borderColor = GREEN} onBlur={e => e.target.style.borderColor = '#eef0f2'}/>
              </div>
              <div>
                <label style={{ fontSize: 12, fontWeight: 700, color: '#666', display: 'block', marginBottom: 5 }}>ملاحظات (اختياري)</label>
                <textarea value={notes} onChange={e => setNotes(e.target.value)} placeholder="مثال: اتصل عند الوصول، الطابق الثاني..." rows={3}
                  style={{ ...inputStyle, resize: 'none' }} onFocus={e => e.target.style.borderColor = GREEN} onBlur={e => e.target.style.borderColor = '#eef0f2'}/>
              </div>
            </div>
          )}
          {step === 2 && (
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 14 }}>🕐 موعد التوصيل</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
                {DELIVERY_SLOTS.map((s: { id: string; label: string; sub: string; icon: string }) => (
                  <button key={s.id} onClick={() => setSlot(s.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 16px', background: slot === s.id ? `${TEAL}14` : 'var(--surface2)', border: `2px solid ${slot === s.id ? TEAL : 'transparent'}`, borderRadius: 14, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', textAlign: 'right', transition: 'all 0.15s' }}>
                    <span style={{ fontSize: 22 }}>{s.icon}</span>
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: 700, fontSize: 14, color: slot === s.id ? TEAL : DARK }}>{s.label}</div>
                      <div style={{ fontSize: 12, color: '#aaa', marginTop: 2 }}>{s.sub}</div>
                    </div>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${slot === s.id ? TEAL : '#ddd'}`, background: slot === s.id ? TEAL : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                      {slot === s.id && <CheckIcon size={12} color="#fff"/>}
                    </div>
                  </button>
                ))}
              </div>
            </div>
          )}
          {step === 3 && (
            <div>
              <h3 style={{ fontSize: 15, fontWeight: 800, color: DARK, marginBottom: 14 }}>💳 طريقة الدفع</h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 10, marginBottom: 18 }}>
                {PAYMENT_METHODS.map(m => (
                  <button key={m.id} onClick={() => setPayment(m.id)}
                    style={{ display: 'flex', alignItems: 'center', gap: 14, padding: '13px 16px', background: payment === m.id ? `${GREEN}14` : 'var(--surface2)', border: `2px solid ${payment === m.id ? GREEN : 'transparent'}`, borderRadius: 14, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', textAlign: 'right', transition: 'all 0.15s', boxShadow: payment === m.id ? '0 2px 10px rgba(150,203,63,0.2)' : 'none' }}>
                    <span style={{ fontSize: 22 }}>{m.icon}</span>
                    <div style={{ flex: 1, fontWeight: 700, fontSize: 14, color: payment === m.id ? GREEN : DARK }}>{m.label}</div>
                    <div style={{ width: 20, height: 20, borderRadius: '50%', border: `2px solid ${payment === m.id ? GREEN : '#ddd'}`, background: payment === m.id ? `linear-gradient(135deg,${GREEN},#7fb82e)` : 'transparent', display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.2s' }}>
                      {payment === m.id && <CheckIcon size={12} color="#fff"/>}
                    </div>
                  </button>
                ))}
              </div>
              <div style={{ background: '#f8fafb', borderRadius: 14, padding: 16 }}>
                <div style={{ fontWeight: 800, fontSize: 14, color: DARK, marginBottom: 12 }}>ملخص الطلب</div>
                {items.map(({ product, qty }) => {
                  const p = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
                  return (
                    <div key={product.id} style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#666', marginBottom: 5 }}>
                      <span>{product.name} ×{qty}</span><span>{fmt(p * qty)}</span>
                    </div>
                  );
                })}
                <div style={{ borderTop: '1px solid #eee', marginTop: 8, paddingTop: 8 }}>
                  {couponD > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, color: '#27ae60', marginBottom: 4 }}>
                      <span>خصم الكوبون</span><span>-{fmt(couponD)}</span>
                    </div>
                  )}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 16, fontWeight: 900 }}>
                    <span style={{ color: DARK }}>الإجمالي</span><span style={{ color: GREEN }}>{fmt(total)}</span>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Error */}
        {fieldError && (
          <div style={{ margin: '0 22px 4px', padding: '9px 14px', background: '#fef2f2', border: '1px solid #fecaca', borderRadius: 10, color: '#dc2626', fontSize: 13, fontWeight: 600 }}>
            ⚠️ {fieldError}
          </div>
        )}

        {/* Footer buttons */}
        <div style={{ padding: '14px 22px 18px', borderTop: '1px solid var(--border)', display: 'flex', gap: 10 }}>
          {step > 1 && (
            <button onClick={() => setStep(s => s - 1)}
              style={{ flex: 1, padding: '12px', background: 'var(--surface2)', border: '1px solid var(--border)', borderRadius: 12, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 14, fontWeight: 700, color: 'var(--text2)' }}>
              رجوع
            </button>
          )}
          <button
            onClick={() => {
              setFieldError('');
              if (step === 1) {
                if (MIN_ORDER > 0 && total < MIN_ORDER) { setFieldError(`الحد الأدنى للطلب ₪${MIN_ORDER} — أضف منتجات بقيمة ₪${(MIN_ORDER - total).toFixed(2)} إضافية`); return; }
                if (!address.trim() || address.trim().length < 8) { setFieldError('الرجاء إدخال عنوان كامل (8 أحرف على الأقل)'); return; }
                if (phone && !/^[\d+\-]{7,15}$/.test(phone.replace(/\s/g, ''))) { setFieldError('رقم الهاتف غير صحيح'); return; }
              }
              if (step < 3) { setStep(s => s + 1); return; }
              onConfirm({ address: address.trim(), phone: phone.trim(), notes: notes.trim(), slot, payment });
            }}
            style={{ flex: 2, padding: '12px', background: `linear-gradient(135deg,${GREEN},#6fa832)`, color: '#fff', border: 'none', borderRadius: 12, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8, boxShadow: '0 4px 14px rgba(140,198,63,0.35)' }}>
            {step < 3 ? 'التالي ←' : <><CheckIcon size={17} color="#fff"/> تأكيد الطلب</>}
          </button>
        </div>
      </div>
    </div>
  );
}
