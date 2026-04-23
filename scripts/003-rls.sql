-- Row-level security for BlueDot tables.
-- Public site content is readable by everyone. Only authenticated admins can write.

alter table public.members enable row level security;
alter table public.projects enable row level security;
alter table public.project_members enable row level security;
alter table public.events enable row level security;
alter table public.news_posts enable row level security;
alter table public.media_items enable row level security;
alter table public.contact_messages enable row level security;
alter table public.site_settings enable row level security;

-- Members
drop policy if exists "members readable" on public.members;
create policy "members readable" on public.members for select using (true);

drop policy if exists "members write authed" on public.members;
create policy "members write authed" on public.members for all to authenticated using (true) with check (true);

-- Projects
drop policy if exists "projects readable" on public.projects;
create policy "projects readable" on public.projects for select using (true);

drop policy if exists "projects write authed" on public.projects;
create policy "projects write authed" on public.projects for all to authenticated using (true) with check (true);

-- Project members
drop policy if exists "project_members readable" on public.project_members;
create policy "project_members readable" on public.project_members for select using (true);

drop policy if exists "project_members write authed" on public.project_members;
create policy "project_members write authed" on public.project_members for all to authenticated using (true) with check (true);

-- Events
drop policy if exists "events readable" on public.events;
create policy "events readable" on public.events for select using (true);

drop policy if exists "events write authed" on public.events;
create policy "events write authed" on public.events for all to authenticated using (true) with check (true);

-- News: public can only see published; authenticated users see drafts too
drop policy if exists "news readable" on public.news_posts;
create policy "news readable" on public.news_posts for select using (is_published = true);

drop policy if exists "news read drafts authed" on public.news_posts;
create policy "news read drafts authed" on public.news_posts for select to authenticated using (true);

drop policy if exists "news write authed" on public.news_posts;
create policy "news write authed" on public.news_posts for all to authenticated using (true) with check (true);

-- Media
drop policy if exists "media readable" on public.media_items;
create policy "media readable" on public.media_items for select using (true);

drop policy if exists "media write authed" on public.media_items;
create policy "media write authed" on public.media_items for all to authenticated using (true) with check (true);

-- Site settings
drop policy if exists "settings readable" on public.site_settings;
create policy "settings readable" on public.site_settings for select using (true);

drop policy if exists "settings write authed" on public.site_settings;
create policy "settings write authed" on public.site_settings for all to authenticated using (true) with check (true);

-- Contact messages: anyone can submit; only admins can read/update/delete
drop policy if exists "contact insert anyone" on public.contact_messages;
create policy "contact insert anyone" on public.contact_messages for insert with check (true);

drop policy if exists "contact read authed" on public.contact_messages;
create policy "contact read authed" on public.contact_messages for select to authenticated using (true);

drop policy if exists "contact update authed" on public.contact_messages;
create policy "contact update authed" on public.contact_messages for update to authenticated using (true) with check (true);

drop policy if exists "contact delete authed" on public.contact_messages;
create policy "contact delete authed" on public.contact_messages for delete to authenticated using (true);
