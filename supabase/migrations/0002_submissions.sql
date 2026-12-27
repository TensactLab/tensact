-- Tensact Lab: form submissions, newsletter and admin-ready structure.
-- Run once in Supabase: Dashboard > SQL Editor > New query > paste > Run. Safe to run again.
--
-- Security model
--   * Row Level Security is ON for every table and there are NO policies for anon (the public key).
--     Visitors therefore cannot read, change or delete anything. All writes come from the website's server
--     routes, which use the service-role key (server only, never sent to a browser).
--   * Staff (rows in public.staff) get read/update access through policies, ready for the future Tensact Lab Admin app.

create extension if not exists pgcrypto;

-- ---------------------------------------------------------------- staff
create table if not exists public.staff (
  user_id    uuid primary key references auth.users(id) on delete cascade,
  email      text,
  full_name  text,
  role       text not null default 'staff' check (role in ('admin','staff')),
  created_at timestamptz not null default now()
);

create or replace function public.is_staff() returns boolean
language sql stable security definer set search_path = public as
$$ select exists (select 1 from public.staff s where s.user_id = auth.uid()) $$;

create or replace function public.touch_updated_at() returns trigger language plpgsql as
$$ begin new.updated_at = now(); return new; end $$;

-- ---------------------------------------------------------------- submission types
create table if not exists public.submission_types (
  slug        text primary key,
  label       text not null,
  description text,
  active      boolean not null default true
);

insert into public.submission_types (slug, label, description) values
  ('contact',                  'Contact message',          'Contact page form'),
  ('job_application',          'Job application',         'Careers application with CV'),
  ('event_request',            'Event request',           'Apply to attend, speak or partner at an event'),
  ('collaborator_application', 'Collaborator application','Partners and collaborators page'),
  ('research_enquiry',         'Research enquiry',        'Reserved: no public form yet'),
  ('contributor_application',  'Contributor application', 'Reserved: no public form yet'),
  ('project_submission',       'Project submission',      'Reserved: no public form yet')
on conflict (slug) do nothing;

-- ---------------------------------------------------------------- submissions
create table if not exists public.submissions (
  id           uuid primary key default gen_random_uuid(),
  reference    text not null unique default ('TL-' || upper(substr(encode(gen_random_bytes(6), 'hex'), 1, 8))),
  type         text not null references public.submission_types(slug),
  status       text not null default 'new' check (status in ('new','in_review','awaiting_reply','replied','closed','spam')),
  priority     text not null default 'normal' check (priority in ('low','normal','high')),
  name         text,
  email        text not null,
  organisation text,
  subject      text,
  message      text,
  payload      jsonb not null default '{}'::jsonb,   -- every other field of the form, as sent
  source_path  text,
  ip_hash      text,                                 -- salted hash, never the raw address
  user_agent   text,
  assigned_to  uuid references auth.users(id) on delete set null,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  closed_at    timestamptz
);
create index if not exists submissions_type_status_idx on public.submissions (type, status, created_at desc);
create index if not exists submissions_email_idx       on public.submissions (lower(email));
create index if not exists submissions_assigned_idx    on public.submissions (assigned_to) where assigned_to is not null;
create index if not exists submissions_ip_idx          on public.submissions (ip_hash, created_at desc);
drop trigger if exists submissions_touch on public.submissions;
create trigger submissions_touch before update on public.submissions for each row execute function public.touch_updated_at();

create table if not exists public.submission_attachments (
  id            uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  bucket        text not null default 'submission-attachments',
  path          text not null,
  file_name     text,
  content_type  text,
  size_bytes    integer,
  created_at    timestamptz not null default now()
);
create index if not exists submission_attachments_sub_idx on public.submission_attachments (submission_id);

create table if not exists public.submission_notes (
  id            uuid primary key default gen_random_uuid(),
  submission_id uuid not null references public.submissions(id) on delete cascade,
  author_id     uuid references auth.users(id) on delete set null,
  body          text not null,
  created_at    timestamptz not null default now()
);
create index if not exists submission_notes_sub_idx on public.submission_notes (submission_id, created_at);

-- Email correspondence (inbound and outbound), ready for Resend.
create table if not exists public.submission_messages (
  id                  uuid primary key default gen_random_uuid(),
  submission_id       uuid not null references public.submissions(id) on delete cascade,
  direction           text not null check (direction in ('inbound','outbound')),
  channel             text not null default 'email',
  provider            text default 'resend',
  provider_message_id text,
  from_address        text,
  to_address          text,
  subject             text,
  body                text,
  status              text not null default 'queued' check (status in ('queued','sent','delivered','bounced','failed','received')),
  error               text,
  sent_by             uuid references auth.users(id) on delete set null,
  created_at          timestamptz not null default now()
);
create index if not exists submission_messages_sub_idx on public.submission_messages (submission_id, created_at);
create index if not exists submission_messages_provider_idx on public.submission_messages (provider_message_id);

-- ---------------------------------------------------------------- newsletter (separate from submissions)
create table if not exists public.newsletter_subscribers (
  id                uuid primary key default gen_random_uuid(),
  email             text not null,
  status            text not null default 'subscribed' check (status in ('subscribed','unsubscribed','bounced')),
  consent_given     boolean not null default false,
  consent_text      text not null,                    -- the exact wording shown when they signed up
  consent_version   text not null default '1',
  consent_at        timestamptz not null default now(),
  consent_source    text,                             -- page the form was on
  ip_hash           text,
  user_agent        text,
  unsubscribe_token text not null unique default encode(gen_random_bytes(24), 'hex'),
  subscribed_at     timestamptz not null default now(),
  unsubscribed_at   timestamptz,
  created_at        timestamptz not null default now(),
  updated_at        timestamptz not null default now(),
  constraint newsletter_consent_required check (consent_given)
);
create unique index if not exists newsletter_email_uq on public.newsletter_subscribers (lower(email));
drop trigger if exists newsletter_touch on public.newsletter_subscribers;
create trigger newsletter_touch before update on public.newsletter_subscribers for each row execute function public.touch_updated_at();

-- ---------------------------------------------------------------- RLS
alter table public.staff                  enable row level security;
alter table public.submission_types       enable row level security;
alter table public.submissions            enable row level security;
alter table public.submission_attachments enable row level security;
alter table public.submission_notes       enable row level security;
alter table public.submission_messages    enable row level security;
alter table public.newsletter_subscribers enable row level security;

-- Public visitors get nothing at all. (service_role bypasses RLS and is used only by the website's server.)
revoke all on public.staff, public.submission_types, public.submissions, public.submission_attachments,
              public.submission_notes, public.submission_messages, public.newsletter_subscribers from anon;
revoke all on function public.is_staff() from anon;

-- Staff policies, for the future admin application (signed-in users who are listed in public.staff).
do $$
declare t text;
begin
  foreach t in array array['submission_types','submissions','submission_attachments','submission_notes','submission_messages','newsletter_subscribers'] loop
    execute format('drop policy if exists "staff read" on public.%I', t);
    execute format('create policy "staff read" on public.%I for select to authenticated using (public.is_staff())', t);
  end loop;
  foreach t in array array['submissions','submission_notes','submission_messages','newsletter_subscribers','submission_types'] loop
    execute format('drop policy if exists "staff write" on public.%I', t);
    execute format('create policy "staff write" on public.%I for all to authenticated using (public.is_staff()) with check (public.is_staff())', t);
  end loop;
end $$;
drop policy if exists "staff read self" on public.staff;
create policy "staff read self" on public.staff for select to authenticated using (user_id = auth.uid());

-- Signed-in users who are not staff still see nothing: authenticated has table grants, but policies require is_staff().

-- ---------------------------------------------------------------- Storage: private bucket for attachments (CVs)
do $$
begin
  if to_regclass('storage.buckets') is not null then
    insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
    values ('submission-attachments', 'submission-attachments', false, 4194304, array['application/pdf'])
    on conflict (id) do update set public = false, file_size_limit = 4194304, allowed_mime_types = array['application/pdf'];

    drop policy if exists "staff read attachments" on storage.objects;
    create policy "staff read attachments" on storage.objects for select to authenticated
      using (bucket_id = 'submission-attachments' and public.is_staff());
    -- No policy for anon: nobody outside the server can list, read, upload or delete these files.
  end if;
end $$;
