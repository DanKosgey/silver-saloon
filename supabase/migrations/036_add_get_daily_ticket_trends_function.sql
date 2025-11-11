-- Function to get daily booking trends data
CREATE OR REPLACE FUNCTION public.get_daily_booking_trends()
RETURNS TABLE(
  date DATE,
  booking_count BIGINT,
  unique_customers BIGINT,
  total_revenue NUMERIC
) AS $$
BEGIN
  RETURN QUERY
  SELECT 
    dt.date,
    dt.booking_count,
    dt.unique_customers,
    dt.total_revenue
  FROM public.daily_booking_trends dt
  ORDER BY dt.date ASC;
END;
$$ LANGUAGE plpgsql;

-- Grant execute permissions
GRANT EXECUTE ON FUNCTION public.get_daily_booking_trends() TO authenticated;

-- Add helpful comment
COMMENT ON FUNCTION public.get_daily_booking_trends() IS 'Returns daily booking trends data for dashboard visualization';