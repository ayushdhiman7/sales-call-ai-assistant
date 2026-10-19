-- Summit Auto Sales demo: AI Call Assistant
-- Run in Supabase SQL editor, then seed.

create extension if not exists "pgcrypto";

create table if not exists agents (
  id text primary key,
  name text not null
);

create table if not exists calls (
  id text primary key,
  started_at timestamptz not null default now(),
  caller_name text,
  phone text not null,
  duration_sec int not null default 0,
  agent_id text references agents(id) on delete set null,
  recording_sid text unique,
  recording_url text,
  status text not null check (status in ('received','transcribing','analyzing','done','failed')),
  processed_at timestamptz,
  is_test boolean not null default false
);

-- If you already created calls without is_test:
-- alter table calls add column if not exists is_test boolean not null default false;

create table if not exists transcript_segments (
  id text primary key,
  call_id text not null references calls(id) on delete cascade,
  speaker text not null check (speaker in ('agent','customer')),
  text text not null,
  start_ms int not null default 0
);

create table if not exists analyses (
  id text primary key,
  call_id text not null references calls(id) on delete cascade,
  summary text not null default '',
  lead_score text not null check (lead_score in ('hot','warm','cold')),
  score_reason text not null default '',
  customer_intent text not null default '',
  vehicle_interest text not null default '',
  suggested_sms text not null default ''
);

create table if not exists call_next_steps (
  id text primary key,
  call_id text not null references calls(id) on delete cascade,
  text text not null,
  done boolean not null default false
);

create table if not exists sms_logs (
  id text primary key,
  call_id text references calls(id) on delete set null,
  phone text not null,
  body text not null,
  sent_at timestamptz not null default now(),
  status text not null check (status in ('sent','failed'))
);

create index if not exists calls_started_at_idx on calls (started_at desc);
create index if not exists seg_call_idx on transcript_segments (call_id, start_ms);
create index if not exists analyses_call_idx on analyses (call_id);
create index if not exists steps_call_idx on call_next_steps (call_id);

alter table agents enable row level security;
alter table calls enable row level security;
alter table transcript_segments enable row level security;
alter table analyses enable row level security;
alter table call_next_steps enable row level security;
alter table sms_logs enable row level security;
