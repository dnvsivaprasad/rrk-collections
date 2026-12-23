-- Initial suggestions only; all editable from the admin portal.
insert into public.categories (name, slug, sort_order) values
  ('Kanchipuram Silk Sarees','kanchipuram-silk-sarees',1),
  ('Banarasi Sarees','banarasi-sarees',2),
  ('Soft Silk Sarees','soft-silk-sarees',3),
  ('Cotton Sarees','cotton-sarees',4),
  ('Designer Sarees','designer-sarees',5),
  ('Party Wear Sarees','party-wear-sarees',6),
  ('Wedding Sarees','wedding-sarees',7),
  ('Fancy Sarees','fancy-sarees',8)
on conflict (slug) do nothing;

insert into public.collections (name, slug, sort_order) values
  ('Premium Collection','premium-collection',1),
  ('Affordable Collection','affordable-collection',2),
  ('Wedding Collection','wedding-collection',3),
  ('Festive Collection','festive-collection',4),
  ('New Arrivals','new-arrivals',5),
  ('Best Sellers','best-sellers',6)
on conflict (slug) do nothing;

insert into public.store_settings (key, value) values
  ('business_name',   '"RRK Collections"'),
  ('whatsapp_number', '"+919494233756"'),
  ('site_url',        '"https://rrkcollections.com"'),
  ('currency',        '"INR"')
on conflict (key) do nothing;

-- After your first Google sign-in, make yourself admin (run in the SQL editor):
-- insert into public.admin_users (user_id)
--   select id from auth.users where email = 'YOUR_EMAIL@example.com';
