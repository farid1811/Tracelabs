-- Uji RPC apply_order: dedup client_tx_id, atomik (gagal = tidak ada yang tersimpan), open bill → lunas,
-- stok/poin/promo hanya sekali, dan isolasi tenant. Jalankan setelah migrasi (Supabase SQL editor / psql).
begin;
insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'a@test.local'),
  ('22222222-2222-4222-8222-222222222222', 'b@test.local');
insert into businesses (id, name, mode, owner_id) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'Bisnis A', 'retail', '11111111-1111-4111-8111-111111111111'),
  ('bbbbbbbb-0000-4000-8000-000000000002', 'Bisnis B', 'retail', '22222222-2222-4222-8222-222222222222');
insert into users_roles (business_id, user_id, name, role) values
  ('aaaaaaaa-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'A', 'owner'),
  ('bbbbbbbb-0000-4000-8000-000000000002', '22222222-2222-4222-8222-222222222222', 'B', 'owner');
insert into outlets (id, business_id, name, mode) values ('a0000000-0000-4000-8000-0000000000a1', 'aaaaaaaa-0000-4000-8000-000000000001', 'Pusat', 'retail');
insert into products (id, business_id, name) values ('a0000000-0000-4000-8000-0000000000b1', 'aaaaaaaa-0000-4000-8000-000000000001', 'Beras');
insert into product_variants (id, business_id, product_id, name, price) values ('a0000000-0000-4000-8000-0000000000c1', 'aaaaaaaa-0000-4000-8000-000000000001', 'a0000000-0000-4000-8000-0000000000b1', '5kg', 78000);
insert into customers (id, business_id, name, points) values ('a0000000-0000-4000-8000-0000000000d1', 'aaaaaaaa-0000-4000-8000-000000000001', 'Rina', 42);
insert into promos (id, business_id, name, type, code, rules) values ('a0000000-0000-4000-8000-0000000000e1', 'aaaaaaaa-0000-4000-8000-000000000001', 'HEMAT10', 'percent', 'HEMAT10', '{"bps":1000}');

set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';

do $$
declare
  biz uuid := 'aaaaaaaa-0000-4000-8000-000000000001';
  ord jsonb := '{"client_tx_id":"c0000000-0000-4000-8000-000000000001","outlet_id":"a0000000-0000-4000-8000-0000000000a1","order_type":"takeaway","status":"paid",
    "customer_id":"a0000000-0000-4000-8000-0000000000d1","promo_id":"a0000000-0000-4000-8000-0000000000e1",
    "subtotal":78000,"discount_total":7800,"total":70200,"cogs":68000,"points_earned":7,"points_redeemed":0,"created_at":"2026-12-21T03:00:00Z"}';
  items jsonb := '[{"variant_id":"a0000000-0000-4000-8000-0000000000c1","name":"Beras","qty":1,"unit_price":78000,"line_total":78000,"cost":68000}]';
  pays jsonb := '[{"method":"cash","amount":70200,"tendered":100000,"change":29800}]';
  stock jsonb := '[{"outlet_id":"a0000000-0000-4000-8000-0000000000a1","variant_id":"a0000000-0000-4000-8000-0000000000c1","type":"sale","qty":-1}]';
  cust jsonb := '{"id":"a0000000-0000-4000-8000-0000000000d1","points_delta":7,"spent_delta":70200}';
  promo uuid := 'a0000000-0000-4000-8000-0000000000e1';
  r jsonb;
  open_ord jsonb;
begin
  -- 1. simpan + kirim ulang → duplicate, efek hanya sekali
  r := apply_order(biz, ord, items, pays, stock, cust, promo);
  if (r->>'duplicate')::boolean then raise exception 'kiriman pertama dianggap duplikat'; end if;
  r := apply_order(biz, ord, items, pays, stock, cust, promo);
  if not (r->>'duplicate')::boolean then raise exception 'dedup client_tx_id gagal'; end if;
  if (select count(*) from orders) <> 1 or (select count(*) from order_items) <> 1 or (select count(*) from order_payments) <> 1 then raise exception 'order/item/pembayaran dobel'; end if;
  if (select sum(qty) from stock_movements) <> -1 then raise exception 'stok terpotong dobel'; end if;
  if (select ref_id from stock_movements) <> (r->>'order_id')::uuid then raise exception 'ref_id stok salah'; end if;
  if (select points from customers) <> 49 or (select total_spent from customers) <> 70200 then raise exception 'poin/total belanja salah'; end if;
  if (select used_count from promos) <> 1 then raise exception 'kuota promo salah'; end if;

  -- 2. atomik: pembayaran tidak valid (amount 0) → seluruh order batal
  begin
    perform apply_order(biz, jsonb_set(ord, '{client_tx_id}', '"c0000000-0000-4000-8000-000000000002"'), items, '[{"method":"cash","amount":0}]', stock, cust, promo);
    raise exception 'pembayaran tidak valid diterima';
  exception when check_violation then null;
  end;
  if exists (select 1 from orders where client_tx_id = 'c0000000-0000-4000-8000-000000000002') then raise exception 'order tersisa setelah gagal'; end if;
  if (select count(*) from order_items) <> 1 or (select sum(qty) from stock_movements) <> -1 or (select points from customers) <> 49 or (select used_count from promos) <> 1 then
    raise exception 'perubahan sebagian tersisa setelah gagal';
  end if;

  -- 3. open bill → lunas: item diganti, stok baru dipotong saat lunas
  open_ord := jsonb_set(jsonb_set(ord, '{client_tx_id}', '"c0000000-0000-4000-8000-000000000003"'), '{status}', '"open"');
  r := apply_order(biz, open_ord, items, '[]', stock, null, null);
  if (select sum(qty) from stock_movements) <> -1 then raise exception 'open bill memotong stok'; end if;
  r := apply_order(biz, jsonb_set(open_ord, '{status}', '"paid"'), jsonb_set(items, '{0,qty}', '2'), pays, jsonb_set(stock, '{0,qty}', '-2'), null, null);
  if (r->>'duplicate')::boolean then raise exception 'open bill → lunas dianggap duplikat'; end if;
  if (select qty from order_items where order_id = (r->>'order_id')::uuid) <> 2 or (select count(*) from order_items where order_id = (r->>'order_id')::uuid) <> 1 then raise exception 'item open bill tidak diganti'; end if;
  if (select sum(qty) from stock_movements) <> -3 then raise exception 'stok open bill salah'; end if;
  if (select kitchen_status from orders where id = (r->>'order_id')::uuid) <> 'new' then raise exception 'status dapur tertimpa'; end if;

  -- 4. tenant lain: tidak bisa menulis ke bisnis B
  begin
    perform apply_order('bbbbbbbb-0000-4000-8000-000000000002', jsonb_set(ord, '{client_tx_id}', '"c0000000-0000-4000-8000-000000000004"'), items, pays, '[]', null, null);
    raise exception 'RPC bocor: A menulis ke bisnis B';
  exception when insufficient_privilege then null;
  end;
end $$;

-- 5. user B tidak bisa melihat order A lewat dedup (client_tx_id sama di bisnis B = order baru miliknya)
set local request.jwt.claims = '{"sub":"22222222-2222-4222-8222-222222222222"}';
do $$ begin
  if exists (select 1 from orders) then raise exception 'RLS bocor: B melihat order A'; end if;
end $$;
rollback;
