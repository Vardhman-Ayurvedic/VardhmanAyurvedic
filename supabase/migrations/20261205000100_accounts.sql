-- Customer accounts: profiles, saved addresses, order ownership and status timeline.

------------------------------------------------------------------------------
-- Profiles (one per auth user)
------------------------------------------------------------------------------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  phone text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

create policy "profiles: read own" on public.profiles for select using (auth.uid() = id);
create policy "profiles: insert own" on public.profiles for insert with check (auth.uid() = id);
create policy "profiles: update own" on public.profiles for update using (auth.uid() = id) with check (auth.uid() = id);

-- Create an empty profile automatically when someone signs up.
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  insert into public.profiles (id) values (new.id) on conflict do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

------------------------------------------------------------------------------
-- Saved delivery addresses
------------------------------------------------------------------------------
create table if not exists public.addresses (
  id bigint generated always as identity primary key,
  user_id uuid not null references auth.users(id) on delete cascade,
  label text not null default 'Home',
  full_name text not null,
  phone text not null,
  address text not null,
  city text not null,
  state text not null,
  pincode text not null check (pincode ~ '^[1-9][0-9]{5}$'),
  is_default boolean not null default false,
  created_at timestamptz not null default now()
);
create index if not exists addresses_user_idx on public.addresses (user_id);
-- At most one default address per customer.
create unique index if not exists addresses_one_default on public.addresses (user_id) where is_default;

alter table public.addresses enable row level security;

create policy "addresses: read own" on public.addresses for select using (auth.uid() = user_id);
create policy "addresses: insert own" on public.addresses for insert with check (auth.uid() = user_id);
create policy "addresses: update own" on public.addresses for update using (auth.uid() = user_id) with check (auth.uid() = user_id);
create policy "addresses: delete own" on public.addresses for delete using (auth.uid() = user_id);

------------------------------------------------------------------------------
-- Orders belong to a customer when placed while logged in
------------------------------------------------------------------------------
alter table public.orders add column if not exists user_id uuid references auth.users(id) on delete set null;
create index if not exists orders_user_idx on public.orders (user_id, created_at desc);

create policy "orders: read own" on public.orders for select using (auth.uid() = user_id);

------------------------------------------------------------------------------
-- Order status timeline (written by the server only)
------------------------------------------------------------------------------
create table if not exists public.order_events (
  id bigint generated always as identity primary key,
  order_id text not null references public.orders(id) on delete cascade,
  status text not null,
  note text,
  created_at timestamptz not null default now()
);
create index if not exists order_events_order_idx on public.order_events (order_id, created_at);

alter table public.order_events enable row level security;

create policy "order_events: read own" on public.order_events for select
  using (exists (select 1 from public.orders o where o.id = order_id and o.user_id = auth.uid()));
