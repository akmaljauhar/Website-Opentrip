-- Migration 006: only listed admins can change data, plus small housekeeping.
-- Run in Supabase → SQL Editor. Safe to run more than once.
--
-- BEFORE RUNNING: replace admin@example.com below with the real admin email(s).
-- The script stops (and changes nothing) if none of those emails has an account,
-- so admins cannot lock themselves out.
--
-- Why: until now every signed-in account could edit and delete everything.
-- After this, an account must also be in the `admins` table.

begin;

-- 1. Admin allowlist ---------------------------------------------------------
create table if not exists admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);
alter table admins enable row level security;

insert into admins (user_id)
select id from auth.users
where lower(email) in (lower('admin@example.com'))   -- ← change this
on conflict do nothing;

do $$
begin
  if not exists (select 1 from admins) then
    raise exception 'No admin found: put the real admin email(s) in step 1 and run again.';
  end if;
end $$;

-- True when the signed-in account is a listed admin.
create or replace function is_admin() returns boolean
language sql stable security definer set search_path = public
as $$ select exists (select 1 from admins where user_id = auth.uid()) $$;

-- Admins can see the list (to check who is an admin); nobody edits it from the site.
drop policy if exists "Admins can view admins" on admins;
create policy "Admins can view admins" on admins for select using (is_admin());

-- 2. Replace "any signed-in user" with "listed admin" -----------------------
drop policy if exists "Authenticated users can manage events" on events;
drop policy if exists "Authenticated users can manage event_dates" on event_dates;
drop policy if exists "Authenticated users can manage event_routes" on event_routes;
drop policy if exists "Authenticated users can manage event_documentation" on event_documentation;
drop policy if exists "Authenticated users can manage site settings" on site_settings;
drop policy if exists "Admins can manage events" on events;
drop policy if exists "Admins can manage event_dates" on event_dates;
drop policy if exists "Admins can manage event_routes" on event_routes;
drop policy if exists "Admins can manage event_documentation" on event_documentation;
drop policy if exists "Admins can manage site_settings" on site_settings;

create policy "Admins can manage events" on events for all using (is_admin()) with check (is_admin());
create policy "Admins can manage event_dates" on event_dates for all using (is_admin()) with check (is_admin());
create policy "Admins can manage event_routes" on event_routes for all using (is_admin()) with check (is_admin());
create policy "Admins can manage event_documentation" on event_documentation for all using (is_admin()) with check (is_admin());
create policy "Admins can manage site_settings" on site_settings for all using (is_admin()) with check (is_admin());

drop policy if exists "Authenticated users can upload event images" on storage.objects;
drop policy if exists "Authenticated users can update event images" on storage.objects;
drop policy if exists "Authenticated users can delete event images" on storage.objects;
drop policy if exists "Admins can upload event images" on storage.objects;
drop policy if exists "Admins can update event images" on storage.objects;
drop policy if exists "Admins can delete event images" on storage.objects;

create policy "Admins can upload event images" on storage.objects for insert
  with check (bucket_id = 'events' and is_admin());
create policy "Admins can update event images" on storage.objects for update
  using (bucket_id = 'events' and is_admin());
create policy "Admins can delete event images" on storage.objects for delete
  using (bucket_id = 'events' and is_admin());

-- 3. Housekeeping ------------------------------------------------------------
-- updated_at is set by the database on every change, not by the browser.
create or replace function set_updated_at() returns trigger
language plpgsql as $$ begin new.updated_at = now(); return new; end $$;

drop trigger if exists events_set_updated_at on events;
create trigger events_set_updated_at before update on events
  for each row execute function set_updated_at();

drop trigger if exists site_settings_set_updated_at on site_settings;
create trigger site_settings_set_updated_at before update on site_settings
  for each row execute function set_updated_at();

-- The unique constraint on events.slug already has its own index.
drop index if exists idx_events_slug;

-- Documentation captions used to hold the uploaded file name; they are not shown anywhere.
update event_documentation set caption = null where caption ~* '\.(jpe?g|png|webp|heic|heif|gif|avif)$';

commit;
