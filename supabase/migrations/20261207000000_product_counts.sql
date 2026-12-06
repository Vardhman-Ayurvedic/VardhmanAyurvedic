-- Product counts per brand and category in one query (used by the site and admin).
create or replace function public.product_counts()
returns table (kind text, slug text, total bigint, visible bigint)
language sql
stable
security definer
set search_path = ''
as $$
  select 'company'::text, p.company_slug, count(*), count(*) filter (where p.active)
  from public.products p
  group by p.company_slug
  union all
  select 'category'::text, p.category_slug, count(*), count(*) filter (where p.active)
  from public.products p
  where p.category_slug is not null
  group by p.category_slug;
$$;

revoke execute on function public.product_counts() from public, anon, authenticated;
grant execute on function public.product_counts() to service_role;
