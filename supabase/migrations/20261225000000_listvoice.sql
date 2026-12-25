-- Listvoice: accounts, listings, conversations and photos.
-- Every row belongs to one person, and row level security keeps it that way.

-- Representatives ------------------------------------------------------------

create table public.representatives (
  id text primary key,
  name text not null,
  -- Sample flat fee in US cents.
  price_cents integer not null check (price_cents >= 0),
  sort_order smallint not null
);

insert into public.representatives (id, name, price_cents, sort_order) values
  ('maya', 'Maya', 149900, 1),
  ('diego', 'Diego', 149900, 2),
  ('grace', 'Grace', 299900, 3),
  ('sam', 'Sam', 129900, 4),
  ('leo', 'Leo', 99900, 5);

-- Users ----------------------------------------------------------------------

create table public.users (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  created_at timestamptz not null default now()
);

create function public.handle_auth_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.users (id, email)
  values (new.id, new.email)
  on conflict (id) do update set email = excluded.email;
  return new;
end;
$$;

revoke execute on function public.handle_auth_user() from public, anon, authenticated;

create trigger on_auth_user_saved
  after insert or update of email on auth.users
  for each row execute function public.handle_auth_user();

-- Listings -------------------------------------------------------------------

create table public.listings (
  id uuid primary key,
  user_id uuid not null default auth.uid() references public.users (id) on delete cascade,
  representative_id text not null references public.representatives (id),
  language text not null check (language in ('en', 'es')),
  status text not null default 'draft' check (status in ('draft', 'ready_for_review')),
  fields jsonb not null default '{}' check (jsonb_typeof(fields) = 'object' and length(fields::text) < 20000),
  descriptions jsonb not null default '{}' check (jsonb_typeof(descriptions) = 'object' and length(descriptions::text) < 20000),
  tone text not null default 'warm' check (tone in ('warm', 'luxury', 'concise')),
  photos jsonb not null default '[]' check (jsonb_typeof(photos) = 'array' and length(photos::text) < 20000),
  created_at timestamptz not null default now(),
  -- Set by the app, which compares it to decide which copy is newer.
  updated_at timestamptz not null default now(),
  -- Lets a conversation point at a listing and its owner together.
  unique (id, user_id)
);

create index listings_user_updated on public.listings (user_id, updated_at desc);
create index listings_representative on public.listings (representative_id);

-- Conversations --------------------------------------------------------------

create table public.conversations (
  listing_id uuid primary key,
  user_id uuid not null default auth.uid(),
  mode text not null default 'voice' check (mode in ('voice', 'text')),
  transcript jsonb not null default '[]' check (jsonb_typeof(transcript) = 'array' and length(transcript::text) < 500000),
  -- The checklist item to pick up from.
  last_step text,
  completed_at timestamptz,
  updated_at timestamptz not null default now(),
  foreign key (listing_id, user_id) references public.listings (id, user_id) on delete cascade
);

create index conversations_user on public.conversations (user_id);

-- Row level security ---------------------------------------------------------

alter table public.representatives enable row level security;
alter table public.users enable row level security;
alter table public.listings enable row level security;
alter table public.conversations enable row level security;

create policy "Anyone can read representatives" on public.representatives
  for select to anon, authenticated using (true);

create policy "People read their own profile" on public.users
  for select to authenticated using (id = (select auth.uid()));

create policy "People manage their own listings" on public.listings
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

create policy "People manage their own conversations" on public.conversations
  for all to authenticated
  using (user_id = (select auth.uid()))
  with check (user_id = (select auth.uid()));

-- Projects differ in what they grant by default, so start from nothing.
revoke all on public.representatives, public.users, public.listings, public.conversations
  from anon, authenticated;
grant select on public.representatives to anon, authenticated;
grant select on public.users to authenticated;
grant select, insert, update, delete on public.listings, public.conversations to authenticated;

-- Saving ---------------------------------------------------------------------

-- Saves a listing and its conversation together, so neither can be left behind.
-- Runs as the caller: the policies above still apply.
create function public.save_listing(listing jsonb, conversation jsonb)
returns void
language plpgsql
security invoker
set search_path = ''
as $$
begin
  insert into public.listings as l
    (id, representative_id, language, status, fields, descriptions, tone, photos, created_at, updated_at)
  values (
    (listing ->> 'id')::uuid,
    listing ->> 'representative_id',
    listing ->> 'language',
    listing ->> 'status',
    listing -> 'fields',
    listing -> 'descriptions',
    listing ->> 'tone',
    listing -> 'photos',
    (listing ->> 'created_at')::timestamptz,
    (listing ->> 'updated_at')::timestamptz
  )
  on conflict (id) do update set
    representative_id = excluded.representative_id,
    language = excluded.language,
    status = excluded.status,
    fields = excluded.fields,
    descriptions = excluded.descriptions,
    tone = excluded.tone,
    photos = excluded.photos,
    updated_at = excluded.updated_at;

  insert into public.conversations as c
    (listing_id, mode, transcript, last_step, completed_at, updated_at)
  values (
    (listing ->> 'id')::uuid,
    conversation ->> 'mode',
    conversation -> 'transcript',
    conversation ->> 'last_step',
    (conversation ->> 'completed_at')::timestamptz,
    (listing ->> 'updated_at')::timestamptz
  )
  on conflict (listing_id) do update set
    mode = excluded.mode,
    transcript = excluded.transcript,
    last_step = excluded.last_step,
    completed_at = excluded.completed_at,
    updated_at = excluded.updated_at;
end;
$$;

revoke execute on function public.save_listing(jsonb, jsonb) from public, anon;
grant execute on function public.save_listing(jsonb, jsonb) to authenticated;

-- Photos ---------------------------------------------------------------------

-- Private bucket. Files live at <user id>/<photo id>.jpg.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('listing-photos', 'listing-photos', false, 4194304, array['image/jpeg']);

create policy "People read their own photos" on storage.objects
  for select to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "People add their own photos" on storage.objects
  for insert to authenticated
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "People replace their own photos" on storage.objects
  for update to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text)
  with check (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);

create policy "People delete their own photos" on storage.objects
  for delete to authenticated
  using (bucket_id = 'listing-photos' and (storage.foldername(name))[1] = (select auth.uid())::text);
