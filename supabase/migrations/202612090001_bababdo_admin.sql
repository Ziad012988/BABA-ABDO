create extension if not exists pgcrypto;

create table if not exists public.categories (
  id text primary key,
  name_ar text not null,
  name_en text not null default '',
  image text not null default '',
  is_active boolean not null default true,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.products (
  id text primary key,
  name text not null,
  name_en text,
  category_id text references public.categories(id) on update cascade on delete restrict,
  price numeric(10,2) not null check (price >= 0),
  old_price numeric(10,2) check (old_price is null or old_price >= price),
  description text not null default '',
  image text not null,
  images jsonb not null default '[]'::jsonb check (jsonb_typeof(images) = 'array'),
  sizes jsonb not null default '[]'::jsonb check (jsonb_typeof(sizes) = 'array'),
  colors jsonb not null default '[]'::jsonb check (jsonb_typeof(colors) = 'array'),
  collections jsonb not null default '[]'::jsonb check (jsonb_typeof(collections) = 'array'),
  stock integer check (stock is null or stock >= 0),
  is_active boolean not null default true,
  rating text,
  discount text,
  sort_order integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.customers (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  phone text not null unique,
  email text,
  address text not null default '',
  city text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.orders (
  id uuid primary key default gen_random_uuid(),
  order_number text not null unique,
  customer_id uuid references public.customers(id) on delete set null,
  customer_name text not null,
  customer_phone text not null,
  customer_email text,
  customer_address text not null,
  customer_city text not null,
  customer_notes text not null default '',
  subtotal numeric(10,2) not null check (subtotal >= 0),
  shipping_cost numeric(10,2) not null check (shipping_cost >= 0),
  total numeric(10,2) not null check (total = subtotal + shipping_cost),
  status text not null default 'pending' check (status in ('pending','processing','shipped','delivered','cancelled')),
  notes text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table if not exists public.order_items (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  product_id text references public.products(id) on update cascade on delete set null,
  product_name_snapshot text not null,
  product_image_snapshot text not null,
  selected_size text not null default '',
  selected_color text not null default '',
  quantity integer not null check (quantity between 1 and 99),
  unit_price_snapshot numeric(10,2) not null check (unit_price_snapshot >= 0),
  line_total numeric(10,2) generated always as (quantity * unit_price_snapshot) stored,
  created_at timestamptz not null default now()
);

create table if not exists public.order_status_history (
  id uuid primary key default gen_random_uuid(),
  order_id uuid not null references public.orders(id) on delete cascade,
  old_status text,
  new_status text not null,
  changed_by uuid references auth.users(id) on delete set null,
  note text not null default '',
  created_at timestamptz not null default now()
);

create table if not exists public.page_views (
  id uuid primary key default gen_random_uuid(),
  page_path text not null check (length(page_path) <= 300),
  visitor_id uuid not null,
  created_at timestamptz not null default now()
);

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users(id) on delete cascade,
  display_name text not null default 'BABABDO Admin',
  email text not null,
  role text not null default 'admin' check (role = 'admin'),
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table if not exists public.store_settings (
  key text primary key,
  value jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now(),
  updated_by uuid references auth.users(id) on delete set null
);

create table if not exists public.shipping_rates (
  governorate text primary key,
  zone text not null,
  price numeric(10,2) not null check (price >= 0),
  updated_at timestamptz not null default now()
);

insert into public.shipping_rates(governorate, zone, price) values
  ('القاهرة','cairo_giza',84),('الجيزة','cairo_giza',84),
  ('الإسكندرية','delta_canal',96),('القليوبية','delta_canal',96),('الدقهلية','delta_canal',96),('الشرقية','delta_canal',96),('الغربية','delta_canal',96),('المنوفية','delta_canal',96),('البحيرة','delta_canal',96),('كفر الشيخ','delta_canal',96),('دمياط','delta_canal',96),('بورسعيد','delta_canal',96),('الإسماعيلية','delta_canal',96),('السويس','delta_canal',96),
  ('الفيوم','upper_egypt',108),('بني سويف','upper_egypt',108),('المنيا','upper_egypt',108),('أسيوط','upper_egypt',108),('سوهاج','upper_egypt',108),('قنا','upper_egypt',108),('الأقصر','upper_egypt',108),('أسوان','upper_egypt',108),('الوادي الجديد','upper_egypt',108),('البحر الأحمر','remote',108),('مطروح','remote',108),('شمال سيناء','remote',108),('جنوب سيناء','remote',108)
on conflict (governorate) do nothing;

create index if not exists products_category_active_idx on public.products(category_id, is_active);
create index if not exists products_updated_idx on public.products(updated_at desc);
create index if not exists orders_created_idx on public.orders(created_at desc);
create index if not exists orders_status_created_idx on public.orders(status, created_at desc);
create index if not exists orders_phone_idx on public.orders(customer_phone);
create index if not exists order_items_order_idx on public.order_items(order_id);
create index if not exists page_views_created_idx on public.page_views(created_at desc);
create index if not exists page_views_path_idx on public.page_views(page_path);

create or replace function public.current_user_is_admin()
returns boolean language sql stable security definer set search_path = '' as $$
  select exists (
    select 1 from public.admin_users au
    where au.user_id = (select auth.uid()) and au.is_active = true
  );
$$;

alter table public.categories enable row level security;
alter table public.products enable row level security;
alter table public.customers enable row level security;
alter table public.orders enable row level security;
alter table public.order_items enable row level security;
alter table public.order_status_history enable row level security;
alter table public.page_views enable row level security;
alter table public.admin_users enable row level security;
alter table public.store_settings enable row level security;
alter table public.shipping_rates enable row level security;

create policy "Public can view active categories" on public.categories for select to anon, authenticated using (is_active or (select public.current_user_is_admin()));
create policy "Admins manage categories" on public.categories for all to authenticated using ((select public.current_user_is_admin())) with check ((select public.current_user_is_admin()));
create policy "Public can view active products" on public.products for select to anon, authenticated using (is_active or (select public.current_user_is_admin()));
create policy "Admins manage products" on public.products for all to authenticated using ((select public.current_user_is_admin())) with check ((select public.current_user_is_admin()));
create policy "Admins manage customers" on public.customers for all to authenticated using ((select public.current_user_is_admin())) with check ((select public.current_user_is_admin()));
create policy "Admins manage orders" on public.orders for all to authenticated using ((select public.current_user_is_admin())) with check ((select public.current_user_is_admin()));
create policy "Admins manage order items" on public.order_items for all to authenticated using ((select public.current_user_is_admin())) with check ((select public.current_user_is_admin()));
create policy "Admins manage order history" on public.order_status_history for all to authenticated using ((select public.current_user_is_admin())) with check ((select public.current_user_is_admin()));
create policy "Admins read page views" on public.page_views for select to authenticated using ((select public.current_user_is_admin()));
create policy "Visitors can record page views" on public.page_views for insert to anon, authenticated with check (length(page_path) > 0);
create policy "Admins view own admin record" on public.admin_users for select to authenticated using (user_id = (select auth.uid()));
create policy "Admins manage settings" on public.store_settings for all to authenticated using ((select public.current_user_is_admin())) with check ((select public.current_user_is_admin()));
create policy "Public can read shipping rates" on public.shipping_rates for select to anon, authenticated using (true);
create policy "Admins manage shipping rates" on public.shipping_rates for all to authenticated using ((select public.current_user_is_admin())) with check ((select public.current_user_is_admin()));

insert into storage.buckets(id, name, public, file_size_limit, allowed_mime_types)
values ('catalog-images','catalog-images',true,5242880,array['image/jpeg','image/png','image/webp','image/avif'])
on conflict (id) do update set public = excluded.public, file_size_limit = excluded.file_size_limit, allowed_mime_types = excluded.allowed_mime_types;

create policy "Public can view catalog images" on storage.objects for select to anon, authenticated using (bucket_id = 'catalog-images');
create policy "Admins upload catalog images" on storage.objects for insert to authenticated with check (bucket_id = 'catalog-images' and (select public.current_user_is_admin()));
create policy "Admins update catalog images" on storage.objects for update to authenticated using (bucket_id = 'catalog-images' and (select public.current_user_is_admin())) with check (bucket_id = 'catalog-images' and (select public.current_user_is_admin()));
create policy "Admins delete catalog images" on storage.objects for delete to authenticated using (bucket_id = 'catalog-images' and (select public.current_user_is_admin()));

create or replace function public.create_customer_order(
  p_order_number text,
  p_customer jsonb,
  p_lines jsonb
) returns jsonb language plpgsql security definer set search_path = '' as $$
declare
  v_customer_id uuid;
  v_order_id uuid;
  v_subtotal numeric(10,2) := 0;
  v_shipping numeric(10,2);
  v_city text;
  v_line jsonb;
  v_product public.products%rowtype;
  v_size text;
  v_color text;
  v_quantity integer;
  v_color_variant jsonb;
  v_line_name text;
  v_line_image text;
begin
  if p_order_number !~ '^BAB-[A-Z0-9-]{4,40}$' then raise exception 'invalid_order_number'; end if;
  if jsonb_typeof(p_customer) <> 'object' or jsonb_typeof(p_lines) <> 'array' or jsonb_array_length(p_lines) < 1 or jsonb_array_length(p_lines) > 30 then raise exception 'invalid_order'; end if;
  v_city := p_customer->>'city';
  if coalesce(length(trim(p_customer->>'name')),0) < 3 or coalesce(p_customer->>'phone','') !~ '^01[0125][0-9]{8}$' or coalesce(length(trim(p_customer->>'address')),0) < 8 then raise exception 'invalid_customer'; end if;
  select sr.price into v_shipping from public.shipping_rates sr where sr.governorate = v_city;
  if v_shipping is null then raise exception 'invalid_governorate'; end if;

  for v_line in select value from jsonb_array_elements(p_lines) loop
    v_size := coalesce(v_line->>'size','');
    v_color := coalesce(v_line->>'color','');
    v_quantity := (v_line->>'quantity')::integer;
    if v_quantity not between 1 and 99 then raise exception 'invalid_quantity'; end if;
    select * into v_product from public.products p where p.id = v_line->>'productId' and p.is_active = true for update;
    if not found then raise exception 'product_unavailable'; end if;
    if jsonb_array_length(v_product.sizes) > 0 and not (v_product.sizes ? v_size) then raise exception 'invalid_size'; end if;
    if v_color <> '' and jsonb_array_length(v_product.colors) > 0 and not exists (select 1 from jsonb_array_elements(v_product.colors) c where c->>'name' = v_color) then raise exception 'invalid_color'; end if;
    if v_product.stock is not null and v_product.stock < v_quantity then raise exception 'insufficient_stock'; end if;
    v_subtotal := v_subtotal + v_product.price * v_quantity;
    if v_product.stock is not null then update public.products set stock=stock-v_quantity, updated_at=now() where id=v_product.id; end if;
  end loop;

  insert into public.customers(name, phone, email, address, city)
  values (trim(p_customer->>'name'), trim(p_customer->>'phone'), nullif(trim(p_customer->>'email'),''), trim(p_customer->>'address'), v_city)
  on conflict (phone) do update set name=excluded.name, email=coalesce(excluded.email, public.customers.email), address=excluded.address, city=excluded.city, updated_at=now()
  returning id into v_customer_id;

  insert into public.orders(order_number,customer_id,customer_name,customer_phone,customer_email,customer_address,customer_city,customer_notes,subtotal,shipping_cost,total)
  values (p_order_number,v_customer_id,trim(p_customer->>'name'),trim(p_customer->>'phone'),nullif(trim(p_customer->>'email'),''),trim(p_customer->>'address'),v_city,coalesce(p_customer->>'notes',''),v_subtotal,v_shipping,v_subtotal+v_shipping)
  returning id into v_order_id;

  for v_line in select value from jsonb_array_elements(p_lines) loop
    v_size := coalesce(v_line->>'size','');
    v_color := coalesce(v_line->>'color','');
    v_quantity := (v_line->>'quantity')::integer;
    select * into v_product from public.products p where p.id = v_line->>'productId';
    v_color_variant := null;
    if v_color <> '' then select c into v_color_variant from jsonb_array_elements(v_product.colors) c where c->>'name' = v_color limit 1; end if;
    v_line_name := coalesce(v_color_variant->>'productName', v_product.name);
    v_line_image := coalesce(v_color_variant->>'image', v_product.image);
    insert into public.order_items(order_id,product_id,product_name_snapshot,product_image_snapshot,selected_size,selected_color,quantity,unit_price_snapshot)
    values (v_order_id,v_product.id,v_line_name,v_line_image,v_size,v_color,v_quantity,v_product.price);
  end loop;

  insert into public.order_status_history(order_id,new_status,note) values(v_order_id,'pending','تم استلام الطلب');
  return jsonb_build_object(
    'id',v_order_id,
    'order_number',p_order_number,
    'subtotal',v_subtotal,
    'shipping_cost',v_shipping,
    'total',v_subtotal+v_shipping,
    'items',(select coalesce(jsonb_agg(jsonb_build_object(
      'product_id',product_id,
      'product_name_snapshot',product_name_snapshot,
      'product_image_snapshot',product_image_snapshot,
      'selected_size',selected_size,
      'selected_color',selected_color,
      'quantity',quantity,
      'unit_price_snapshot',unit_price_snapshot,
      'line_total',line_total
    )),'[]'::jsonb) from public.order_items where order_id=v_order_id)
  );
end;
$$;

create or replace function public.admin_dashboard_overview()
returns jsonb language plpgsql stable security definer set search_path = '' as $$
declare
  v_result jsonb;
begin
  if not public.current_user_is_admin() then raise exception 'not_authorized'; end if;
  select jsonb_build_object(
    'totals', jsonb_build_object(
      'visits', (select count(*) from public.page_views),
      'orders', (select count(*) from public.orders),
      'delivered_orders', (select count(*) from public.orders where status='delivered'),
      'delivered_revenue', coalesce((select sum(total) from public.orders where status='delivered'),0),
      'pending_orders', (select count(*) from public.orders where status='pending'),
      'products', (select count(*) from public.products where is_active=true),
      'customers', (select count(*) from public.customers)
    ),
    'statuses', coalesce((select jsonb_object_agg(status, amount) from (select status,count(*) as amount from public.orders group by status) s),'{}'::jsonb),
    'daily', coalesce((select jsonb_agg(jsonb_build_object('date', d::date, 'visits', coalesce(v.visits,0), 'orders', coalesce(o.orders,0), 'revenue', coalesce(o.revenue,0)) order by d)
      from generate_series(current_date - interval '13 days', current_date, interval '1 day') d
      left join (select created_at::date as day,count(*) as visits from public.page_views where created_at >= current_date - interval '13 days' group by 1) v on v.day=d::date
      left join (select created_at::date as day,count(*) as orders,sum(total) filter (where status='delivered') as revenue from public.orders where created_at >= current_date - interval '13 days' group by 1) o on o.day=d::date),'[]'::jsonb),
    'recent_orders', coalesce((select jsonb_agg(to_jsonb(r)) from (select id,order_number,customer_name,customer_phone,total,status,created_at from public.orders order by created_at desc limit 6) r),'[]'::jsonb),
    'best_sellers', coalesce((select jsonb_agg(to_jsonb(p)) from (select i.product_name_snapshot as name,sum(i.quantity) as quantity,sum(i.line_total) as revenue from public.order_items i join public.orders o on o.id=i.order_id where o.status='delivered' group by i.product_name_snapshot order by quantity desc limit 5) p),'[]'::jsonb),
    'most_viewed', coalesce((select jsonb_agg(to_jsonb(p)) from (select split_part(page_path,'/',3) as product_id,count(*) as views from public.page_views where page_path like '/products/%' group by split_part(page_path,'/',3) order by views desc limit 5) p),'[]'::jsonb)
  ) into v_result;
  return v_result;
end;
$$;

grant execute on function public.create_customer_order(text,jsonb,jsonb) to anon, authenticated;
revoke all on function public.create_customer_order(text,jsonb,jsonb) from public;
grant execute on function public.admin_dashboard_overview() to authenticated;
revoke all on function public.admin_dashboard_overview() from public, anon;

grant select on public.categories, public.products, public.shipping_rates to anon, authenticated;
grant insert on public.page_views to anon, authenticated;
grant select, insert, update, delete on public.categories, public.products, public.customers, public.orders, public.order_items, public.order_status_history, public.admin_users, public.store_settings, public.shipping_rates to authenticated;
grant select on public.page_views to authenticated;
