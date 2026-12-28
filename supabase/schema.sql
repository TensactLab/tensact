-- Run this once in Supabase: Dashboard > SQL Editor > New query > paste > Run.
-- It creates the table the website reads to find extra GitHub repositories (and to hide ones you do not want shown).

create table if not exists public.github_repos (
  id         uuid primary key default gen_random_uuid(),
  url        text not null unique,                 -- e.g. https://github.com/owner/name
  hidden     boolean not null default false,       -- true = never show or count this repository
  note       text,
  created_at timestamptz not null default now()
);

alter table public.github_repos enable row level security;

-- The website uses the public (anon) key and may only read.
drop policy if exists "public read" on public.github_repos;
create policy "public read" on public.github_repos for select to anon using (true);

-- Add a repository: Table Editor > github_repos > Insert row, or:
-- insert into public.github_repos (url) values ('https://github.com/owner/name');
-- Hide one found automatically in your organisations:
-- insert into public.github_repos (url, hidden) values ('https://github.com/owner/name', true);

-- The website now takes its repository list ONLY from this table (nothing is hardcoded in the code).
-- Add every repository you want shown, one row each. Example:
-- insert into public.github_repos (url) values
--   ('https://github.com/TensactLab/tensact'),
--   ('https://github.com/zequelorg/zequel')
-- on conflict (url) do nothing;
-- Visitors (anon key) can only READ this table; only you can add or change rows, in the Supabase dashboard.
