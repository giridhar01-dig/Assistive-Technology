-- =============================================================================
-- 003_storage.sql — private object storage (Supabase Storage).
--
-- Creates the private bucket `accessbridge-uploads` and owner-scoped
-- policies on storage.objects (path prefix = user id).
--
-- On plain PostgreSQL (no `storage` schema) this file is a no-op — the
-- local-disk storage provider is used instead (clearly marked temporary).
-- =============================================================================

do $$
begin
  if to_regnamespace('storage') is null then
    return; -- not Supabase Storage: local provider active
  end if;

  -- private bucket
  insert into storage.buckets (id, name, public)
  values ('accessbridge-uploads', 'accessbridge-uploads', false)
  on conflict (id) do nothing;

  if not exists (
    select 1 from storage.policies
    where name = 'uploads_owner_select' and bucket_id = 'accessbridge-uploads'
  ) then
    create policy uploads_owner_select on storage.objects
      for select to authenticated
      using (
        bucket_id = 'accessbridge-uploads'
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;

  if not exists (
    select 1 from storage.policies
    where name = 'uploads_owner_insert' and bucket_id = 'accessbridge-uploads'
  ) then
    create policy uploads_owner_insert on storage.objects
      for insert to authenticated
      with check (
        bucket_id = 'accessbridge-uploads'
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;

  if not exists (
    select 1 from storage.policies
    where name = 'uploads_owner_delete' and bucket_id = 'accessbridge-uploads'
  ) then
    create policy uploads_owner_delete on storage.objects
      for delete to authenticated
      using (
        bucket_id = 'accessbridge-uploads'
        and (storage.foldername(name))[1] = auth.uid()::text
      );
  end if;
end
$$;
