-- =============================================================================
-- 006_knowledge_cms_rls.sql — Row Level Security for Knowledge & CMS tables.
--
-- Public educational tables expose ONLY `published` rows to anon/authenticated
-- callers; draft/fact_check/editorial_approval/archived rows and visitor
-- feedback moderation are accessible only via the API server (service_role).
-- =============================================================================

do $$
declare
  t text;
begin
  foreach t in array array[
    'knowledge_categories',
    'research_references'
  ] loop
    execute format('alter table %I enable row level security', t);
    if not exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = t and policyname = 'public_read_all'
    ) then
      execute format(
        'create policy public_read_all on %I for select to anon, authenticated using (true)', t
      );
    end if;
  end loop;

  foreach t in array array[
    'assistive_technologies',
    'educational_articles',
    'government_resources',
    'awareness_campaigns'
  ] loop
    execute format('alter table %I enable row level security', t);
    if not exists (
      select 1 from pg_policies
      where schemaname = 'public' and tablename = t and policyname = 'public_read_published'
    ) then
      execute format(
        'create policy public_read_published on %I for select to anon, authenticated using (publication_status = ''published'')', t
      );
    end if;
  end loop;
end
$$;

alter table content_reviews enable row level security;
alter table content_feedback enable row level security;
