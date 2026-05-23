import type { Category, CouponMap } from '@/types';

// ─── Brand Tokens ─────────────────────────────────────────────────────────────
export const TEAL  = '#08a6cb';
export const GREEN = '#96cb3f';
export const DARK  = '#1a1a1a';

// ─── Categories ──────────────────────────────────────────────────────────────
export const CATEGORIES: Category[] = [
  { id: 'all',       name: 'الكل',           bg: '#f4f6f8' },
  { id: 'dairy',     name: 'ألبان',           bg: '#e8f5e9' },
  { id: 'snacks',    name: 'مسليات',          bg: '#fff8e1' },
  { id: 'produce',   name: 'خضار وفواكه',     bg: '#f1f8e9' },
  { id: 'beverages', name: 'مشروبات',         bg: '#e3f2fd' },
  { id: 'bakery',    name: 'مخبوزات',         bg: '#fef9e7' },
  { id: 'meat',      name: 'لحوم ودواجن',     bg: '#fce4ec' },
  { id: 'grains',    name: 'حبوب وبقوليات',   bg: '#fafaf0' },
];

// ─── Default Coupons ─────────────────────────────────────────────────────────
export const DEFAULT_COUPONS: CouponMap = {
  WELCOME10: { isPercent: true,  value: 10, label: 'خصم 10%',  minOrder: 50,  maxUses: 1,    usedCount: 0, expiresAt: null },
  SAVE5:     { isPercent: false, value: 5,  label: 'خصم ₪5',   minOrder: 30,  maxUses: null, usedCount: 0, expiresAt: null },
  FREESHIP:  { isPercent: false, value: 0,  label: 'توصيل مجاني', minOrder: 100, maxUses: null, usedCount: 0, expiresAt: null },
};

// ─── Loyalty Tiers ───────────────────────────────────────────────────────────
export const LOYALTY_TIERS = [
  { name: 'برونزي', min: 0,    color: '#cd7f32', icon: '🥉' },
  { name: 'فضي',   min: 100,  color: '#9e9e9e', icon: '🥈' },
  { name: 'ذهبي',  min: 300,  color: '#ffc107', icon: '🥇' },
  { name: 'بلاتيني',min: 700, color: '#00bcd4', icon: '💎' },
];

// ─── AI Config ───────────────────────────────────────────────────────────────
export const AI_ENDPOINT = '/api/ai-chat';
export const AI_MODEL    = 'llama-3.3-70b-versatile';

export const AI_SYSTEM_PROMPT = `أنت مساعد ذكي متخصص حصراً في سوبرماركت "Top Quality Super Market".
قواعد صارمة يجب اتباعها دائماً:
1. أجب فقط على أسئلة تتعلق بالتسوق، الطعام، الوصفات، التغذية، المنتجات، الأسعار، الميزانية.
2. إذا سألك أحد عن أي موضوع آخر (سياسة، تقنية، أخبار، رياضة، إلخ)، ارفض بلطف: "أنا مساعد تسوق متخصص، لا أستطيع المساعدة في هذا الموضوع 😊"
3. **مهم جداً**: عند ذكر أي منتج من قائمة المتجر، ضع اسمه بالضبط بين معقوفتين هكذا: [اسم المنتج] — هذا إلزامي في كل مرة تذكر فيها منتجاً.
4. أجب بالعربية بأسلوب ودود ومختصر، لا تتجاوز 200 كلمة.
5. اذكر سعر المنتج عند اقتراحه.
6. إذا اقترحت عدة منتجات، اذكر كل واحد بين معقوفتين بشكل منفصل مثل: [أرز بسمتي] و[باذنجان] و[زيت زيتون].`;

export const AI_QUICK_ACTIONS = [
  { label: '🍳 وصفة من السلة',  prompt: 'ما الوصفات التي أستطيع تحضيرها من المنتجات في سلتي الحالية؟' },
  { label: '💰 ميزانية 50 ₪',   prompt: 'معي 50 شيكل فقط، اقترح لي أفضل مشتريات لوجبات متكاملة' },
  { label: '🥗 خيارات صحية',    prompt: 'ما أفضل المنتجات الصحية المتوفرة لأسبوع غذائي متوازن؟' },
  { label: '🍿 سناك للأمسية',   prompt: 'أريد مسليات وسناكات للجلوس ومشاهدة فيلم الليلة' },
  { label: '🛒 سلة ذكية',       prompt: 'بناءً على ما في سلتي، ماذا ينقصني لتكتمل وجبة لذيذة؟' },
];

// ─── Delivery & Checkout ─────────────────────────────────────────────────────
export const FREE_DELIVERY_MIN = 150;

export const DEFAULT_DELIVERY_SLOTS = [
  { id: 'asap',    label: 'في أقرب وقت',        sub: 'خلال 2–4 ساعات',        icon: '⚡' },
  { id: 'morning', label: 'صباحاً',              sub: '8:00 ص – 12:00 ظ',      icon: '🌅' },
  { id: 'noon',    label: 'ظهراً',               sub: '12:00 ظ – 4:00 م',      icon: '☀️' },
  { id: 'evening', label: 'مساءً',               sub: '4:00 م – 8:00 م',       icon: '🌆' },
  { id: 'night',   label: 'ليلاً',               sub: '8:00 م – 11:00 م',      icon: '🌙' },
];

export const PAYMENT_METHODS = [
  { id: 'cash',     label: 'الدفع نقداً عند الاستلام',  icon: '💵' },
  { id: 'card',     label: 'بطاقة ائتمانية / Visa',     icon: '💳' },
  { id: 'transfer', label: 'تحويل بنكي',                icon: '🏦' },
  { id: 'wallet',   label: 'محفظة إلكترونية',           icon: '📱' },
];

// ─── Bulk Deals ───────────────────────────────────────────────────────────────
export interface BulkDealItem {
  productId: number;
  minQty: number;
  bundlePrice?: number;
  label?: string;
}
export const BULK_DEALS: BulkDealItem[] = [];

// ─── Category Colours ─────────────────────────────────────────────────────────
export const CAT_BG: Record<string, string> = {
  all: '#f4f6f8', dairy: '#e8f5e9', snacks: '#fff8e1',
  produce: '#f1f8e9', beverages: '#e3f2fd', bakery: '#fef9e7',
  meat: '#fce4ec', grains: '#fafaf0',
};
export const CAT_IC: Record<string, string> = {
  all: '#888', dairy: '#7cb342', snacks: '#ffa726',
  produce: '#66bb6a', beverages: '#42a5f5', bakery: '#ff8f00',
  meat: '#ef5350', grains: '#8d6e63',
};

// ─── Misc ─────────────────────────────────────────────────────────────────────
export const ORDER_STATUSES: Record<string, { label: string; color: string; bg: string }> = {
  pending:    { label: 'بانتظار التأكيد', color: '#f39c12', bg: '#fef9e7' },
  confirmed:  { label: 'تم التأكيد',      color: '#27ae60', bg: '#e8f5e9' },
  preparing:  { label: 'قيد التحضير',     color: '#3498db', bg: '#e3f2fd' },
  delivering: { label: 'في الطريق',        color: '#8e44ad', bg: '#f3e5f5' },
  delivered:  { label: 'تم التوصيل',      color: '#27ae60', bg: '#e8f5e9' },
  cancelled:  { label: 'ملغي',            color: '#e74c3c', bg: '#fce4ec' },
};
