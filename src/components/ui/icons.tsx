import React from 'react';

// ─── Base ─────────────────────────────────────────────────────────────────────
interface IconProps {
  size?: number;
  color?: string;
  fill?: string;
  sw?: number;
}

function SvgIcon({
  size = 20,
  color = 'currentColor',
  sw = 2,
  fill = 'none',
  children,
}: IconProps & { children: React.ReactNode }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={fill}
      stroke={color}
      strokeWidth={sw}
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}
    >
      {children}
    </svg>
  );
}

// ─── UI Icons ─────────────────────────────────────────────────────────────────
export const CartIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <circle cx="9" cy="21" r="1" fill={color} stroke="none" />
    <circle cx="20" cy="21" r="1" fill={color} stroke="none" />
    <path d="M1 1h4l2.68 13.39a2 2 0 001.99 1.61h9.72a2 2 0 001.99-1.61L23 6H6" />
  </SvgIcon>
);

export const HeartIcon = ({ size = 20, color = 'currentColor', filled = false }: IconProps & { filled?: boolean }) => (
  <SvgIcon size={size} color={color} fill={filled ? color : 'none'}>
    <path d="M20.84 4.61a5.5 5.5 0 00-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 00-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 000-7.78z" />
  </SvgIcon>
);

export const SearchIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </SvgIcon>
);

export const SettingsIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <circle cx="12" cy="12" r="3" />
    <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
  </SvgIcon>
);

export const BotIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <rect x="4" y="7" width="16" height="13" rx="2" />
    <circle cx="9.5" cy="12" r="1.5" fill={color} stroke="none" />
    <circle cx="14.5" cy="12" r="1.5" fill={color} stroke="none" />
    <path d="M9 16h6" strokeLinecap="round" />
    <line x1="1.5" y1="11" x2="4" y2="11" />
    <line x1="20" y1="11" x2="22.5" y2="11" />
    <line x1="12" y1="7" x2="12" y2="4" />
    <circle cx="12" cy="3" r="1.3" fill={color} stroke="none" />
  </SvgIcon>
);

export const PackageIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M21 16V8a2 2 0 00-1-1.73l-7-4a2 2 0 00-2 0l-7 4A2 2 0 001 8v8a2 2 0 001 1.73l7 4a2 2 0 002 0l7-4A2 2 0 0021 16z" />
    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
    <line x1="12" y1="22.08" x2="12" y2="12" />
  </SvgIcon>
);

export const BarChartIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <line x1="18" y1="20" x2="18" y2="10" />
    <line x1="12" y1="20" x2="12" y2="4" />
    <line x1="6" y1="20" x2="6" y2="14" />
    <line x1="2" y1="20" x2="22" y2="20" />
  </SvgIcon>
);

export const TrashIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <polyline points="3 6 5 6 21 6" />
    <path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a1 1 0 011-1h4a1 1 0 011 1v2" />
  </SvgIcon>
);

export const PencilIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M17 3a2.828 2.828 0 114 4L7.5 20.5 2 22l1.5-5.5L17 3z" />
  </SvgIcon>
);

export const PlusIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </SvgIcon>
);

export const StoreIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M3 9l9-7 9 7v11a2 2 0 01-2 2H5a2 2 0 01-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </SvgIcon>
);

export const CheckIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <polyline points="20 6 9 17 4 12" />
  </SvgIcon>
);

export const AlertIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M10.29 3.86L1.82 18a2 2 0 001.71 3h16.94a2 2 0 001.71-3L13.71 3.86a2 2 0 00-3.42 0z" />
    <line x1="12" y1="9" x2="12" y2="13" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </SvgIcon>
);

export const TagIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M20.59 13.41l-7.17 7.17a2 2 0 01-2.83 0L2 12V2h10l8.59 8.59a2 2 0 010 2.82z" />
    <line x1="7" y1="7" x2="7.01" y2="7" />
  </SvgIcon>
);

export const ArrowUpIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <line x1="12" y1="19" x2="12" y2="5" />
    <polyline points="5 12 12 5 19 12" />
  </SvgIcon>
);

export const XIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </SvgIcon>
);

export const ImageIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <rect x="3" y="3" width="18" height="18" rx="2" ry="2" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <polyline points="21 15 16 10 5 21" />
  </SvgIcon>
);

export const UploadIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <polyline points="16 16 12 12 8 16" />
    <line x1="12" y1="12" x2="12" y2="21" />
    <path d="M20.39 18.39A5 5 0 0018 9h-1.26A8 8 0 103 16.3" />
  </SvgIcon>
);

export const MinusIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <line x1="5" y1="12" x2="19" y2="12" />
  </SvgIcon>
);

export const ShoppingBagIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M6 2L3 6v14a2 2 0 002 2h14a2 2 0 002-2V6l-3-4z" />
    <line x1="3" y1="6" x2="21" y2="6" />
    <path d="M16 10a4 4 0 01-8 0" />
  </SvgIcon>
);

export const GridIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <rect x="3" y="3" width="7" height="7" />
    <rect x="14" y="3" width="7" height="7" />
    <rect x="14" y="14" width="7" height="7" />
    <rect x="3" y="14" width="7" height="7" />
  </SvgIcon>
);

export const LockIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0110 0v4" />
  </SvgIcon>
);

export const LayersIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <polygon points="12 2 2 7 12 12 22 7 12 2" />
    <polyline points="2 17 12 22 22 17" />
    <polyline points="2 12 12 17 22 12" />
  </SvgIcon>
);

export const ClockIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <circle cx="12" cy="12" r="10" />
    <polyline points="12 6 12 12 16 14" />
  </SvgIcon>
);

export const SlidersIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <line x1="4" y1="21" x2="4" y2="14" /><line x1="4" y1="10" x2="4" y2="3" />
    <line x1="12" y1="21" x2="12" y2="12" /><line x1="12" y1="8" x2="12" y2="3" />
    <line x1="20" y1="21" x2="20" y2="16" /><line x1="20" y1="12" x2="20" y2="3" />
    <line x1="1" y1="14" x2="7" y2="14" /><line x1="9" y1="8" x2="15" y2="8" /><line x1="17" y1="16" x2="23" y2="16" />
  </SvgIcon>
);

export const ScaleIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M7 16a4 4 0 01-4-4l4-8 4 8a4 4 0 01-4 4z" />
    <path d="M17 16a4 4 0 01-4-4l4-8 4 8a4 4 0 01-4 4z" />
    <line x1="12" y1="3" x2="12" y2="22" />
    <path d="M4 22h16" />
  </SvgIcon>
);

export const PercentIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <line x1="19" y1="5" x2="5" y2="19" />
    <circle cx="6.5" cy="6.5" r="2.5" />
    <circle cx="17.5" cy="17.5" r="2.5" />
  </SvgIcon>
);

export const DownloadIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <polyline points="8 17 12 21 16 17" />
    <line x1="12" y1="12" x2="12" y2="21" />
    <path d="M20.88 18.09A5 5 0 0018 9h-1.26A8 8 0 103 16.29" />
  </SvgIcon>
);

export const MoonIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M21 12.79A9 9 0 1111.21 3 7 7 0 0021 12.79z" />
  </SvgIcon>
);

export const SunIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <circle cx="12" cy="12" r="5" />
    <line x1="12" y1="1" x2="12" y2="3" /><line x1="12" y1="21" x2="12" y2="23" />
    <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" /><line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
    <line x1="1" y1="12" x2="3" y2="12" /><line x1="21" y1="12" x2="23" y2="12" />
    <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" /><line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
  </SvgIcon>
);

export const BellIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M18 8A6 6 0 006 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 01-3.46 0" />
  </SvgIcon>
);

export const StarIcon = ({ size = 20, color = 'currentColor', filled = false }: IconProps & { filled?: boolean }) => (
  <SvgIcon size={size} color={color} fill={filled ? color : 'none'}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </SvgIcon>
);

export const PrinterIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <polyline points="6 9 6 2 18 2 18 9" />
    <path d="M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2" />
    <rect x="6" y="14" width="12" height="8" />
    <line x1="9" y1="18" x2="15" y2="18" /><line x1="9" y1="21" x2="13" y2="21" />
  </SvgIcon>
);

export const WhatsAppIcon = ({ size = 20, fill = '#fff' }: { size?: number; fill?: string }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill={fill}
    style={{ flexShrink: 0, display: 'inline-block', verticalAlign: 'middle' }}>
    <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
  </svg>
);

export const ListCheckIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <polyline points="9 11 12 14 22 4" />
    <path d="M21 12v7a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2h11" />
  </SvgIcon>
);

export const RefreshIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <polyline points="23 4 23 10 17 10" />
    <polyline points="1 20 1 14 7 14" />
    <path d="M3.51 9a9 9 0 0114.85-3.36L23 10M1 14l4.64 4.36A9 9 0 0020.49 15" />
  </SvgIcon>
);

export const UserIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M20 21v-2a4 4 0 00-4-4H8a4 4 0 00-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </SvgIcon>
);

export const GiftIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <polyline points="20 12 20 22 4 22 4 12" />
    <rect x="2" y="7" width="20" height="5" />
    <line x1="12" y1="22" x2="12" y2="7" />
    <path d="M12 7H7.5a2.5 2.5 0 010-5C11 2 12 7 12 7z" />
    <path d="M12 7h4.5a2.5 2.5 0 000-5C13 2 12 7 12 7z" />
  </SvgIcon>
);

export const ListIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </SvgIcon>
);

export const ShareIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <circle cx="18" cy="5" r="3" />
    <circle cx="6" cy="12" r="3" />
    <circle cx="18" cy="19" r="3" />
    <line x1="8.59" y1="13.51" x2="15.42" y2="17.49" />
    <line x1="15.41" y1="6.51" x2="8.59" y2="10.49" />
  </SvgIcon>
);

export const MicIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M12 1a3 3 0 00-3 3v8a3 3 0 006 0V4a3 3 0 00-3-3z" />
    <path d="M19 10v2a7 7 0 01-14 0v-2" />
    <line x1="12" y1="19" x2="12" y2="23" />
    <line x1="8" y1="23" x2="16" y2="23" />
  </SvgIcon>
);

export const QrCodeIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <rect x="3" y="3" width="7" height="7" rx="1" /><rect x="14" y="3" width="7" height="7" rx="1" />
    <rect x="3" y="14" width="7" height="7" rx="1" /><rect x="14" y="14" width="3" height="3" />
    <rect x="18" y="14" width="3" height="3" /><rect x="14" y="18" width="3" height="3" /><rect x="18" y="18" width="3" height="3" />
  </SvgIcon>
);

export const GlobeIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <circle cx="12" cy="12" r="10" /><line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </SvgIcon>
);

// ─── Category Icons ───────────────────────────────────────────────────────────
export const MilkIcon = ({ size = 48, color = '#7cb342' }: IconProps) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M8 3h8l1.5 4H6.5L8 3z" />
    <path d="M6.5 7v13a1.5 1.5 0 001.5 1.5h8a1.5 1.5 0 001.5-1.5V7" />
    <path d="M9.5 12h5M9.5 15.5h3.5" />
    <path d="M10 7.5c0 1.5 4 1.5 4 0" />
  </SvgIcon>
);

export const LeafIcon = ({ size = 48, color = '#66bb6a' }: IconProps) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M17 8C8 10 5.9 16.17 3.82 22" />
    <path d="M21.5 2.5C21.5 2.5 13 2 9 8c-3 4.67-3.17 10.17-3.18 12" />
    <path d="M21.5 2.5C21.5 2.5 21 11 16 15c-3.5 2.77-9 3-12.18 5" />
  </SvgIcon>
);

export const SnackIcon = ({ size = 48, color = '#ffa726' }: IconProps) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M12 2L8 8h8l-4-6z" />
    <rect x="6" y="8" width="12" height="13" rx="2" />
    <line x1="12" y1="8" x2="12" y2="21" />
    <line x1="6" y1="14.5" x2="18" y2="14.5" />
    <circle cx="9" cy="11" r="1" fill={color} stroke="none" />
    <circle cx="15" cy="11" r="1" fill={color} stroke="none" />
  </SvgIcon>
);

export const CupIcon = ({ size = 48, color = '#42a5f5' }: IconProps) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M18 8h1.5a3.5 3.5 0 010 7H18" />
    <path d="M3 8h15v9a4 4 0 01-4 4H7a4 4 0 01-4-4V8z" />
    <line x1="6" y1="2" x2="6" y2="5" />
    <line x1="10" y1="2" x2="10" y2="5" />
    <line x1="14" y1="2" x2="14" y2="5" />
  </SvgIcon>
);

export const BreadIcon = ({ size = 48, color = '#ffa726' }: IconProps) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M3 10a6 6 0 0118 0v1H3v-1z" />
    <path d="M3 11h18v9a1 1 0 01-1 1H4a1 1 0 01-1-1v-9z" />
    <line x1="7.5" y1="11" x2="7.5" y2="20" />
    <line x1="12" y1="11" x2="12" y2="20" />
    <line x1="16.5" y1="11" x2="16.5" y2="20" />
  </SvgIcon>
);

export const MeatIcon = ({ size = 48, color = '#ef5350' }: IconProps) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <path d="M14.5 10.5c3-3 4.5-7 4.5-7s-4 1.5-7 4.5C9.5 10.5 9 13.5 10 15.5L4.5 21l1.5 1.5 5.5-5.5c2 1 5 .5 7.5-2z" />
    <circle cx="18" cy="6" r="1.5" fill={color} stroke="none" />
  </SvgIcon>
);

export const WheatIcon = ({ size = 48, color = '#8d6e63' }: IconProps) => (
  <SvgIcon size={size} color={color} sw={1.5}>
    <line x1="12" y1="22" x2="12" y2="2" />
    <path d="M12 8C8 8 5 11 5 14c2 0 5-1 7-3M12 8c4 0 7 3 7 6-2 0-5-1-7-3" />
    <path d="M12 14c-4 0-7 2-7 5 2 0 5-1 7-3M12 14c4 0 7 2 7 5-2 0-5-1-7-3" />
  </SvgIcon>
);

export const EyeIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
    <circle cx="12" cy="12" r="3" />
  </SvgIcon>
);

export const EyeOffIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19m-6.72-1.07a3 3 0 11-4.24-4.24" />
    <line x1="1" y1="1" x2="23" y2="23" />
  </SvgIcon>
);

export const BrainIcon = ({ size = 20, color = 'currentColor' }: IconProps) => (
  <SvgIcon size={size} color={color}>
    <path d="M9.5 2A2.5 2.5 0 007 4.5v0A2.5 2.5 0 004.5 7H4a2 2 0 000 4h.09A2.5 2.5 0 007 13.5v0A2.5 2.5 0 009.5 16h5a2.5 2.5 0 002.5-2.5v0A2.5 2.5 0 0019.5 11H20a2 2 0 000-4h-.5A2.5 2.5 0 0017 4.5v0A2.5 2.5 0 0014.5 2h-5z" />
    <line x1="12" y1="6" x2="12" y2="16" />
    <line x1="9" y1="9" x2="15" y2="9" />
    <line x1="9" y1="13" x2="15" y2="13" />
  </SvgIcon>
);

// ─── Category Icon Map ────────────────────────────────────────────────────────
import type { CategoryId } from '@/types';

export const CAT_ICONS: Record<CategoryId, React.FC<{ size?: number; color?: string }>> = {
  all:       ({ size, color }) => <GridIcon  size={size ?? 18} color={color ?? '#888'} />,
  dairy:     ({ size, color }) => <MilkIcon  size={size ?? 48} color={color ?? '#7cb342'} />,
  snacks:    ({ size, color }) => <SnackIcon size={size ?? 48} color={color ?? '#ffa726'} />,
  produce:   ({ size, color }) => <LeafIcon  size={size ?? 48} color={color ?? '#66bb6a'} />,
  beverages: ({ size, color }) => <CupIcon   size={size ?? 48} color={color ?? '#42a5f5'} />,
  bakery:    ({ size, color }) => <BreadIcon size={size ?? 48} color={color ?? '#ffa726'} />,
  meat:      ({ size, color }) => <MeatIcon  size={size ?? 48} color={color ?? '#ef5350'} />,
  grains:    ({ size, color }) => <WheatIcon size={size ?? 48} color={color ?? '#8d6e63'} />,
};
