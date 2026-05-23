import type { Product } from '@/types';
import { CAT_ICONS } from '@/components/ui/icons';

// Category background and icon colours
const CAT_BG: Record<string, string> = {
  dairy:     '#e8f5e9', snacks:    '#fff8e1', produce:   '#f1f8e9',
  beverages: '#e3f2fd', bakery:    '#fef9e7', meat:      '#fce4ec',
  grains:    '#fafaf0', all:       '#f5f5f5',
};
const CAT_IC: Record<string, string> = {
  dairy:     '#7cb342', snacks:    '#ffa726', produce:   '#66bb6a',
  beverages: '#42a5f5', bakery:    '#ffa726', meat:      '#ef5350',
  grains:    '#8d6e63', all:       '#bbb',
};

interface ProductThumbProps {
  product: Product;
  height?: number;
  iconSize?: number;
}

export function ProductThumb({ product, height = 130, iconSize = 56 }: ProductThumbProps) {
  const bg = CAT_BG[product.category] ?? '#f5f5f5';
  const ic = CAT_IC[product.category] ?? '#bbb';
  const CatIco = CAT_ICONS[product.category];

  if (product.image) {
    return (
      <div style={{ height, overflow: 'hidden', background: bg }}>
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          style={{ width: '100%', height: '100%', objectFit: 'cover', transition: 'transform 0.3s ease' }}
        />
      </div>
    );
  }

  return (
    <div style={{ height, background: bg, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
      {CatIco && <CatIco size={iconSize} color={ic} />}
    </div>
  );
}
