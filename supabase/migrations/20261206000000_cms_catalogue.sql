-- Admin-managed catalogue and editable website content.

------------------------------------------------------------------------------
-- Catalogue extensions
------------------------------------------------------------------------------
alter table public.companies add column if not exists tagline_short text;
alter table public.companies add column if not exists website text;
alter table public.companies add column if not exists active boolean not null default true;
alter table public.companies add column if not exists created_at timestamptz not null default now();

alter table public.categories add column if not exists active boolean not null default true;

alter table public.products add column if not exists source text not null default 'manual';
alter table public.products add column if not exists source_url text;
alter table public.products add column if not exists external_id text;
alter table public.products add column if not exists min_price integer;
alter table public.products add column if not exists in_stock boolean not null default false;
alter table public.products add column if not exists search_text text not null default '';
alter table public.products add column if not exists created_at timestamptz not null default now();
alter table public.products alter column category_slug drop not null;

create unique index if not exists products_external_idx on public.products (company_slug, external_id) where external_id is not null;
create index if not exists products_company_idx on public.products (company_slug) where active;
create index if not exists products_category_idx on public.products (category_slug) where active;
create index if not exists products_min_price_idx on public.products (min_price) where active;
create index if not exists products_updated_idx on public.products (updated_at desc);

create extension if not exists pg_trgm;
create index if not exists products_search_idx on public.products using gin (search_text gin_trgm_ops);

-- Keep the product's cheapest price and stock flag in step with its pack sizes.
create or replace function public.refresh_product_stock()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
declare
  target_slug text := coalesce(new.product_slug, old.product_slug);
begin
  update public.products p set
    min_price = (select min(v.price) from public.product_variants v where v.product_slug = target_slug),
    in_stock = coalesce((select bool_or(v.in_stock) from public.product_variants v where v.product_slug = target_slug), false),
    updated_at = now()
  where p.slug = target_slug;
  return null;
end;
$$;

drop trigger if exists product_variants_refresh on public.product_variants;
create trigger product_variants_refresh
  after insert or update or delete on public.product_variants
  for each row execute function public.refresh_product_stock();

-- Text used by catalogue search (name, brand, category, form, ingredients, uses).
create or replace function public.refresh_product_search()
returns trigger
language plpgsql
security definer set search_path = ''
as $$
begin
  new.search_text := lower(concat_ws(' ',
    new.name,
    new.form,
    new.short_description,
    (select c.name from public.companies c where c.slug = new.company_slug),
    (select c.name from public.categories c where c.slug = new.category_slug),
    (select string_agg(i ->> 'name', ' ') from jsonb_array_elements(coalesce(new.ingredients, '[]'::jsonb)) i),
    array_to_string(new.concerns, ' ')
  ));
  return new;
end;
$$;

drop trigger if exists products_search_text on public.products;
create trigger products_search_text
  before insert or update on public.products
  for each row execute function public.refresh_product_search();

-- Hidden brands and categories hide their products from the public.
drop policy if exists "public read products" on public.products;
create policy "public read products" on public.products for select
  using (active and exists (select 1 from public.companies c where c.slug = company_slug and c.active));
drop policy if exists "public read companies" on public.companies;
create policy "public read companies" on public.companies for select using (active);
drop policy if exists "public read categories" on public.categories;
create policy "public read categories" on public.categories for select using (active);

------------------------------------------------------------------------------
-- Editable website content (announcement bar, hero, offers, store details, story)
------------------------------------------------------------------------------
create table if not exists public.site_content (
  key text primary key,
  value jsonb not null,
  updated_at timestamptz not null default now()
);

alter table public.site_content enable row level security;
create policy "public read site content" on public.site_content for select using (true);

------------------------------------------------------------------------------
-- Public bucket for product photos, logos and banners
------------------------------------------------------------------------------
insert into storage.buckets (id, name, public) values ('site-media', 'site-media', true) on conflict (id) do nothing;
