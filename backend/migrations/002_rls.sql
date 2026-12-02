-- =============================================================================
-- 002_rls.sql — Row Level Security.
--
-- Mirrors Supabase's model:
--   * role `authenticated` reads/writes ONLY rows where user_id = auth.uid()
--   * role `service_role` (BYPASSRLS) is used by the API server
--   * the API server ALSO enforces ownership in the repository layer
--     (defense in depth — RLS is not the only guard).
--
-- auth.uid(): on Supabase the function already exists and is left
-- untouched; on plain PostgreSQL a compatible shim is created that reads
-- the JWT claims Supabase/PostgREST set (request.jwt.claim.sub).
-- =============================================================================

-- ---------------------------------------------------------------- auth.uid()

create schema if not exists auth;

do $rls$
begin
  if exists (
    select 1 from pg_proc
    where proname = 'uid' and pronamespace = 'auth'::regnamespace
  ) then
    return; -- Supabase-managed definition wins
  end if;

  create function auth.uid() returns text
  language sql stable as $fn$
    select coalesce(
      nullif(current_setting('request.jwt.claim.sub', true), ''),
      nullif(
        (current_setting('request.jwt.claims', true)::jsonb ->> 'sub')::text,
        ''
      )
    )
  $fn$;
end
$rls$;

-- ------------------------------------------------- privileges (Supabase-like)

grant usage on schema public to authenticated, anon, service_role;
grant usage on schema auth to authenticated, anon, service_role;
grant all on all tables in schema public to authenticated, anon, service_role;
grant all on all sequences in schema public to authenticated, anon, service_role;
alter default privileges in schema public
  grant all on tables to authenticated, anon, service_role;
alter default privileges in schema public
  grant all on sequences to authenticated, anon, service_role;

-- ------------------------------------------------------------- RLS policies

-- Helper: for each user-owned table, create the standard four policies.
do $$
declare
  t text;
  col text;
begin
  foreach t in array array[
    'accessibility_preferences', 'uploaded_files', 'ai_jobs',
    'communication_boards', 'board_items', 'saved_phrases',
    'reminders', 'feedback', 'activity_history'
  ] loop
    execute format('alter table %I enable row level security', t);

    -- id-less tables key on user_id; accessibility_preferences keys on user_id too
    col := 'user_id';

    if not exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = t
        and policyname = 'own_rows_select'
    ) then
      execute format(
        'create policy own_rows_select on %I for select to authenticated
         using (%I = auth.uid()::text)', t, col);
    end if;
    if not exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = t
        and policyname = 'own_rows_insert'
    ) then
      execute format(
        'create policy own_rows_insert on %I for insert to authenticated
         with check (%I = auth.uid()::text)', t, col);
    end if;
    if not exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = t
        and policyname = 'own_rows_update'
    ) then
      execute format(
        'create policy own_rows_update on %I for update to authenticated
         using (%I = auth.uid()::text)
         with check (%I = auth.uid()::text)', t, col, col);
    end if;
    if not exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = t
        and policyname = 'own_rows_delete'
    ) then
      execute format(
        'create policy own_rows_delete on %I for delete to authenticated
         using (%I = auth.uid()::text)', t, col);
    end if;
  end loop;
end
$$;

-- profiles: you may read/update ONLY your own profile row.
alter table profiles enable row level security;

do $$
begin
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and policyname = 'own_profile_select'
  ) then
    create policy own_profile_select on profiles
      for select to authenticated
      using (id = auth.uid()::text);
  end if;
  if not exists (
    select 1 from pg_policies
    where schemaname = 'public' and tablename = 'profiles'
      and policyname = 'own_profile_update'
  ) then
    create policy own_profile_update on profiles
      for update to authenticated
      using (id = auth.uid()::text)
      with check (id = auth.uid()::text);
  end if;
  -- No insert/delete policies: profiles are created by the auth flow
  -- (service role) and cascade-deleted with auth.users on Supabase.
end
$$;

-- contact_messages: RLS enabled with NO authenticated policies — only the
-- service role (API server) can read/write (public form submissions).
alter table contact_messages enable row level security;

-- schema_migrations: internal bookkeeping, service-role only.
alter table schema_migrations enable row level security;
