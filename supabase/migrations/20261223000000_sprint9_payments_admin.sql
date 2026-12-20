-- Sprint 9: pengaturan pembayaran (metode aktif, rekening bank, QRIS), detail pembayaran (bank/penyedia/ref)
-- dan panel super admin (RPC SECURITY DEFINER yang memeriksa platform_admins sendiri; tanpa service-role key di app).

-- ============ Pembayaran ============
create table payment_settings (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null unique references businesses(id) on delete cascade,
  methods text[] not null default '{cash,qris,transfer,ewallet,card}'
    check (methods <@ array['cash','qris','transfer','ewallet','card']::text[] and cardinality(methods) >= 1),
  qris_merchant text check (length(qris_merchant) <= 120),
  qris_image text check (length(qris_image) <= 400000), -- data URL gambar QRIS statis (tetap tampil saat offline)
  created_at timestamptz not null default now()
);

create table bank_accounts (
  id uuid primary key default gen_random_uuid(),
  business_id uuid not null references businesses(id) on delete cascade,
  bank text not null check (length(bank) between 2 and 40),
  account_no text not null check (account_no ~ '^[0-9]{5,30}$'),
  account_name text not null check (length(account_name) between 2 and 120),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index bank_accounts_business_idx on bank_accounts (business_id);

alter table payment_settings enable row level security;
create policy payment_settings_member_read on payment_settings for select using (is_business_member(business_id));
create policy payment_settings_manager_write on payment_settings for all
  using (is_business_manager(business_id)) with check (is_business_manager(business_id));

alter table bank_accounts enable row level security;
create policy bank_accounts_member_read on bank_accounts for select using (is_business_member(business_id));
create policy bank_accounts_manager_write on bank_accounts for all
  using (is_business_manager(business_id)) with check (is_business_manager(business_id));

-- bank tujuan transfer / penyedia e-wallet / EDC, dan no. referensi / kode approval
alter table order_payments add column provider text check (length(provider) <= 40);
alter table order_payments add column reference text check (length(reference) <= 60);

create or replace function apply_order(
  p_business_id uuid,
  p_order jsonb,      -- kolom orders (tanpa id/business_id)
  p_items jsonb,      -- array order_items (tanpa order_id)
  p_payments jsonb,   -- array order_payments (tanpa order_id)
  p_stock jsonb,      -- array stock_movements; ref_id diisi id order
  p_customer jsonb,   -- {id, points_delta, spent_delta} atau null
  p_promo_id uuid     -- promo yang dipakai (used_count + 1) atau null
) returns jsonb
language plpgsql
security invoker
set search_path = public
as $$
declare
  v_tx uuid := (p_order->>'client_tx_id')::uuid;
  v_id uuid;
  v_status text;
  o orders;
begin
  if not is_business_member(p_business_id) then
    raise exception 'Bukan anggota bisnis ini' using errcode = '42501';
  end if;
  o := jsonb_populate_record(null::orders, p_order);

  -- dedup client_tx_id: kunci baris yang sudah ada (mis. open bill dibayar dari 2 perangkat bersamaan)
  select id, status into v_id, v_status from orders
  where business_id = p_business_id and client_tx_id = v_tx
  for update;
  if v_id is not null and v_status <> 'open' then
    return jsonb_build_object('order_id', v_id, 'duplicate', true);
  end if;

  if v_id is null then
    insert into orders (
      business_id, outlet_id, shift_id, client_tx_id, order_type, table_id, customer_id, cashier_id, promo_id, status,
      subtotal, discount_total, service_charge, tax_total, rounding, total, cogs, points_earned, points_redeemed, note, paid_at, created_at
    ) values (
      p_business_id, o.outlet_id, o.shift_id, v_tx, o.order_type, o.table_id, o.customer_id, o.cashier_id, o.promo_id, o.status,
      coalesce(o.subtotal, 0), coalesce(o.discount_total, 0), coalesce(o.service_charge, 0), coalesce(o.tax_total, 0),
      coalesce(o.rounding, 0), coalesce(o.total, 0), coalesce(o.cogs, 0),
      coalesce(o.points_earned, 0), coalesce(o.points_redeemed, 0), o.note, o.paid_at, coalesce(o.created_at, now())
    )
    on conflict (business_id, client_tx_id) do nothing
    returning id into v_id;
    if v_id is null then -- request lain menyimpan client_tx_id yang sama di saat bersamaan
      select id into v_id from orders where business_id = p_business_id and client_tx_id = v_tx;
      return jsonb_build_object('order_id', v_id, 'duplicate', true);
    end if;
  else
    update orders set
      outlet_id = o.outlet_id, shift_id = o.shift_id, order_type = o.order_type, table_id = o.table_id,
      customer_id = o.customer_id, cashier_id = o.cashier_id, promo_id = o.promo_id, status = o.status,
      subtotal = coalesce(o.subtotal, 0), discount_total = coalesce(o.discount_total, 0), service_charge = coalesce(o.service_charge, 0),
      tax_total = coalesce(o.tax_total, 0), rounding = coalesce(o.rounding, 0), total = coalesce(o.total, 0), cogs = coalesce(o.cogs, 0), points_earned = coalesce(o.points_earned, 0),
      points_redeemed = coalesce(o.points_redeemed, 0), note = o.note, paid_at = o.paid_at
    where id = v_id;
    delete from order_items where order_id = v_id;
    delete from order_payments where order_id = v_id;
  end if;

  insert into order_items (business_id, order_id, variant_id, name, qty, unit_price, modifiers, discount, line_total, cost, note)
  select p_business_id, v_id, r.variant_id, r.name, r.qty, r.unit_price, coalesce(r.modifiers, '[]'), coalesce(r.discount, 0), r.line_total, coalesce(r.cost, 0), r.note
  from jsonb_populate_recordset(null::order_items, coalesce(p_items, '[]')) r;

  insert into order_payments (business_id, order_id, method, amount, tendered, change, provider, reference)
  select p_business_id, v_id, r.method, r.amount, r.tendered, r.change, r.provider, r.reference
  from jsonb_populate_recordset(null::order_payments, coalesce(p_payments, '[]')) r;

  if o.status = 'paid' then
    insert into stock_movements (business_id, outlet_id, variant_id, ingredient_id, type, qty, ref_id)
    select p_business_id, r.outlet_id, r.variant_id, r.ingredient_id, r.type, r.qty, v_id
    from jsonb_populate_recordset(null::stock_movements, coalesce(p_stock, '[]')) r;

    if p_customer is not null then
      update customers set
        points = greatest(0, points + (p_customer->>'points_delta')::int),
        total_spent = total_spent + (p_customer->>'spent_delta')::bigint
      where id = (p_customer->>'id')::uuid and business_id = p_business_id;
    end if;

    if p_promo_id is not null then
      update promos set used_count = used_count + 1 where id = p_promo_id and business_id = p_business_id;
    end if;
  end if;

  return jsonb_build_object('order_id', v_id, 'duplicate', false);
end $$;
revoke execute on function apply_order(uuid, jsonb, jsonb, jsonb, jsonb, jsonb, uuid) from public, anon;
grant execute on function apply_order(uuid, jsonb, jsonb, jsonb, jsonb, jsonb, uuid) to authenticated;

-- ============ Super admin ============
alter table businesses add column is_dummy boolean not null default false;

-- daftar email super admin di sisi DB (pasangan env SUPER_ADMIN_EMAILS di app). RLS tanpa policy = tidak terbaca klien.
create table platform_admins (email text primary key check (email = lower(email)));
alter table platform_admins enable row level security;

create or replace function is_platform_admin() returns boolean
language sql stable security definer set search_path = public, auth as $$
  select exists (select 1 from platform_admins a join auth.users u on lower(u.email) = a.email where u.id = auth.uid())
$$;

create or replace function admin_guard() returns void
language plpgsql stable security definer set search_path = public, auth as $$
begin
  if not is_platform_admin() then raise exception 'Khusus super admin' using errcode = '42501'; end if;
end $$;

create or replace function admin_overview() returns jsonb
language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform admin_guard();
  return jsonb_build_object(
    'businesses', (select count(*) from businesses),
    'users', (select count(*) from auth.users),
    'orders', (select count(*) from orders where status = 'paid'),
    'gmv', (select coalesce(sum(total), 0) from orders where status = 'paid'),
    'plans', (select coalesce(jsonb_object_agg(plan, n), '{}') from (select plan, count(*) n from subscriptions group by plan) x)
  );
end $$;

create or replace function admin_businesses() returns table (
  id uuid, name text, mode text, is_dummy boolean, created_at timestamptz, owner_email text,
  plan text, status text, trial_ends_at timestamptz, current_period_end timestamptz, orders bigint
)
language plpgsql stable security definer set search_path = public, auth as $$
begin
  perform admin_guard();
  return query
    select b.id, b.name, b.mode, b.is_dummy, b.created_at, u.email::text, s.plan, s.status, s.trial_ends_at, s.current_period_end,
      (select count(*) from orders o where o.business_id = b.id and o.status = 'paid')
    from businesses b
    left join subscriptions s on s.business_id = b.id
    left join auth.users u on u.id = b.owner_id
    order by b.created_at desc;
end $$;

-- ubah paket (aktivasi klien bayar via transfer/WA) + perpanjang masa aktif p_days hari
create or replace function admin_set_plan(p_business uuid, p_plan text, p_days int default 0) returns void
language plpgsql security definer set search_path = public, auth as $$
begin
  perform admin_guard();
  if p_plan not in ('trial','umkm','growing','enterprise') or p_days not between 0 and 3660 then
    raise exception 'Paket atau durasi tidak valid' using errcode = '22023';
  end if;
  update subscriptions set
    plan = p_plan,
    status = 'active',
    trial_ends_at = case when p_plan = 'trial' and p_days > 0 then greatest(coalesce(trial_ends_at, now()), now()) + make_interval(days => p_days) else trial_ends_at end,
    current_period_end = case when p_plan <> 'trial' and p_days > 0 then greatest(coalesce(current_period_end, now()), now()) + make_interval(days => p_days) else current_period_end end
  where business_id = p_business;
  if not found then raise exception 'Bisnis tidak ditemukan' using errcode = 'P0002'; end if;
end $$;

-- hapus semua bisnis dummy (cascade ke seluruh datanya) + akun pemiliknya
create or replace function admin_clear_dummy() returns jsonb
language plpgsql security definer set search_path = public, auth as $$
declare n int; u int;
begin
  perform admin_guard();
  delete from businesses where is_dummy;
  get diagnostics n = row_count;
  delete from auth.users where email like 'demo-%@tracelabs.test';
  get diagnostics u = row_count;
  return jsonb_build_object('businesses', n, 'users', u);
end $$;

-- isi data dummy: p = { accounts: [{id,email,password}], rows: { <tabel>: [baris…] } }. Selalu membersihkan dummy lama dulu.
create or replace function admin_import_dummy(p jsonb) returns jsonb
language plpgsql security definer set search_path = public, auth, extensions as $$
declare
  acc jsonb;
  t text;
  cols text;
  n int := 0;
  tables constant text[] := array[
    'businesses','subscriptions','outlets','users_roles','categories','products','product_variants','modifiers',
    'ingredients','recipes','tables','shifts','cash_movements','customers','promos','orders','order_items',
    'order_payments','stock_movements','purchase_orders','attendance_logs','audit_logs','payment_settings','bank_accounts'];
begin
  perform admin_guard();
  perform admin_clear_dummy();
  for acc in select * from jsonb_array_elements(coalesce(p->'accounts', '[]')) loop
    if acc->>'email' not like 'demo-%@tracelabs.test' or length(acc->>'password') < 12 then
      raise exception 'Akun dummy harus demo-*@tracelabs.test dengan sandi ≥ 12 karakter' using errcode = '22023';
    end if;
    insert into auth.users (instance_id, id, aud, role, email, encrypted_password, email_confirmed_at, raw_app_meta_data, raw_user_meta_data,
      created_at, updated_at, confirmation_token, recovery_token, email_change_token_new, email_change, email_change_token_current,
      reauthentication_token, phone_change, phone_change_token)
    values ('00000000-0000-0000-0000-000000000000', (acc->>'id')::uuid, 'authenticated', 'authenticated', acc->>'email',
      crypt(acc->>'password', gen_salt('bf')), now(), '{"provider":"email","providers":["email"]}',
      jsonb_build_object('full_name', coalesce(acc->>'name', 'Akun Demo')), now(), now(), '', '', '', '', '', '', '', '');
    insert into auth.identities (id, user_id, provider_id, provider, identity_data, last_sign_in_at, created_at, updated_at)
    values (gen_random_uuid(), (acc->>'id')::uuid, acc->>'id', 'email',
      jsonb_build_object('sub', acc->>'id', 'email', acc->>'email', 'email_verified', true), now(), now(), now());
  end loop;
  foreach t in array tables loop
    continue when jsonb_array_length(coalesce(p->'rows'->t, '[]')) = 0;
    -- hanya kolom yang ada di JSON (sisanya pakai default tabel)
    select string_agg(quote_ident(c.column_name), ',' order by c.ordinal_position) into cols
    from information_schema.columns c
    where c.table_schema = 'public' and c.table_name = t and (p->'rows'->t->0) ? c.column_name;
    execute format('insert into %I (%s) select %s from jsonb_populate_recordset(null::%I, $1)', t, cols, cols, t) using p->'rows'->t;
    n := n + jsonb_array_length(p->'rows'->t);
  end loop;
  update businesses set is_dummy = true where id in (select (x->>'id')::uuid from jsonb_array_elements(coalesce(p->'rows'->'businesses', '[]')) x);
  return jsonb_build_object('rows', n);
end $$;

do $$
declare f text;
begin
  foreach f in array array['is_platform_admin()','admin_guard()','admin_overview()','admin_businesses()',
    'admin_set_plan(uuid, text, int)','admin_clear_dummy()','admin_import_dummy(jsonb)'] loop
    execute format('revoke execute on function %s from public, anon', f);
    execute format('grant execute on function %s to authenticated', f);
  end loop;
end $$;
