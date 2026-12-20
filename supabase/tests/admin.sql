-- Uji Sprint 9: RPC super admin (guard, plan, import/clear dummy), RLS pengaturan pembayaran, apply_order + provider.
-- Jalankan di DB uji (Supabase atau Postgres lokal dengan stub auth.users/identities lengkap). Semua di-rollback.
begin;
insert into auth.users (id, email) values
  ('a0000000-0000-4000-8000-000000000001', 'admin@tracelabs.test'),
  ('a0000000-0000-4000-8000-000000000002', 'biasa@test.local');
insert into platform_admins values ('admin@tracelabs.test');

-- user biasa: semua RPC admin ditolak
set local role authenticated;
set local request.jwt.claims = '{"sub":"a0000000-0000-4000-8000-000000000002"}';
do $$ begin
  begin perform admin_overview(); raise exception 'user biasa bisa admin_overview'; exception when insufficient_privilege then null; end;
  begin perform admin_import_dummy('{}'); raise exception 'user biasa bisa import dummy'; exception when insufficient_privilege then null; end;
  if exists (select 1 from platform_admins) then raise exception 'platform_admins terbaca klien'; end if;
end $$;

-- super admin: import dummy (akun + bisnis + pembayaran), ubah paket, lalu bersihkan
set local request.jwt.claims = '{"sub":"a0000000-0000-4000-8000-000000000001"}';
select admin_import_dummy(jsonb_build_object(
  'accounts', jsonb_build_array(jsonb_build_object('id','d0000000-0000-4000-8000-000000000001','email','demo-fnb@tracelabs.test','password','SandiDemoPanjang1','name','Pemilik Demo')),
  'rows', jsonb_build_object(
    'businesses', jsonb_build_array(jsonb_build_object('id','b0000000-0000-4000-8000-000000000001','name','Kopi Dummy','mode','fnb','owner_id','d0000000-0000-4000-8000-000000000001')),
    'subscriptions', jsonb_build_array(jsonb_build_object('business_id','b0000000-0000-4000-8000-000000000001','plan','trial')),
    'users_roles', jsonb_build_array(jsonb_build_object('business_id','b0000000-0000-4000-8000-000000000001','user_id','d0000000-0000-4000-8000-000000000001','name','Pemilik Demo','role','owner')),
    'bank_accounts', jsonb_build_array(jsonb_build_object('business_id','b0000000-0000-4000-8000-000000000001','bank','BCA','account_no','1234567890','account_name','Kopi Dummy')),
    'payment_settings', jsonb_build_array(jsonb_build_object('business_id','b0000000-0000-4000-8000-000000000001','methods','{cash,qris,transfer}','qris_merchant','KOPI DUMMY'))
  )));
select admin_set_plan('b0000000-0000-4000-8000-000000000001', 'enterprise', 30);
do $$ declare o jsonb := admin_overview(); begin
  if (o->>'businesses')::int <> 1 or o->'plans'->>'enterprise' <> '1' then raise exception 'overview salah: %', o; end if;
  if (select current_period_end from subscriptions) < now() + interval '29 days' then raise exception 'masa aktif tidak diperpanjang'; end if;
  if not (select is_dummy from businesses) then raise exception 'bisnis tidak ditandai dummy'; end if;
  if (select count(*) from admin_businesses()) <> 1 then raise exception 'admin_businesses salah'; end if;
  begin perform admin_set_plan('b0000000-0000-4000-8000-000000000001', 'gratis', 0); raise exception 'paket ngawur diterima'; exception when invalid_parameter_value then null; end;
end $$;

-- owner dummy: lihat rekening sendiri, simpan order dengan bank tujuan + no. referensi
set local request.jwt.claims = '{"sub":"d0000000-0000-4000-8000-000000000001"}';
insert into outlets (id, business_id, name, mode) values ('c0000000-0000-4000-8000-000000000001', 'b0000000-0000-4000-8000-000000000001', 'Utama', 'fnb');
select apply_order('b0000000-0000-4000-8000-000000000001',
  '{"client_tx_id":"e0000000-0000-4000-8000-000000000001","outlet_id":"c0000000-0000-4000-8000-000000000001","order_type":"takeaway","status":"paid","total":20000,"subtotal":20000}',
  '[]', '[{"method":"transfer","amount":20000,"provider":"BCA","reference":"TRX-889"}]', '[]', null, null);
do $$ begin
  if (select count(*) from bank_accounts) <> 1 then raise exception 'rekening tidak terbaca owner'; end if;
  if (select provider || '/' || reference from order_payments) <> 'BCA/TRX-889' then raise exception 'provider/reference tidak tersimpan'; end if;
  begin perform admin_clear_dummy(); raise exception 'owner bisa clear dummy'; exception when insufficient_privilege then null; end;
end $$;

-- user lain tidak melihat rekening/pengaturan bisnis dummy
set local request.jwt.claims = '{"sub":"a0000000-0000-4000-8000-000000000002"}';
do $$ begin
  if exists (select 1 from bank_accounts) or exists (select 1 from payment_settings) then raise exception 'kebocoran data pembayaran'; end if;
end $$;

set local request.jwt.claims = '{"sub":"a0000000-0000-4000-8000-000000000001"}';
select admin_clear_dummy();
reset role;
do $$ begin
  if exists (select 1 from businesses) or exists (select 1 from auth.users where email like 'demo-%') or exists (select 1 from order_payments) then
    raise exception 'dummy tidak bersih';
  end if;
end $$;
select 'ADMIN_SQL_OK';
rollback;
