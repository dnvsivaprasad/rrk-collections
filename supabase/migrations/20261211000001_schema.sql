-- RRK Collections: core schema
create extension if not exists pg_trgm with schema extensions;

create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin new.updated_at = now(); return new; end $$;

-- ---------- identity ----------
create table public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  full_name text,
  email text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create or replace function public.is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (select 1 from public.admin_users where user_id = auth.uid());
$$;

create or replace function public.handle_new_user()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles (id, full_name, email, avatar_url)
  values (new.id,
          new.raw_user_meta_data ->> 'full_name',
          new.email,
          new.raw_user_meta_data ->> 'avatar_url')
  on conflict (id) do nothing;
  return new;
end $$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ---------- catalogue ----------
create table public.categories (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image_path text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.collections (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  image_path text,
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create sequence public.product_sku_seq start 1;

create table public.products (
  id uuid primary key default gen_random_uuid(),
  sku text not null unique
    default ('RRK' || lpad(nextval('public.product_sku_seq')::text, 4, '0')),
  name text not null,
  slug text not null unique check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  description text,
  regular_price numeric(10,2) not null check (regular_price >= 0),
  offer_price numeric(10,2),
  fabric text,
  colour text,
  occasion text,
  saree_length text,
  blouse_details text,
  work_details text,
  stock_quantity int not null default 0 check (stock_quantity >= 0),
  availability text not null default 'in_stock'
    check (availability in ('in_stock','out_of_stock','made_to_order')),
  is_featured boolean not null default false,
  is_new_arrival boolean not null default false,
  is_best_seller boolean not null default false,
  status text not null default 'draft' check (status in ('draft','published','archived')),
  wishlist_count int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint offer_not_above_regular
    check (offer_price is null or (offer_price >= 0 and offer_price <= regular_price))
);

create table public.product_images (
  id uuid primary key default gen_random_uuid(),
  product_id uuid not null references public.products(id) on delete cascade,
  storage_path text not null,
  alt_text text,
  sort_order int not null default 0,
  is_primary boolean not null default false,
  created_at timestamptz not null default now()
);
create unique index product_images_one_primary
  on public.product_images (product_id) where is_primary;

create table public.product_categories (
  product_id uuid not null references public.products(id) on delete cascade,
  category_id uuid not null references public.categories(id) on delete cascade,
  primary key (product_id, category_id)
);

create table public.product_collections (
  product_id uuid not null references public.products(id) on delete cascade,
  collection_id uuid not null references public.collections(id) on delete cascade,
  primary key (product_id, collection_id)
);

-- ---------- wishlists ----------
create table public.wishlists (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null unique references auth.users(id) on delete cascade,
  created_at timestamptz not null default now()
);

create table public.wishlist_items (
  wishlist_id uuid not null references public.wishlists(id) on delete cascade,
  product_id uuid not null references public.products(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (wishlist_id, product_id)
);

create or replace function public.bump_wishlist_count()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if tg_op = 'INSERT' then
    update public.products set wishlist_count = wishlist_count + 1 where id = new.product_id;
  elsif tg_op = 'DELETE' then
    update public.products set wishlist_count = greatest(wishlist_count - 1, 0) where id = old.product_id;
  end if;
  return null;
end $$;

create trigger wishlist_items_count
  after insert or delete on public.wishlist_items
  for each row execute function public.bump_wishlist_count();

-- ---------- content ----------
create table public.banners (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  image_path text not null,
  destination_url text check (destination_url is null or destination_url ~ '^(/|https://)'),
  sort_order int not null default 0,
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.store_settings (
  key text primary key,
  value jsonb not null,
  is_public boolean not null default true,  -- never store secrets here
  updated_at timestamptz not null default now()
);

-- Analytics only. A click is NOT a sale.
create table public.enquiry_events (
  id uuid primary key default gen_random_uuid(),
  event_type text not null check (event_type in ('product_whatsapp_click','wishlist_whatsapp_click')),
  product_id uuid references public.products(id) on delete set null,
  product_count int not null default 1 check (product_count between 1 and 100),
  user_id uuid references auth.users(id) on delete set null,
  session_id text,
  created_at timestamptz not null default now()
);

-- ---------- indexes ----------
create index products_status_created_idx on public.products (status, created_at desc);
create index products_status_price_idx   on public.products (status, regular_price);
create index products_flags_idx on public.products (status, is_featured, is_new_arrival, is_best_seller);
create index products_fabric_idx   on public.products (fabric);
create index products_colour_idx   on public.products (colour);
create index products_occasion_idx on public.products (occasion);
create index products_popularity_idx on public.products (status, wishlist_count desc);
create index products_name_trgm on public.products using gin (name extensions.gin_trgm_ops);
create index products_sku_trgm  on public.products using gin (sku  extensions.gin_trgm_ops);
create index product_images_product_idx on public.product_images (product_id, sort_order);
create index product_categories_cat_idx on public.product_categories (category_id);
create index product_collections_col_idx on public.product_collections (collection_id);
create index wishlist_items_product_idx on public.wishlist_items (product_id);
create index banners_active_order_idx on public.banners (is_active, sort_order);
create index categories_active_order_idx on public.categories (is_active, sort_order);
create index enquiry_events_created_idx on public.enquiry_events (created_at desc);
create index enquiry_events_product_idx on public.enquiry_events (product_id);

-- ---------- updated_at triggers ----------
do $$
declare t text;
begin
  foreach t in array array['profiles','categories','collections','products','banners','store_settings']
  loop
    execute format('create trigger set_updated_at before update on public.%I
                    for each row execute function public.set_updated_at()', t);
  end loop;
end $$;

grant usage on sequence public.product_sku_seq to authenticated;
