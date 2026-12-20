-- Uji isolasi RLS: jalankan di Supabase SQL editor / `supabase test db` setelah migrasi.
-- Membuat 2 user + 2 bisnis, lalu memastikan user A tidak bisa membaca/menulis data bisnis B.
begin;
insert into auth.users (id, email) values
  ('11111111-1111-4111-8111-111111111111', 'a@test.local'),
  ('22222222-2222-4222-8222-222222222222', 'b@test.local');
insert into businesses (id, name, mode, owner_id) values
  ('aaaaaaaa-0000-4000-8000-000000000001', 'Bisnis A', 'fnb', '11111111-1111-4111-8111-111111111111'),
  ('bbbbbbbb-0000-4000-8000-000000000002', 'Bisnis B', 'retail', '22222222-2222-4222-8222-222222222222');
insert into users_roles (business_id, user_id, name, role) values
  ('aaaaaaaa-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111', 'A', 'owner'),
  ('bbbbbbbb-0000-4000-8000-000000000002', '22222222-2222-4222-8222-222222222222', 'B', 'owner');
insert into categories (business_id, name) values ('bbbbbbbb-0000-4000-8000-000000000002', 'Rahasia B');

set local role authenticated;
set local request.jwt.claims = '{"sub":"11111111-1111-4111-8111-111111111111"}';

do $$ begin
  if (select count(*) from categories) <> 0 then raise exception 'RLS bocor: A membaca kategori B'; end if;
  if (select count(*) from businesses) <> 1 then raise exception 'RLS bocor: A melihat bisnis B'; end if;
  begin
    insert into categories (business_id, name) values ('bbbbbbbb-0000-4000-8000-000000000002', 'Serangan');
    raise exception 'RLS bocor: A bisa menulis ke bisnis B';
  exception when insufficient_privilege then null;
  end;
  begin
    update subscriptions set plan = 'enterprise';
    if exists (select 1 from subscriptions where plan = 'enterprise') then raise exception 'User bisa upgrade paket sendiri'; end if;
  end;
end $$;
rollback;
