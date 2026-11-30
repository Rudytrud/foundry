-- Foundry casts. Apply this in the Supabase SQL editor or with the Supabase CLI.
-- The app does not mark a row published from the browser role; that update uses the secret key
-- after the server has checked the Solana transaction.

create schema if not exists private;

revoke all on schema private from public;
revoke all on schema private from anon, authenticated;

create or replace function private.set_updated_at()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at = pg_catalog.now();
  return new;
end;
$$;

revoke all on function private.set_updated_at() from public, anon, authenticated;

create table public.casts (
  id bigint generated always as identity primary key,
  public_id text not null,
  owner_id uuid references auth.users (id) on delete cascade,
  status text not null default 'draft',
  name text not null,
  ticker text not null,
  description text not null default '',
  lore text not null default '',
  tagline text not null default '',
  website text not null default '',
  twitter text not null default '',
  telegram text not null default '',
  decimals smallint not null default 6,
  supply_base_units numeric(20, 0) not null,
  cluster text not null default 'devnet',
  metadata_uri text,
  mint text,
  signature text,
  creator_wallet text,
  error text,
  ai_used boolean not null default false,
  created_at timestamptz not null default pg_catalog.now(),
  updated_at timestamptz not null default pg_catalog.now(),
  published_at timestamptz,
  constraint casts_public_id_key unique (public_id),
  constraint casts_status_check check (status in ('draft', 'published', 'failed')),
  constraint casts_cluster_check check (cluster in ('devnet', 'mainnet-beta')),
  constraint casts_name_check check (char_length(name) between 1 and 32),
  constraint casts_ticker_check check (ticker ~ '^[A-Z0-9]{2,10}$'),
  constraint casts_description_check check (char_length(description) <= 500),
  constraint casts_lore_check check (char_length(lore) <= 2000),
  constraint casts_tagline_check check (char_length(tagline) <= 140),
  constraint casts_decimals_check check (decimals between 0 and 9),
  constraint casts_supply_check check (
    supply_base_units > 0
    and supply_base_units <= 18446744073709551615
  ),
  constraint casts_mint_key unique (mint),
  constraint casts_signature_key unique (signature)
);

create index casts_owner_id_idx on public.casts (owner_id);

create index casts_published_idx
  on public.casts (cluster, published_at desc)
  where status = 'published';

create trigger casts_set_updated_at
before update on public.casts
for each row
execute function private.set_updated_at();

alter table public.casts enable row level security;
alter table public.casts force row level security;

create policy casts_select_published
on public.casts
for select
to anon, authenticated
using (status = 'published');

create policy casts_select_own
on public.casts
for select
to authenticated
using ((select auth.uid()) = owner_id);

create policy casts_insert_own
on public.casts
for insert
to authenticated
with check (
  (select auth.uid()) = owner_id
  and status = 'draft'
);

create policy casts_update_own
on public.casts
for update
to authenticated
using ((select auth.uid()) = owner_id and status <> 'published')
with check (
  (select auth.uid()) = owner_id
  and status in ('draft', 'failed')
);

create policy casts_delete_own
on public.casts
for delete
to authenticated
using ((select auth.uid()) = owner_id and status <> 'published');

grant select on public.casts to anon, authenticated;
grant insert, update, delete on public.casts to authenticated;
grant usage, select on sequence public.casts_id_seq to authenticated;
