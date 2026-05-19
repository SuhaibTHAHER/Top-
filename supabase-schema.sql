-- ══════════════════════════════════════════════════════════════
-- TOP QUALITY SUPER MARKET — Supabase Schema
-- ══════════════════════════════════════════════════════════════

-- ── Tables ────────────────────────────────────────────────────

create table public.categories (
  id text primary key,
  name text not null,
  bg_color text default '#f4f6f8',
  sort_order integer default 0
);

create table public.products (
  id bigserial primary key,
  name text not null,
  category text references public.categories(id),
  price numeric(10,2) not null,
  discount integer default 0 check (discount >= 0 and discount <= 100),
  description text default '',
  stock integer default 0 check (stock >= 0),
  image_url text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  name text not null default 'مستخدم',
  phone text default '',
  is_admin boolean default false,
  created_at timestamptz default now()
);

create table public.orders (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references auth.users(id) on delete set null,
  user_name text,
  user_phone text,
  items jsonb not null default '[]',
  subtotal numeric(10,2) default 0,
  discount_amount numeric(10,2) default 0,
  total numeric(10,2) not null,
  coupon_code text,
  status text default 'pending'
    check (status in ('pending','confirmed','preparing','ready','delivered','cancelled')),
  notes text,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

create table public.coupons (
  id bigserial primary key,
  code text unique not null,
  discount_value integer not null check (discount_value > 0),
  is_percent boolean default true,
  min_order numeric(10,2) default 0,
  max_uses integer,
  used_count integer default 0,
  expires_at timestamptz,
  created_at timestamptz default now()
);

create table public.notifications (
  id bigserial primary key,
  user_id uuid references auth.users(id) on delete cascade,
  title text not null,
  message text,
  type text default 'info',
  read boolean default false,
  created_at timestamptz default now()
);

-- ── Helper Function ───────────────────────────────────────────

create or replace function public.is_admin()
returns boolean language sql security definer stable as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- ── Row Level Security ────────────────────────────────────────

alter table public.categories enable row level security;
create policy "cat_select" on public.categories for select using (true);
create policy "cat_insert" on public.categories for insert with check (public.is_admin());
create policy "cat_update" on public.categories for update using (public.is_admin());
create policy "cat_delete" on public.categories for delete using (public.is_admin());

alter table public.products enable row level security;
create policy "prod_select" on public.products for select using (true);
create policy "prod_insert" on public.products for insert with check (public.is_admin());
create policy "prod_update" on public.products for update using (public.is_admin());
create policy "prod_delete" on public.products for delete using (public.is_admin());

alter table public.profiles enable row level security;
create policy "prof_select" on public.profiles for select using (auth.uid() = id or public.is_admin());
create policy "prof_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "prof_update" on public.profiles for update using (auth.uid() = id);

alter table public.orders enable row level security;
create policy "ord_select" on public.orders for select using (auth.uid() = user_id or public.is_admin());
create policy "ord_insert" on public.orders for insert with check (auth.role() = 'authenticated');
create policy "ord_update" on public.orders for update using (public.is_admin());

alter table public.coupons enable row level security;
create policy "coup_select" on public.coupons for select using (auth.role() = 'authenticated');
create policy "coup_insert" on public.coupons for insert with check (public.is_admin());
create policy "coup_update" on public.coupons for update using (public.is_admin());
create policy "coup_delete" on public.coupons for delete using (public.is_admin());

alter table public.notifications enable row level security;
create policy "notif_select" on public.notifications for select using (auth.uid() = user_id or user_id is null);
create policy "notif_insert" on public.notifications for insert with check (public.is_admin());
create policy "notif_update" on public.notifications for update using (auth.uid() = user_id);

-- ── Triggers ──────────────────────────────────────────────────

create or replace function public.handle_new_user()
returns trigger as $$
begin
  insert into public.profiles (id, name, phone)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'name', 'مستخدم'),
    coalesce(new.raw_user_meta_data->>'phone', '')
  );
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

create or replace function public.set_updated_at()
returns trigger as $$
begin new.updated_at = now(); return new; end;
$$ language plpgsql;

create trigger products_updated_at before update on public.products
  for each row execute procedure public.set_updated_at();

create trigger orders_updated_at before update on public.orders
  for each row execute procedure public.set_updated_at();

-- ── Seed: Categories ──────────────────────────────────────────
insert into public.categories (id, name, bg_color, sort_order) values
  ('dairy',     'ألبان',         '#e8f5e9', 1),
  ('snacks',    'مسليات',        '#fff8e1', 2),
  ('produce',   'خضار وفواكه',   '#f1f8e9', 3),
  ('beverages', 'مشروبات',       '#e3f2fd', 4),
  ('bakery',    'مخبوزات',       '#fef9e7', 5),
  ('meat',      'لحوم ودواجن',   '#fce4ec', 6),
  ('grains',    'حبوب وبقوليات', '#fafaf0', 7);

-- ── Seed: Products ────────────────────────────────────────────
insert into public.products (name, category, price, discount, description, stock) values
  ('حليب كامل الدسم', 'dairy',     8.50,  0,  '1 لتر · طازج يومياً',      45),
  ('لبنة بلدية',      'dairy',     12.00, 10, '500 غ · كريمية وطازجة',     30),
  ('جبنة بيضاء',      'dairy',     18.00, 0,  '400 غ · محلية',             25),
  ('زبادي طبيعي',     'dairy',     6.00,  0,  '500 غ · كبير',              40),
  ('قشطة طازجة',      'dairy',     9.00,  5,  '200 مل',                    20),
  ('شيبس مالح',       'snacks',    5.00,  0,  '75 غ',                      60),
  ('مكسرات مشكلة',    'snacks',    25.00, 15, '300 غ',                     20),
  ('شوكولاتة حليب',   'snacks',    8.00,  0,  '100 غ',                     35),
  ('بسكويت شاي',      'snacks',    6.50,  0,  '200 غ',                     45),
  ('حبحب مملح',       'snacks',    7.00,  0,  '150 غ · محمص',              30),
  ('بندورة طازجة',    'produce',   4.50,  0,  'كيلو · محلية',              80),
  ('خيار بلدي',       'produce',   3.00,  0,  'كيلو',                      70),
  ('بصل أصفر',        'produce',   3.50,  0,  'كيلو',                      90),
  ('باذنجان',          'produce',   5.00,  0,  'كيلو',                      50),
  ('بطاطا',           'produce',   4.00,  0,  'كيلو',                      75),
  ('تفاح أحمر',       'produce',   8.00,  0,  'كيلو',                      40),
  ('موز',             'produce',   6.00,  0,  'كيلو',                      35),
  ('مياه معدنية',     'beverages', 3.50,  0,  '1.5 لتر',                  100),
  ('عصير برتقال',     'beverages', 12.00, 5,  '1 لتر · طبيعي 100%',        30),
  ('كولا',            'beverages', 5.00,  0,  '500 مل',                    50),
  ('شاي بارد خوخ',   'beverages', 7.00,  0,  '500 مل',                    25),
  ('خبز عربي',        'bakery',    3.00,  0,  '6 أرغفة · طازج',            40),
  ('خبز توست',        'bakery',    8.00,  0,  '500 غ',                     25),
  ('كعك السمسم',      'bakery',    5.00,  0,  '250 غ',                     20),
  ('دجاج طازج',       'meat',      22.00, 0,  'كيلو · مبرد',               30),
  ('لحم بقر مفروم',   'meat',      35.00, 0,  '500 غ',                     20),
  ('سمك بلطي',        'meat',      18.00, 10, 'كيلو · طازج',               15),
  ('أرز بسمتي',       'grains',    15.00, 0,  '2 كيلو',                    40),
  ('معكرونة',         'grains',    7.00,  0,  '500 غ',                     45),
  ('زيت زيتون',       'grains',    28.00, 10, '750 مل · بكر ممتاز',        20),
  ('عدس أحمر',        'grains',    9.00,  0,  '500 غ',                     30);

-- ── Sample Coupon ─────────────────────────────────────────────
insert into public.coupons (code, discount_value, is_percent, min_order) values
  ('WELCOME10', 10, true, 20);
