-- BlueDot Team Portfolio Schema

-- =========================================================================
-- Site settings
-- =========================================================================
create table if not exists public.site_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);

-- =========================================================================
-- Members
-- =========================================================================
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
  social jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists members_role_idx on public.members(role);
create index if not exists members_is_active_idx on public.members(is_active);

-- =========================================================================
-- Projects
-- =========================================================================
create table if not exists public.projects (
  id uuid primary key default gen_random_uuid(),
  slug text unique not null,
  title text not null,
  summary text,
  description text,
  status text not null default 'active',
  tags text[] default '{}',
  cover_url text,
  links jsonb not null default '{}'::jsonb,
  started_on date,
  ended_on date,
  sort_order int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create index if not exists projects_status_idx on public.projects(status);

create table if not exists public.project_members (
  project_id uuid not null references public.projects(id) on delete cascade,
  member_id uuid not null references public.members(id) on delete cascade,
  role text,
  primary key (project_id, member_id)
);

-- =========================================================================
-- Events
-- =========================================================================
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

create index if not exists events_starts_at_idx on public.events(starts_at desc);

-- =========================================================================
-- News / blog posts
-- =========================================================================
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

create index if not exists news_published_at_idx on public.news_posts(published_at desc);
create index if not exists news_is_published_idx on public.news_posts(is_published);

-- =========================================================================
-- Media gallery
-- =========================================================================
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

create index if not exists media_category_idx on public.media_items(category);
create index if not exists media_sort_idx on public.media_items(sort_order);

-- =========================================================================
-- Contact messages
-- =========================================================================
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text,
  message text not null,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);

create index if not exists contact_created_idx on public.contact_messages(created_at desc);

-- =========================================================================
-- Enable RLS
-- =========================================================================
alter table public.site_settings enable row level security;
alter table public.members enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.events enable row level security;
alter table public.news_posts enable row level security;
alter table public.media_items enable row level security;
alter table public.contact_messages enable row level security;

-- =========================================================================
-- Policies: public read on content tables
-- =========================================================================
drop policy if exists "site_settings_public_select" on public.site_settings;
create policy "site_settings_public_select" on public.site_settings for select using (true);
drop policy if exists "site_settings_auth_insert" on public.site_settings;
create policy "site_settings_auth_insert" on public.site_settings for insert with check (auth.role() = 'authenticated');
drop policy if exists "site_settings_auth_update" on public.site_settings;
create policy "site_settings_auth_update" on public.site_settings for update using (auth.role() = 'authenticated');
drop policy if exists "site_settings_auth_delete" on public.site_settings;
create policy "site_settings_auth_delete" on public.site_settings for delete using (auth.role() = 'authenticated');

drop policy if exists "members_public_select" on public.members;
create policy "members_public_select" on public.members for select using (true);
drop policy if exists "members_auth_insert" on public.members;
create policy "members_auth_insert" on public.members for insert with check (auth.role() = 'authenticated');
drop policy if exists "members_auth_update" on public.members;
create policy "members_auth_update" on public.members for update using (auth.role() = 'authenticated');
drop policy if exists "members_auth_delete" on public.members;
create policy "members_auth_delete" on public.members for delete using (auth.role() = 'authenticated');

drop policy if exists "projects_public_select" on public.projects;
create policy "projects_public_select" on public.projects for select using (true);
drop policy if exists "projects_auth_insert" on public.projects;
create policy "projects_auth_insert" on public.projects for insert with check (auth.role() = 'authenticated');
drop policy if exists "projects_auth_update" on public.projects;
create policy "projects_auth_update" on public.projects for update using (auth.role() = 'authenticated');
drop policy if exists "projects_auth_delete" on public.projects;
create policy "projects_auth_delete" on public.projects for delete using (auth.role() = 'authenticated');

drop policy if exists "project_members_public_select" on public.project_members;
create policy "project_members_public_select" on public.project_members for select using (true);
drop policy if exists "project_members_auth_insert" on public.project_members;
create policy "project_members_auth_insert" on public.project_members for insert with check (auth.role() = 'authenticated');
drop policy if exists "project_members_auth_update" on public.project_members;
create policy "project_members_auth_update" on public.project_members for update using (auth.role() = 'authenticated');
drop policy if exists "project_members_auth_delete" on public.project_members;
create policy "project_members_auth_delete" on public.project_members for delete using (auth.role() = 'authenticated');

drop policy if exists "events_public_select" on public.events;
create policy "events_public_select" on public.events for select using (true);
drop policy if exists "events_auth_insert" on public.events;
create policy "events_auth_insert" on public.events for insert with check (auth.role() = 'authenticated');
drop policy if exists "events_auth_update" on public.events;
create policy "events_auth_update" on public.events for update using (auth.role() = 'authenticated');
drop policy if exists "events_auth_delete" on public.events;
create policy "events_auth_delete" on public.events for delete using (auth.role() = 'authenticated');

drop policy if exists "news_posts_public_select" on public.news_posts;
create policy "news_posts_public_select" on public.news_posts for select using (true);
drop policy if exists "news_posts_auth_insert" on public.news_posts;
create policy "news_posts_auth_insert" on public.news_posts for insert with check (auth.role() = 'authenticated');
drop policy if exists "news_posts_auth_update" on public.news_posts;
create policy "news_posts_auth_update" on public.news_posts for update using (auth.role() = 'authenticated');
drop policy if exists "news_posts_auth_delete" on public.news_posts;
create policy "news_posts_auth_delete" on public.news_posts for delete using (auth.role() = 'authenticated');

drop policy if exists "media_items_public_select" on public.media_items;
create policy "media_items_public_select" on public.media_items for select using (true);
drop policy if exists "media_items_auth_insert" on public.media_items;
create policy "media_items_auth_insert" on public.media_items for insert with check (auth.role() = 'authenticated');
drop policy if exists "media_items_auth_update" on public.media_items;
create policy "media_items_auth_update" on public.media_items for update using (auth.role() = 'authenticated');
drop policy if exists "media_items_auth_delete" on public.media_items;
create policy "media_items_auth_delete" on public.media_items for delete using (auth.role() = 'authenticated');

drop policy if exists "contact_anon_insert" on public.contact_messages;
create policy "contact_anon_insert" on public.contact_messages for insert with check (true);
drop policy if exists "contact_auth_select" on public.contact_messages;
create policy "contact_auth_select" on public.contact_messages for select using (auth.role() = 'authenticated');
drop policy if exists "contact_auth_update" on public.contact_messages;
create policy "contact_auth_update" on public.contact_messages for update using (auth.role() = 'authenticated');
drop policy if exists "contact_auth_delete" on public.contact_messages;
create policy "contact_auth_delete" on public.contact_messages for delete using (auth.role() = 'authenticated');
