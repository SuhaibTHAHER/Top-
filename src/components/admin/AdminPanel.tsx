import React, { useState, useMemo } from 'react';
import type { Product, Order, Coupon, FreeGiftConfig } from '@/types';
import { supabase } from '@/lib/supabase';
import { TEAL, GREEN, DARK, ORDER_STATUSES } from '@/lib/constants';
import { fmt, fmtDate, fmtTime } from '@/lib/formatters';
import {
  XIcon, CheckIcon, SettingsIcon, PackageIcon, BarChartIcon,
  SearchIcon,
} from '@/components/ui/icons';

interface AdminPanelProps {
  products: Product[];
  setProducts: React.Dispatch<React.SetStateAction<Product[]>>;
  storeOpen: boolean;
  setStoreOpen: React.Dispatch<React.SetStateAction<boolean>>;
  onExit: () => void;
  orders: Order[];
  setOrders: React.Dispatch<React.SetStateAction<Order[]>>;
  waNumber: string;
  setWaNumber: React.Dispatch<React.SetStateAction<string>>;
  coupons: Record<string, Coupon>;
  setCoupons: React.Dispatch<React.SetStateAction<Record<string, Coupon>>>;
  announcement: string;
  setAnnouncement: React.Dispatch<React.SetStateAction<string>>;
  freeGiftConfig: FreeGiftConfig;
  setFreeGiftConfig: React.Dispatch<React.SetStateAction<FreeGiftConfig>>;
  sendBroadcast: (msg: string) => Promise<void>;
}

type Tab = 'orders' | 'products' | 'settings';

export function AdminPanel({
  products, setProducts: _setProducts, storeOpen, setStoreOpen, onExit,
  orders, setOrders, waNumber, setWaNumber,
  coupons: _coupons, setCoupons: _setCoupons, announcement, setAnnouncement,
  freeGiftConfig: _freeGiftConfig, setFreeGiftConfig: _setFreeGiftConfig, sendBroadcast,
}: AdminPanelProps) {
  // Reserved for future product/coupon/gift editing features
  void _setProducts; void _coupons; void _setCoupons; void _freeGiftConfig; void _setFreeGiftConfig;
  const [tab, setTab] = useState<Tab>('orders');
  const [search, setSearch] = useState('');
  const [broadcastMsg, setBroadcastMsg] = useState('');

  const filteredOrders = useMemo(() => {
    if (!search) return orders;
    const q = search.toLowerCase();
    return orders.filter(o =>
      o.user_name?.toLowerCase().includes(q) ||
      String(o.id).includes(q) ||
      o.status?.includes(q)
    );
  }, [orders, search]);

  const updateOrderStatus = async (orderId: number | string, status: string) => {
    const { error } = await supabase.from('orders').update({ status }).eq('id', orderId);
    if (!error) setOrders(prev => prev.map(o => o.id === orderId ? { ...o, status: status as Order['status'] } : o));
  };

  const stats = useMemo(() => ({
    total: orders.length,
    pending: orders.filter(o => o.status === 'pending').length,
    revenue: orders.filter(o => o.status !== 'cancelled').reduce((s, o) => s + Number(o.total), 0),
  }), [orders]);

  const TABS: { key: Tab; label: string; icon: React.ReactNode }[] = [
    { key: 'orders',   label: 'الطلبات',  icon: <PackageIcon size={16} color={tab === 'orders' ? '#fff' : '#9ca3af'}/> },
    { key: 'products', label: 'المنتجات', icon: <BarChartIcon size={16} color={tab === 'products' ? '#fff' : '#9ca3af'}/> },
    { key: 'settings', label: 'الإعدادات', icon: <SettingsIcon size={16} color={tab === 'settings' ? '#fff' : '#9ca3af'}/> },
  ];

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'Almarai,sans-serif', direction: 'rtl' }}>
      {/* Header */}
      <div style={{ background: `linear-gradient(135deg,${TEAL},#0b7d96)`, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', position: 'sticky', top: 0, zIndex: 100 }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
          <SettingsIcon size={22} color="#fff"/>
          <div>
            <div style={{ color: '#fff', fontWeight: 900, fontSize: 18, fontFamily: "'Cairo',sans-serif" }}>لوحة الإدارة</div>
            <div style={{ color: 'rgba(255,255,255,0.7)', fontSize: 12 }}>{stats.total} طلب · {fmt(stats.revenue)} إيرادات</div>
          </div>
        </div>
        <button onClick={onExit} aria-label="العودة للمتجر" style={{ background: 'rgba(255,255,255,0.18)', border: 'none', borderRadius: '50%', width: 36, height: 36, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <XIcon size={18} color="#fff"/>
        </button>
      </div>

      {/* Tabs */}
      <div style={{ display: 'flex', gap: 6, padding: '14px 16px 0', overflowX: 'auto' }}>
        {TABS.map(t => (
          <button key={t.key} onClick={() => setTab(t.key)}
            style={{ display: 'flex', alignItems: 'center', gap: 6, padding: '10px 18px', background: tab === t.key ? `linear-gradient(135deg,${TEAL},#0b7d96)` : 'var(--surface)', border: tab === t.key ? 'none' : '1px solid var(--border)', borderRadius: 10, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 13, fontWeight: 700, color: tab === t.key ? '#fff' : 'var(--text2)', transition: 'all 0.2s', flexShrink: 0, boxShadow: tab === t.key ? '0 3px 10px rgba(8,166,203,0.35)' : 'none' }}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '16px 16px 80px' }}>
        {/* ── Orders Tab ── */}
        {tab === 'orders' && (
          <div>
            <div style={{ display: 'flex', gap: 10, marginBottom: 16, flexWrap: 'wrap' }}>
              <div style={{ flex: 1, minWidth: 200, position: 'relative' }}>
                <SearchIcon size={14} color="#9ca3af" />
                <input value={search} onChange={e => setSearch(e.target.value)} placeholder="ابحث في الطلبات..."
                  style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 13, outline: 'none', background: 'var(--surface)' }}/>
              </div>
              {/* Stats cards */}
              {[
                { label: 'بانتظار', value: stats.pending, color: '#f39c12', bg: '#fef9e7' },
                { label: 'إجمالي', value: stats.total, color: TEAL, bg: '#e3f2fd' },
                { label: 'إيرادات', value: fmt(stats.revenue), color: GREEN, bg: '#e8f5e9' },
              ].map(s => (
                <div key={s.label} style={{ background: s.bg, borderRadius: 12, padding: '10px 16px', minWidth: 100, textAlign: 'center' }}>
                  <div style={{ fontSize: 20, fontWeight: 900, color: s.color }}>{s.value}</div>
                  <div style={{ fontSize: 11, color: '#888', fontWeight: 600 }}>{s.label}</div>
                </div>
              ))}
            </div>

            {filteredOrders.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '60px 20px', color: '#bbb' }}>
                <PackageIcon size={48} color="#ddd"/>
                <p style={{ fontWeight: 700, marginTop: 12 }}>لا توجد طلبات</p>
              </div>
            ) : filteredOrders.map(order => {
              const st = ORDER_STATUSES[order.status] || ORDER_STATUSES.pending;
              return (
                <div key={order.id} style={{ background: 'var(--surface)', borderRadius: 14, padding: 16, marginBottom: 12, boxShadow: '0 2px 8px rgba(0,0,0,0.06)', border: order.status === 'pending' ? '2px solid #f39c12' : '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10, flexWrap: 'wrap', gap: 8 }}>
                    <div>
                      <span style={{ fontWeight: 900, fontSize: 15, color: TEAL }}>#{String(order.id).slice(-5)}</span>
                      <span style={{ fontSize: 12, color: '#aaa', marginRight: 8 }}>{fmtDate(order.created_at)} {fmtTime(order.created_at)}</span>
                    </div>
                    <span style={{ background: st.bg, color: st.color, borderRadius: 8, padding: '4px 12px', fontSize: 12, fontWeight: 800 }}>{st.label}</span>
                  </div>
                  <div style={{ fontSize: 13, color: 'var(--text2)', marginBottom: 8 }}>
                    👤 {order.user_name || 'عميل'} · 📞 {order.user_phone || '—'}
                  </div>
                  <div style={{ fontSize: 12, color: '#888', marginBottom: 8 }}>
                    {order.items?.map((item, i) => (
                      <span key={i}>{item.name} ×{item.qty}{i < order.items.length - 1 ? ' · ' : ''}</span>
                    ))}
                  </div>
                  {order.notes && <div style={{ fontSize: 12, color: '#f97316', marginBottom: 8 }}>📝 {order.notes}</div>}
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: 8 }}>
                    <span style={{ fontWeight: 900, fontSize: 16, color: GREEN }}>{fmt(Number(order.total))}</span>
                    <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                      {order.status === 'pending' && (
                        <button onClick={() => updateOrderStatus(order.id, 'confirmed')}
                          style={{ background: GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 4 }}>
                          <CheckIcon size={12} color="#fff"/> تأكيد
                        </button>
                      )}
                      {order.status === 'confirmed' && (
                        <button onClick={() => updateOrderStatus(order.id, 'preparing')}
                          style={{ background: '#3498db', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700 }}>
                          قيد التحضير
                        </button>
                      )}
                      {order.status === 'preparing' && (
                        <button onClick={() => updateOrderStatus(order.id, 'delivering')}
                          style={{ background: '#8e44ad', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700 }}>
                          في الطريق 🚚
                        </button>
                      )}
                      {order.status === 'delivering' && (
                        <button onClick={() => updateOrderStatus(order.id, 'delivered')}
                          style={{ background: '#27ae60', color: '#fff', border: 'none', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700 }}>
                          تم التوصيل ✅
                        </button>
                      )}
                      {order.status !== 'cancelled' && order.status !== 'delivered' && (
                        <button onClick={() => updateOrderStatus(order.id, 'cancelled')}
                          style={{ background: '#fef2f2', color: '#e74c3c', border: '1px solid #fca5a5', borderRadius: 8, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700 }}>
                          إلغاء
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        {/* ── Products Tab ── */}
        {tab === 'products' && (
          <div>
            <p style={{ fontSize: 14, color: '#888', marginBottom: 16 }}>إدارة المنتجات ({products.length} منتج)</p>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill,minmax(280px,1fr))', gap: 12 }}>
              {products.map(p => (
                <div key={p.id} style={{ background: 'var(--surface)', borderRadius: 12, padding: 14, border: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: 12 }}>
                  {p.image ? (
                    <img src={p.image} alt={p.name} style={{ width: 48, height: 48, borderRadius: 8, objectFit: 'cover' }}/>
                  ) : (
                    <div style={{ width: 48, height: 48, borderRadius: 8, background: '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 20 }}>📦</div>
                  )}
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 700, fontSize: 14 }}>{p.name}</div>
                    <div style={{ fontSize: 12, color: '#888' }}>{fmt(p.price)} · مخزون: {p.stock}{p.discount > 0 ? ` · خصم ${p.discount}%` : ''}</div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* ── Settings Tab ── */}
        {tab === 'settings' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
            {/* Store toggle */}
            <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 18, border: '1px solid var(--border)' }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 10 }}>
                <span style={{ fontWeight: 800, fontSize: 15, color: DARK }}>حالة المتجر</span>
                <button onClick={() => setStoreOpen(v => !v)}
                  style={{ position: 'relative', width: 50, height: 26, background: storeOpen ? GREEN : '#ccc', border: 'none', borderRadius: 13, cursor: 'pointer', transition: 'background 0.25s' }}>
                  <span style={{ position: 'absolute', top: 3, width: 20, height: 20, borderRadius: '50%', background: '#fff', transition: 'all 0.25s', ...(storeOpen ? { left: 3 } : { right: 3 }) }}/>
                </button>
              </div>
              <div style={{ fontSize: 13, color: storeOpen ? GREEN : '#e74c3c', fontWeight: 700 }}>
                {storeOpen ? '🟢 المتجر مفتوح' : '🔴 المتجر مغلق'}
              </div>
            </div>

            {/* WhatsApp */}
            <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 18, border: '1px solid var(--border)' }}>
              <label style={{ fontWeight: 800, fontSize: 15, color: DARK, display: 'block', marginBottom: 8 }}>رقم واتساب التواصل</label>
              <input value={waNumber} onChange={e => setWaNumber(e.target.value)} placeholder="+970599123456" dir="ltr"
                style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}/>
            </div>

            {/* Announcement */}
            <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 18, border: '1px solid var(--border)' }}>
              <label style={{ fontWeight: 800, fontSize: 15, color: DARK, display: 'block', marginBottom: 8 }}>شريط الإعلان</label>
              <input value={announcement} onChange={e => setAnnouncement(e.target.value)} placeholder="اكتب إعلاناً يظهر أعلى المتجر..."
                style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}/>
            </div>

            {/* Broadcast */}
            <div style={{ background: 'var(--surface)', borderRadius: 14, padding: 18, border: '1px solid var(--border)' }}>
              <label style={{ fontWeight: 800, fontSize: 15, color: DARK, display: 'block', marginBottom: 8 }}>إشعار جماعي</label>
              <div style={{ display: 'flex', gap: 8 }}>
                <input value={broadcastMsg} onChange={e => setBroadcastMsg(e.target.value)} placeholder="اكتب إشعاراً يصل لجميع المستخدمين..."
                  style={{ flex: 1, padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 14, outline: 'none' }}/>
                <button onClick={() => { if (broadcastMsg.trim()) { sendBroadcast(broadcastMsg.trim()); setBroadcastMsg(''); } }}
                  style={{ background: TEAL, color: '#fff', border: 'none', borderRadius: 10, padding: '10px 18px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 13, fontWeight: 700, whiteSpace: 'nowrap' }}>
                  إرسال 📢
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
