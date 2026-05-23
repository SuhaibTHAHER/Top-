import React, { memo, useState } from 'react';
import type { Product } from '@/types';
import { TEAL, GREEN } from '@/lib/constants';
import { fmt } from '@/lib/formatters';
import {
  HeartIcon, CheckIcon, PlusIcon, CartIcon,
  ScaleIcon, ShareIcon, BellIcon,
} from '@/components/ui/icons';
import { StarRating } from '@/components/ui/StarRating';
import { ProductThumb } from './ProductThumb';

interface RatingInfo {
  avg: number;
  count: number;
}

interface ProductCardProps {
  product: Product;
  onAdd: (p: Product) => void;
  onFav: (id: number) => void;
  isFav: boolean;
  inCart: number;
  onCompare: (id: number) => void;
  inCompare: boolean;
  onSelect?: (p: Product) => void;
  animDelay?: number;
  rating?: RatingInfo;
  isWatched?: boolean;
  onWatch?: (p: Product) => void;
  listMode?: boolean;
}

export const ProductCard = memo(function ProductCard({
  product, onAdd, onFav, isFav, inCart,
  onCompare, inCompare, onSelect,
  animDelay = 0, rating, isWatched, onWatch, listMode = false,
}: ProductCardProps) {
  const [added,  setAdded]  = useState(false);
  const [copied, setCopied] = useState(false);

  const finalPrice = product.discount > 0
    ? product.price * (1 - product.discount / 100)
    : product.price;
  const outOfStock = product.stock === 0;
  const lowStock   = product.stock > 0 && product.stock <= 5;
  const veryLow    = product.stock > 0 && product.stock <= 2;
  const isNew      = product.id > 31;

  const handleAdd = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (outOfStock) return;
    onAdd(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1300);
  };

  const handleCardShare = async (e: React.MouseEvent) => {
    e.stopPropagation();
    const text = `${product.name} · ${fmt(finalPrice)} فقط في Top Quality Super Market`;
    if (navigator.share) {
      try { await navigator.share({ title: product.name, text, url: window.location.href }); } catch { /* ignore */ }
    } else if (navigator.clipboard) {
      try { await navigator.clipboard.writeText(text); setCopied(true); setTimeout(() => setCopied(false), 1800); } catch { /* ignore */ }
    }
  };

  // ── List mode ────────────────────────────────────────────────────────────
  if (listMode) {
    return (
      <div
        onClick={() => onSelect?.(product)}
        style={{
          display: 'flex', alignItems: 'center', background: 'var(--surface)',
          borderRadius: 14, overflow: 'hidden', boxShadow: 'var(--card-shadow)',
          gap: 0, cursor: onSelect ? 'pointer' : 'default',
          animation: `cardIn 0.4s ease ${animDelay}s backwards`, transition: 'box-shadow 0.2s',
        }}
        onMouseEnter={e => (e.currentTarget.style.boxShadow = '0 6px 22px rgba(0,0,0,0.12)')}
        onMouseLeave={e => (e.currentTarget.style.boxShadow = '0 2px 10px rgba(0,0,0,0.06)')}
      >
        <div style={{ width: 80, flexShrink: 0, position: 'relative' }}>
          <ProductThumb product={product} height={80} iconSize={38} />
          {outOfStock && <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.5)' }} />}
        </div>
        <div style={{ flex: 1, padding: '10px 12px', minWidth: 0 }}>
          <div style={{ fontWeight: 700, fontSize: 14, color: outOfStock ? '#aaa' : 'var(--text)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {product.name}
          </div>
          <div style={{ fontSize: 12, color: '#bbb', marginTop: 2 }}>{product.desc}</div>
          {!outOfStock && rating && rating.count > 0 && <StarRating avg={rating.avg} count={rating.count} small />}
          {outOfStock && <span style={{ fontSize: 11, color: '#999', fontWeight: 700 }}>نفذت الكمية</span>}
          {!outOfStock && lowStock && (
            <span style={{ fontSize: 11, color: veryLow ? '#ef4444' : '#f97316', fontWeight: 800, animation: veryLow ? 'stockPulse 1s ease-in-out infinite' : 'none' }}>
              🔥 آخر {product.stock} قطع!
            </span>
          )}
          {!outOfStock && !lowStock && isNew && <span style={{ fontSize: 11, color: TEAL, fontWeight: 700 }}>✦ جديد</span>}
        </div>
        <div style={{ padding: '10px 12px', display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 6, flexShrink: 0 }}>
          <span style={{ fontWeight: 900, fontSize: 16, color: outOfStock ? '#bbb' : GREEN }}>{fmt(finalPrice)}</span>
          {!outOfStock && product.discount > 0 && (
            <span style={{ fontSize: 11, color: '#bbb', textDecoration: 'line-through' }}>{fmt(product.price)}</span>
          )}
          {outOfStock ? (
            <button disabled style={{ background: 'var(--surface2)', color: 'var(--text3)', border: '1px solid var(--border)', borderRadius: 9, padding: '6px 12px', fontFamily: 'Almarai,sans-serif', fontSize: 11, fontWeight: 700, cursor: 'not-allowed' }}>نفذ</button>
          ) : (
            <button onClick={handleAdd} style={{ background: added ? 'linear-gradient(135deg,#27ae60,#1e9152)' : 'linear-gradient(135deg,#96cb3f,#7fb82e)', color: '#fff', border: 'none', borderRadius: 9, padding: '6px 14px', fontFamily: 'Almarai,sans-serif', fontSize: 12, fontWeight: 700, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: 4, transition: 'all 0.2s', boxShadow: '0 2px 8px rgba(150,203,63,0.3)' }}>
              {added ? <><CheckIcon size={12} color="#fff" /> أُضيف</> : inCart > 0 ? `(${inCart})+` : <><PlusIcon size={12} color="#fff" /> أضف</>}
            </button>
          )}
        </div>
      </div>
    );
  }

  // ── Grid mode ────────────────────────────────────────────────────────────
  return (
    <div
      onClick={() => onSelect?.(product)}
      style={{
        background: 'var(--surface)', borderRadius: 20, overflow: 'hidden',
        boxShadow: inCompare ? `0 0 0 2.5px ${TEAL},0 4px 20px rgba(31,159,179,0.18)` : '0 2px 16px rgba(0,0,0,0.08)',
        transition: 'transform 0.22s,box-shadow 0.22s', position: 'relative',
        display: 'flex', flexDirection: 'column', cursor: onSelect ? 'pointer' : 'default',
        animation: `cardIn 0.4s ease ${animDelay}s backwards`,
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = 'translateY(-4px)';
        if (!inCompare) e.currentTarget.style.boxShadow = '0 12px 32px rgba(0,0,0,0.13)';
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = '';
        e.currentTarget.style.boxShadow = inCompare
          ? `0 0 0 2.5px ${TEAL},0 4px 20px rgba(31,159,179,0.18)`
          : '0 2px 16px rgba(0,0,0,0.08)';
      }}
    >
      {/* ── Product image ── */}
      <div style={{ position: 'relative', overflow: 'hidden' }}>
        <ProductThumb product={product} height={175} iconSize={64} />
        {outOfStock && <div style={{ position: 'absolute', inset: 0, background: 'rgba(255,255,255,0.55)', backdropFilter: 'grayscale(1)' }} />}

        {/* Favourite button */}
        <button
          onClick={e => { e.stopPropagation(); onFav(product.id); }}
          title={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          aria-label={isFav ? 'إزالة من المفضلة' : 'إضافة للمفضلة'}
          className="tq-btn-press"
          style={{ position: 'absolute', top: 10, right: 10, zIndex: 2, background: isFav ? '#fce4ec' : 'rgba(255,255,255,0.96)', border: 'none', borderRadius: '50%', width: 36, height: 36, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center', boxShadow: '0 2px 10px rgba(0,0,0,0.10)', transition: 'transform 0.15s, background 0.15s' }}
          onMouseEnter={e => (e.currentTarget.style.transform = 'scale(1.12)')}
          onMouseLeave={e => (e.currentTarget.style.transform = '')}
        >
          <HeartIcon size={17} color={isFav ? '#e74c3c' : '#7b8794'} filled={isFav} />
        </button>

        {/* Discount / out-of-stock / low-stock badge */}
        {outOfStock ? (
          <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 2, background: 'rgba(80,80,80,0.88)', backdropFilter: 'blur(4px)', color: '#fff', borderRadius: 8, padding: '5px 12px', fontSize: 12, fontWeight: 800 }}>نفذت الكمية</div>
        ) : product.discount > 0 ? (
          <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 2, background: 'linear-gradient(135deg,#96cb3f,#7fb82e)', color: '#fff', borderRadius: 8, padding: '5px 14px', fontSize: 13, fontWeight: 800, boxShadow: '0 2px 10px rgba(150,203,63,0.4)' }}>
            {product.discount}% OFF
          </div>
        ) : lowStock ? (
          <div style={{ position: 'absolute', top: 10, left: 10, zIndex: 2, background: veryLow ? '#ef4444' : '#f97316', color: '#fff', borderRadius: 8, padding: '5px 12px', fontSize: 11, fontWeight: 800, animation: veryLow ? 'stockPulse 1s ease-in-out infinite' : 'none' }}>
            🔥 آخر {product.stock} قطع!
          </div>
        ) : null}
      </div>

      {/* ── Product info ── */}
      <div style={{ padding: '14px 14px 12px', flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
        <div style={{ fontWeight: 800, fontSize: 15, color: outOfStock ? '#aaa' : 'var(--text)', lineHeight: 1.4 }}>
          {product.name}
          {isNew && !product.label && !outOfStock && (
            <span style={{ marginRight: 6, background: TEAL, color: '#fff', borderRadius: 6, padding: '2px 7px', fontSize: 10, fontWeight: 800, verticalAlign: 'middle' }}>جديد</span>
          )}
        </div>

        {!outOfStock && rating && rating.count > 0 && <StarRating avg={rating.avg} count={rating.count} small />}

        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 2 }}>
          {/* Price */}
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 6, flexWrap: 'wrap' }}>
            {!outOfStock && product.discount > 0 && (
              <span style={{ fontSize: 13, color: '#bbb', textDecoration: 'line-through', fontWeight: 500 }}>{fmt(product.price)}</span>
            )}
            <span style={{ fontWeight: 900, fontSize: 19, color: outOfStock ? '#bbb' : product.discount > 0 ? '#e53935' : GREEN }}>{fmt(finalPrice)}</span>
          </div>

          {/* Action icon row */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
            {[
              { key: 'cmp',   icon: <ScaleIcon size={15} color={inCompare ? TEAL : '#8b8fa3'} />,                           label: 'قارن',  onClick: (e: React.MouseEvent) => { e.stopPropagation(); onCompare(product.id); } },
              { key: 'share', icon: copied ? <CheckIcon size={15} color={GREEN} /> : <ShareIcon size={14} color="#8b8fa3" />, label: copied ? 'تم' : 'شارك', onClick: handleCardShare },
              { key: 'watch', icon: <BellIcon size={15} color={isWatched ? '#f39c12' : '#8b8fa3'} />,                        label: 'تنبيه', onClick: (e: React.MouseEvent) => { e.stopPropagation(); onWatch?.(product); }, hide: !onWatch },
            ].filter(b => !b.hide).map(b => (
              <button
                key={b.key}
                onClick={b.onClick}
                title={b.label}
                aria-label={b.label}
                className="tq-btn-press"
                style={{ background: 'none', border: '1px solid var(--border, #e8e8e8)', borderRadius: 10, width: 38, height: 38, cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 1, transition: 'all 0.15s', padding: 0 }}
                onMouseEnter={e => { e.currentTarget.style.borderColor = TEAL; e.currentTarget.style.background = 'rgba(8,166,203,0.05)'; }}
                onMouseLeave={e => { e.currentTarget.style.borderColor = ''; e.currentTarget.style.background = 'none'; }}
              >
                {b.icon}
                <span style={{ fontSize: 8, color: '#8b8fa3', fontWeight: 600, lineHeight: 1, fontFamily: 'Almarai,sans-serif' }}>{b.label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Add to cart button */}
        {outOfStock ? (
          <button disabled style={{ width: '100%', background: '#f0f0f0', color: '#aaa', border: 'none', borderRadius: 12, padding: '11px', fontFamily: 'Almarai,sans-serif', fontSize: 14, fontWeight: 700, cursor: 'not-allowed', marginTop: 4 }}>نفذ المخزون</button>
        ) : (
          <button
            onClick={handleAdd}
            className="tq-btn-press"
            style={{ width: '100%', background: added ? 'linear-gradient(135deg,#27ae60,#1e9152)' : `linear-gradient(135deg,${TEAL},#0891b2)`, color: '#fff', border: 'none', borderRadius: 12, padding: '11px', fontFamily: 'Almarai,sans-serif', fontSize: 14, fontWeight: 800, cursor: 'pointer', transition: 'all 0.2s', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 7, boxShadow: added ? '0 4px 14px rgba(39,174,96,0.3)' : `0 4px 14px rgba(8,166,203,0.25)`, marginTop: 4, minHeight: 44 }}
          >
            {added ? <><CheckIcon size={15} color="#fff" /> تمت الإضافة</> : inCart > 0 ? <><CartIcon size={15} color="#fff" /> في السلة ({inCart})</> : <><CartIcon size={15} color="#fff" /> أضف للسلة</>}
          </button>
        )}
      </div>
    </div>
  );
});
