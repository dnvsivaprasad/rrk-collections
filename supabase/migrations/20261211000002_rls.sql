-- RRK Collections: Row Level Security
alter table public.profiles            enable row level security;
alter table public.admin_users         enable row level security;
alter table public.categories          enable row level security;
alter table public.collections         enable row level security;
alter table public.products            enable row level security;
alter table public.product_images      enable row level security;
alter table public.product_categories  enable row level security;
alter table public.product_collections enable row level security;
alter table public.wishlists           enable row level security;
alter table public.wishlist_items      enable row level security;
alter table public.banners             enable row level security;
alter table public.store_settings      enable row level security;
alter table public.enquiry_events      enable row level security;

-- profiles: own row only
create policy profiles_select_own on public.profiles for select to authenticated
  using (id = auth.uid() or public.is_admin());
create policy profiles_update_own on public.profiles for update to authenticated
  using (id = auth.uid()) with check (id = auth.uid());

-- admin_users: no client writes at all; admins may read. Manage via SQL editor / service role.
create policy admin_users_select on public.admin_users for select to authenticated
  using (public.is_admin());
revoke insert, update, delete on public.admin_users from anon, authenticated;

-- public catalogue reads
create policy categories_public_read on public.categories for select to anon, authenticated
  using (is_active);
create policy collections_public_read on public.collections for select to anon, authenticated
  using (is_active);
create policy products_public_read on public.products for select to anon, authenticated
  using (status = 'published');
create policy product_images_public_read on public.product_images for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy product_categories_public_read on public.product_categories for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy product_collections_public_read on public.product_collections for select to anon, authenticated
  using (exists (select 1 from public.products p where p.id = product_id and p.status = 'published'));
create policy banners_public_read on public.banners for select to anon, authenticated
  using (is_active);
create policy store_settings_public_read on public.store_settings for select to anon, authenticated
  using (is_public);

-- admin full access (admins also see drafts and inactive rows)
do $$
declare t text;
begin
  foreach t in array array['categories','collections','products','product_images',
                           'product_categories','product_collections','banners','store_settings']
  loop
    execute format('create policy %I on public.%I for all to authenticated
                    using (public.is_admin()) with check (public.is_admin())',
                   t || '_admin_all', t);
  end loop;
end $$;

-- wishlists: owner only
create policy wishlists_own on public.wishlists for all to authenticated
  using (user_id = auth.uid()) with check (user_id = auth.uid());
create policy wishlists_admin_read on public.wishlists for select to authenticated
  using (public.is_admin());

create policy wishlist_items_own on public.wishlist_items for all to authenticated
  using (exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid()))
  with check (
    exists (select 1 from public.wishlists w where w.id = wishlist_id and w.user_id = auth.uid())
    and exists (select 1 from public.products p where p.id = product_id and p.status = 'published')
  );
create policy wishlist_items_admin_read on public.wishlist_items for select to authenticated
  using (public.is_admin());

-- enquiry_events: written only by the server (service role, rate limited); read by admins
revoke all on public.enquiry_events from anon, authenticated;
grant select on public.enquiry_events to authenticated;
create policy enquiry_events_admin_read on public.enquiry_events for select to authenticated
  using (public.is_admin());
