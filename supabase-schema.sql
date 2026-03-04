-- Run this in your Supabase SQL editor:
-- https://supabase.com/dashboard → your project → SQL Editor

create table if not exists bots (
  id uuid default gen_random_uuid() primary key,
  slug text unique not null,
  name text not null default 'TravelBot',
  qa_list jsonb not null default '[]',
  personality text not null default 'Friendly',
  fallback text not null default 'I don''t have information on that yet, but our travel team can help!',
  ai_enabled boolean not null default false,
  -- We store the API key encrypted. In production you could use Supabase Vault.
  -- For simplicity here we store it as plain text; advise users to use a scoped key.
  api_key text default null,
  created_at timestamptz default now(),
  updated_at timestamptz default now()
);

-- Enable row-level security (open read, authenticated write — adjust as needed)
alter table bots enable row level security;

-- Allow anyone to read a bot by slug (for the public chat page)
create policy "Public can read bots" on bots
  for select using (true);

-- Allow anyone to insert/update (no auth for now — add Supabase Auth later if needed)
create policy "Anyone can insert bots" on bots
  for insert with check (true);

create policy "Anyone can update bots" on bots
  for update using (true);
