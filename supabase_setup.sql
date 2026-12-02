-- SONIC free database setup for Supabase

create table if not exists public.products (
  id text primary key,
  brand text not null,
  name text not null,
  category text not null,
  category_label text not null,
  price integer not null,
  old_price integer,
  badge text,
  badge_hot boolean default false,
  icon text default 'phone',
  specs jsonb default '[]'::jsonb,
  description text,
  image_url text,
  active boolean default true,
  sort_order integer default 0
);

create table if not exists public.orders (
  id bigint generated always as identity primary key,
  order_number text unique not null,
  customer_name text,
  customer_phone text,
  items jsonb not null,
  total integer not null,
  status text default 'pending',
  created_at timestamptz default now()
);

alter table public.products enable row level security;
alter table public.orders enable row level security;

drop policy if exists "Public can read active products" on public.products;
create policy "Public can read active products"
  on public.products for select
  using (active = true);

drop policy if exists "Admins can manage products" on public.products;
create policy "Admins can manage products"
  on public.products for all
  to authenticated
  using (auth.jwt() ->> 'email' is not null)
  with check (auth.jwt() ->> 'email' is not null);

drop policy if exists "Public can create orders" on public.orders;
create policy "Public can create orders"
  on public.orders for insert
  to anon, authenticated
  with check (true);

drop policy if exists "Admins can read orders" on public.orders;
create policy "Admins can read orders"
  on public.orders for select
  to authenticated
  using (auth.jwt() ->> 'email' is not null);

drop policy if exists "Admins can update orders" on public.orders;
create policy "Admins can update orders"
  on public.orders for update
  to authenticated
  using (auth.jwt() ->> 'email' is not null)
  with check (auth.jwt() ->> 'email' is not null);

drop policy if exists "Admins can delete orders" on public.orders;
create policy "Admins can delete orders"
  on public.orders for delete
  to authenticated
  using (auth.jwt() ->> 'email' is not null);

insert into storage.buckets (id, name, public)
values ('product-images', 'product-images', true)
ON CONFLICT (id) DO UPDATE SET public = true;

drop policy if exists "Public can view product images" on storage.objects;
create policy "Public can view product images"
  ON storage.objects for select
  TO anon, authenticated
  USING (bucket_id = 'product-images');

drop policy if exists "Admins can upload product images" on storage.objects;
create policy "Admins can upload product images"
  ON storage.objects for insert
  to authenticated
  with check (bucket_id = 'product-images');

drop policy if exists "Admins can update product images" on storage.objects;
create policy "Admins can update product images"
  ON storage.objects for update
  to authenticated
  using (bucket_id = 'product-images')
  with check (bucket_id = 'product-images');

drop policy if exists "Admins can delete product images" on storage.objects;
create policy "Admins can delete product images"
  ON storage.objects for delete
  to authenticated
  using (bucket_id = 'product-images');
