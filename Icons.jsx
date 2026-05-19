// Icons.jsx — Inline SVG icon library
function SvgIcon({ size=20, color='currentColor', sw=2, fill='none', children }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={fill}
      stroke={color} strokeWidth={sw} strokeLinecap="round" strokeLinejoin="round"
      style={{ flexShrink:0, display:'inline-block', verticalAlign:'middle' }}>
      {children}
    </svg>
  );
}

const CartIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <circle cx="9" cy="21" r="1" fill={color} stroke="none"/>
    <circle cx="20" cy="21" r="1" fill={color} stroke="none"/>
    <path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.99-1.61L23 6H6"/>
  </SvgIcon>
);

const HeartIcon = ({ size=20, color='currentColor', filled=false }) => (
  <SvgIcon size={size} color={color} fill={filled ? color : 'none'}>
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z"/>
  </SvgIcon>
);

const SearchIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <circle cx="11" cy="11" r="8"/>
    <line x1="21" y1="21" x2="16.65" y2="16.65"/>
  </SvgIcon>
);

const SettingsIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <circle cx="12" cy="12" r="3"/>
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z"/>
  </SvgIcon>
);

const BotIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <rect x="3" y="11" width="18" height="10" rx="2" ry="2"/>
    <circle cx="9" cy="16" r="1.2" fill={color} stroke="none"/>
    <circle cx="15" cy="16" r="1.2" fill={color} stroke="none"/>
    <path d="M12 2a3 3 0 013 3v6H9V5a3 3 0 013-3z"/>
    <line x1="8" y1="11" x2="8" y2="8"/>
    <line x1="16" y1="11" x2="16" y2="8"/>
  </SvgIcon>
);

const PackageIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 001 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z"/>
    <polyline points="3.27 6.96 12 12.01 20.73 6.96"/>
    <line x1="12" y1="22.08" x2="12" y2="12"/>
  </SvgIcon>
);

const BarChartIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <line x1="18" y1="20" x2="18" y2="10"/>
    <line x1="12" y1="20" x2="12" y2="4"/>
    <line x1="6" y1="20" x2="6" y2="14"/>
    <line x1="2" y1="20" x2="22" y2="20"/>
  </SvgIcon>
);

const TrashIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <polyline points="3 6 5 6 21 6"/>
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2"/>
  </SvgIcon>
);

const PencilIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <path d="M17 3a2.828 2.828 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z"/>
  </SvgIcon>
);

const PlusIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <line x1="12" y1="5" x2="12" y2="19"/>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </SvgIcon>
);

const StoreIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z"/>
    <polyline points="9 22 9 12 15 12 15 22"/>
  </SvgIcon>
);

const CheckIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <polyline points="20 6 9 17 4 12"/>
  </SvgIcon>
);

const AlertIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z"/>
    <line x1="12" y1="9" x2="12" y2="13"/>
    <line x1="12" y1="17" x2="12.01" y2="17"/>
  </SvgIcon>
);

const TagIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z"/>
    <line x1="7" y1="7" x2="7.01" y2="7"/>
  </SvgIcon>
);

const ArrowUpIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <line x1="12" y1="19" x2="12" y2="5"/>
    <polyline points="5 12 12 5 19 12"/>
  </SvgIcon>
);

const XIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <line x1="18" y1="6" x2="6" y2="18"/>
    <line x1="6" y1="6" x2="18" y2="18"/>
  </SvgIcon>
);

const ImageIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2"/>
    <circle cx="8.5" cy="8.5" r="1.5"/>
    <polyline points="21 15 16 10 5 21"/>
  </SvgIcon>
);

const UploadIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <polyline points="16 16 12 12 8 16"/>
    <line x1="12" y1="12" x2="12" y2="21"/>
    <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3"/>
  </SvgIcon>
);

const MinusIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <line x1="5" y1="12" x2="19" y2="12"/>
  </SvgIcon>
);

const ShoppingBagIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z"/>
    <line x1="3" y1="6" x2="21" y2="6"/>
    <path d="M16 10a4 4 0 01-8 0"/>
  </SvgIcon>
);

const GridIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <rect x="3" y="3" width="7" height="7"/>
    <rect x="14" y="3" width="7" height="7"/>
    <rect x="14" y="14" width="7" height="7"/>
    <rect x="3" y="14" width="7" height="7"/>
  </SvgIcon>
);

const LockIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2"/>
    <path d="M7 11V7a5 5 0 0110 0v4"/>
  </SvgIcon>
);

const LayersIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <polygon points="12 2 2 7 12 12 22 7 12 2"/>
    <polyline points="2 17 12 22 22 17"/>
    <polyline points="2 12 12 17 22 12"/>
  </SvgIcon>
);

const BrainIcon = ({ size=20, color='currentColor' }) => (
  <SvgIcon size={size} color={color}>
    <path d="M9.5 2A2.5 2.5 0 007 4.5v0A2.5 2.5 0 004.5 7H4a2 2 0 000 4h.09A2.5 2.5 0 007 13.5v0A2.5 2.5 0 009.5 16h5a2.5 2.5 0 002.5-2.5v0A2.5 2.5 0 0019.5 11H20a2 2 0 000-4h-.5A2.5 2.5 0 0017 4.5v0A2.5 2.5 0 0014.5 2h-5z"/>
    <line x1="12" y1="6" x2="12" y2="16"/>
    <line x1="9" y1="9" x2="15" y2="9"/>
    <line x1="9" y1="13" x2="15" y2="13"/>
  </SvgIcon>
);

// ── Category placeholder icons ─────────────────────────────────────────
const MilkIcon = ({ size=48, color='#7cb342' }) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M8 3h8l1.5 4H6.5L8 3z"/>
    <path d="M6.5 7v13a1.5 1.5 0 001.5 1.5h8a1.5 1.5 0 001.5-1.5V7"/>
    <path d="M9.5 12h5M9.5 15.5h3.5"/>
    <path d="M10 7.5c0 1.5 4 1.5 4 0"/>
  </SvgIcon>
);

const LeafIcon = ({ size=48, color='#66bb6a' }) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M17 8C8 10 5.9 16.17 3.82 22"/>
    <path d="M21.5 2.5C21.5 2.5 13 2 9 8c-3 4.67-3.17 10.17-3.18 12"/>
    <path d="M21.5 2.5C21.5 2.5 21 11 16 15c-3.5 2.77-9 3-12.18 5"/>
  </SvgIcon>
);

const SnackIcon = ({ size=48, color='#ffa726' }) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M12 2L8 8h8l-4-6z"/>
    <rect x="6" y="8" width="12" height="13" rx="2"/>
    <line x1="12" y1="8" x2="12" y2="21"/>
    <line x1="6" y1="14.5" x2="18" y2="14.5"/>
    <circle cx="9" cy="11" r="1" fill={color} stroke="none"/>
    <circle cx="15" cy="11" r="1" fill={color} stroke="none"/>
  </SvgIcon>
);

const CupIcon = ({ size=48, color='#42a5f5' }) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M18 8h1.5a3.5 3.5 0 010 7H18"/>
    <path d="M3 8h15v9a4 4 0 01-4 4H7a4 4 0 01-4-4V8z"/>
    <line x1="6" y1="2" x2="6" y2="5"/>
    <line x1="10" y1="2" x2="10" y2="5"/>
    <line x1="14" y1="2" x2="14" y2="5"/>
  </SvgIcon>
);

const BreadIcon = ({ size=48, color='#ffa726' }) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M3 10a6 6 0 0118 0v1H3v-1z"/>
    <path d="M3 11h18v9a1 1 0 01-1 1H4a1 1 0 01-1-1v-9z"/>
    <line x1="7.5" y1="11" x2="7.5" y2="20"/>
    <line x1="12" y1="11" x2="12" y2="20"/>
    <line x1="16.5" y1="11" x2="16.5" y2="20"/>
  </SvgIcon>
);

const MeatIcon = ({ size=48, color='#ef5350' }) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M14.5 10.5c3-3 4.5-7 4.5-7s-4 1.5-7 4.5C9.5 10.5 9 13.5 10 15.5L4.5 21l1.5 1.5 5.5-5.5c2 1 5 .5 7.5-2z"/>
    <circle cx="18" cy="6" r="1.5" fill={color} stroke="none"/>
  </SvgIcon>
);

const WheatIcon = ({ size=48, color='#8d6e63' }) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <line x1="12" y1="22" x2="12" y2="2"/>
    <path d="M12 8C8 8 5 11 5 14c2 0 5-1 7-3M12 8c4 0 7 3 7 6-2 0-5-1-7-3"/>
    <path d="M12 14c-4 0-7 2-7 5 2 0 5-1 7-3M12 14c4 0 7 2 7 5-2 0-5-1-7-3"/>
  </SvgIcon>
);

const CAT_ICONS = {
  all:       ({ size, color }) => <GridIcon size={size || 18} color={color || '#888'}/>,
  dairy:     ({ size, color }) => <MilkIcon size={size || 48} color={color || '#7cb342'}/>,
  snacks:    ({ size, color }) => <SnackIcon size={size || 48} color={color || '#ffa726'}/>,
  produce:   ({ size, color }) => <LeafIcon size={size || 48} color={color || '#66bb6a'}/>,
  beverages: ({ size, color }) => <CupIcon size={size || 48} color={color || '#42a5f5'}/>,
  bakery:    ({ size, color }) => <BreadIcon size={size || 48} color={color || '#ffa726'}/>,
  meat:      ({ size, color }) => <MeatIcon size={size || 48} color={color || '#ef5350'}/>,
  grains:    ({ size, color }) => <WheatIcon size={size || 48} color={color || '#8d6e63'}/>,
};

Object.assign(window, {
  SvgIcon, CartIcon, HeartIcon, SearchIcon, SettingsIcon, BotIcon,
  PackageIcon, BarChartIcon, TrashIcon, PencilIcon, PlusIcon,
  StoreIcon, CheckIcon, AlertIcon, TagIcon, ArrowUpIcon, XIcon,
  ImageIcon, UploadIcon, MinusIcon, ShoppingBagIcon, GridIcon, LockIcon,
  LayersIcon, BrainIcon,
  MilkIcon, LeafIcon, SnackIcon, CupIcon, BreadIcon, MeatIcon, WheatIcon,
  CAT_ICONS,
});
