-- Run this in Supabase SQL Editor.
-- Create an admin user first in Supabase Authentication > Users.
-- Then replace the email below and run the final INSERT statement.

create table if not exists public.admins (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table if not exists public.sessions (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  category text not null default 'Free Meditation',
  description text not null default '',
  benefits text[] not null default '{}',
  session_date date,
  start_time text not null default '',
  end_time text not null default '',
  venue text not null default 'Dream Hall, 2nd Floor, Phase 2 Clubhouse, Sobha Dream Acres',
  registration_url text not null default '',
  whatsapp_url text not null default 'https://tinyurl.com/Sda-aol-updates',
  contact text not null default '8861007355 | 8905197105',
  is_free boolean not null default true,
  is_published boolean not null default true,
  created_at timestamptz not null default now()
);

alter table public.admins enable row level security;
alter table public.sessions enable row level security;

-- Public can view published sessions only.
drop policy if exists "Public reads published sessions" on public.sessions;
create policy "Public reads published sessions"
on public.sessions for select
using (is_published = true);

-- Admin can read all sessions.
drop policy if exists "Admins read all sessions" on public.sessions;
create policy "Admins read all sessions"
on public.sessions for select to authenticated
using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Admin-only create/update/delete.
drop policy if exists "Admins insert sessions" on public.sessions;
create policy "Admins insert sessions"
on public.sessions for insert to authenticated
with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "Admins update sessions" on public.sessions;
create policy "Admins update sessions"
on public.sessions for update to authenticated
using (exists (select 1 from public.admins a where a.user_id = auth.uid()))
with check (exists (select 1 from public.admins a where a.user_id = auth.uid()));

drop policy if exists "Admins delete sessions" on public.sessions;
create policy "Admins delete sessions"
on public.sessions for delete to authenticated
using (exists (select 1 from public.admins a where a.user_id = auth.uid()));

-- Admin membership is not publicly readable or writable.
drop policy if exists "Admins can read own membership" on public.admins;
create policy "Admins can read own membership"
on public.admins for select to authenticated
using (user_id = auth.uid());

-- After creating your admin login in Authentication > Users, run:
-- insert into public.admins (user_id)
-- select id from auth.users where email = 'YOUR_ADMIN_EMAIL';
