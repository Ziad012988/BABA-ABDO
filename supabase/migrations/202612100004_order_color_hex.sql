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
    if v_color <> '' and jsonb_array_length(v_product.colors) > 0 and not exists (
      select 1 from jsonb_array_elements(v_product.colors) c
      where lower(c->>'hex') = lower(v_color) or c->>'name' = v_color
    ) then raise exception 'invalid_color'; end if;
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
    if v_color <> '' then
      select c into v_color_variant from jsonb_array_elements(v_product.colors) c
      where lower(c->>'hex') = lower(v_color) or c->>'name' = v_color limit 1;
    end if;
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
