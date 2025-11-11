-- Migration 026: Update dashboard views to include paid-only revenue metrics
-- Description: Add paid_service_revenue and paid_product_revenue fields to admin_dashboard_metrics view

-- Update the admin_dashboard_metrics view to include paid-only revenue calculations
CREATE OR REPLACE VIEW public.admin_dashboard_metrics AS
SELECT 
  -- Booking metrics
  (SELECT COUNT(*) FROM public.bookings WHERE status = 'booked') as bookings_booked,
  (SELECT COUNT(*) FROM public.bookings WHERE status = 'confirmed') as bookings_confirmed,
  (SELECT COUNT(*) FROM public.bookings WHERE status = 'in_progress') as bookings_in_progress,
  (SELECT COUNT(*) FROM public.bookings WHERE status = 'ready') as bookings_ready,
  (SELECT COUNT(*) FROM public.bookings WHERE status = 'completed') as bookings_completed,
  
  -- Order metrics
  (SELECT COUNT(*) FROM public.orders WHERE status = 'pending') as orders_pending,
  (SELECT COUNT(*) FROM public.orders WHERE status = 'shipped') as orders_shipped,
  (SELECT COUNT(*) FROM public.orders WHERE status = 'delivered') as orders_delivered,
  
  -- Product metrics
  (SELECT COUNT(*) FROM public.products) as total_products,
  (SELECT COUNT(*) FROM public.products WHERE stock_quantity = 0 OR stock_quantity IS NULL) as out_of_stock_products,
  
  -- Customer metrics
  (SELECT COUNT(*) FROM public.customers) as total_customers,
  (SELECT COUNT(*) FROM public.profiles WHERE role = 'admin') as total_admins,
  
  -- Financial metrics - ORIGINAL (all completed bookings)
  (SELECT COALESCE(SUM(final_cost), 0) FROM public.bookings WHERE status = 'completed') as total_service_revenue,
  (SELECT COALESCE(SUM(total_amount), 0) FROM public.orders WHERE status = 'delivered') as total_product_revenue,
  
  -- Financial metrics - NEW (only paid bookings and orders)
  (SELECT COALESCE(SUM(final_cost), 0) FROM public.bookings WHERE status = 'completed' AND payment_status = 'paid') as paid_service_revenue,
  (SELECT COALESCE(SUM(total_amount), 0) FROM public.orders WHERE status = 'delivered') as paid_product_revenue;

-- Grant SELECT permissions on the updated view
GRANT SELECT ON public.admin_dashboard_metrics TO authenticated;