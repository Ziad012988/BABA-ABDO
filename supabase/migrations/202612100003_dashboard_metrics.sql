create or replace function public.admin_dashboard_metrics()
returns jsonb
language plpgsql
stable
security definer
set search_path = ''
as $$
declare
  v_metrics jsonb;
begin
  if not public.current_user_is_admin() then
    raise exception 'not_authorized';
  end if;

  select jsonb_build_object(
    'unique_visitors', (select count(distinct visitor_id) from public.page_views),
    'visitors_today', (select count(distinct visitor_id) from public.page_views where created_at >= current_date),
    'visits_today', (select count(*) from public.page_views where created_at >= current_date),
    'active_customers_30d', (
      select count(*) from public.customers c
      where exists (
        select 1 from public.orders o
        where o.customer_id = c.id and o.created_at >= now() - interval '30 days' and o.status <> 'cancelled'
      )
    ),
    'new_customers_month', (select count(*) from public.customers where created_at >= date_trunc('month', now())),
    'repeat_customers', (
      select count(*) from (
        select customer_id from public.orders
        where customer_id is not null and status <> 'cancelled'
        group by customer_id having count(*) > 1
      ) repeat_buyers
    ),
    'delivered_net_revenue', coalesce((select sum(subtotal) from public.orders where status = 'delivered'), 0),
    'delivered_shipping', coalesce((select sum(shipping_cost) from public.orders where status = 'delivered'), 0),
    'low_stock_products', (select count(*) from public.products where is_active = true and stock between 1 and 5),
    'out_of_stock_products', (select count(*) from public.products where is_active = true and stock = 0)
  ) into v_metrics;

  return v_metrics;
end;
$$;

revoke all on function public.admin_dashboard_metrics() from public, anon;
grant execute on function public.admin_dashboard_metrics() to authenticated;
