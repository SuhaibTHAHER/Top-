import React, { useState, useEffect, useMemo, useCallback, useRef, memo } from 'react';
import { supabase } from '@/lib/supabase';
import type { Product, Order, CurrentUser, Coupon, Filters, FreeGiftConfig, UserProfile } from '@/types';
import {
  TEAL, GREEN, DARK, CATEGORIES, DEFAULT_COUPONS,
  CAT_BG, CAT_IC, ORDER_STATUSES,
} from '@/lib/constants';
import { fmt, fmtDate, lsGet, lsSet, normalizeAr } from '@/lib/formatters';
import { useLsWrite } from '@/hooks/useLocalStorage';
import { ProductCard } from '@/components/product/ProductCard';
import { Toast } from '@/components/ui/Toast';
import { CartDrawer } from '@/components/cart/CartDrawer';
import { AdminPanel } from '@/components/admin/AdminPanel';
import {
  CartIcon, HeartIcon, SearchIcon, SettingsIcon, BotIcon,
  XIcon, BellIcon, StarIcon, WhatsAppIcon, ListCheckIcon,
  UserIcon, SlidersIcon, GridIcon,
  ListIcon, MoonIcon, SunIcon, ClockIcon,
  ArrowUpIcon, MicIcon, PlusIcon, MinusIcon, ScaleIcon,
  PackageIcon,
} from '@/components/ui/icons';
import { CAT_ICONS } from '@/components/ui/icons';

/* ═══════════════════════════════════════════════════════════════════════════
   Sub-components (small, co-located with ShopApp)
   ═══════════════════════════════════════════════════════════════════════════ */

// ── CategoryPill ─────────────────────────────────────────────────────────────
const CategoryPill = memo(function CategoryPill({ cat, active, onSelect }: {
  cat: { id: string; name: string; bg: string };
  active: boolean;
  onSelect: (id: string) => void;
}) {
  const CatIco = CAT_ICONS[cat.id as keyof typeof CAT_ICONS];
  return (
    <button onClick={() => onSelect(cat.id)}
      style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 4, padding: '8px 14px', background: active ? `linear-gradient(135deg,${TEAL},#0891b2)` : 'var(--surface)', border: active ? 'none' : '1.5px solid var(--border)', borderRadius: 14, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 11, fontWeight: active ? 800 : 600, color: active ? '#fff' : 'var(--text2)', transition: 'all 0.18s', minWidth: 64, boxShadow: active ? '0 3px 12px rgba(8,166,203,0.35)' : 'none', flexShrink: 0 }}>
      {CatIco && <CatIco size={18} color={active ? '#fff' : CAT_IC[cat.id] || '#888'}/>}
      {cat.name}
    </button>
  );
});

// ── FilterPanel ──────────────────────────────────────────────────────────────
function FilterPanel({ filters, setFilters, products }: {
  filters: Filters;
  setFilters: React.Dispatch<React.SetStateAction<Filters>>;
  products: Product[];
}) {
  const maxP = useMemo(() => products.length ? Math.ceil(Math.max(...products.map(p => p.price))) : 100, [products]);
  const labels = useMemo(() => [...new Set(products.map(p => p.label).filter(Boolean))], [products]);
  return (
    <div style={{ background: 'var(--surface)', borderRadius: 16, padding: 18, marginBottom: 20, border: '1px solid var(--border)', animation: 'fadeDown 0.25s ease' }}>
      <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          <input type="checkbox" checked={filters.discountOnly} onChange={e => setFilters(f => ({ ...f, discountOnly: e.target.checked }))} style={{ accentColor: GREEN }}/> عروض فقط
        </label>
        <label style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 13, fontWeight: 700, cursor: 'pointer' }}>
          <input type="checkbox" checked={filters.inStockOnly} onChange={e => setFilters(f => ({ ...f, inStockOnly: e.target.checked }))} style={{ accentColor: GREEN }}/> متوفر فقط
        </label>
        <select value={filters.sort} onChange={e => setFilters(f => ({ ...f, sort: e.target.value as Filters['sort'] }))}
          style={{ padding: '7px 12px', borderRadius: 8, border: '1px solid var(--border)', fontFamily: 'Almarai,sans-serif', fontSize: 13, background: 'var(--surface)', outline: 'none' }}>
          <option value="default">ترتيب افتراضي</option>
          <option value="price_asc">السعر: الأقل</option>
          <option value="price_desc">السعر: الأعلى</option>
          <option value="discount">أعلى خصم</option>
        </select>
        <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#888' }}>
          ₪{filters.minPrice} - ₪{filters.maxPrice === 9999 ? maxP : filters.maxPrice}
          <input type="range" min={0} max={maxP} value={filters.maxPrice === 9999 ? maxP : filters.maxPrice}
            onChange={e => setFilters(f => ({ ...f, maxPrice: Number(e.target.value) }))}
            style={{ width: 100, accentColor: GREEN }}/>
        </div>
        {labels.length > 0 && labels.map(l => (
          <label key={l} style={{ display: 'flex', alignItems: 'center', gap: 4, fontSize: 12, fontWeight: 600, cursor: 'pointer', background: filters.labels.includes(l) ? `${GREEN}18` : 'transparent', borderRadius: 8, padding: '4px 8px', border: `1px solid ${filters.labels.includes(l) ? GREEN : 'var(--border)'}` }}>
            <input type="checkbox" checked={filters.labels.includes(l)} onChange={() => setFilters(f => ({ ...f, labels: f.labels.includes(l) ? f.labels.filter(x => x !== l) : [...f.labels, l] }))} style={{ accentColor: GREEN, width: 12, height: 12 }}/> {l}
          </label>
        ))}
        <button onClick={() => setFilters({ minPrice: 0, maxPrice: 9999, discountOnly: false, inStockOnly: false, sort: 'default', labels: [] })}
          style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#e74c3c', fontWeight: 700, fontFamily: 'Almarai,sans-serif' }}>
          مسح الفلاتر ✕
        </button>
      </div>
    </div>
  );
}

// ── SearchDropdown ────────────────────────────────────────────────────────────
function SearchDropdown({ show, search, suggestions, history, onSelect, onClearHistory }: {
  show: boolean; search: string; suggestions: Product[]; history: string[];
  onSelect: (term: string) => void; onClearHistory: () => void;
}) {
  if (!show) return null;
  return (
    <div style={{ position: 'absolute', top: '100%', left: 0, right: 0, marginTop: 4, background: 'var(--surface)', borderRadius: 12, boxShadow: '0 8px 24px rgba(0,0,0,0.12)', border: '1px solid var(--border)', zIndex: 50, maxHeight: 280, overflowY: 'auto', animation: 'fadeDown 0.15s ease' }}>
      {!search && history.length > 0 && (
        <div style={{ padding: '8px 12px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 6 }}>
            <span style={{ fontSize: 11, fontWeight: 700, color: '#aaa' }}>عمليات بحث سابقة</span>
            <button onClick={onClearHistory} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 11, color: '#e74c3c', fontFamily: 'Almarai,sans-serif' }}>مسح</button>
          </div>
          {history.map(h => (
            <div key={h} onClick={() => onSelect(h)} style={{ padding: '6px 10px', borderRadius: 8, cursor: 'pointer', fontSize: 13, color: 'var(--text)' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              🕐 {h}
            </div>
          ))}
        </div>
      )}
      {search && suggestions.length > 0 && (
        <div style={{ padding: '6px' }}>
          {suggestions.map(p => (
            <div key={p.id} onClick={() => onSelect(p.name)} style={{ padding: '8px 12px', borderRadius: 8, cursor: 'pointer', fontSize: 13, display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}
              onMouseEnter={e => e.currentTarget.style.background = 'var(--surface2)'} onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
              <span style={{ fontWeight: 600 }}>{p.name}</span>
              <span style={{ fontSize: 12, color: GREEN, fontWeight: 700 }}>{fmt(p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price)}</span>
            </div>
          ))}
        </div>
      )}
      {search && suggestions.length === 0 && (
        <div style={{ padding: '18px', textAlign: 'center', fontSize: 13, color: '#bbb' }}>لا توجد نتائج مطابقة</div>
      )}
    </div>
  );
}

// ── CompareBar ────────────────────────────────────────────────────────────────
function CompareBar({ compareList, products, onCompare, onClear, onRemove }: {
  compareList: number[]; products: Product[]; onCompare: () => void; onClear: () => void; onRemove: (id: number) => void;
}) {
  if (compareList.length === 0) return null;
  return (
    <div style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 400, background: 'var(--surface)', borderTop: `3px solid ${TEAL}`, padding: '10px 16px', display: 'flex', alignItems: 'center', gap: 12, boxShadow: '0 -4px 16px rgba(0,0,0,0.1)' }}>
      <ScaleIcon size={18} color={TEAL}/>
      <div style={{ flex: 1, display: 'flex', gap: 8, overflowX: 'auto' }}>
        {compareList.map(id => {
          const p = products.find(x => x.id === id);
          if (!p) return null;
          return (
            <div key={id} style={{ background: 'var(--surface2)', borderRadius: 8, padding: '4px 10px', fontSize: 12, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 4, flexShrink: 0 }}>
              {p.name}
              <button onClick={() => onRemove(id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0, lineHeight: 1, fontSize: 14, color: '#e74c3c' }}>×</button>
            </div>
          );
        })}
      </div>
      <button onClick={onCompare} style={{ background: TEAL, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 16px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700, whiteSpace: 'nowrap' }}>
        قارن ({compareList.length})
      </button>
      <button onClick={onClear} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 18, color: '#e74c3c', lineHeight: 1 }}>×</button>
    </div>
  );
}

// ── CompareModal ──────────────────────────────────────────────────────────────
function CompareModal({ compareList, products, onClose }: { compareList: number[]; products: Product[]; onClose: () => void }) {
  const items = compareList.map(id => products.find(p => p.id === id)).filter((p): p is Product => !!p);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--surface)', borderRadius: 20, width: 600, maxWidth: '95vw', maxHeight: '85vh', overflow: 'auto', padding: 24, animation: 'aiSlideUp 0.28s ease' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 20 }}>
          <h2 style={{ fontSize: 18, fontWeight: 900, color: DARK }}>📊 مقارنة المنتجات</h2>
          <button onClick={onClose} aria-label="إغلاق" style={{ background: 'none', border: 'none', cursor: 'pointer' }}><XIcon size={20} color="#888"/></button>
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: 13 }}>
            <thead>
              <tr>
                <th style={{ textAlign: 'right', padding: 10, color: '#888', fontWeight: 700 }}>الخاصية</th>
                {items.map(p => <th key={p.id} style={{ textAlign: 'center', padding: 10, fontWeight: 800 }}>{p.name}</th>)}
              </tr>
            </thead>
            <tbody>
              {[
                { key: 'السعر', fn: (p: Product) => fmt(p.price) },
                { key: 'الخصم', fn: (p: Product) => p.discount > 0 ? `${p.discount}%` : '—' },
                { key: 'السعر بعد الخصم', fn: (p: Product) => fmt(p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price) },
                { key: 'المخزون', fn: (p: Product) => p.stock > 0 ? `${p.stock} قطعة` : 'نفذ' },
                { key: 'القسم', fn: (p: Product) => CATEGORIES.find(c => c.id === p.category)?.name || p.category },
              ].map(row => (
                <tr key={row.key} style={{ borderTop: '1px solid var(--border)' }}>
                  <td style={{ padding: 10, fontWeight: 700, color: '#666' }}>{row.key}</td>
                  {items.map(p => <td key={p.id} style={{ padding: 10, textAlign: 'center', fontWeight: 600 }}>{row.fn(p)}</td>)}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

// ── UndoSnack ────────────────────────────────────────────────────────────────
function UndoSnack({ snack, onUndo, onDismiss }: { snack: { id: number; name: string; qty: number }; onUndo: () => void; onDismiss: () => void }) {
  return (
    <div style={{ position: 'fixed', bottom: 90, left: '50%', transform: 'translateX(-50%)', zIndex: 800, background: '#333', color: '#fff', borderRadius: 12, padding: '10px 18px', display: 'flex', alignItems: 'center', gap: 12, fontSize: 13, fontWeight: 600, fontFamily: 'Almarai,sans-serif', boxShadow: '0 4px 16px rgba(0,0,0,0.3)', animation: 'toastUp 0.25s ease' }}>
      <span>تم حذف {snack.name}</span>
      <button onClick={onUndo} style={{ background: GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '5px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 800 }}>تراجع</button>
      <button onClick={onDismiss} style={{ background: 'none', border: 'none', color: '#aaa', cursor: 'pointer', fontSize: 16, lineHeight: 1 }}>×</button>
    </div>
  );
}

// ── MobileBottomNav ──────────────────────────────────────────────────────────
function MobileBottomNav({ cartCount, onCart, onAI, onOrders, onProfile, onNotif, unreadNotif, onFavs, showFavs, isGuest }: {
  cartCount: number; orders?: Order[]; onCart: () => void; onAI: () => void; onOrders: () => void;
  onProfile: () => void; onNotif: () => void; unreadNotif: number; onFavs: () => void; showFavs: boolean;
  activePanel?: string | null; isGuest: boolean;
}) {
  const items = [
    { key: 'favs',   icon: <HeartIcon size={20} color={showFavs ? '#e74c3c' : '#9ca3af'} filled={showFavs}/>, label: 'المفضلة',  action: onFavs },
    { key: 'orders', icon: <ClockIcon size={20} color="#9ca3af"/>,           label: 'طلباتي',  action: onOrders },
    { key: 'cart',   icon: <CartIcon size={22} color={cartCount > 0 ? GREEN : '#9ca3af'}/>, label: 'السلة',   action: onCart, badge: cartCount },
    { key: 'ai',     icon: <BotIcon size={20} color={TEAL}/>,                label: 'المساعد', action: onAI },
    { key: 'profile',icon: <UserIcon size={20} color="#9ca3af"/>,            label: isGuest ? 'دخول' : 'حسابي', action: onProfile },
  ];
  return (
    <nav style={{ position: 'fixed', bottom: 0, left: 0, right: 0, zIndex: 600, background: 'var(--surface)', borderTop: '1px solid var(--border)', display: 'flex', justifyContent: 'space-around', padding: '6px 0 10px', boxShadow: '0 -2px 12px rgba(0,0,0,0.06)' }}>
      {items.map(it => (
        <button key={it.key} onClick={it.action} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 10, fontWeight: 600, color: '#9ca3af', position: 'relative', padding: '4px 8px' }}>
          {it.icon}
          <span>{it.label}</span>
          {it.badge && it.badge > 0 ? (
            <span style={{ position: 'absolute', top: 0, right: 4, background: GREEN, color: '#fff', borderRadius: '50%', width: 16, height: 16, fontSize: 9, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{it.badge}</span>
          ) : null}
        </button>
      ))}
      <button onClick={onNotif} style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2, background: 'none', border: 'none', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 10, fontWeight: 600, color: '#9ca3af', position: 'relative', padding: '4px 8px' }}>
        <BellIcon size={20} color={unreadNotif > 0 ? GREEN : '#9ca3af'}/>
        <span>إشعارات</span>
        {unreadNotif > 0 && (
          <span style={{ position: 'absolute', top: 0, right: 4, background: '#ef4444', color: '#fff', borderRadius: '50%', width: 14, height: 14, fontSize: 8, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{unreadNotif > 9 ? '9+' : unreadNotif}</span>
        )}
      </button>
    </nav>
  );
}

// ── Drawer/Modal Panels (simplified) ─────────────────────────────────────────
function PanelOverlay({ title, onClose, children }: { title: string; onClose: () => void; children: React.ReactNode }) {
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 2000, display: 'flex' }}>
      <div onClick={onClose} style={{ flex: 1, background: 'rgba(0,0,0,0.4)' }}/>
      <div style={{ width: 420, maxWidth: '92vw', background: 'var(--surface)', display: 'flex', flexDirection: 'column', boxShadow: '-4px 0 24px rgba(0,0,0,0.15)', animation: 'drawerIn 0.28s ease' }}>
        <div style={{ background: `linear-gradient(135deg,${TEAL},#0b8aaa)`, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span style={{ color: '#fff', fontWeight: 900, fontSize: 17, fontFamily: "'Cairo',sans-serif" }}>{title}</span>
          <button onClick={onClose} aria-label="إغلاق" style={{ background: 'rgba(255,255,255,0.18)', border: 'none', borderRadius: '50%', width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <XIcon size={17} color="#fff"/>
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 16 }}>{children}</div>
      </div>
    </div>
  );
}

function ShoppingListPanel({ list, onAdd, onToggle, onDelete, onClearDone, onClose }: {
  list: { id: number; text: string; done: boolean }[]; onAdd: (t: string) => void; onToggle: (id: number) => void; onDelete: (id: number) => void; onClearDone: () => void; onClose: () => void;
}) {
  const [input, setInput] = useState('');
  return (
    <PanelOverlay title="📋 قائمة التسوق" onClose={onClose}>
      <div style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
        <input value={input} onChange={e => setInput(e.target.value)} placeholder="أضف عنصر..."
          onKeyDown={e => { if (e.key === 'Enter' && input.trim()) { onAdd(input.trim()); setInput(''); } }}
          style={{ flex: 1, padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 13, outline: 'none' }}/>
        <button onClick={() => { if (input.trim()) { onAdd(input.trim()); setInput(''); } }}
          style={{ background: GREEN, color: '#fff', border: 'none', borderRadius: 10, padding: '10px 16px', cursor: 'pointer' }}>
          <PlusIcon size={16} color="#fff"/>
        </button>
      </div>
      {list.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ccc' }}>
          <ListCheckIcon size={40} color="#ddd"/>
          <p style={{ marginTop: 10, fontWeight: 600 }}>القائمة فارغة</p>
        </div>
      ) : (
        <>
          {list.map(item => (
            <div key={item.id} style={{ display: 'flex', alignItems: 'center', gap: 10, padding: '10px 12px', background: 'var(--surface2)', borderRadius: 10, marginBottom: 8 }}>
              <input type="checkbox" checked={item.done} onChange={() => onToggle(item.id)} style={{ accentColor: GREEN, width: 18, height: 18 }}/>
              <span style={{ flex: 1, fontSize: 14, textDecoration: item.done ? 'line-through' : 'none', color: item.done ? '#bbb' : 'var(--text)' }}>{item.text}</span>
              <button onClick={() => onDelete(item.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <XIcon size={14} color="#e74c3c"/>
              </button>
            </div>
          ))}
          {list.some(i => i.done) && (
            <button onClick={onClearDone} style={{ width: '100%', marginTop: 8, background: '#fef2f2', color: '#e74c3c', border: '1px solid #fca5a5', borderRadius: 10, padding: '8px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700 }}>
              مسح المنجزة ✕
            </button>
          )}
        </>
      )}
    </PanelOverlay>
  );
}

function OrdersPanel({ orders, products: _products, onReorder, onCancel, onClose }: {
  orders: Order[]; products: Product[]; onReorder: (o: Order) => void; onCancel: (id: number | string) => void; onClose: () => void;
}) {
  void _products;
  return (
    <PanelOverlay title="📦 طلباتي" onClose={onClose}>
      {orders.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '50px 20px', color: '#ccc' }}>
          <PackageIcon size={40} color="#ddd"/>
          <p style={{ marginTop: 10, fontWeight: 600 }}>لا توجد طلبات سابقة</p>
        </div>
      ) : orders.map(order => {
        const st = ORDER_STATUSES[order.status] || ORDER_STATUSES.pending;
        return (
          <div key={order.id} style={{ background: 'var(--surface2)', borderRadius: 14, padding: 14, marginBottom: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <span style={{ fontWeight: 900, color: TEAL }}>#{String(order.id).slice(-5)}</span>
              <span style={{ background: st.bg, color: st.color, borderRadius: 6, padding: '3px 10px', fontSize: 11, fontWeight: 700 }}>{st.label}</span>
            </div>
            <div style={{ fontSize: 12, color: '#888', marginBottom: 6 }}>{fmtDate(order.created_at)}</div>
            <div style={{ fontSize: 12, color: '#666', marginBottom: 8 }}>
              {order.items?.slice(0, 3).map((it, i) => <span key={i}>{it.name} ×{it.qty}{i < Math.min(order.items.length, 3) - 1 ? ' · ' : ''}</span>)}
              {order.items?.length > 3 && <span> +{order.items.length - 3} أخرى</span>}
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <span style={{ fontWeight: 900, color: GREEN }}>{fmt(Number(order.total))}</span>
              <div style={{ display: 'flex', gap: 6 }}>
                <button onClick={() => onReorder(order)} style={{ background: GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 11, fontWeight: 700 }}>🔁 إعادة طلب</button>
                {(order.status === 'pending') && (
                  <button onClick={() => onCancel(order.id)} style={{ background: '#fef2f2', color: '#e74c3c', border: '1px solid #fca5a5', borderRadius: 8, padding: '6px 12px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 11, fontWeight: 700 }}>إلغاء</button>
                )}
              </div>
            </div>
          </div>
        );
      })}
    </PanelOverlay>
  );
}

function UserProfilePanel({ profile, onSave, onClose, loyaltyPoints, orders, currentUser: _currentUser, onLogout }: {
  profile: UserProfile; onSave: (p: UserProfile) => void; onClose: () => void; loyaltyPoints: number; orders: Order[]; products: Product[]; currentUser: CurrentUser; onLogout: () => void;
}) {
  void _currentUser;
  const [form, setForm] = useState(profile);
  return (
    <PanelOverlay title="👤 حسابي" onClose={onClose}>
      <div style={{ display: 'flex', flexDirection: 'column', gap: 14, marginBottom: 20 }}>
        <div>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#666', marginBottom: 5, display: 'block' }}>الاسم</label>
          <input value={form.name} onChange={e => setForm(f => ({ ...f, name: e.target.value }))}
            style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}/>
        </div>
        <div>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#666', marginBottom: 5, display: 'block' }}>الهاتف</label>
          <input value={form.phone} onChange={e => setForm(f => ({ ...f, phone: e.target.value }))} dir="ltr"
            style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}/>
        </div>
        <div>
          <label style={{ fontSize: 12, fontWeight: 700, color: '#666', marginBottom: 5, display: 'block' }}>العنوان</label>
          <input value={form.address} onChange={e => setForm(f => ({ ...f, address: e.target.value }))}
            style={{ width: '100%', padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 14, outline: 'none', boxSizing: 'border-box' }}/>
        </div>
        <button onClick={() => { onSave(form); onClose(); }}
          style={{ width: '100%', padding: '12px', background: `linear-gradient(135deg,${GREEN},#7fb82e)`, color: '#fff', border: 'none', borderRadius: 12, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 14, fontWeight: 800 }}>
          💾 حفظ المعلومات
        </button>
      </div>
      {/* Loyalty */}
      <div style={{ background: '#fffde7', borderRadius: 14, padding: 16, border: '1px solid #f9e44a', marginBottom: 16 }}>
        <div style={{ fontSize: 14, fontWeight: 800, color: '#f59e0b', marginBottom: 4 }}>⭐ نقاط الولاء</div>
        <div style={{ fontSize: 24, fontWeight: 900, color: GREEN }}>{loyaltyPoints} نقطة</div>
      </div>
      {/* Stats */}
      <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
        <div style={{ flex: 1, background: 'var(--surface2)', borderRadius: 12, padding: 14, textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: TEAL }}>{orders.length}</div>
          <div style={{ fontSize: 11, color: '#888', fontWeight: 600 }}>طلب</div>
        </div>
        <div style={{ flex: 1, background: 'var(--surface2)', borderRadius: 12, padding: 14, textAlign: 'center' }}>
          <div style={{ fontSize: 20, fontWeight: 900, color: GREEN }}>{fmt(orders.reduce((s, o) => s + Number(o.total), 0))}</div>
          <div style={{ fontSize: 11, color: '#888', fontWeight: 600 }}>إجمالي المشتريات</div>
        </div>
      </div>
      <button onClick={onLogout}
        style={{ width: '100%', padding: '12px', background: '#fef2f2', color: '#e74c3c', border: '1px solid #fca5a5', borderRadius: 12, cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 14, fontWeight: 800 }}>
        🚪 تسجيل الخروج
      </button>
    </PanelOverlay>
  );
}

function NotifCenterPanel({ notifications, notifOn, onToggleNotif, onClose, onClear }: {
  notifications: { id: number; msg: string; icon: string; time: number }[]; notifOn: boolean; onToggleNotif: () => void; onClose: () => void; onClear: () => void;
}) {
  return (
    <PanelOverlay title="🔔 مركز الإشعارات" onClose={onClose}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 14 }}>
        <label style={{ fontSize: 13, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 8 }}>
          إشعارات الجهاز
          <button onClick={onToggleNotif} style={{ position: 'relative', width: 40, height: 22, background: notifOn ? GREEN : '#ccc', border: 'none', borderRadius: 11, cursor: 'pointer' }}>
            <span style={{ position: 'absolute', top: 3, width: 16, height: 16, borderRadius: '50%', background: '#fff', ...(notifOn ? { left: 3 } : { right: 3 }) }}/>
          </button>
        </label>
        {notifications.length > 0 && (
          <button onClick={onClear} style={{ background: 'none', border: 'none', cursor: 'pointer', fontSize: 12, color: '#e74c3c', fontFamily: 'Almarai,sans-serif' }}>مسح الكل</button>
        )}
      </div>
      {notifications.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '40px 20px', color: '#ccc' }}>
          <BellIcon size={40} color="#ddd"/>
          <p style={{ marginTop: 10, fontWeight: 600 }}>لا توجد إشعارات</p>
        </div>
      ) : notifications.map(n => (
        <div key={n.id} style={{ display: 'flex', gap: 10, padding: '10px 12px', background: 'var(--surface2)', borderRadius: 10, marginBottom: 8 }}>
          <span style={{ fontSize: 18 }}>{n.icon}</span>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--text)' }}>{n.msg}</div>
            <div style={{ fontSize: 11, color: '#bbb', marginTop: 2 }}>{new Date(n.time).toLocaleTimeString('ar-PS', { hour: '2-digit', minute: '2-digit' })}</div>
          </div>
        </div>
      ))}
    </PanelOverlay>
  );
}

function LuckyWheelModal({ onClose, onClaim }: { onClose: () => void; onClaim: (pts: number) => void }) {
  const [spun, setSpun] = useState(false);
  const [prize, setPrize] = useState(0);
  const spin = () => {
    const prizes = [0, 5, 0, 10, 0, 3, 0, 15, 0, 7];
    const p = prizes[Math.floor(Math.random() * prizes.length)];
    setPrize(p);
    setSpun(true);
  };
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 4000, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--surface)', borderRadius: 24, padding: 32, maxWidth: 380, width: '100%', textAlign: 'center', animation: 'aiSlideUp 0.3s ease' }}>
        <div style={{ fontSize: 52, marginBottom: 16 }}>🎰</div>
        <h2 style={{ fontSize: 20, fontWeight: 900, color: DARK, marginBottom: 8 }}>عجلة الحظ!</h2>
        {!spun ? (
          <>
            <p style={{ fontSize: 14, color: '#888', marginBottom: 20 }}>جرّب حظك واربح نقاط ولاء مجانية</p>
            <button onClick={spin} style={{ background: `linear-gradient(135deg,${GREEN},${TEAL})`, color: '#fff', border: 'none', borderRadius: 14, padding: '14px 40px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 16, fontWeight: 800, boxShadow: '0 4px 16px rgba(8,166,203,0.4)' }}>
              لف العجلة 🎯
            </button>
          </>
        ) : (
          <>
            {prize > 0 ? (
              <>
                <div style={{ fontSize: 48, marginBottom: 12 }}>🎉</div>
                <p style={{ fontSize: 18, fontWeight: 900, color: GREEN, marginBottom: 20 }}>ربحت {prize} نقطة!</p>
              </>
            ) : (
              <>
                <div style={{ fontSize: 48, marginBottom: 12 }}>😊</div>
                <p style={{ fontSize: 16, fontWeight: 700, color: '#888', marginBottom: 20 }}>لم يحالفك الحظ هذه المرة</p>
              </>
            )}
            <button onClick={() => { onClaim(prize); onClose(); }}
              style={{ background: `linear-gradient(135deg,${GREEN},#7fb82e)`, color: '#fff', border: 'none', borderRadius: 14, padding: '12px 32px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 14, fontWeight: 800 }}>
              متابعة التسوق
            </button>
          </>
        )}
      </div>
    </div>
  );
}

function ProductDetailModal({ product, products, cart: _cart, onClose, onAdd, onFav, isFav, inCart, onUpdate, onSelect, rating, myRating, onRate, reviews, onAddReview }: {
  product: Product; products: Product[]; cart: Record<number, number>; onClose: () => void; onAdd: (p: Product) => void; onFav: (id: number) => void; isFav: boolean; inCart: number; onUpdate: (id: number, qty: number) => void; onSelect: (p: Product) => void;
  rating?: { avg: number; count: number }; myRating?: number; onRate: (s: number) => void; reviews: { id: number; author: string; text: string; stars: number; date: string }[]; onAddReview: (r: { author: string; text: string; stars: number; date: string }) => void;
}) {
  void _cart;
  const [reviewText, setReviewText] = useState('');
  const [reviewStars, setReviewStars] = useState(5);
  const finalPrice = product.discount > 0 ? product.price * (1 - product.discount / 100) : product.price;
  const related = useMemo(() => products.filter(p => p.id !== product.id && p.category === product.category && p.stock > 0).slice(0, 4), [products, product]);
  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 3000, background: 'rgba(0,0,0,0.6)', backdropFilter: 'blur(5px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
      onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={{ background: 'var(--surface)', borderRadius: 22, width: 520, maxWidth: '95vw', maxHeight: '90vh', overflow: 'auto', animation: 'aiSlideUp 0.28s ease' }}>
        {/* Image */}
        <div style={{ position: 'relative', height: 220, background: CAT_BG[product.category] || '#f5f5f5', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          {product.image ? (
            <img src={product.image} alt={product.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }}/>
          ) : (
            (() => { const Ico = CAT_ICONS[product.category as keyof typeof CAT_ICONS]; return Ico ? <Ico size={80} color={CAT_IC[product.category] || '#bbb'}/> : null; })()
          )}
          <button onClick={onClose} aria-label="إغلاق" style={{ position: 'absolute', top: 12, right: 12, background: 'rgba(0,0,0,0.4)', border: 'none', borderRadius: '50%', width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <XIcon size={17} color="#fff"/>
          </button>
          {product.discount > 0 && (
            <div style={{ position: 'absolute', top: 12, left: 12, background: `linear-gradient(135deg,${GREEN},#7fb82e)`, color: '#fff', borderRadius: 8, padding: '5px 14px', fontSize: 13, fontWeight: 800 }}>
              {product.discount}% OFF
            </div>
          )}
        </div>
        {/* Info */}
        <div style={{ padding: 22 }}>
          <h2 style={{ fontSize: 20, fontWeight: 900, color: 'var(--text)', marginBottom: 6 }}>{product.name}</h2>
          {product.desc && <p style={{ fontSize: 13, color: '#888', marginBottom: 12 }}>{product.desc}</p>}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10, marginBottom: 16 }}>
            {product.discount > 0 && <span style={{ fontSize: 15, color: '#bbb', textDecoration: 'line-through' }}>{fmt(product.price)}</span>}
            <span style={{ fontSize: 24, fontWeight: 900, color: product.discount > 0 ? '#e53935' : GREEN }}>{fmt(finalPrice)}</span>
          </div>
          {/* Rating */}
          {rating && rating.count > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 12, fontSize: 13 }}>
              {[1,2,3,4,5].map(s => <StarIcon key={s} size={16} color={s <= Math.round(rating.avg) ? '#f59e0b' : '#ddd'} filled={s <= Math.round(rating.avg)}/>)}
              <span style={{ color: '#888' }}>({rating.count})</span>
            </div>
          )}
          {/* Rate */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 16 }}>
            <span style={{ fontSize: 12, fontWeight: 700, color: '#888' }}>قيّم:</span>
            {[1,2,3,4,5].map(s => (
              <button key={s} onClick={() => onRate(s)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 0 }}>
                <StarIcon size={20} color={s <= (myRating || 0) ? '#f59e0b' : '#ddd'} filled={s <= (myRating || 0)}/>
              </button>
            ))}
          </div>
          {/* Add to cart */}
          <div style={{ display: 'flex', gap: 10, marginBottom: 20 }}>
            {product.stock > 0 ? (
              <>
                {inCart > 0 ? (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10, background: 'var(--surface2)', borderRadius: 12, padding: '6px 14px' }}>
                    <button onClick={() => onUpdate(product.id, inCart - 1)} style={{ width: 32, height: 32, borderRadius: '50%', border: `1.5px solid ${GREEN}`, background: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <MinusIcon size={14} color={GREEN}/>
                    </button>
                    <span style={{ fontWeight: 900, fontSize: 16, width: 26, textAlign: 'center' }}>{inCart}</span>
                    <button onClick={() => onUpdate(product.id, inCart + 1)} style={{ width: 32, height: 32, borderRadius: '50%', background: GREEN, border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                      <PlusIcon size={14} color="#fff"/>
                    </button>
                  </div>
                ) : (
                  <button onClick={() => onAdd(product)} style={{ flex: 1, background: `linear-gradient(135deg,${TEAL},#0891b2)`, color: '#fff', border: 'none', borderRadius: 12, padding: '12px', fontFamily: 'Almarai,sans-serif', fontSize: 15, fontWeight: 800, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
                    <CartIcon size={18} color="#fff"/> أضف للسلة
                  </button>
                )}
              </>
            ) : (
              <button disabled style={{ flex: 1, background: '#f0f0f0', color: '#aaa', border: 'none', borderRadius: 12, padding: '12px', fontFamily: 'Almarai,sans-serif', fontSize: 15, fontWeight: 700, cursor: 'not-allowed' }}>نفذ المخزون</button>
            )}
            <button onClick={() => onFav(product.id)} style={{ width: 48, height: 48, borderRadius: 12, border: `1.5px solid ${isFav ? '#fca5a5' : 'var(--border)'}`, background: isFav ? '#fce4ec' : 'var(--surface)', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              <HeartIcon size={20} color={isFav ? '#e74c3c' : '#9ca3af'} filled={isFav}/>
            </button>
          </div>
          {/* Reviews */}
          {reviews.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>💬 المراجعات ({reviews.length})</h3>
              {reviews.slice(0, 5).map(r => (
                <div key={r.id} style={{ background: 'var(--surface2)', borderRadius: 10, padding: 12, marginBottom: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                    <span style={{ fontWeight: 700, color: TEAL }}>{r.author}</span>
                    <span style={{ color: '#bbb' }}>{r.date}</span>
                  </div>
                  <div style={{ display: 'flex', gap: 2, marginBottom: 4 }}>
                    {[1,2,3,4,5].map(s => <StarIcon key={s} size={12} color={s <= r.stars ? '#f59e0b' : '#ddd'} filled={s <= r.stars}/>)}
                  </div>
                  <p style={{ fontSize: 13, color: '#666', margin: 0 }}>{r.text}</p>
                </div>
              ))}
            </div>
          )}
          {/* Add review */}
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
            <h4 style={{ fontSize: 13, fontWeight: 700, marginBottom: 8 }}>أضف مراجعة</h4>
            <div style={{ display: 'flex', gap: 2, marginBottom: 8 }}>
              {[1,2,3,4,5].map(s => (
                <button key={s} onClick={() => setReviewStars(s)} style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2 }}>
                  <StarIcon size={18} color={s <= reviewStars ? '#f59e0b' : '#ddd'} filled={s <= reviewStars}/>
                </button>
              ))}
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <input value={reviewText} onChange={e => setReviewText(e.target.value)} placeholder="اكتب مراجعتك..."
                style={{ flex: 1, padding: '8px 12px', border: '1.5px solid var(--border)', borderRadius: 8, fontFamily: 'Almarai,sans-serif', fontSize: 13, outline: 'none' }}/>
              <button onClick={() => { if (reviewText.trim()) { onAddReview({ author: '', text: reviewText.trim(), stars: reviewStars, date: new Date().toLocaleDateString('ar-PS') }); setReviewText(''); } }}
                style={{ background: GREEN, color: '#fff', border: 'none', borderRadius: 8, padding: '8px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700 }}>
                إرسال
              </button>
            </div>
          </div>
          {/* Related */}
          {related.length > 0 && (
            <div style={{ marginTop: 20 }}>
              <h3 style={{ fontSize: 14, fontWeight: 800, marginBottom: 10 }}>منتجات مشابهة</h3>
              <div style={{ display: 'flex', gap: 10, overflowX: 'auto' }}>
                {related.map(p => (
                  <div key={p.id} onClick={() => onSelect(p)} style={{ minWidth: 120, background: 'var(--surface2)', borderRadius: 12, padding: 10, cursor: 'pointer', textAlign: 'center', flexShrink: 0 }}>
                    <div style={{ fontWeight: 700, fontSize: 12, marginBottom: 4, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{p.name}</div>
                    <div style={{ fontWeight: 900, fontSize: 14, color: GREEN }}>{fmt(p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price)}</div>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

// ── AIChat Stub ──────────────────────────────────────────────────────────────
function AIChat({ products: _products, cart: _cart, favorites: _favorites, onAddToCart: _onAddToCart, onToggleFav: _onToggleFav, onClose }: {
  products: Product[]; cart: Record<number, number>; favorites: Set<number>; onAddToCart: (p: Product) => void; onToggleFav: (id: number) => void; onClose: () => void;
}) {
  void _products; void _cart; void _favorites; void _onAddToCart; void _onToggleFav;
  const [msgs, setMsgs]     = useState<{ role: string; content: string }[]>([]);
  const [input, setInput]   = useState('');
  const [loading, setLoading] = useState(false);

  const send = async () => {
    if (!input.trim() || loading) return;
    const userMsg = input.trim();
    setInput('');
    setMsgs(prev => [...prev, { role: 'user', content: userMsg }]);
    setLoading(true);
    try {
      const res = await fetch('/api/ai-chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ messages: [...msgs, { role: 'user', content: userMsg }] }),
      });
      const data = await res.json();
      setMsgs(prev => [...prev, { role: 'assistant', content: data.reply || 'عذراً، لم أستطع الرد حالياً.' }]);
    } catch {
      setMsgs(prev => [...prev, { role: 'assistant', content: 'حدث خطأ في الاتصال. حاول مرة أخرى.' }]);
    }
    setLoading(false);
  };

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 3000, display: 'flex' }}>
      <div onClick={onClose} style={{ flex: 1, background: 'rgba(0,0,0,0.4)' }}/>
      <div style={{ width: 400, maxWidth: '92vw', background: 'var(--surface)', display: 'flex', flexDirection: 'column', boxShadow: '-4px 0 24px rgba(0,0,0,0.15)', animation: 'drawerIn 0.28s ease' }}>
        <div style={{ background: `linear-gradient(135deg,${TEAL},#0b7d96)`, padding: '16px 20px', display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <BotIcon size={22} color="#fff"/>
            <span style={{ color: '#fff', fontWeight: 900, fontSize: 17 }}>المساعد الذكي</span>
          </div>
          <button onClick={onClose} aria-label="إغلاق" style={{ background: 'rgba(255,255,255,0.18)', border: 'none', borderRadius: '50%', width: 34, height: 34, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
            <XIcon size={17} color="#fff"/>
          </button>
        </div>
        <div style={{ flex: 1, overflowY: 'auto', padding: 16, display: 'flex', flexDirection: 'column', gap: 10 }}>
          {msgs.length === 0 && (
            <div style={{ textAlign: 'center', padding: '30px 16px', color: '#bbb' }}>
              <BotIcon size={40} color="#ddd"/>
              <p style={{ fontWeight: 700, marginTop: 10 }}>مرحباً! كيف أساعدك اليوم؟</p>
              <p style={{ fontSize: 12 }}>اسألني عن وصفات، منتجات، أو ميزانية تسوقك</p>
            </div>
          )}
          {msgs.map((m, i) => (
            <div key={i} style={{ alignSelf: m.role === 'user' ? 'flex-end' : 'flex-start', background: m.role === 'user' ? `linear-gradient(135deg,${TEAL},#0891b2)` : 'var(--surface2)', color: m.role === 'user' ? '#fff' : 'var(--text)', borderRadius: 14, padding: '10px 16px', maxWidth: '85%', fontSize: 14, lineHeight: 1.6, whiteSpace: 'pre-wrap' }}>
              {m.content}
            </div>
          ))}
          {loading && <div style={{ alignSelf: 'flex-start', padding: '10px 16px', fontSize: 13, color: '#bbb' }}>يكتب...</div>}
        </div>
        <div style={{ padding: '12px 16px', borderTop: '1px solid var(--border)', display: 'flex', gap: 8 }}>
          <input value={input} onChange={e => setInput(e.target.value)} placeholder="اكتب سؤالك..."
            onKeyDown={e => e.key === 'Enter' && send()}
            style={{ flex: 1, padding: '10px 14px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 13, outline: 'none', background: 'var(--surface)' }}/>
          <button onClick={send} disabled={loading}
            style={{ background: TEAL, color: '#fff', border: 'none', borderRadius: 10, padding: '10px 18px', cursor: loading ? 'not-allowed' : 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 13, fontWeight: 700, opacity: loading ? 0.6 : 1 }}>
            إرسال
          </button>
        </div>
      </div>
    </div>
  );
}

// ── SiteFooter ───────────────────────────────────────────────────────────────
function SiteFooter({ waNumber, storeOpen, onNav }: {
  waNumber: string; storeOpen: boolean; onNav: (action: { type: string; id?: string }) => void;
}) {
  const year = new Date().getFullYear();
  const nav = (action: { type: string; id?: string }) => { onNav(action); window.scrollTo({ top: 0, behavior: 'smooth' }); };

  function FooterLink({ emoji, label, action }: { emoji: string; label: string; action: { type: string; id?: string } }) {
    const [hov, setHov] = useState(false);
    return (
      <div style={{ marginBottom: 13, fontSize: 14, color: hov ? GREEN : '#94a3b8', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 9, transition: 'color 0.18s', userSelect: 'none' }}
        onMouseEnter={() => setHov(true)} onMouseLeave={() => setHov(false)} onClick={() => nav(action)}>
        <span style={{ fontSize: 16 }}>{emoji}</span> {label}
      </div>
    );
  }

  return (
    <footer style={{ background: 'linear-gradient(135deg,#1a2535 0%,#0f1923 100%)', color: '#fff', marginTop: 60, fontFamily: 'Almarai,sans-serif', direction: 'rtl', position: 'relative', overflow: 'hidden' }}>
      <div style={{ height: 4, background: `linear-gradient(90deg,${TEAL} 0%,${GREEN} 50%,${TEAL} 100%)`, position: 'absolute', top: 0, left: 0, right: 0 }}/>
      <div style={{ maxWidth: 1200, margin: '0 auto', padding: '52px 24px 0' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit,minmax(220px,1fr))', gap: 40, paddingBottom: 40 }}>
          <div>
            <div style={{ marginBottom: 18 }}>
              <img src="logo.png?v=3" alt="Top Quality" style={{ height: 64, width: 'auto', filter: 'brightness(0) invert(1)', display: 'block' }}/>
            </div>
            <p style={{ fontSize: 14, color: '#94a3b8', lineHeight: 1.9, marginBottom: 20 }}>جودة عالية بأسعار منافسة. نوفّر أفضل المنتجات الطازجة والغذائية مع توصيل سريع لباب بيتك.</p>
            {waNumber && (
              <a href={`https://wa.me/${waNumber.replace(/\D/g, '')}?text=${encodeURIComponent('مرحباً، أريد الاستفسار عن منتجاتكم')}`}
                target="_blank" rel="noopener noreferrer"
                style={{ display: 'inline-flex', alignItems: 'center', gap: 8, background: '#25D366', color: '#fff', borderRadius: 12, padding: '10px 18px', textDecoration: 'none', fontSize: 14, fontWeight: 700 }}>
                <span style={{ fontSize: 18 }}>💬</span> تواصل عبر واتساب
              </a>
            )}
          </div>
          <div>
            <h4 style={{ fontWeight: 800, fontSize: 15, color: '#e2e8f0', marginBottom: 18, paddingBottom: 10, borderBottom: '2px solid rgba(8,166,203,0.3)' }}>🔗 روابط سريعة</h4>
            <FooterLink emoji="🛍️" label="جميع المنتجات" action={{ type: 'home' }}/>
            <FooterLink emoji="🏷️" label="العروض والتخفيضات" action={{ type: 'discounts' }}/>
            <FooterLink emoji="⭐" label="المنتجات المميزة" action={{ type: 'featured' }}/>
            <FooterLink emoji="📦" label="طلباتي السابقة" action={{ type: 'orders' }}/>
          </div>
          <div>
            <h4 style={{ fontWeight: 800, fontSize: 15, color: '#e2e8f0', marginBottom: 18, paddingBottom: 10, borderBottom: `2px solid rgba(150,203,63,0.3)` }}>📦 الأقسام</h4>
            <FooterLink emoji="🥦" label="خضار وفواكه" action={{ type: 'cat', id: 'produce' }}/>
            <FooterLink emoji="🥛" label="ألبان ومنتجاتها" action={{ type: 'cat', id: 'dairy' }}/>
            <FooterLink emoji="🥩" label="لحوم ودواجن" action={{ type: 'cat', id: 'meat' }}/>
            <FooterLink emoji="🥤" label="مشروبات" action={{ type: 'cat', id: 'beverages' }}/>
            <FooterLink emoji="🍞" label="مخبوزات" action={{ type: 'cat', id: 'bakery' }}/>
          </div>
          <div>
            <h4 style={{ fontWeight: 800, fontSize: 15, color: '#e2e8f0', marginBottom: 18, paddingBottom: 10, borderBottom: '2px solid rgba(8,166,203,0.3)' }}>🕐 ساعات العمل</h4>
            {(lsGet('tq_working_hours', [
              { day: 'السبت — الخميس', hours: '8:00 ص — 10:00 م' },
              { day: 'الجمعة', hours: '9:00 ص — 11:00 م' },
            ]) as { day: string; hours: string }[]).map(({ day, hours }) => (
              <div key={day} style={{ marginBottom: 18 }}>
                <div style={{ fontSize: 13, fontWeight: 700, color: '#cbd5e1', marginBottom: 4 }}>{day}</div>
                <div style={{ fontSize: 14, color: GREEN, fontWeight: 700 }}>{hours}</div>
              </div>
            ))}
            <div style={{ marginTop: 12, padding: '14px 16px', background: 'rgba(140,198,63,0.09)', borderRadius: 14, border: '1px solid rgba(140,198,63,0.2)' }}>
              <div style={{ fontSize: 13, fontWeight: 800, color: GREEN, display: 'flex', alignItems: 'center', gap: 6 }}>
                <span style={{ width: 8, height: 8, borderRadius: '50%', background: storeOpen ? GREEN : '#e74c3c', display: 'inline-block', animation: storeOpen ? 'pulseDot 2s infinite' : 'none' }}/>
                {storeOpen ? 'المتجر مفتوح الآن' : 'المتجر مغلق حالياً'}
              </div>
              <div style={{ fontSize: 13, fontWeight: 800, color: '#94a3b8', marginTop: 8, display: 'flex', alignItems: 'center', gap: 6 }}>🚚 توصيل خلال 2–4 ساعات</div>
            </div>
          </div>
        </div>
      </div>
      <div style={{ borderTop: '1px solid #1e3048', padding: '16px 24px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 10, maxWidth: 1200, margin: '0 auto' }}>
        <div style={{ fontSize: 13, color: '#475569' }}>© {year} Top Quality Super Market — جميع الحقوق محفوظة</div>
        <div style={{ display: 'flex', gap: 18, alignItems: 'center', flexWrap: 'wrap' }}>
          <span style={{ fontSize: 12, color: '#475569' }}>صُنع بـ ❤️ في فلسطين</span>
          <span style={{ fontSize: 12, color: '#334155' }}>|</span>
          <a href="https://suhaib-thaher.vercel.app/" target="_blank" rel="noopener noreferrer" style={{ fontSize: 12, color: '#96cb3f', textDecoration: 'none', fontWeight: 700 }}>👨‍💻 Suhaib Thaher</a>
        </div>
      </div>
    </footer>
  );
}

// ── Placeholder sections (future feature slots) ────────────────────────────
// These can be re-implemented when the full section UI is migrated:
// OfferBanner, BestsellerSection, BulkDealsSection, FlashDealsSection,
// RecommendedSection, RecentlyViewedSection, FeaturedProductBanner

/* ═══════════════════════════════════════════════════════════════════════════
   ShopApp (main store page)
   ═══════════════════════════════════════════════════════════════════════════ */

interface ShopAppProps {
  currentUser: CurrentUser;
  onLogout: () => void;
  onGoToLogin: () => void;
}

export function ShopApp({ currentUser, onLogout, onGoToLogin }: ShopAppProps) {
  const [darkMode, setDarkMode] = useState(() => lsGet('tq_dark_mode', false));
  const uid = currentUser.id;
  const uk  = (key: string) => `${key}_${uid}`;

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', darkMode ? 'dark' : '');
    lsSet('tq_dark_mode', darkMode);
  }, [darkMode]);

  // ── Products ────────────────────────────────────────────────────────
  const mapProduct = (p: Record<string, unknown>): Product => ({
    id: p.id as number, name: p.name as string, category: (p.category as string) as Product['category'],
    price: parseFloat(String(p.price)), discount: (p.discount as number) || 0,
    desc: (p.description as string) || '', stock: (p.stock as number) || 0,
    image: (p.image_url as string) || null, featured: !!(p.featured),
    flashDeal: !!(p.flash_deal), flashEndsAt: (p.flash_ends_at as string) || null,
    label: (p.label as string) || '',
  });

  const [products, setProducts] = useState<Product[]>(() => {
    const saved = lsGet<Product[] | null>('tq_products', null);
    return (saved && Array.isArray(saved) && saved.length > 0) ? saved : [];
  });
  const [productsLoading, setProductsLoading] = useState(true);

  useEffect(() => {
    supabase.from('products').select('*').order('id', { ascending: true }).limit(500).then(({ data, error }) => {
      if (!error && data) {
        const mapped = data.map(d => mapProduct(d as Record<string, unknown>));
        setProducts(mapped);
        lsSet('tq_products', mapped);
      }
      setProductsLoading(false);
    });
    const prodChannel = supabase.channel('products-rt')
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'products' }, (payload) => {
        const p = mapProduct(payload.new as Record<string, unknown>);
        setProducts(prev => prev.find(x => x.id === p.id) ? prev : [...prev, p]);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'products' }, (payload) => {
        const p = mapProduct(payload.new as Record<string, unknown>);
        setProducts(prev => prev.map(x => x.id === p.id ? p : x));
      })
      .on('postgres_changes', { event: 'DELETE', schema: 'public', table: 'products' }, (payload) => {
        setProducts(prev => prev.filter(x => x.id !== (payload.old as { id: number }).id));
      })
      .subscribe();
    return () => { supabase.removeChannel(prodChannel); };
  }, []);

  // ── Core state ──────────────────────────────────────────────────────
  const [storeOpen,      setStoreOpen]      = useState(() => lsGet('tq_store_open', true));
  const [cart,           setCart]           = useState<Record<number, number>>(() => lsGet(uk('tq_cart'), {}));
  const [favorites,      setFavorites]      = useState<Set<number>>(() => new Set(lsGet<number[]>(uk('tq_favs'), [])));
  const [view,           setView]           = useState<'customer' | 'admin'>('customer');
  const [selectedCat,    setSelectedCat]    = useState('all');
  const [search,         setSearch]         = useState('');
  const [showFavs,       setShowFavs]       = useState(false);
  const [cartOpen,       setCartOpen]       = useState(false);
  const [showAI,         setShowAI]         = useState(false);
  const [toast,          setToast]          = useState<string | null>(null);
  const [showFilters,    setShowFilters]    = useState(false);
  const [filters,        setFilters]        = useState<Filters>({ minPrice: 0, maxPrice: 9999, discountOnly: false, inStockOnly: false, sort: 'default', labels: [] });
  const [compareList,    setCompareList]    = useState<number[]>([]);
  const [showCompare,    setShowCompare]    = useState(false);
  const [searchHistory,  setSearchHistory]  = useState<string[]>(() => lsGet(uk('tq_search_history'), []));
  const [showSearchDrop, setShowSearchDrop] = useState(false);
  const [appliedCoupon,  setAppliedCoupon]  = useState<(Coupon & { code: string }) | null>(null);
  const [orders,         setOrders]         = useState<Order[]>([]);
  const [selectedProduct,setSelectedProduct]= useState<Product | null>(null);
  const [ratings,        setRatings]        = useState<Record<number, { sum: number; count: number }>>(() => lsGet('tq_ratings', {}));
  const [myRatings,      setMyRatings]      = useState<Record<number, number>>(() => lsGet(uk('tq_my_ratings'), {}));
  const [notifOn,        setNotifOn]        = useState(() => lsGet(uk('tq_notif'), false));
  const [waNumber,       setWaNumber]       = useState(() => lsGet('tq_wa_number', ''));
  const [shoppingList,   setShoppingList]   = useState<{ id: number; text: string; done: boolean }[]>(() => lsGet(uk('tq_shopping_list'), []));
  const [showShoppingList, setShowShoppingList] = useState(false);
  const [showOrders,     setShowOrders]     = useState(false);
  const [undoSnack,      setUndoSnack]      = useState<{ id: number; name: string; qty: number } | null>(null);
  const [watchList,      setWatchList]      = useState<Record<number, number>>(() => lsGet(uk('tq_watch_list'), {}));
  const [coupons,        setCoupons]        = useState<Record<string, Coupon>>(() => lsGet('tq_coupons', DEFAULT_COUPONS));
  const [userProfile,    setUserProfile]    = useState<UserProfile>(() => lsGet(uk('tq_user_profile'), { name: '', phone: '', address: '' }));
  const [loyaltyPoints,  setLoyaltyPoints]  = useState(() => lsGet(uk('tq_loyalty'), 0));
  const [recentlyViewed, setRecentlyViewed] = useState<number[]>(() => lsGet(uk('tq_recently_viewed'), []));
  const [showProfile,    setShowProfile]    = useState(false);
  const [listView,       setListView]       = useState(false);
  const [showScrollTop,  setShowScrollTop]  = useState(false);
  const [installPrompt,  setInstallPrompt]  = useState<{ prompt: () => void; userChoice: Promise<unknown> } | null>(null);
  const undoTimerRef  = useRef<ReturnType<typeof setTimeout> | null>(null);
  const checkoutBusy  = useRef(false);
  const [textReviews,    setTextReviews]    = useState<Record<number, { id: number; author: string; text: string; stars: number; date: string }[]>>(() => lsGet('tq_text_reviews', {}));
  const [voiceActive,    setVoiceActive]    = useState(false);
  const [announcement,   setAnnouncement]   = useState(() => lsGet('tq_announcement', ''));
  const [notifications,  setNotifications]  = useState<{ id: number; msg: string; icon: string; time: number }[]>(() => lsGet(uk('tq_notifications'), []));
  const [showNotifCenter,setShowNotifCenter]= useState(false);
  const [lastNotifRead,  setLastNotifRead]  = useState(() => lsGet(uk('tq_notif_read'), 0));
  const [showLuckyWheel, setShowLuckyWheel] = useState(false);
  const [orderSuccess,   setOrderSuccess]   = useState<{ orderId?: number | string; total: number; items: { id: number; name: string; qty: number; price: number }[]; earned: number } | null>(null);
  const [freeGiftConfig, setFreeGiftConfig] = useState<FreeGiftConfig>(() => lsGet('tq_free_gift', { productId: null, minOrder: 100, enabled: false }));
  const [lastCheckIn,    setLastCheckIn]    = useState(() => lsGet(uk('tq_last_checkin'), ''));
  const [checkInStreak,  setCheckInStreak]  = useState(() => lsGet(uk('tq_checkin_streak'), 0));
  const [winW,           setWinW]           = useState(window.innerWidth);
  const [dismissedAnn,   setDismissedAnn]   = useState('');

  // ── localStorage writes ─────────────────────────────────────────────
  useLsWrite('tq_store_open', storeOpen);
  useLsWrite(uk('tq_cart'), cart, 150);
  useLsWrite(uk('tq_favs'), [...favorites], 200);
  useLsWrite(uk('tq_search_history'), searchHistory, 300);
  useLsWrite('tq_ratings', ratings, 200);
  useLsWrite(uk('tq_my_ratings'), myRatings, 200);
  useLsWrite(uk('tq_notif'), notifOn);
  useLsWrite('tq_wa_number', waNumber);
  useLsWrite(uk('tq_shopping_list'), shoppingList, 200);
  useLsWrite(uk('tq_watch_list'), watchList, 200);
  useLsWrite(uk('tq_recently_viewed'), recentlyViewed, 300);
  useLsWrite(uk('tq_user_profile'), userProfile);
  useLsWrite(uk('tq_loyalty'), loyaltyPoints);
  useLsWrite('tq_text_reviews', textReviews, 300);
  useLsWrite('tq_announcement', announcement);
  useLsWrite('tq_free_gift', freeGiftConfig);
  useLsWrite(uk('tq_notifications'), notifications.slice(0, 40), 200);
  useLsWrite(uk('tq_notif_read'), lastNotifRead);
  useLsWrite(uk('tq_last_checkin'), lastCheckIn);
  useLsWrite(uk('tq_checkin_streak'), checkInStreak);

  // ── Effects ─────────────────────────────────────────────────────────
  useEffect(() => {
    if (!currentUser.isGuest && (!userProfile.name || !userProfile.phone)) {
      setUserProfile(prev => ({ ...prev, name: prev.name || currentUser.name || '', phone: prev.phone || currentUser.phone || '' }));
    }
  }, []);

  useEffect(() => {
    const onScroll = () => setShowScrollTop(window.scrollY > 380);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    const handler = (e: Event) => { e.preventDefault(); setInstallPrompt(e as unknown as typeof installPrompt); };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  useEffect(() => {
    const handler = () => setWinW(window.innerWidth);
    window.addEventListener('resize', handler);
    return () => window.removeEventListener('resize', handler);
  }, []);

  // ── Orders from Supabase ────────────────────────────────────────────
  useEffect(() => {
    if (currentUser.isGuest) return;
    const q = currentUser.isAdmin
      ? supabase.from('orders').select('*').order('created_at', { ascending: false })
      : supabase.from('orders').select('*').eq('user_id', currentUser.id).order('created_at', { ascending: false });
    q.then(({ data, error }) => {
      if (!error && data) setOrders(data.map(o => ({ ...o, date: o.created_at })) as Order[]);
    });
    const rtFilter = currentUser.isAdmin ? {} : { filter: `user_id=eq.${currentUser.id}` };
    const channel = supabase.channel(`orders-rt-${currentUser.id}`)
      .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'orders', ...rtFilter }, (payload) => {
        const o = payload.new as Order;
        setOrders(prev => prev.find(x => x.id === o.id) ? prev : [{ ...o, date: o.created_at }, ...prev]);
        if (currentUser.isAdmin) showToast(`🛒 طلب جديد! #${String(o.id).slice(-4)} — ${o.user_name || 'عميل'}`);
      })
      .on('postgres_changes', { event: 'UPDATE', schema: 'public', table: 'orders', ...rtFilter }, (payload) => {
        const o = payload.new as Order;
        setOrders(prev => prev.map(x => x.id === o.id ? { ...o, date: o.created_at } : x));
      })
      .subscribe();
    return () => { supabase.removeChannel(channel); };
  }, [currentUser.id, currentUser.isAdmin]);

  // ── Coupons from Supabase ───────────────────────────────────────────
  useEffect(() => {
    if (currentUser.isGuest) return;
    supabase.from('coupons').select('*').then(({ data, error }) => {
      if (!error && data && data.length > 0) {
        const mapped: Record<string, Coupon> = {};
        data.forEach((c: Record<string, unknown>) => {
          mapped[c.code as string] = {
            isPercent: c.is_percent as boolean,
            value: c.discount_value as number,
            label: `خصم ${c.discount_value}${c.is_percent ? '%' : '₪'}`,
            minOrder: parseFloat(String(c.min_order)) || 0,
            maxUses: c.max_uses as number | null,
            usedCount: (c.used_count as number) || 0,
            expiresAt: c.expires_at as string | null,
            id: c.id as number,
          };
        });
        setCoupons(mapped);
        lsSet('tq_coupons', mapped);
      }
    });
  }, []);

  // ── Derived state ───────────────────────────────────────────────────
  const cartCount = useMemo(() => Object.values(cart).reduce((a, b) => a + b, 0), [cart]);
  const maxP      = useMemo(() => products.length ? Math.ceil(Math.max(...products.map(p => p.price))) : 100, [products]);

  const showToast = useCallback((msg: string) => {
    setToast(msg);
    const icon = msg.includes('سلة') ? '🛒' : msg.includes('طلب') ? '📦' : msg.includes('نقطة') ? '⭐' : '🔔';
    setNotifications(prev => [{ id: Date.now(), msg, icon, time: Date.now() }, ...prev].slice(0, 40));
  }, []);

  const sendBroadcast = useCallback(async (msg: string) => {
    const bs = lsGet<{ id: number; msg: string; time: number }[]>('tq_broadcasts', []);
    lsSet('tq_broadcasts', [...bs, { id: Date.now(), msg, time: Date.now() }].slice(-50));
    try { await supabase.from('broadcasts').insert({ message: msg, created_at: new Date().toISOString() }); } catch { /* ignore */ }
  }, []);

  // ── Cart callbacks ──────────────────────────────────────────────────
  const addToCart = useCallback((product: Product) => {
    if (product.stock === 0) return;
    setCart(prev => {
      const cur = prev[product.id] || 0;
      if (product.stock > 0 && cur >= product.stock) return prev;
      return { ...prev, [product.id]: cur + 1 };
    });
    showToast(`أُضيف ${product.name} إلى السلة`);
  }, [showToast]);

  const updateCart = useCallback((id: number, qty: number) => {
    if (qty <= 0) {
      setCart(prev => {
        const prevQty = prev[id];
        const prod = products.find(x => x.id === Number(id));
        if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
        setUndoSnack({ id: Number(id), name: prod ? prod.name : 'المنتج', qty: prevQty || 1 });
        undoTimerRef.current = setTimeout(() => setUndoSnack(null), 5000);
        const c = { ...prev }; delete c[id]; return c;
      });
    } else {
      const prod = products.find(x => x.id === Number(id));
      const maxQty = prod && prod.stock > 0 ? Math.min(qty, prod.stock) : qty;
      setCart(prev => ({ ...prev, [id]: maxQty }));
    }
  }, [products]);

  const toggleFav = useCallback((id: number) => {
    setFavorites(prev => {
      const next = new Set(prev);
      if (next.has(id)) { next.delete(id); showToast('أُزيل من المفضلة'); }
      else { next.add(id); showToast('أُضيف إلى المفضلة'); }
      return next;
    });
  }, [showToast]);

  const toggleCompare = useCallback((id: number) => {
    setCompareList(prev => {
      if (prev.includes(id)) return prev.filter(x => x !== id);
      if (prev.length >= 3) { showToast('الحد الأقصى 3 منتجات للمقارنة'); return prev; }
      return [...prev, id];
    });
  }, [showToast]);

  const addToHistory = useCallback((term: string) => {
    if (!term.trim()) return;
    setSearchHistory(prev => [term, ...prev.filter(h => h !== term)].slice(0, 5));
  }, []);

  const rateProduct = useCallback((productId: number, stars: number) => {
    if (currentUser.isGuest) { showToast('سجّل دخولك لتتمكن من تقييم المنتجات'); return; }
    setMyRatings(prev => {
      const oldStar = prev[productId] || 0;
      setRatings(r => {
        const ex = r[productId] || { sum: 0, count: 0 };
        return { ...r, [productId]: { sum: ex.sum - oldStar + stars, count: oldStar ? ex.count : ex.count + 1 } };
      });
      return { ...prev, [productId]: stars };
    });
  }, [currentUser.isGuest, showToast]);

  const enableNotif = useCallback(async () => {
    if (!('Notification' in window)) { showToast('المتصفح لا يدعم التنبيهات'); return; }
    const perm = await Notification.requestPermission();
    if (perm === 'granted') { setNotifOn(true); showToast('تم تفعيل التنبيهات!'); }
    else { showToast('لم يتم منح إذن التنبيهات'); }
  }, [showToast]);

  const productRatings = useMemo(() =>
    Object.fromEntries(Object.entries(ratings).map(([id, r]) => [id, { avg: r.count ? r.sum / r.count : 0, count: r.count }])),
  [ratings]);

  // ── Checkout ────────────────────────────────────────────────────────
  const checkout = useCallback(async (data: Record<string, unknown> = {}) => {
    if (checkoutBusy.current) return;
    if (currentUser.isGuest) { showToast('⚠️ سجّل دخولك أو أنشئ حساباً للإتمام'); return; }
    checkoutBusy.current = true;
    const items = Object.entries(cart).map(([id, qty]) => {
      const p = products.find(x => x.id === Number(id));
      if (!p) return null;
      const price = p.discount > 0 ? p.price * (1 - p.discount / 100) : p.price;
      return { id: p.id, name: p.name, qty, price };
    }).filter(Boolean) as { id: number; name: string; qty: number; price: number }[];
    if (!items.length) { checkoutBusy.current = false; return; }

    const subtotal = items.reduce((s, i) => s + i.price * i.qty, 0);
    const discountAmount = appliedCoupon ? (appliedCoupon.isPercent ? subtotal * appliedCoupon.value / 100 : appliedCoupon.value) : 0;
    const loyaltyUsed = (data.loyaltyUsed as number) || 0;
    const total = Math.max(0, subtotal - discountAmount - loyaltyUsed);

    const { data: newOrder, error } = await supabase.from('orders').insert({
      user_id: currentUser.id, user_name: currentUser.name, user_phone: currentUser.phone,
      items, subtotal, discount_amount: discountAmount + loyaltyUsed, total,
      coupon_code: appliedCoupon?.code || null, status: 'pending',
      notes: [data.address ? `📍 ${data.address}` : '', data.phone ? `📞 ${data.phone}` : '', data.slot && data.slot !== 'asap' ? `🕐 ${data.slot}` : '', data.payment ? `💳 ${data.payment}` : '', data.notes || ''].filter(Boolean).join(' | '),
    }).select().single();

    if (error) { showToast('❌ فشل إرسال الطلب: ' + error.message); checkoutBusy.current = false; return; }
    if (newOrder) { setOrders(prev => [{ ...newOrder, date: (newOrder as Record<string, unknown>).created_at } as Order, ...prev]); }

    const loyaltyConf = lsGet('tq_loyalty_config', { enabled: true, shekelPerPoint: 100, pointValue: 1 }) as { enabled: boolean; shekelPerPoint: number };
    const earned = loyaltyConf.enabled ? Math.floor(total / (loyaltyConf.shekelPerPoint || 100)) : 0;
    setLoyaltyPoints(prev => Math.max(0, prev - loyaltyUsed) + earned);
    setCart({});
    setCartOpen(false);
    setAppliedCoupon(null);
    checkoutBusy.current = false;
    setOrderSuccess({ orderId: newOrder?.id, total, items, earned });
    setTimeout(() => setShowLuckyWheel(true), 2000);
  }, [cart, products, showToast, currentUser, appliedCoupon]);

  const undoRemove = useCallback(() => {
    if (!undoSnack) return;
    if (undoTimerRef.current) clearTimeout(undoTimerRef.current);
    setCart(prev => ({ ...prev, [undoSnack.id]: undoSnack.qty }));
    setUndoSnack(null);
    showToast('تم التراجع — أُعيد المنتج للسلة');
  }, [undoSnack, showToast]);

  const addShoppingItem    = useCallback((text: string) => setShoppingList(prev => [...prev, { id: Date.now(), text, done: false }]), []);
  const toggleShoppingItem = useCallback((id: number) => setShoppingList(prev => prev.map(i => i.id === id ? { ...i, done: !i.done } : i)), []);
  const deleteShoppingItem = useCallback((id: number) => setShoppingList(prev => prev.filter(i => i.id !== id)), []);
  const clearDoneItems     = useCallback(() => setShoppingList(prev => prev.filter(i => !i.done)), []);

  const reorder = useCallback((order: Order) => {
    order.items.forEach(item => {
      const p = products.find(x => x.id === item.id);
      if (!p || p.stock === 0) return;
      const maxQty = p.stock > 0 ? Math.min(item.qty, p.stock) : item.qty;
      setCart(prev => ({ ...prev, [p.id]: Math.min((prev[p.id] || 0) + maxQty, p.stock > 0 ? p.stock : 9999) }));
    });
    setShowOrders(false); setCartOpen(true);
    showToast('تم إضافة المنتجات من الطلب السابق إلى سلتك');
  }, [products, showToast]);

  const cancelOrder = useCallback(async (id: number | string) => {
    const { error } = await supabase.from('orders').update({ status: 'cancelled' }).eq('id', id);
    if (error) { showToast('❌ فشل إلغاء الطلب'); return; }
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'cancelled' as const } : o));
    showToast('تم إلغاء الطلب');
  }, [showToast]);

  const openProduct = useCallback((product: Product) => {
    setSelectedProduct(product);
    setRecentlyViewed(prev => [product.id, ...prev.filter(id => id !== product.id)].slice(0, 8));
  }, []);

  const canCheckIn = useMemo(() => {
    if (!lastCheckIn) return true;
    return new Date(lastCheckIn).toDateString() !== new Date().toDateString();
  }, [lastCheckIn]);

  const doCheckIn = useCallback(() => {
    if (currentUser.isGuest) { showToast('سجّل دخولك لجمع نقاط الولاء اليومية'); return; }
    if (!canCheckIn) return;
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    const wasYesterday = lastCheckIn && new Date(lastCheckIn).toDateString() === yesterday;
    const newStreak = wasYesterday ? checkInStreak + 1 : 1;
    const bonus = newStreak >= 7 ? 15 : newStreak >= 3 ? 10 : 5;
    setCheckInStreak(newStreak);
    setLastCheckIn(new Date().toISOString());
    setLoyaltyPoints(prev => prev + bonus);
    showToast(`🎉 تسجيل يومي! +${bonus} نقطة${newStreak > 1 ? ` · ${newStreak} يوم متتالي 🔥` : ''}`);
  }, [canCheckIn, lastCheckIn, checkInStreak, showToast, currentUser.isGuest]);

  const toggleWatch = useCallback((product: Product) => {
    setWatchList(prev => {
      if (prev[product.id]) { showToast(`تم إلغاء تنبيه السعر لـ ${product.name}`); const n = { ...prev }; delete n[product.id]; return n; }
      showToast(`سيتم تنبيهك عند تخفيض سعر ${product.name}`);
      return { ...prev, [product.id]: product.price };
    });
  }, [showToast]);

  const addReview = useCallback((review: { productId: number; author: string; text: string; stars: number; date: string }) => {
    if (currentUser.isGuest) { showToast('سجّل دخولك لكتابة مراجعة'); return; }
    const pid = review.productId;
    setTextReviews(prev => ({ ...prev, [pid]: [...(prev[pid] || []), { id: Date.now(), author: review.author || currentUser.name, text: review.text, stars: review.stars, date: review.date }] }));
    showToast('شكراً! تم نشر مراجعتك ⭐');
  }, [showToast, currentUser]);

  const startVoice = useCallback(() => {
    const SR = (window as unknown as Record<string, unknown>).SpeechRecognition || (window as unknown as Record<string, unknown>).webkitSpeechRecognition;
    if (!SR) { showToast('المتصفح لا يدعم البحث الصوتي'); return; }
    const sr = new (SR as new () => { lang: string; continuous: boolean; interimResults: boolean; onstart: () => void; onend: () => void; onerror: () => void; onresult: (e: { results: { 0: { 0: { transcript: string } } } }) => void; start: () => void })();
    sr.lang = 'ar-SA'; sr.continuous = false; sr.interimResults = false;
    sr.onstart = () => setVoiceActive(true);
    sr.onend = () => setVoiceActive(false);
    sr.onerror = () => { setVoiceActive(false); showToast('لم يتم التعرف على الصوت'); };
    sr.onresult = (e) => { const t = e.results[0][0].transcript.trim(); setSearch(t); setShowFavs(false); setSelectedCat('all'); addToHistory(t); setShowSearchDrop(true); };
    try { sr.start(); } catch { setVoiceActive(false); }
  }, [showToast, addToHistory]);

  const searchSuggestions = useMemo(() => {
    if (!search) return [];
    const q = normalizeAr(search);
    return products.filter(p => normalizeAr(p.name).includes(q)).slice(0, 6);
  }, [products, search]);

  const hasActiveFilters = filters.discountOnly || filters.inStockOnly || filters.sort !== 'default' || filters.minPrice > 0 || filters.maxPrice < maxP || (filters.labels || []).length > 0;
  const unreadNotifCount = useMemo(() => notifications.filter(n => n.time > lastNotifRead).length, [notifications, lastNotifRead]);
  const greeting = useMemo(() => { const h = new Date().getHours(); if (h >= 5 && h < 12) return '☀️ صباح الخير'; if (h >= 12 && h < 17) return '🌤️ ظهر سعيد'; if (h >= 17 && h < 21) return '🌆 مساء الخير'; return '🌙 مساء النور'; }, []);

  const filteredProducts = useMemo(() => {
    let list = products;
    if (showFavs) list = list.filter(p => favorites.has(p.id));
    else if (selectedCat !== 'all') list = list.filter(p => p.category === selectedCat);
    if (search) { const q = normalizeAr(search); list = list.filter(p => normalizeAr(p.name).includes(q)); }
    if (filters.discountOnly)  list = list.filter(p => p.discount > 0);
    if (filters.inStockOnly)   list = list.filter(p => p.stock > 0);
    if ((filters.labels || []).length > 0) list = list.filter(p => filters.labels.includes(p.label));
    list = list.filter(p => p.price >= filters.minPrice && p.price <= (filters.maxPrice === 9999 ? Infinity : filters.maxPrice));
    if (filters.sort === 'price_asc')  list = [...list].sort((a, b) => a.price - b.price);
    if (filters.sort === 'price_desc') list = [...list].sort((a, b) => b.price - a.price);
    if (filters.sort === 'discount')   list = [...list].sort((a, b) => b.discount - a.discount);
    return list;
  }, [products, selectedCat, search, showFavs, favorites, filters]);

  // ── Admin view ──────────────────────────────────────────────────────
  if (view === 'admin') {
    return <AdminPanel products={products} setProducts={setProducts} storeOpen={storeOpen} setStoreOpen={setStoreOpen} onExit={() => setView('customer')} orders={orders} setOrders={setOrders} waNumber={waNumber} setWaNumber={setWaNumber} coupons={coupons} setCoupons={setCoupons} announcement={announcement} setAnnouncement={setAnnouncement} freeGiftConfig={freeGiftConfig} setFreeGiftConfig={setFreeGiftConfig} sendBroadcast={sendBroadcast}/>;
  }

  // ── Main render ─────────────────────────────────────────────────────
  return (
    <div data-theme={darkMode ? 'dark' : ''} style={{ minHeight: '100vh', background: 'var(--bg)', fontFamily: 'Almarai,sans-serif', color: 'var(--text)', direction: 'rtl' }}>

      {/* Announcement ticker */}
      {announcement && announcement !== dismissedAnn && (
        <div style={{ background: 'linear-gradient(90deg,#08a6cb 0%,#0b8aaa 50%,#08a6cb 100%)', padding: '5px 0', display: 'flex', alignItems: 'center' }}>
          <div style={{ flex: 1, overflow: 'hidden' }}>
            <div style={{ display: 'inline-block', whiteSpace: 'nowrap', animation: 'tickerScroll 28s linear infinite', willChange: 'transform', fontSize: 13, fontWeight: 700, color: '#fff', fontFamily: "'Cairo',sans-serif" }}>
              {`   📢 ${announcement}       📢 ${announcement}   `}
            </div>
          </div>
          <button onClick={() => setDismissedAnn(announcement)} title="إغلاق" aria-label="إغلاق الإعلان"
            style={{ flexShrink: 0, background: 'rgba(0,0,0,0.15)', border: 'none', borderRadius: '50%', width: 22, height: 22, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', marginLeft: 8, marginRight: 8 }}>
            <XIcon size={12} color="#fff"/>
          </button>
        </div>
      )}

      {/* Store open/closed bar */}
      <div style={{ background: storeOpen ? 'linear-gradient(90deg,#22c55e,#16a34a)' : 'linear-gradient(90deg,#ef4444,#dc2626)', color: '#fff', textAlign: 'center', padding: '4px 16px', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 8 }}>
        <span style={{ width: 7, height: 7, borderRadius: '50%', background: 'rgba(255,255,255,0.9)', display: 'inline-block', animation: storeOpen ? 'pulseDot 2s infinite' : 'none' }}/>
        {storeOpen ? 'المتجر مفتوح الآن — أطلب وسيصلك خلال 2–4 ساعات' : 'المتجر مغلق حالياً — سيعود قريباً'}
      </div>

      {/* Header */}
      <header style={{ background: 'var(--surface)', boxShadow: '0 1px 0 rgba(0,0,0,0.06),0 4px 16px rgba(0,0,0,0.07)', position: 'sticky', top: 0, zIndex: 200, borderBottom: 'none' }}>
        <div style={{ height: 3, background: `linear-gradient(90deg,${TEAL} 0%,${GREEN} 100%)`, position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 1 }}/>
        <div style={{ maxWidth: 1200, margin: '0 auto', padding: winW <= 768 ? '10px 14px' : '11px 20px', display: 'flex', alignItems: 'center', gap: winW <= 768 ? 10 : 14 }}>
          {/* Logo */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0 }}>
            <img src="logo.png?v=3" alt="Top Quality Super Market" style={{ height: winW <= 768 ? 36 : 44, width: 'auto', display: 'block' }}/>
            {winW > 768 && !currentUser.isGuest && (userProfile?.name || currentUser?.name) && (
              <div style={{ fontSize: 12, color: TEAL, fontWeight: 700, fontFamily: "'Cairo',sans-serif" }}>{greeting}، {(userProfile?.name || currentUser?.name || '').split(' ')[0]}</div>
            )}
            {winW > 768 && currentUser.isGuest && (
              <div style={{ fontSize: 11, color: '#f97316', fontWeight: 700, background: '#fff7ed', borderRadius: 8, padding: '3px 8px' }}>تصفح كضيف</div>
            )}
          </div>

          {/* Search */}
          <div style={{ flex: 1, position: 'relative' }}>
            <div style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', pointerEvents: 'none', zIndex: 1 }}><SearchIcon size={16} color="#9ca3af"/></div>
            <input value={search}
              onChange={e => { setSearch(e.target.value); setShowFavs(false); setSelectedCat('all'); setShowSearchDrop(true); }}
              placeholder="ابحث عن منتج..."
              onFocus={e => { e.target.style.borderColor = TEAL; setShowSearchDrop(true); }}
              onBlur={e => { e.target.style.borderColor = 'var(--border)'; setTimeout(() => setShowSearchDrop(false), 160); }}
              onKeyDown={e => { if (e.key === 'Escape') { setShowSearchDrop(false); (e.target as HTMLInputElement).blur(); } if (e.key === 'Enter' && search.trim()) { addToHistory(search.trim()); setShowSearchDrop(false); } }}
              style={{ width: '100%', padding: '10px 40px 10px 40px', border: '1.5px solid var(--border)', borderRadius: 10, fontFamily: 'Almarai,sans-serif', fontSize: 14, color: 'var(--text)', outline: 'none', transition: 'border-color 0.2s', background: 'var(--input-bg,var(--surface))' }}/>
            {search && (
              <button onClick={() => { setSearch(''); setShowSearchDrop(false); }} title="مسح البحث" aria-label="مسح البحث"
                style={{ position: 'absolute', left: 36, top: '50%', transform: 'translateY(-50%)', zIndex: 2, background: 'rgba(0,0,0,0.06)', border: 'none', borderRadius: '50%', width: 22, height: 22, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <XIcon size={12} color="#666"/>
              </button>
            )}
            <button onClick={startVoice} title="بحث صوتي" aria-label="بحث صوتي"
              style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', zIndex: 2, background: voiceActive ? 'rgba(239,68,68,0.1)' : 'transparent', border: 'none', borderRadius: 8, cursor: 'pointer', display: 'flex', alignItems: 'center', padding: '4px' }}>
              <MicIcon size={17} color={voiceActive ? '#ef4444' : '#9ca3af'}/>
            </button>
            <SearchDropdown show={showSearchDrop} search={search} suggestions={searchSuggestions} history={searchHistory}
              onSelect={term => { setSearch(term); setShowFavs(false); setSelectedCat('all'); addToHistory(term); setShowSearchDrop(false); }}
              onClearHistory={() => setSearchHistory([])}/>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: winW <= 768 ? 5 : 6, alignItems: 'center', flexShrink: 0 }}>
            {winW > 768 && <button onClick={() => setListView(v => !v)} title={listView ? 'عرض شبكة' : 'عرض قائمة'} aria-label={listView ? 'عرض شبكة' : 'عرض قائمة'} style={{ background: listView ? GREEN + '15' : 'transparent', border: `1.5px solid ${listView ? GREEN + '50' : 'var(--border)'}`, borderRadius: 9, padding: '8px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{listView ? <GridIcon size={17} color={GREEN}/> : <ListIcon size={17} color="#9ca3af"/>}</button>}
            {winW > 768 && <button onClick={() => setShowFilters(!showFilters)} title="فلاتر" aria-label="فلاتر" style={{ background: (showFilters || hasActiveFilters) ? GREEN + '15' : 'transparent', border: `1.5px solid ${(showFilters || hasActiveFilters) ? GREEN + '50' : 'var(--border)'}`, borderRadius: 9, padding: '8px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', position: 'relative' }}><SlidersIcon size={17} color={(showFilters || hasActiveFilters) ? GREEN : '#9ca3af'}/>{hasActiveFilters && <span style={{ position: 'absolute', top: 5, right: 5, width: 6, height: 6, borderRadius: '50%', background: GREEN, border: '2px solid #fff' }}/>}</button>}
            {winW > 768 && <button onClick={() => { setShowFavs(!showFavs); setSearch(''); setSelectedCat('all'); }} title="المفضلة" aria-label="المفضلة" style={{ background: showFavs ? '#fce4ec' : 'transparent', border: `1.5px solid ${showFavs ? '#fca5a5' : 'var(--border)'}`, borderRadius: 9, padding: '8px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}><HeartIcon size={17} color={showFavs ? '#ef4444' : '#9ca3af'} filled={showFavs}/>{favorites.size > 0 && <span style={{ background: '#ef4444', color: '#fff', borderRadius: '50%', width: 16, height: 16, fontSize: 9, fontWeight: 900, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>{favorites.size}</span>}</button>}

            <button onClick={() => { setShowNotifCenter(true); setLastNotifRead(Date.now()); }} title="إشعارات" aria-label="إشعارات"
              style={{ background: unreadNotifCount > 0 ? GREEN + '15' : 'transparent', border: `1.5px solid ${unreadNotifCount > 0 ? GREEN + '50' : 'var(--border)'}`, borderRadius: 9, padding: '8px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', position: 'relative' }}>
              <BellIcon size={17} color={unreadNotifCount > 0 ? GREEN : '#9ca3af'}/>
              {unreadNotifCount > 0 && <span style={{ position: 'absolute', top: 3, right: 3, minWidth: 15, height: 15, borderRadius: 8, background: '#ef4444', border: '2px solid #fff', fontSize: 8, fontWeight: 900, color: '#fff', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '0 2px' }}>{unreadNotifCount > 9 ? '9+' : unreadNotifCount}</span>}
            </button>

            <button onClick={() => setCartOpen(true)} title="السلة" aria-label={`السلة${cartCount > 0 ? ` — ${cartCount} منتج` : ''}`}
              style={{ background: cartCount > 0 ? `linear-gradient(135deg,${GREEN},#7fb82e)` : 'transparent', border: `1.5px solid ${cartCount > 0 ? 'transparent' : 'var(--border)'}`, borderRadius: 9, padding: '8px 13px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, fontFamily: 'Almarai,sans-serif', fontWeight: 800, fontSize: 14, color: cartCount > 0 ? '#fff' : '#9ca3af', boxShadow: cartCount > 0 ? '0 3px 10px rgba(150,203,63,0.35)' : 'none' }}>
              <CartIcon size={17} color={cartCount > 0 ? '#fff' : '#9ca3af'}/> {cartCount > 0 && cartCount}
            </button>

            {winW > 768 && (currentUser.isGuest
              ? <button onClick={onGoToLogin} style={{ background: `linear-gradient(135deg,${TEAL},#158fa6)`, border: 'none', borderRadius: 9, padding: '8px 14px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 6, color: '#fff', fontFamily: 'Almarai,sans-serif', fontSize: 13, fontWeight: 700, boxShadow: '0 3px 10px rgba(8,166,203,0.3)' }}><UserIcon size={16} color="#fff"/> دخول / تسجيل</button>
              : <button onClick={() => setShowProfile(true)} style={{ background: 'transparent', border: '1.5px solid var(--border)', borderRadius: 9, padding: '8px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 5 }}><UserIcon size={17} color={GREEN}/>{loyaltyPoints > 0 && <span style={{ background: `linear-gradient(135deg,${GREEN},#7fb82e)`, color: '#fff', borderRadius: 20, padding: '1px 7px', fontSize: 10, fontWeight: 900 }}>⭐{loyaltyPoints}</span>}</button>
            )}

            <button onClick={() => setDarkMode(v => !v)} title={darkMode ? 'نهاري' : 'ليلي'} aria-label={darkMode ? 'الوضع النهاري' : 'الوضع الليلي'}
              style={{ background: darkMode ? '#1e293b' : 'transparent', border: `1.5px solid ${darkMode ? '#334155' : 'var(--border)'}`, borderRadius: 9, padding: '8px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
              {darkMode ? <SunIcon size={17} color="#fbbf24"/> : <MoonIcon size={17} color="#9ca3af"/>}
            </button>

            {winW > 768 && currentUser.isAdmin && (
              <button onClick={() => setView('admin')} title="الإدارة" aria-label="لوحة الإدارة"
                style={{ background: 'transparent', border: '1.5px solid var(--border)', borderRadius: 9, padding: '8px 10px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <SettingsIcon size={18} color="#9ca3af"/>
              </button>
            )}
          </div>
        </div>

        {/* Category pills */}
        {!showFavs && !search && (
          <div className="tq-scroll-fade" style={{ width: '100%' }}>
            <div className="tq-cat-scroll" style={{ display: 'flex', gap: 6, padding: '0 12px 10px', overflowX: 'auto', scrollbarWidth: 'none' }}>
              {CATEGORIES.map(cat => <CategoryPill key={cat.id} cat={cat} active={selectedCat === cat.id} onSelect={id => { setSelectedCat(id); setShowFavs(false); setSearch(''); }}/>)}
            </div>
          </div>
        )}
      </header>

      {/* Main content */}
      <main style={{ maxWidth: 1200, margin: '0 auto', padding: `${winW <= 768 ? '14px 12px' : '24px 20px'} ${winW <= 768 ? '80px' : compareList.length > 0 ? '110px' : '24px'}` }}>
        {/* Mobile toolbar */}
        {winW <= 768 && (
          <div style={{ display: 'flex', gap: 7, marginBottom: 14, overflowX: 'auto', paddingBottom: 4, scrollbarWidth: 'none' }}>
            <button onClick={() => setShowFilters(v => !v)} style={{ background: (showFilters || hasActiveFilters) ? GREEN + '18' : '#fff', color: (showFilters || hasActiveFilters) ? GREEN : '#6b7280', border: `1.5px solid ${(showFilters || hasActiveFilters) ? GREEN + '60' : '#e5e7eb'}`, borderRadius: 20, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0, whiteSpace: 'nowrap' }}>
              <SlidersIcon size={13} color={(showFilters || hasActiveFilters) ? GREEN : '#9ca3af'}/> فلتر{hasActiveFilters ? ' ●' : ''}
            </button>
            <button onClick={() => setListView(v => !v)} style={{ background: listView ? GREEN + '18' : '#fff', border: `1.5px solid ${listView ? GREEN + '60' : '#e5e7eb'}`, borderRadius: 20, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0, color: listView ? GREEN : '#6b7280' }}>
              {listView ? <GridIcon size={13} color={GREEN}/> : <ListIcon size={13} color="#9ca3af"/>} {listView ? 'شبكة' : 'قائمة'}
            </button>
            {currentUser.isAdmin && (
              <button onClick={() => setView('admin')} style={{ background: TEAL + '12', color: TEAL, border: `1.5px solid ${TEAL}40`, borderRadius: 20, padding: '6px 14px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700, display: 'flex', alignItems: 'center', gap: 5, flexShrink: 0 }}>
                <SettingsIcon size={13} color={TEAL}/> الإدارة
              </button>
            )}
          </div>
        )}

        {showFilters && !showFavs && <FilterPanel filters={filters} setFilters={setFilters} products={products}/>}

        {/* Check-in */}
        {!showFavs && !search && selectedCat === 'all' && canCheckIn && !currentUser.isGuest && (
          <div style={{ background: 'linear-gradient(135deg,rgba(249,115,22,0.08),rgba(250,204,21,0.1))', border: '1.5px solid rgba(249,115,22,0.25)', borderRadius: 14, padding: '13px 18px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 12, flexWrap: 'wrap' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              <div style={{ width: 44, height: 44, borderRadius: 12, background: 'rgba(249,115,22,0.12)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 22, flexShrink: 0 }}>🎁</div>
              <div>
                <div style={{ fontWeight: 800, fontSize: 14, color: DARK }}>تسجيل يومي — احصل على نقاط مجانية</div>
                <div style={{ fontSize: 12, color: '#6b7280', marginTop: 2 }}>{checkInStreak > 0 ? `🔥 ${checkInStreak} يوم متتالي` : 'سجّل كل يوم واكسب نقاط الولاء'}</div>
              </div>
            </div>
            <button onClick={doCheckIn} style={{ background: 'linear-gradient(135deg,#f97316,#f59e0b)', color: '#fff', border: 'none', borderRadius: 9, padding: '9px 20px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 13, fontWeight: 800, flexShrink: 0, boxShadow: '0 3px 10px rgba(249,115,22,0.35)' }}>
              +{checkInStreak >= 7 ? 15 : checkInStreak >= 3 ? 10 : 5} نقطة 🎉
            </button>
          </div>
        )}

        {/* Section header */}
        {(showFavs || search) && (
          <div style={{ marginBottom: 18, display: 'flex', alignItems: 'center', gap: 10 }}>
            <h2 style={{ fontSize: 19, fontWeight: 900, color: DARK, display: 'flex', alignItems: 'center', gap: 8 }}>
              {showFavs ? <><HeartIcon size={20} color="#e74c3c" filled/> المفضلة</> : <><SearchIcon size={20} color={DARK}/> نتائج &ldquo;{search}&rdquo;</>}
            </h2>
            <span style={{ background: GREEN + '18', color: GREEN, borderRadius: 20, padding: '3px 12px', fontSize: 13, fontWeight: 700 }}>{filteredProducts.length} منتج</span>
          </div>
        )}

        {/* Products grid */}
        {productsLoading && products.length === 0 ? (
          <div style={{ display: 'grid', gridTemplateColumns: winW <= 480 ? 'repeat(2,1fr)' : 'repeat(auto-fill,minmax(210px,1fr))', gap: winW <= 480 ? 12 : 20 }}>
            {[1, 2, 3, 4, 5, 6].map(i => (
              <div key={i} style={{ background: 'var(--surface)', borderRadius: 20, overflow: 'hidden' }}>
                <div className="tq-skeleton" style={{ height: 175, borderRadius: 0 }}/>
                <div style={{ padding: '14px 14px 12px', display: 'flex', flexDirection: 'column', gap: 10 }}>
                  <div className="tq-skeleton" style={{ height: 16, width: '70%' }}/>
                  <div className="tq-skeleton" style={{ height: 44, width: '100%', borderRadius: 12 }}/>
                </div>
              </div>
            ))}
          </div>
        ) : filteredProducts.length === 0 ? (
          <div style={{ textAlign: 'center', padding: '70px 20px', animation: 'fadeIn 0.4s ease' }}>
            <div style={{ width: 88, height: 88, borderRadius: '50%', background: 'rgba(8,166,203,0.06)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 18px' }}>
              {showFavs ? <HeartIcon size={42} color="#f5b7b1"/> : <SearchIcon size={42} color="#d0d5dd"/>}
            </div>
            <p style={{ fontSize: 18, fontWeight: 800, color: '#9ca3af', marginBottom: 6 }}>{showFavs ? 'قائمة المفضلة فارغة' : 'لا توجد نتائج'}</p>
            <p style={{ fontSize: 14, color: '#bbb' }}>{showFavs ? 'اضغط على ❤️ على أي منتج لحفظه هنا' : 'جرب كلمة بحث مختلفة أو تصفح الأقسام'}</p>
          </div>
        ) : (
          <div style={{ display: 'grid', gridTemplateColumns: listView ? '1fr' : winW <= 480 ? 'repeat(2,1fr)' : 'repeat(auto-fill,minmax(210px,1fr))', gap: listView ? 10 : winW <= 480 ? 12 : 20 }}>
            {filteredProducts.map((product, i) => (
              <ProductCard key={product.id} product={product} onAdd={addToCart} onFav={toggleFav} isFav={favorites.has(product.id)} inCart={cart[product.id] || 0} onCompare={toggleCompare} inCompare={compareList.includes(product.id)} onSelect={openProduct} animDelay={i * 0.04} rating={productRatings[product.id]} isWatched={watchList[product.id] !== undefined} onWatch={toggleWatch} listMode={listView}/>
            ))}
          </div>
        )}
      </main>

      {/* Footer */}
      <SiteFooter waNumber={waNumber} storeOpen={storeOpen} onNav={action => {
        if (action.type === 'home') { setSelectedCat('all'); setShowFavs(false); setSearch(''); setFilters({ minPrice: 0, maxPrice: 9999, discountOnly: false, inStockOnly: false, sort: 'default', labels: [] }); }
        if (action.type === 'cat' && action.id) { setSelectedCat(action.id); setShowFavs(false); setSearch(''); }
        if (action.type === 'discounts') { setSelectedCat('all'); setShowFavs(false); setSearch(''); setFilters(f => ({ ...f, discountOnly: true })); }
        if (action.type === 'orders') setShowOrders(true);
        if (action.type === 'profile') setShowProfile(true);
      }}/>

      {/* AI button (desktop) */}
      {winW > 768 && (
        <button onClick={() => setShowAI(true)}
          style={{ position: 'fixed', bottom: compareList.length > 0 ? 86 : 28, left: 28, zIndex: 500, background: `linear-gradient(135deg,${TEAL},#0b7d96)`, color: '#fff', border: 'none', borderRadius: 26, padding: '14px 22px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 9, boxShadow: `0 6px 24px rgba(31,159,179,0.45)` }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'} onMouseLeave={e => e.currentTarget.style.transform = ''}>
          <BotIcon size={20} color="#fff"/> مساعد ذكي
        </button>
      )}

      {/* Scroll top */}
      {showScrollTop && (
        <button onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })} aria-label="العودة للأعلى"
          style={{ position: 'fixed', bottom: winW <= 768 ? 80 : 60, left: '50%', transform: 'translateX(-50%)', zIndex: 450, background: GREEN, color: '#fff', border: 'none', borderRadius: '50%', width: 44, height: 44, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 4px 18px rgba(140,198,63,0.5)', animation: 'toastUp 0.25s ease' }}>
          <ArrowUpIcon size={20} color="#fff"/>
        </button>
      )}

      {/* Compare bar */}
      <CompareBar compareList={compareList} products={products} onCompare={() => setShowCompare(true)} onClear={() => setCompareList([])} onRemove={id => setCompareList(prev => prev.filter(x => x !== id))}/>

      {/* Overlays */}
      {cartOpen && <CartDrawer cart={cart} products={products} onClose={() => setCartOpen(false)} onUpdate={updateCart} storeOpen={storeOpen} smartTip={null} appliedCoupon={appliedCoupon} onApplyCoupon={setAppliedCoupon} onRemoveCoupon={() => setAppliedCoupon(null)} onCheckout={checkout} coupons={coupons} userProfile={userProfile} loyaltyPoints={currentUser.isGuest ? 0 : loyaltyPoints} waNumber={waNumber} freeGiftConfig={freeGiftConfig} isGuest={currentUser.isGuest}/>}

      {selectedProduct && <ProductDetailModal product={selectedProduct} products={products} cart={cart} onClose={() => setSelectedProduct(null)} onAdd={addToCart} onFav={toggleFav} isFav={favorites.has(selectedProduct.id)} inCart={cart[selectedProduct.id] || 0} onUpdate={updateCart} onSelect={openProduct} rating={productRatings[selectedProduct.id]} myRating={myRatings[selectedProduct.id]} onRate={s => rateProduct(selectedProduct.id, s)} reviews={textReviews[selectedProduct.id] || []} onAddReview={r => addReview({ ...r, productId: selectedProduct.id, author: r.author || currentUser.name })}/>}

      {showCompare && <CompareModal compareList={compareList} products={products} onClose={() => setShowCompare(false)}/>}
      {showAI && <AIChat products={products} cart={cart} favorites={favorites} onAddToCart={addToCart} onToggleFav={toggleFav} onClose={() => setShowAI(false)}/>}
      {showShoppingList && <ShoppingListPanel list={shoppingList} onAdd={addShoppingItem} onToggle={toggleShoppingItem} onDelete={deleteShoppingItem} onClearDone={clearDoneItems} onClose={() => setShowShoppingList(false)}/>}
      {showOrders && <OrdersPanel orders={orders} products={products} onReorder={reorder} onCancel={cancelOrder} onClose={() => setShowOrders(false)}/>}
      {showProfile && <UserProfilePanel profile={userProfile} onSave={setUserProfile} onClose={() => setShowProfile(false)} loyaltyPoints={loyaltyPoints} orders={orders} products={products} currentUser={currentUser} onLogout={() => { setShowProfile(false); onLogout(); }}/>}
      {showNotifCenter && <NotifCenterPanel notifications={notifications} notifOn={notifOn} onToggleNotif={() => { if (!notifOn) enableNotif(); else { setNotifOn(false); showToast('تم إيقاف إشعارات الجهاز'); } }} onClose={() => setShowNotifCenter(false)} onClear={() => setNotifications([])}/>}
      {showLuckyWheel && <LuckyWheelModal onClose={() => setShowLuckyWheel(false)} onClaim={pts => { if (pts > 0) { setLoyaltyPoints(prev => prev + pts); showToast(`🎰 عجلة الحظ: +${pts} نقطة مكافأة!`); } }}/>}

      {/* Order success */}
      {orderSuccess && (
        <div style={{ position: 'fixed', inset: 0, zIndex: 4000, background: 'rgba(0,0,0,0.65)', backdropFilter: 'blur(6px)', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 16 }}
          onClick={e => e.target === e.currentTarget && setOrderSuccess(null)}>
          <div style={{ background: 'var(--surface)', borderRadius: 24, width: 420, maxWidth: '100%', overflow: 'hidden', boxShadow: '0 24px 64px rgba(0,0,0,0.28)', animation: 'aiSlideUp 0.3s ease' }}>
            <div style={{ background: 'linear-gradient(135deg,#22c55e,#16a34a)', padding: '28px 24px', textAlign: 'center' }}>
              <div style={{ width: 72, height: 72, borderRadius: '50%', background: 'rgba(255,255,255,0.2)', display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px', fontSize: 36 }}>✅</div>
              <h2 style={{ color: '#fff', fontSize: 22, fontWeight: 900, margin: 0 }}>تم استلام طلبك!</h2>
              <p style={{ color: 'rgba(255,255,255,0.85)', fontSize: 14, margin: '8px 0 0' }}>سنتواصل معك قريباً لتأكيد الطلب 🚚</p>
            </div>
            <div style={{ padding: '24px 24px 0' }}>
              {orderSuccess.orderId && (
                <div style={{ background: '#f8f9fa', borderRadius: 12, padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                  <span style={{ fontSize: 13, color: '#888', fontWeight: 600 }}>رقم الطلب</span>
                  <span style={{ fontSize: 18, fontWeight: 900, color: TEAL }}>#{String(orderSuccess.orderId).slice(-5)}</span>
                </div>
              )}
              <div style={{ background: '#f8f9fa', borderRadius: 12, padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: '#888', fontWeight: 600 }}>إجمالي الطلب</span>
                <span style={{ fontSize: 18, fontWeight: 900, color: GREEN }}>₪{Number(orderSuccess.total).toFixed(2)}</span>
              </div>
              {orderSuccess.earned > 0 && (
                <div style={{ background: '#fff8e1', border: '1.5px solid #ffd54f', borderRadius: 12, padding: '12px 16px', marginBottom: 16, display: 'flex', alignItems: 'center', gap: 10 }}>
                  <span style={{ fontSize: 22 }}>⭐</span>
                  <div>
                    <div style={{ fontWeight: 800, fontSize: 14, color: '#f59e0b' }}>ربحت {orderSuccess.earned} نقطة ولاء!</div>
                    <div style={{ fontSize: 12, color: '#888', marginTop: 2 }}>ستُضاف نقاطك للمشتريات القادمة</div>
                  </div>
                </div>
              )}
            </div>
            <div style={{ padding: '0 24px 24px' }}>
              <button onClick={() => setOrderSuccess(null)} style={{ width: '100%', background: `linear-gradient(135deg,${GREEN},#7fb82e)`, color: '#fff', border: 'none', borderRadius: 12, padding: '12px', cursor: 'pointer', fontFamily: 'Almarai,sans-serif', fontSize: 14, fontWeight: 800 }}>
                🛒 متابعة التسوق
              </button>
            </div>
          </div>
        </div>
      )}

      {undoSnack && <UndoSnack snack={undoSnack} onUndo={undoRemove} onDismiss={() => setUndoSnack(null)}/>}
      {toast && <Toast message={toast} onDone={() => setToast(null)}/>}

      {/* Mobile bottom nav */}
      {winW <= 768 && (
        <MobileBottomNav cartCount={cartCount} orders={orders} onCart={() => setCartOpen(true)} onAI={() => setShowAI(true)} onOrders={() => setShowOrders(true)} onProfile={() => { currentUser.isGuest ? onGoToLogin() : setShowProfile(true); }} onNotif={() => { setShowNotifCenter(true); setLastNotifRead(Date.now()); }} unreadNotif={unreadNotifCount} onFavs={() => { setShowFavs(v => !v); setSearch(''); setSelectedCat('all'); }} showFavs={showFavs} isGuest={currentUser.isGuest}/>
      )}

      {/* WhatsApp float */}
      {waNumber && (
        <a href={`https://wa.me/${waNumber.replace(/\D/g, '')}?text=${encodeURIComponent('مرحباً، أريد الاستفسار عن منتجاتكم')}`} target="_blank" rel="noopener noreferrer"
          style={{ position: 'fixed', bottom: winW <= 768 ? 74 : 28, right: winW <= 768 ? 14 : 28, zIndex: 500, background: '#25D366', color: '#fff', borderRadius: winW <= 768 ? '50%' : 26, padding: winW <= 768 ? '12px' : '14px 20px', textDecoration: 'none', fontFamily: 'Almarai,sans-serif', fontSize: 15, fontWeight: 800, display: 'flex', alignItems: 'center', gap: 9, boxShadow: '0 6px 24px rgba(37,211,102,0.45)', width: winW <= 768 ? 50 : undefined, height: winW <= 768 ? 50 : undefined, justifyContent: winW <= 768 ? 'center' : undefined }}
          onMouseEnter={e => e.currentTarget.style.transform = 'scale(1.06)'} onMouseLeave={e => e.currentTarget.style.transform = ''}>
          <WhatsAppIcon size={winW <= 768 ? 22 : 20}/>{winW > 768 && ' واتساب'}
        </a>
      )}
    </div>
  );
}
