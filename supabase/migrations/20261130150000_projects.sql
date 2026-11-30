-- Foundry projects. Apply after the casts migration.
-- Mint confirmation is written with the secret key. Browser roles cannot rely on
-- payload.launch.mint; the confirm route overwrites that object after chain checks.

create table if not exists public.projects (
  id bigint generated always as identity primary key,
  public_id text not null,
  slug text not null,
  owner_id uuid references auth.users (id) on delete cascade,
  visibility text not null default 'draft',
  payload jsonb not null,
  mint text,
  signature text,
  creator_wallet text,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  published_at timestamptz,
  constraint projects_public_id_key unique (public_id),
  constraint projects_slug_key unique (slug),
  constraint projects_visibility_check check (visibility in ('draft', 'published'))
);

create index if not exists projects_owner_id_idx on public.projects (owner_id);
create index if not exists projects_published_idx on public.projects (published_at desc) where visibility = 'published';

alter table public.projects enable row level security;
alter table public.projects force row level security;

create policy projects_select_published
on public.projects
for select
to anon, authenticated
using (visibility = 'published');

create policy projects_select_own
on public.projects
for select
to authenticated
using ((select auth.uid()) = owner_id);

create policy projects_insert_own
on public.projects
for insert
to authenticated
with check ((select auth.uid()) = owner_id and visibility = 'draft');

create policy projects_update_own
on public.projects
for update
to authenticated
using ((select auth.uid()) = owner_id)
with check ((select auth.uid()) = owner_id);

create policy projects_delete_own
on public.projects
for delete
to authenticated
using ((select auth.uid()) = owner_id and visibility = 'draft');

grant select on public.projects to anon, authenticated;
grant insert, update, delete on public.projects to authenticated;
grant usage, select on sequence public.projects_id_seq to authenticated;

create table if not exists public.project_scores (
  id bigint generated always as identity primary key,
  project_public_id text not null,
  nonce text not null,
  display_name text not null,
  score integer not null,
  created_at timestamptz not null default pg_catalog.now(),
  constraint project_scores_nonce_key unique (nonce),
  constraint project_scores_score_check check (score >= 0 and score <= 800)
);

create index if not exists project_scores_project_idx on public.project_scores (project_public_id, score desc);

alter table public.project_scores enable row level security;
alter table public.project_scores force row level security;

create policy project_scores_select
on public.project_scores
for select
to anon, authenticated
using (true);

grant select on public.project_scores to anon, authenticated;
