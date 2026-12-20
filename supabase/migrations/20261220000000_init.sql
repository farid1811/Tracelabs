-- TRACE Labs POS — skema inti + RLS.
-- Aturan: semua nominal uang BIGINT Rupiah; persen dalam basis poin (1000 = 10%);
-- setiap tabel bisnis punya business_id + RLS "hanya anggota bisnis".

create extension if not exists pgcrypto;

create table businesses (
  id uuid primary key default gen_random_uuid(),
  name text not null check (length(name) between 2 and 120),
  mode text not null check (mode in ('fnb','retail')),
  owner_id uuid references auth.users(id) on delete set null,
  created_at timestamptz not null default now()
);

create table subscriptions (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references businesses(id) on delete cascade,
  plan text not null default 'trial' check (plan in ('trial','umkm','growing','enterprise')),
  status text not null default 'active' check (status in ('active','expired')),
  trial_ends_at timestamptz default (now() + interval '14 days'),
  current_period_end timestamptz,
  created_at timestamptz not null default now()
);

create table outlets (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  mode text not null check (mode in ('fnb','retail')),
  address text,
  is_warehouse boolean not null default false,
  tax_bps int not null default 0 check (tax_bps between 0 and 10000),
  tax_inclusive boolean not null default false,
  service_charge_bps int not null default 0 check (service_charge_bps between 0 and 10000),
  rounding_step int not null default 0 check (rounding_step in (0,100,500,1000)),
  receipt_width int not null default 58 check (receipt_width in (58,80)),
  created_at timestamptz not null default now()
);

create table users_roles (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  user_id uuid references auth.users(id) on delete cascade,
  outlet_id uuid references outlets(id) on delete set null,
  name text not null,
  role text not null check (role in ('owner','manager','cashier','staff','custom')),
  permissions text[] not null default '{}',
  pin_hash text,
  commission_bps int not null default 0 check (commission_bps between 0 and 10000),
  created_at timestamptz not null default now()
);
create index on users_roles (user_id);

create table categories (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create table products (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  category_id uuid references categories(id) on delete set null,
  name text not null,
  track_stock boolean not null default true,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Setiap produk punya >= 1 varian (produk sederhana = 1 varian "Reguler"); harga/stok ada di varian.
create table product_variants (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  product_id uuid not null references products(id) on delete cascade,
  name text not null,
  sku text,
  barcode text,
  price bigint not null check (price >= 0),
  cost bigint not null default 0 check (cost >= 0),
  min_stock int not null default 0,
  wholesale_tiers jsonb not null default '[]', -- [{min_qty, price}]
  created_at timestamptz not null default now(),
  unique (business_id, sku),
  unique (business_id, barcode)
);

create table modifiers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  product_id uuid references products(id) on delete cascade, -- null = semua produk
  group_name text not null,
  name text not null,
  price bigint not null default 0 check (price >= 0),
  is_required boolean not null default false,
  created_at timestamptz not null default now()
);

create table ingredients (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  unit text not null,
  min_stock int not null default 0,
  cost_per_unit bigint not null default 0 check (cost_per_unit >= 0),
  created_at timestamptz not null default now()
);

create table recipes (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  variant_id uuid not null references product_variants(id) on delete cascade,
  ingredient_id uuid not null references ingredients(id) on delete cascade,
  qty int not null check (qty > 0), -- dalam satuan terkecil bahan (gram/ml/pcs)
  created_at timestamptz not null default now()
);

create table tables (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  outlet_id uuid not null references outlets(id) on delete cascade,
  name text not null,
  capacity int not null default 4,
  created_at timestamptz not null default now()
);

create table shifts (
  id uuid primary key, -- = client_shift_id dari perangkat (idempotent)
  business_id uuid not null references businesses(id) on delete cascade,
  outlet_id uuid not null references outlets(id),
  cashier_id uuid references users_roles(id) on delete set null,
  opened_at timestamptz not null,
  closed_at timestamptz,
  opening_cash bigint not null check (opening_cash >= 0),
  cash_in bigint not null default 0,
  cash_out bigint not null default 0,
  expected_cash bigint,
  actual_cash bigint,
  difference bigint,
  created_at timestamptz not null default now()
);

create table cash_movements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  shift_id uuid not null references shifts(id) on delete cascade,
  outlet_id uuid not null references outlets(id),
  type text not null check (type in ('in','out')),
  amount bigint not null check (amount > 0),
  note text not null default '',
  created_at timestamptz not null default now()
);

create table customers (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  phone text,
  points int not null default 0 check (points >= 0),
  total_spent bigint not null default 0,
  created_at timestamptz not null default now()
);

create table promos (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  type text not null check (type in ('percent','nominal','bundle','happy_hour')),
  code text,
  rules jsonb not null default '{}',
  used_count int not null default 0,
  starts_at timestamptz,
  ends_at timestamptz,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (business_id, code)
);

create table orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  outlet_id uuid not null references outlets(id),
  shift_id uuid references shifts(id) on delete set null,
  client_tx_id uuid not null,
  order_type text not null check (order_type in ('dine_in','takeaway','delivery')),
  table_id uuid references tables(id) on delete set null,
  customer_id uuid references customers(id) on delete set null,
  cashier_id uuid references users_roles(id) on delete set null,
  promo_id uuid references promos(id) on delete set null,
  status text not null default 'paid' check (status in ('open','paid','void','refunded')),
  kitchen_status text not null default 'new' check (kitchen_status in ('new','cooking','ready','served')),
  subtotal bigint not null default 0,
  discount_total bigint not null default 0,
  service_charge bigint not null default 0,
  tax_total bigint not null default 0,
  rounding bigint not null default 0,
  total bigint not null default 0,
  cogs bigint not null default 0,
  points_earned int not null default 0,
  points_redeemed int not null default 0,
  note text,
  paid_at timestamptz,
  created_at timestamptz not null default now(),
  unique (business_id, client_tx_id) -- sync offline idempotent
);
create index on orders (business_id, created_at);

create table order_items (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  order_id uuid not null references orders(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete set null,
  name text not null,
  qty int not null check (qty > 0),
  unit_price bigint not null check (unit_price >= 0),
  modifiers jsonb not null default '[]',
  discount bigint not null default 0,
  line_total bigint not null,
  cost bigint not null default 0,
  note text,
  created_at timestamptz not null default now()
);
create index on order_items (order_id);

create table order_payments (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  order_id uuid not null references orders(id) on delete cascade,
  method text not null check (method in ('cash','qris','card','ewallet','transfer')),
  amount bigint not null check (amount > 0),
  tendered bigint,
  change bigint,
  created_at timestamptz not null default now()
);

create table stock_movements (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  outlet_id uuid not null references outlets(id) on delete cascade,
  variant_id uuid references product_variants(id) on delete cascade,
  ingredient_id uuid references ingredients(id) on delete cascade,
  type text not null check (type in ('sale','purchase','adjust','transfer_in','transfer_out','opname','return')),
  qty int not null, -- + masuk, - keluar
  ref_id uuid,
  note text,
  created_at timestamptz not null default now(),
  check ((variant_id is null) <> (ingredient_id is null))
);
create index on stock_movements (business_id, outlet_id);

-- Stok = jumlah pergerakan (satu sumber kebenaran, tidak ada kolom stok yang bisa melenceng).
create view stock_levels with (security_invoker = true) as
  select business_id, outlet_id, variant_id, ingredient_id, sum(qty)::int as qty
  from stock_movements group by 1,2,3,4;

create table purchase_orders (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  outlet_id uuid not null references outlets(id),
  supplier_name text not null,
  status text not null default 'draft' check (status in ('draft','ordered','received','cancelled')),
  items jsonb not null default '[]', -- [{variant_id, qty, cost}]
  total bigint not null default 0,
  received_at timestamptz,
  created_at timestamptz not null default now()
);

create table attendance_logs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  user_role_id uuid not null references users_roles(id) on delete cascade,
  outlet_id uuid references outlets(id) on delete set null,
  clock_in timestamptz not null,
  clock_out timestamptz,
  created_at timestamptz not null default now()
);

create table audit_logs (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  actor text not null,
  action text not null,
  entity text not null,
  entity_id uuid,
  before jsonb,
  after jsonb,
  created_at timestamptz not null default now()
);

create table api_keys (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  name text not null,
  key_prefix text not null,
  key_hash text not null unique,
  webhook_url text,
  created_at timestamptz not null default now()
);

-- ============ RLS ============
create or replace function is_business_member(bid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (select 1 from users_roles where business_id = bid and user_id = auth.uid())
$$;

create or replace function is_business_manager(bid uuid) returns boolean
language sql stable security definer set search_path = public as $$
  select exists (
    select 1 from users_roles
    where business_id = bid and user_id = auth.uid() and role in ('owner','manager')
  )
$$;

alter table businesses enable row level security;
create policy businesses_member_read on businesses for select using (is_business_member(id) or owner_id = auth.uid());
create policy businesses_owner_insert on businesses for insert with check (owner_id = auth.uid());
create policy businesses_owner_update on businesses for update using (owner_id = auth.uid());

-- Paket hanya bisa dibaca anggota; perubahan paket hanya lewat service role (billing).
alter table subscriptions enable row level security;
create policy subscriptions_member_read on subscriptions for select using (is_business_member(business_id));
create policy subscriptions_owner_trial on subscriptions for insert
  with check (plan = 'trial' and exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

-- users_roles: owner pertama boleh mendaftarkan dirinya saat onboarding.
alter table users_roles enable row level security;
create policy users_roles_member_read on users_roles for select using (is_business_member(business_id));
create policy users_roles_manager_write on users_roles for all
  using (is_business_manager(business_id)) with check (is_business_manager(business_id));
create policy users_roles_owner_bootstrap on users_roles for insert
  with check (user_id = auth.uid() and role = 'owner'
    and exists (select 1 from businesses b where b.id = business_id and b.owner_id = auth.uid()));

do $$
declare t text;
begin
  foreach t in array array[
    'outlets','categories','products','product_variants','modifiers','ingredients','recipes','tables',
    'shifts','cash_movements','customers','promos','orders','order_items','order_payments',
    'stock_movements','purchase_orders','attendance_logs','api_keys'
  ] loop
    execute format('alter table %I enable row level security', t);
    execute format(
      'create policy %I on %I for all using (is_business_member(business_id)) with check (is_business_member(business_id))',
      t || '_member_all', t);
  end loop;
end $$;

-- Audit log: append-only untuk anggota, tidak bisa diubah/dihapus.
alter table audit_logs enable row level security;
create policy audit_logs_member_read on audit_logs for select using (is_business_member(business_id));
create policy audit_logs_member_insert on audit_logs for insert with check (is_business_member(business_id));
