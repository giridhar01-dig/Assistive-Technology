-- =============================================================================
-- 000_prereqs.sql — prerequisites normally provided by Supabase
--
-- Vanilla PostgreSQL (local dev, docker-compose) has no `anon` /
-- `authenticated` / `service_role` roles and no `auth` schema; Supabase
-- provides all of them. This file creates them idempotently so the RLS
-- migrations (002) apply cleanly on any PostgreSQL 14+.
-- On Supabase these already exist — every statement is a no-op there.
-- =============================================================================

DO $$
BEGIN
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'anon') THEN
    CREATE ROLE anon NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'authenticated') THEN
    CREATE ROLE authenticated NOLOGIN;
  END IF;
  IF NOT EXISTS (SELECT FROM pg_roles WHERE rolname = 'service_role') THEN
    CREATE ROLE service_role NOLOGIN BYPASSRLS;
  END IF;
END
$$;

CREATE SCHEMA IF NOT EXISTS auth;
