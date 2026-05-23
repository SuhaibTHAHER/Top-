// ─── Domain Types ────────────────────────────────────────────────────────────

export type CategoryId =
  | 'all'
  | 'dairy'
  | 'snacks'
  | 'produce'
  | 'beverages'
  | 'bakery'
  | 'meat'
  | 'grains';

export interface Category {
  id: CategoryId;
  name: string;
  bg: string;
}

export interface Product {
  id: number;
  name: string;
  category: CategoryId;
  price: number;
  discount: number;       // percentage 0–100
  desc: string;
  stock: number;
  image: string | null;
  featured: boolean;
  flashDeal: boolean;
  flashEndsAt: string | null;
  label: string;          // e.g. "جديد", "الأكثر مبيعاً"
}

export type Cart = Record<number, number>; // productId → quantity

export interface OrderItem {
  id: number;
  name: string;
  qty: number;
  price: number;
}

export type OrderStatus =
  | 'pending'
  | 'confirmed'
  | 'preparing'
  | 'delivering'
  | 'delivered'
  | 'cancelled';

export interface Order {
  id: number | string;
  user_id: string;
  user_name: string;
  user_phone: string;
  user_address: string;
  items: OrderItem[];
  total: number;
  status: OrderStatus;
  delivery_slot?: string;
  payment_method?: string;
  notes?: string;
  coupon?: string;
  discount?: number;
  created_at: string;
  date: string;
}

export interface Coupon {
  isPercent: boolean;
  value: number;
  label: string;
  minOrder: number;
  maxUses: number | null;
  usedCount: number;
  expiresAt: string | null;
  id?: number;
  disabled?: boolean;
}

export type CouponMap = Record<string, Coupon>;

export interface UserProfile {
  name: string;
  phone: string;
  address: string;
}

export interface CurrentUser {
  id: string;
  name: string;
  phone: string;
  email?: string;
  isAdmin: boolean;
  isGuest: boolean;
}

export interface Review {
  id: string;
  user: string;
  rating: number;
  text: string;
  date: string;
}

export interface ShoppingListItem {
  id: string;
  text: string;
  done: boolean;
}

export interface WorkingHours {
  open: string;   // "08:00"
  close: string;  // "23:00"
  days: string[];
}

export interface FreeGiftConfig {
  productId: number | null;
  minOrder: number;
  enabled: boolean;
}

export interface FlashDeal {
  id: string;
  productId: number;
  discount: number;
  endsAt: string;
  active: boolean;
}

export interface ScheduledOffer {
  id: string;
  title: string;
  productId: number;
  discount: number;
  startsAt: string;
  endsAt: string;
}

export interface BulkDeal {
  id: string;
  title: string;
  productId: number;
  qty: number;
  bundlePrice: number;
}

export interface TargetedOffer {
  id: string;
  userId: string;
  userName: string;
  productId: number;
  discount: number;
  expiresAt: string;
  used: boolean;
}

export interface Notification {
  id: string;
  message: string;
  type: 'order' | 'promo' | 'system';
  createdAt: number;
  read: boolean;
}

export interface Filters {
  minPrice: number;
  maxPrice: number;
  discountOnly: boolean;
  inStockOnly: boolean;
  sort: 'default' | 'price_asc' | 'price_desc' | 'name' | 'discount';
  labels: string[];
}

// ─── LocalStorage Keys ───────────────────────────────────────────────────────
export const LS_KEYS = {
  PRODUCTS:    'tq_products',
  STORE_OPEN:  'tq_store_open',
  COUPONS:     'tq_coupons',
  RATINGS:     'tq_ratings',
  WA_NUMBER:   'tq_wa_number',
  TEXT_REVIEWS:'tq_text_reviews',
  ANNOUNCEMENT:'tq_announcement',
  FREE_GIFT:   'tq_free_gift',
  DARK_MODE:   'tq_dark_mode',
  MIN_ORDER:   'tq_min_order',
  DELIVERY_SLOTS: 'tq_delivery_slots',
  WORKING_HOURS: 'tq_working_hours',
  // per-user (append _uid)
  CART:        'tq_cart',
  FAVS:        'tq_favs',
  ORDERS:      'tq_orders',
  MY_RATINGS:  'tq_my_ratings',
  NOTIF:       'tq_notif',
  NOTIF_READ:  'tq_notif_read',
  NOTIFICATIONS: 'tq_notifications',
  SHOPPING_LIST: 'tq_shopping_list',
  WATCH_LIST:  'tq_watch_list',
  SEARCH_HISTORY: 'tq_search_history',
  USER_PROFILE:'tq_user_profile',
  LOYALTY:     'tq_loyalty',
  RECENTLY_VIEWED: 'tq_recently_viewed',
  ADMIN_NOTES: 'tq_admin_notes',
  LAST_CHECKIN: 'tq_last_checkin',
  CHECKIN_STREAK: 'tq_checkin_streak',
  LAST_BROADCAST: 'tq_last_broadcast',
} as const;
