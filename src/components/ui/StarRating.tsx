import { memo } from 'react';
import { StarIcon } from './icons';

// ─── Inline 5-star rater ──────────────────────────────────────────────────────
interface StarRatingInlineProps {
  stars: number;
  onRate: (v: number) => void;
}

export function StarRatingInline({ stars, onRate }: StarRatingInlineProps) {
  return (
    <div style={{ display: 'flex', gap: 2 }}>
      {[1, 2, 3, 4, 5].map(s => (
        <button
          key={s}
          onClick={() => onRate(s)}
          aria-label={`تقييم ${s} نجوم`}
          style={{ background: 'none', border: 'none', cursor: 'pointer', padding: 2, lineHeight: 1 }}
        >
          <StarIcon size={20} color={s <= stars ? '#f39c12' : '#ddd'} filled={s <= stars} />
        </button>
      ))}
    </div>
  );
}

// ─── Read-only star display ───────────────────────────────────────────────────
interface StarRatingProps {
  avg?: number;
  count?: number;
  myRating?: number;
  onRate?: (v: number) => void;
  small?: boolean;
}

export const StarRating = memo(function StarRating({
  avg = 0,
  count = 0,
  myRating = 0,
  onRate,
  small = false,
}: StarRatingProps) {
  const size = small ? 11 : 16;

  return (
    <div style={{ display: 'flex', alignItems: 'center', gap: small ? 2 : 4 }}>
      <div style={{ display: 'flex', gap: 1 }}>
        {[1, 2, 3, 4, 5].map(s => (
          <span
            key={s}
            onClick={onRate ? () => onRate(s) : undefined}
            style={{ cursor: onRate ? 'pointer' : 'default' }}
            aria-label={onRate ? `تقييم ${s} نجوم` : undefined}
          >
            <StarIcon
              size={size}
              color={s <= Math.round(myRating || avg) ? '#f39c12' : '#ddd'}
              filled={s <= Math.round(myRating || avg)}
            />
          </span>
        ))}
      </div>
      {!small && count > 0 && (
        <span style={{ fontSize: 12, color: '#aaa' }}>
          ({count})
        </span>
      )}
      {small && count > 0 && (
        <span style={{ fontSize: 10, color: '#aaa' }}>
          {avg.toFixed(1)} ({count})
        </span>
      )}
    </div>
  );
});
