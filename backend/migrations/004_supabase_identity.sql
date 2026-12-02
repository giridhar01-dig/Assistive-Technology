-- =============================================================================
-- 004_supabase_identity.sql — Supabase Auth as primary identity.
--
-- On Supabase, profiles.id must be the auth.users id: enforce it with a
-- foreign key (ON DELETE CASCADE → deleting a Supabase user removes their
-- profile and, via cascade, all assistant data).
--
-- On plain PostgreSQL (no auth.users table) this file is a no-op — the
-- local development auth provider issues ids instead.
-- =============================================================================

do $$
begin
  if to_regnamespace('auth') is null then
    return;
  end if;
  if to_regclass('auth.users') is null then
    return; -- local PostgreSQL: no Supabase Auth
  end if;

  if not exists (
    select 1 from pg_constraint
    where conname = 'profiles_auth_user_fk'
      and conrelid = 'profiles'::regclass
  ) then
    alter table profiles
      add constraint profiles_auth_user_fk
      foreign key (id) references auth.users (id)
      on delete cascade;
  end if;
end
$$;
