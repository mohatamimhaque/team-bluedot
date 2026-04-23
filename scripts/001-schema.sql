-- BlueDot schema: members, projects, events, news, media, messages, settings
-- Safe to run multiple times.

create extension if not exists "pgcrypto";

-- MEMBERS ----------------------------------------------------------------
create table if not exists public.members (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  full_name text not null,
  role text not null default 'Member',
  title text,
  affiliation text,
  email text,
  photo_url text,
  bio text,
  interests text[] default '{}',
  skills text[] default '{}',
  social jsonb default '{}'::jsonb,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists members_sort_order_idx on public.members (sort_order);
create index if not exists members_is_active_idx on public.members (is_active);

-- PROJECTS ---------------------------------------------------------------
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  summary text,
  description text,
  status text not null default 'active',
  tags text[] default '{}',
  cover_url text,
  links jsonb default '{}'::jsonb,
  started_on date,
  ended_on date,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_sort_order_idx on public.projects (sort_order);
create index if not exists projects_status_idx on public.projects (status);

-- PROJECT_MEMBERS (many-to-many) ----------------------------------------
create table if not exists public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  role text,
  created_at timestamptz not null default now(),
  primary key (project_id, member_id)
);

create index if not exists project_members_member_idx on public.project_members (member_id);

-- EVENTS -----------------------------------------------------------------
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  description text,
  location text,
  starts_at timestamptz not null,
  ends_at timestamptz,
  cover_url text,
  link_url text,
  type text default 'meetup',
  is_featured boolean not null default false,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists events_starts_at_idx on public.events (starts_at);

-- NEWS -------------------------------------------------------------------
create table if not exists public.news_posts (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  excerpt text,
  content text,
  cover_url text,
  author_id uuid references public.members(id) on delete set null,
  is_published boolean not null default true,
  published_at timestamptz not null default now(),
  tags text[] default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists news_posts_published_at_idx on public.news_posts (published_at desc);
create index if not exists news_posts_is_published_idx on public.news_posts (is_published);

-- MEDIA ------------------------------------------------------------------
create table if not exists public.media_items (
  id uuid primary key default gen_random_uuid(),
  title text,
  caption text,
  image_url text not null,
  category text default 'general',
  taken_at date,
  sort_order int not null default 0,
  created_at timestamptz not null default now()
);

create index if not exists media_items_sort_order_idx on public.media_items (sort_order);
create index if not exists media_items_category_idx on public.media_items (category);

-- CONTACT MESSAGES -------------------------------------------------------
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists contact_messages_is_read_idx on public.contact_messages (is_read);
create index if not exists contact_messages_created_at_idx on public.contact_messages (created_at desc);

-- SITE SETTINGS (key/value) ---------------------------------------------
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- UPDATED_AT TRIGGER FUNCTION -------------------------------------------
create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Individual triggers (idempotent)
drop trigger if exists set_updated_at on public.members;
create trigger set_updated_at before update on public.members
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.projects;
create trigger set_updated_at before update on public.projects
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.events;
create trigger set_updated_at before update on public.events
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.news_posts;
create trigger set_updated_at before update on public.news_posts
  for each row execute function public.set_updated_at();

drop trigger if exists set_updated_at on public.site_settings;
create trigger set_updated_at before update on public.site_settings
  for each row execute function public.set_updated_at();
