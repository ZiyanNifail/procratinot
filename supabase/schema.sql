-- StudySync — Supabase schema
-- Run this in your Supabase SQL editor (Database → SQL Editor → New query)

create extension if not exists "uuid-ossp";

-- ── Profiles (extends auth.users) ─────────────────────────────────────────────
create table public.profiles (
  id        uuid references auth.users(id) on delete cascade primary key,
  name      text not null,
  initials  text not null,
  color     text not null default '#4F6B8F',
  skills    text[] not null default '{}',
  email     text,
  online    boolean not null default false,
  created_at timestamptz default now()
);

-- ── Groups ────────────────────────────────────────────────────────────────────
create table public.groups (
  id         uuid default gen_random_uuid() primary key,
  name       text not null,
  course     text not null,
  color      text not null default '#4F6B8F',
  created_by uuid references public.profiles(id),
  created_at timestamptz default now()
);

-- ── Group members ─────────────────────────────────────────────────────────────
create table public.group_members (
  group_id  uuid references public.groups(id) on delete cascade,
  user_id   uuid references public.profiles(id) on delete cascade,
  joined_at timestamptz default now(),
  primary key (group_id, user_id)
);

-- ── Assignments ───────────────────────────────────────────────────────────────
create table public.assignments (
  id          uuid default gen_random_uuid() primary key,
  group_id    uuid references public.groups(id) on delete cascade not null,
  title       text not null,
  description text,
  due_date    timestamptz,
  urgency     text not null default 'mid' check (urgency in ('low','mid','high')),
  marks       integer not null default 100 check (marks > 0),
  progress    float not null default 0 check (progress >= 0 and progress <= 1),
  pdf_url     text,
  created_by  uuid references public.profiles(id),
  created_at  timestamptz default now()
);

-- ── Tasks ─────────────────────────────────────────────────────────────────────
create table public.tasks (
  id            uuid default gen_random_uuid() primary key,
  assignment_id uuid references public.assignments(id) on delete cascade not null,
  title         text not null,
  description   text,
  assignee_id   uuid references public.profiles(id),
  marks         integer not null default 0,
  due_date      timestamptz,
  status        text not null default 'notread' check (status in ('notread','progress','completed')),
  doc_url       text,
  created_at    timestamptz default now()
);

-- ── Task approvals ────────────────────────────────────────────────────────────
create table public.task_approvals (
  task_id     uuid references public.tasks(id) on delete cascade,
  approver_id uuid references public.profiles(id) on delete cascade,
  approved    boolean not null default false,
  comment     text,
  updated_at  timestamptz default now(),
  primary key (task_id, approver_id)
);

-- ── Clan quests ──────────────────────────────────────────────────────────────
create table public.clan_quests (
  id          uuid default gen_random_uuid() primary key,
  group_id    uuid references public.groups(id) on delete cascade not null,
  title       text not null,
  description text,
  status      text not null default 'active' check (status in ('active','progress','completed')),
  created_by  uuid references public.profiles(id),
  created_at  timestamptz default now()
);

-- ── Task comments ────────────────────────────────────────────────────────────
create table public.task_comments (
  id         uuid default gen_random_uuid() primary key,
  task_id    uuid references public.tasks(id) on delete cascade not null,
  user_id    uuid references public.profiles(id) on delete cascade not null,
  text       text not null,
  created_at timestamptz default now()
);

-- ── Chat messages ─────────────────────────────────────────────────────────────
create table public.chat_messages (
  id        uuid default gen_random_uuid() primary key,
  group_id  uuid references public.groups(id) on delete cascade not null,
  user_id   uuid references public.profiles(id),
  kind      text not null default 'msg' check (kind in ('msg','system')),
  text      text not null,
  created_at timestamptz default now()
);

-- ── Row Level Security ────────────────────────────────────────────────────────
alter table public.profiles       enable row level security;
alter table public.groups         enable row level security;
alter table public.group_members  enable row level security;
alter table public.assignments    enable row level security;
alter table public.tasks          enable row level security;
alter table public.task_approvals enable row level security;
alter table public.chat_messages  enable row level security;

-- profiles
create policy "profiles_select" on public.profiles for select using (true);
create policy "profiles_insert" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles_update" on public.profiles for update using (auth.uid() = id);

-- groups
create policy "groups_select" on public.groups for select using (
  exists (select 1 from public.group_members where group_id = id and user_id = auth.uid())
);
create policy "groups_insert" on public.groups for insert with check (auth.role() = 'authenticated');

-- group_members
create policy "gm_select" on public.group_members for select using (
  exists (select 1 from public.group_members gm2 where gm2.group_id = group_id and gm2.user_id = auth.uid())
);
create policy "gm_insert" on public.group_members for insert with check (auth.uid() = user_id);
-- Allow existing members to invite others (needed for invite flow)
create policy "gm_invite" on public.group_members for insert with check (
  exists (
    select 1 from public.group_members existing
    where existing.group_id = group_members.group_id
      and existing.user_id = auth.uid()
  )
);

-- assignments
create policy "assignments_select" on public.assignments for select using (
  exists (select 1 from public.group_members where group_id = assignments.group_id and user_id = auth.uid())
);
create policy "assignments_insert" on public.assignments for insert with check (
  exists (select 1 from public.group_members
          where group_members.group_id = assignments.group_id
            and group_members.user_id = auth.uid())
);
create policy "assignments_update" on public.assignments for update using (created_by = auth.uid());

-- tasks
create policy "tasks_select" on public.tasks for select using (
  exists (
    select 1 from public.assignments a
    join public.group_members gm on gm.group_id = a.group_id
    where a.id = tasks.assignment_id and gm.user_id = auth.uid()
  )
);
create policy "tasks_insert" on public.tasks for insert with check (
  exists (
    select 1 from public.assignments a
    join public.group_members gm on gm.group_id = a.group_id
    where a.id = assignment_id and gm.user_id = auth.uid()
  )
);
create policy "tasks_update" on public.tasks for update using (
  assignee_id = auth.uid() or
  exists (
    select 1 from public.assignments a
    join public.group_members gm on gm.group_id = a.group_id
    where a.id = assignment_id and gm.user_id = auth.uid()
  )
);

-- task_approvals
create policy "approvals_select" on public.task_approvals for select using (
  exists (
    select 1 from public.tasks t
    join public.assignments a on a.id = t.assignment_id
    join public.group_members gm on gm.group_id = a.group_id
    where t.id = task_approvals.task_id and gm.user_id = auth.uid()
  )
);
create policy "approvals_insert" on public.task_approvals for insert with check (auth.uid() = approver_id);
create policy "approvals_update" on public.task_approvals for update using (auth.uid() = approver_id);

-- chat_messages
create policy "chat_select" on public.chat_messages for select using (
  exists (select 1 from public.group_members where group_id = chat_messages.group_id and user_id = auth.uid())
);
create policy "chat_insert" on public.chat_messages for insert with check (
  auth.uid() = user_id and
  exists (select 1 from public.group_members
          where group_members.group_id = chat_messages.group_id
            and group_members.user_id = auth.uid())
);

-- clan_quests
alter table public.clan_quests enable row level security;
create policy "quests_select" on public.clan_quests for select using (
  exists (select 1 from public.group_members where group_id = clan_quests.group_id and user_id = auth.uid())
);
create policy "quests_insert" on public.clan_quests for insert with check (
  exists (select 1 from public.group_members
          where group_members.group_id = clan_quests.group_id
            and group_members.user_id = auth.uid())
);
create policy "quests_update" on public.clan_quests for update using (
  exists (select 1 from public.group_members where group_id = clan_quests.group_id and user_id = auth.uid())
);
create policy "quests_delete" on public.clan_quests for delete using (
  exists (select 1 from public.group_members where group_id = clan_quests.group_id and user_id = auth.uid())
);

-- task_comments
alter table public.task_comments enable row level security;
create policy "comments_select" on public.task_comments for select using (
  exists (
    select 1 from public.tasks t
    join public.assignments a on a.id = t.assignment_id
    join public.group_members gm on gm.group_id = a.group_id
    where t.id = task_comments.task_id and gm.user_id = auth.uid()
  )
);
create policy "comments_insert" on public.task_comments for insert with check (
  auth.uid() = user_id and
  exists (
    select 1 from public.tasks t
    join public.assignments a on a.id = t.assignment_id
    join public.group_members gm on gm.group_id = a.group_id
    where t.id = task_id and gm.user_id = auth.uid()
  )
);
alter publication supabase_realtime add table public.task_comments;

-- ── Auto-create profile on signup ─────────────────────────────────────────────
create or replace function public.handle_new_user()
returns trigger as $$
declare
  full_name text;
  first_init text;
  last_init  text;
begin
  full_name  := coalesce(new.raw_user_meta_data->>'full_name', split_part(new.email, '@', 1));
  first_init := upper(left(full_name, 1));
  last_init  := upper(left(split_part(full_name, ' ', 2), 1));
  insert into public.profiles (id, name, email, initials, color)
  values (new.id, full_name, new.email, first_init || last_init, '#4F6B8F');
  return new;
end;
$$ language plpgsql security definer;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute procedure public.handle_new_user();

-- ── Enable Realtime for chat ──────────────────────────────────────────────────
alter publication supabase_realtime add table public.chat_messages;

-- ── Game layer: XP, Aura, Badges ─────────────────────────────────────────────

-- Player XP & level (level computed in app: floor(sqrt(xp/50))+1)
create table public.player_stats (
  user_id    uuid primary key references public.profiles(id) on delete cascade,
  xp         int not null default 0,
  updated_at timestamptz default now()
);
alter table public.player_stats enable row level security;
create policy "own stats" on public.player_stats for all using (auth.uid() = user_id);

-- XP event log (activity feed source)
create table public.xp_log (
  id         uuid primary key default gen_random_uuid(),
  user_id    uuid references public.profiles(id) on delete cascade,
  amount     int not null,
  reason     text not null,
  created_at timestamptz default now()
);
alter table public.xp_log enable row level security;
create policy "own xp log" on public.xp_log for all using (auth.uid() = user_id);

-- Aura companion customisation
create table public.aura_config (
  user_id            uuid primary key references public.profiles(id) on delete cascade,
  aura_name          text not null default 'Aura',
  aura_type          text not null default 'air',
  color              text not null default '#7EB8F7',
  particle_intensity int  not null default 50,
  updated_at         timestamptz default now()
);
alter table public.aura_config enable row level security;
create policy "own aura" on public.aura_config for all using (auth.uid() = user_id);

-- Badge definitions (static seed)
create table public.badges (
  id          text primary key,
  name        text not null,
  description text,
  icon        text not null
);

-- Player earned badges
create table public.player_badges (
  user_id   uuid references public.profiles(id) on delete cascade,
  badge_id  text references public.badges(id),
  earned_at timestamptz default now(),
  primary key (user_id, badge_id)
);
alter table public.player_badges enable row level security;
create policy "own badges" on public.player_badges for all using (auth.uid() = user_id);

-- Seed badges
insert into public.badges (id, name, description, icon) values
  ('first_task',   'First Quest',  'Complete your first task',      '⚔️'),
  ('ten_tasks',    'Scholar',      'Complete 10 tasks',             '📚'),
  ('first_assign', 'Delegator',    'Create your first assignment',  '🏆'),
  ('lvl5',         'Apprentice',   'Reach level 5',                 '🌟'),
  ('lvl10',        'Journeyman',   'Reach level 10',                '💎')
on conflict (id) do nothing;

-- ── Patch: Fix RLS infinite recursion on group_members ───────────────────────
-- The original gm_select policy was self-referential (queried group_members
-- to decide if you could read group_members), causing infinite recursion.
-- All policies that referenced group_members had the same problem.
-- Fix: a SECURITY DEFINER helper runs as DB owner and bypasses RLS,
-- breaking the recursion chain everywhere.

drop policy if exists "gm_select"           on public.group_members;
drop policy if exists "gm_invite"           on public.group_members;
drop policy if exists "groups_select"       on public.groups;
drop policy if exists "assignments_select"  on public.assignments;
drop policy if exists "assignments_insert"  on public.assignments;

create or replace function public.is_group_member(gid uuid)
returns boolean
language sql
security definer
stable
as $$
  select exists (
    select 1 from public.group_members
    where group_id = gid and user_id = auth.uid()
  );
$$;

create policy "gm_select" on public.group_members
  for select using (public.is_group_member(group_id));

create policy "gm_invite" on public.group_members
  for insert with check (public.is_group_member(group_members.group_id));

create policy "groups_select" on public.groups
  for select using (public.is_group_member(id) or created_by = auth.uid());

create policy "assignments_select" on public.assignments
  for select using (public.is_group_member(assignments.group_id));

create policy "assignments_insert" on public.assignments
  for insert with check (public.is_group_member(assignments.group_id));

-- ── Patch: Profile avatar image upload ───────────────────────────────────────
alter table public.profiles add column if not exists avatar_url text;

-- Storage bucket for avatars (public read so img tags work without signed URLs)
insert into storage.buckets (id, name, public) values ('avatars', 'avatars', true)
  on conflict (id) do nothing;

create policy "avatar_read" on storage.objects
  for select using (bucket_id = 'avatars');

create policy "avatar_upload" on storage.objects
  for insert with check (bucket_id = 'avatars' and auth.role() = 'authenticated');

create policy "avatar_update" on storage.objects
  for update using (bucket_id = 'avatars' and auth.role() = 'authenticated');

-- ── Patch: Group invite token flow ───────────────────────────────────────────
create table if not exists public.group_invites (
  id            uuid default gen_random_uuid() primary key,
  group_id      uuid references public.groups(id) on delete cascade not null,
  invited_email text not null,
  invited_by    uuid references public.profiles(id) not null,
  token         text unique not null default encode(gen_random_bytes(32), 'hex'),
  status        text not null default 'pending' check (status in ('pending','accepted','declined')),
  created_at    timestamptz default now(),
  expires_at    timestamptz default (now() + interval '7 days')
);
alter table public.group_invites enable row level security;
create policy "invites_select" on public.group_invites for select using (true);
create policy "invites_insert" on public.group_invites for insert
  with check (public.is_group_member(group_id));
create policy "invites_update" on public.group_invites for update using (true);

-- ── Patch: PDF assignment storage ────────────────────────────────────────────
insert into storage.buckets (id, name, public) values ('assignment-pdfs', 'assignment-pdfs', false)
  on conflict (id) do nothing;

create policy "pdf_upload" on storage.objects
  for insert with check (bucket_id = 'assignment-pdfs' and auth.role() = 'authenticated');

create policy "pdf_read" on storage.objects
  for select using (bucket_id = 'assignment-pdfs' and auth.role() = 'authenticated');
