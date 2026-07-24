create extension if not exists pgcrypto;

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  merchant_id uuid not null references auth.users(id) on delete cascade,
  name text not null,
  phone text,
  wechat text,
  source_channel text,
  status text not null default '潜在成交' check (status in ('潜在成交', '已成交', '未成交')),
  product_interest text,
  notes text,
  image_url text,
  created_at timestamptz not null default now()
);

alter table public.customers add column if not exists product_interest text;

alter table public.customers enable row level security;

drop policy if exists "merchants can read own customers" on public.customers;
create policy "merchants can read own customers"
  on public.customers for select
  using (auth.uid() = merchant_id);

drop policy if exists "merchants can create own customers" on public.customers;
create policy "merchants can create own customers"
  on public.customers for insert
  with check (auth.uid() = merchant_id);

drop policy if exists "merchants can update own customers" on public.customers;
create policy "merchants can update own customers"
  on public.customers for update
  using (auth.uid() = merchant_id)
  with check (auth.uid() = merchant_id);

drop policy if exists "merchants can delete own customers" on public.customers;
create policy "merchants can delete own customers"
  on public.customers for delete
  using (auth.uid() = merchant_id);

create table if not exists public.customer_images (
  id uuid primary key default gen_random_uuid(),
  customer_id uuid not null references public.customers(id) on delete cascade,
  merchant_id uuid not null references auth.users(id) on delete cascade,
  type text not null check (type in ('chat_screenshot', 'profile')),
  storage_path text not null,
  public_url text not null,
  created_at timestamptz not null default now()
);

alter table public.customer_images enable row level security;

drop policy if exists "merchants can read own customer images" on public.customer_images;
create policy "merchants can read own customer images"
  on public.customer_images for select
  using (auth.uid() = merchant_id);

drop policy if exists "merchants can create own customer images" on public.customer_images;
create policy "merchants can create own customer images"
  on public.customer_images for insert
  with check (auth.uid() = merchant_id);

drop policy if exists "merchants can delete own customer images" on public.customer_images;
create policy "merchants can delete own customer images"
  on public.customer_images for delete
  using (auth.uid() = merchant_id);

insert into storage.buckets (id, name, public)
values ('customer-images', 'customer-images', true)
on conflict (id) do nothing;

drop policy if exists "merchants can upload own customer images" on storage.objects;
create policy "merchants can upload own customer images"
  on storage.objects for insert
  with check (bucket_id = 'customer-images' and auth.uid()::text = (storage.foldername(name))[1]);

drop policy if exists "public can view customer images" on storage.objects;
create policy "public can view customer images"
  on storage.objects for select
  using (bucket_id = 'customer-images');
