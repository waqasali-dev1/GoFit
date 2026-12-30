-- GoFit AI access requests.
-- Run this in the Supabase SQL editor. Users can insert their own request;
-- only the table owner / service role can read the list.
create table if not exists public.ai_access_requests(
  id bigint generated always as identity primary key,
  user_id uuid not null,
  email text,
  created_at timestamptz not null default now()
);

alter table public.ai_access_requests enable row level security;

alter table public.ai_access_requests add column if not exists approved_at timestamptz;

drop policy if exists "insert own ai request" on public.ai_access_requests;
create policy "insert own ai request"
  on public.ai_access_requests
  for insert to authenticated
  with check (user_id = auth.uid() and approved_at is null);
