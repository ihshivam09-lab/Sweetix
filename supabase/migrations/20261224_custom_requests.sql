-- Migration: Bespoke & Bulk Custom Requests (public.custom_requests)
create table if not exists public.custom_requests (
  id uuid primary key default gen_random_uuid(),
  request_code text not null unique,
  user_id text null,
  customer_name text not null,
  phone text not null,
  request_type text not null,
  selected_chocolates jsonb not null default '[]'::jsonb,
  selected_addons jsonb not null default '[]'::jsonb,
  quantity text not null,
  budget_range text not null,
  delivery_date text null,
  city_pincode text not null,
  custom_notes text null,
  reference_image_url text null,
  status text not null default 'new_review',
  created_at timestamptz not null default now()
);

create index if not exists idx_custom_requests_created_at
  on public.custom_requests (created_at desc);

create index if not exists idx_custom_requests_user_id
  on public.custom_requests (user_id);

alter table public.custom_requests enable row level security;

drop policy if exists "Allow insert custom_requests for all" on public.custom_requests;
create policy "Allow insert custom_requests for all"
  on public.custom_requests
  for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Allow read custom_requests" on public.custom_requests;
create policy "Allow read custom_requests"
  on public.custom_requests
  for select
  to anon, authenticated
  using (true);

drop policy if exists "Allow update custom_requests status" on public.custom_requests;
create policy "Allow update custom_requests status"
  on public.custom_requests
  for update
  to anon, authenticated
  using (true)
  with check (true);
