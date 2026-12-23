-- RRK Collections: storage buckets (public read, admin-only write, size + type limits)
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types) values
  ('product-images',  'product-images',  true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']),
  ('banners',         'banners',         true, 5242880, array['image/jpeg','image/png','image/webp','image/avif']),
  ('category-images', 'category-images', true, 5242880, array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update
  set public = excluded.public,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;

create policy rrk_media_public_read on storage.objects for select to anon, authenticated
  using (bucket_id in ('product-images','banners','category-images'));
create policy rrk_media_admin_insert on storage.objects for insert to authenticated
  with check (bucket_id in ('product-images','banners','category-images') and public.is_admin());
create policy rrk_media_admin_update on storage.objects for update to authenticated
  using (bucket_id in ('product-images','banners','category-images') and public.is_admin());
create policy rrk_media_admin_delete on storage.objects for delete to authenticated
  using (bucket_id in ('product-images','banners','category-images') and public.is_admin());
