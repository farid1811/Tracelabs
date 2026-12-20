-- Uji onboarding di bawah RLS dengan pola supabase-js (INSERT ... RETURNING), urutan = bootstrapBusiness.
begin;
insert into auth.users (id, email) values ('33333333-3333-4333-8333-333333333333', 'c@test.local');
set local role authenticated;
set local request.jwt.claims = '{"sub":"33333333-3333-4333-8333-333333333333"}';
insert into businesses (id, name, mode, owner_id) values ('cccccccc-0000-4000-8000-000000000003', 'Cafe C', 'fnb', '33333333-3333-4333-8333-333333333333') returning id;
insert into users_roles (business_id, user_id, name, role) values ('cccccccc-0000-4000-8000-000000000003', '33333333-3333-4333-8333-333333333333', 'c@test.local', 'owner') returning id;
insert into subscriptions (business_id, plan, trial_ends_at) values ('cccccccc-0000-4000-8000-000000000003', 'trial', now() + interval '14 days') returning id;
insert into outlets (business_id, name, mode, tax_bps) values ('cccccccc-0000-4000-8000-000000000003', 'Cafe C — Utama', 'fnb', 1000) returning id;
insert into categories (business_id, name, sort_order) values ('cccccccc-0000-4000-8000-000000000003', 'Makanan', 0) returning id;
do $$ begin
  if (select count(*) from outlets) <> 1 or (select plan from subscriptions) <> 'trial' then raise exception 'onboarding tidak lengkap'; end if;
  -- tetap tidak bisa: owner kedua untuk user lain, atau upgrade paket sendiri
  begin
    insert into subscriptions (business_id, plan) values ('cccccccc-0000-4000-8000-000000000003', 'enterprise');
    raise exception 'user bisa membuat langganan berbayar sendiri';
  exception when insufficient_privilege then null;
  end;
end $$;
rollback;
