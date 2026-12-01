-- ══════════════════════════════════════════════════════════════
-- TOP QUALITY SUPER MARKET — Security hardening
-- Run after supabase-schema.sql (already applied to the live project).
-- ══════════════════════════════════════════════════════════════

-- 1) is_admin(): pin search_path (security definer hardening)
create or replace function public.is_admin()
returns boolean language sql security definer stable
set search_path = public as $$
  select coalesce((select is_admin from public.profiles where id = auth.uid()), false);
$$;

-- 2) Profiles: a user must never be able to make themselves admin.
--    auth.uid() is null for the SQL editor / service role, so the first admin
--    can still be set from the Supabase dashboard.
create or replace function public.protect_profile_admin()
returns trigger language plpgsql security definer
set search_path = public as $$
begin
  if auth.uid() is not null and not public.is_admin() then
    if tg_op = 'INSERT' then
      new.is_admin := false;
    else
      new.is_admin := old.is_admin;
      new.id       := old.id;
    end if;
  end if;
  return new;
end;
$$;

drop trigger if exists profiles_protect_admin on public.profiles;
create trigger profiles_protect_admin
  before insert or update on public.profiles
  for each row execute function public.protect_profile_admin();

drop policy if exists "prof_update" on public.profiles;
create policy "prof_update" on public.profiles for update
  using (auth.uid() = id) with check (auth.uid() = id);

-- 3) Orders: the server decides prices, totals, owner, status and coupon use.
--    The browser only chooses which products, how many, and which coupon code.
create or replace function public.validate_order()
returns trigger language plpgsql security definer
set search_path = public as $$
declare
  it        jsonb;
  pid       bigint;
  q         integer;
  prod      public.products%rowtype;
  cpn       public.coupons%rowtype;
  prof      public.profiles%rowtype;
  clean     jsonb := '[]'::jsonb;
  seen      bigint[] := '{}';
  unit      numeric;
  sub       numeric := 0;
  cdisc     numeric := 0;
  loy       numeric := 0;
  loy_cap   constant numeric := 0.25;   -- loyalty points may cover at most 25% of an order
begin
  if auth.uid() is null then
    return new;                          -- service role / dashboard
  end if;

  new.user_id := auth.uid();
  new.status  := 'pending';
  new.notes   := left(new.notes, 1000);

  select * into prof from public.profiles where id = auth.uid();
  new.user_name  := left(coalesce(nullif(prof.name, ''),  new.user_name,  ''), 100);
  new.user_phone := left(coalesce(nullif(prof.phone, ''), new.user_phone, ''), 30);

  if jsonb_typeof(new.items) <> 'array'
     or jsonb_array_length(new.items) = 0
     or jsonb_array_length(new.items) > 100 then
    raise exception 'invalid order items';
  end if;

  for it in select * from jsonb_array_elements(new.items) loop
    begin
      pid := (it->>'id')::bigint;
      q   := (it->>'qty')::integer;
    exception when others then
      raise exception 'invalid order item';
    end;
    if q is null or q < 1 or q > 999 or pid = any(seen) then
      raise exception 'invalid order item';
    end if;
    seen := seen || pid;

    select * into prod from public.products where id = pid;
    if not found then
      raise exception 'unknown product';
    end if;
    if prod.stock is not null and q > prod.stock then
      raise exception 'insufficient stock for %', prod.name;
    end if;

    unit := case when coalesce(prod.discount, 0) > 0
                 then prod.price * (1 - prod.discount / 100.0)
                 else prod.price end;
    sub   := sub + unit * q;
    clean := clean || jsonb_build_array(jsonb_build_object(
               'id', pid, 'name', prod.name, 'qty', q, 'price', round(unit, 2)));
  end loop;

  if nullif(btrim(coalesce(new.coupon_code, '')), '') is not null then
    select * into cpn from public.coupons
      where upper(code) = upper(btrim(new.coupon_code)) for update;
    if not found
       or (cpn.expires_at is not null and cpn.expires_at < now())
       or (cpn.max_uses   is not null and coalesce(cpn.used_count, 0) >= cpn.max_uses)
       or (coalesce(cpn.min_order, 0) > sub) then
      raise exception 'invalid coupon';
    end if;
    cdisc := case when cpn.is_percent then sub * cpn.discount_value / 100.0
                  else cpn.discount_value end;
    cdisc := least(cdisc, sub);
    update public.coupons set used_count = coalesce(used_count, 0) + 1 where id = cpn.id;
    new.coupon_code := cpn.code;
  else
    new.coupon_code := null;
  end if;

  -- Loyalty points live only in the customer's browser, so cap what they can take off.
  loy := greatest(0, coalesce(new.discount_amount, 0) - cdisc);
  loy := least(loy, floor((sub - cdisc) * loy_cap));

  new.items           := clean;
  new.subtotal        := round(sub, 2);
  new.discount_amount := round(cdisc + loy, 2);
  new.total           := greatest(0, round(sub - cdisc - loy, 2));
  return new;
end;
$$;

drop trigger if exists orders_validate on public.orders;
create trigger orders_validate
  before insert on public.orders
  for each row execute function public.validate_order();

drop policy if exists "ord_insert" on public.orders;
create policy "ord_insert" on public.orders for insert
  with check (auth.role() = 'authenticated' and auth.uid() = user_id);

-- 4) Broadcasts: only the admin may announce to every customer.
create table if not exists public.broadcasts (
  id bigserial primary key,
  message text not null,
  created_at timestamptz default now()
);
alter table public.broadcasts enable row level security;
drop policy if exists "Anyone can insert broadcasts" on public.broadcasts;
drop policy if exists "Anyone can read broadcasts"   on public.broadcasts;
drop policy if exists "bc_select" on public.broadcasts;
drop policy if exists "bc_insert" on public.broadcasts;
create policy "bc_select" on public.broadcasts for select using (true);
create policy "bc_insert" on public.broadcasts for insert
  with check (public.is_admin() and char_length(message) <= 500);
