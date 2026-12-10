create or replace function public.get_customer_order_statuses(p_orders jsonb)
returns jsonb
language sql
security definer
set search_path = ''
as $$
  select coalesce(
    jsonb_agg(jsonb_build_object('order_number', o.order_number, 'status', o.status)),
    '[]'::jsonb
  )
  from public.orders o
  join jsonb_array_elements(p_orders) requested(value)
    on requested.value->>'orderNumber' = o.order_number
   and requested.value->>'phone' = o.customer_phone
  where jsonb_typeof(p_orders) = 'array'
$$;

revoke all on function public.get_customer_order_statuses(jsonb) from public;
grant execute on function public.get_customer_order_statuses(jsonb) to anon, authenticated;
