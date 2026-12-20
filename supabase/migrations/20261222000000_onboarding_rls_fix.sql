-- Go-live fix: onboarding via supabase-js memakai INSERT ... RETURNING. Policy SELECT users_roles
-- (is_business_member) belum melihat baris owner yang baru disisipkan di statement yang sama,
-- sehingga pendaftaran owner pertama ditolak RLS. User selalu boleh membaca baris keanggotaannya sendiri.
drop policy if exists users_roles_member_read on users_roles;
create policy users_roles_member_read on users_roles for select
  using (is_business_member(business_id) or user_id = auth.uid());
