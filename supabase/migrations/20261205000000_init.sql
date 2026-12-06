-- Vardhman Ayurvedic: Supabase schema
-- Run once in Supabase Dashboard > SQL Editor > New query > paste > Run.
-- The website writes with the service role key from the server only, so the anon role
-- gets no access to orders, enquiries or prescriptions.

------------------------------------------------------------------------------
-- Orders
------------------------------------------------------------------------------
create table if not exists public.orders (
  id text primary key,
  created_at timestamptz not null default now(),
  status text not null default 'confirmed'
    check (status in ('awaiting_payment','confirmed','paid','packed','shipped','delivered','cancelled')),
  payment_method text not null check (payment_method in ('cod','online')),
  razorpay_order_id text,
  razorpay_payment_id text,
  customer_name text not null,
  phone text not null,
  email text,
  address text not null,
  city text not null,
  state text not null,
  pincode text not null,
  notes text,
  subtotal integer not null,
  shipping integer not null,
  total integer not null,
  items jsonb not null
);
create index if not exists orders_created_idx on public.orders (created_at desc);

------------------------------------------------------------------------------
-- Enquiries (product, wholesale, retail, general)
------------------------------------------------------------------------------
create table if not exists public.enquiries (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  status text not null default 'new' check (status in ('new','contacted','closed')),
  kind text not null check (kind in ('product','wholesale','retail','general')),
  name text not null,
  phone text not null,
  email text,
  business_name text,
  city text,
  gst text,
  buyer_type text,
  product_slug text,
  product_name text,
  requirements text,
  quantity text,
  message text,
  prescription_path text
);
create index if not exists enquiries_created_idx on public.enquiries (created_at desc);

------------------------------------------------------------------------------
-- Reviews (moderated)
------------------------------------------------------------------------------
create table if not exists public.reviews (
  id bigint generated always as identity primary key,
  created_at timestamptz not null default now(),
  status text not null default 'pending' check (status in ('pending','approved','rejected')),
  product_slug text,
  name text not null,
  city text,
  rating smallint not null check (rating between 1 and 5),
  title text,
  body text not null,
  instagram_url text,
  media_path text
);
create index if not exists reviews_status_idx on public.reviews (status, created_at desc);

------------------------------------------------------------------------------
-- Catalogue (ready for the next phase: admin-managed products + Excel import)
------------------------------------------------------------------------------
create table if not exists public.companies (
  slug text primary key,
  name text not null,
  tagline text,
  description text,
  logo_url text,
  sort_order integer default 0
);

create table if not exists public.categories (
  slug text primary key,
  name text not null,
  short text,
  description text,
  image_url text,
  sort_order integer default 0
);

create table if not exists public.products (
  slug text primary key,
  name text not null,
  company_slug text not null references public.companies(slug),
  category_slug text not null references public.categories(slug),
  classification text not null check (classification in ('otc','prescription','cosmetic','raw_herb')),
  form text,
  -- Prescription products can never be sold online, enforced at the database level too.
  purchasable boolean not null default true check (not (classification = 'prescription' and purchasable)),
  wholesale_available boolean not null default true,
  short_description text,
  description text,
  highlights text[] default '{}',
  ingredients jsonb default '[]',
  concerns text[] default '{}',
  how_to_use text,
  storage text,
  images text[] default '{}',
  featured boolean default false,
  bestseller boolean default false,
  active boolean default true,
  updated_at timestamptz default now()
);

create table if not exists public.product_variants (
  id text primary key,
  product_slug text not null references public.products(slug) on delete cascade,
  label text not null,
  mrp integer not null,
  price integer not null check (price <= mrp),
  in_stock boolean not null default true,
  sort_order integer default 0
);

------------------------------------------------------------------------------
-- Row Level Security
------------------------------------------------------------------------------
alter table public.orders enable row level security;
alter table public.enquiries enable row level security;
alter table public.reviews enable row level security;
alter table public.companies enable row level security;
alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.product_variants enable row level security;

-- Public may read the catalogue and approved reviews only. No policies on orders/enquiries = no public access.
drop policy if exists "public read approved reviews" on public.reviews;
create policy "public read approved reviews" on public.reviews for select using (status = 'approved');
drop policy if exists "public read companies" on public.companies;
create policy "public read companies" on public.companies for select using (true);
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (true);
drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select using (active);
drop policy if exists "public read variants" on public.product_variants;
create policy "public read variants" on public.product_variants for select using (true);

------------------------------------------------------------------------------
-- Storage buckets (both private; files are served to admins via signed URLs)
------------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('prescriptions', 'prescriptions', false) on conflict (id) do nothing;
insert into storage.buckets (id, name, public) values ('review-media', 'review-media', false) on conflict (id) do nothing;
