-- Migration 024: Enhance bookings table with additional fields for salon appointment management
-- Description: Add missing columns to support full booking functionality including customer contact info, service details, payment tracking, and photo management

-- Add new columns to bookings table (only those not already in the core schema)
-- Note: Most columns are now part of the core schema, so this migration is mostly for documentation

-- Create indexes for columns (if they don't exist already)
CREATE INDEX IF NOT EXISTS idx_bookings_customer_email ON public.bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_phone ON public.bookings(customer_phone);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON public.bookings(payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_actual_completion_date ON public.bookings(actual_completion_date);

-- Update existing bookings with default values for new required fields
UPDATE public.bookings 
SET payment_status = 'unpaid' 
WHERE payment_status IS NULL;

-- Add helpful comments for documentation (for columns that might not have been commented)
COMMENT ON COLUMN public.bookings.customer_email IS 'Customer email address for communication';
COMMENT ON COLUMN public.bookings.customer_phone IS 'Customer phone number for communication';
COMMENT ON COLUMN public.bookings.actual_cost IS 'Actual cost of service after consultation';
COMMENT ON COLUMN public.bookings.payment_status IS 'Payment status: unpaid, partial, or paid';
COMMENT ON COLUMN public.bookings.service_photos IS 'Array of URLs to service photos stored in Supabase Storage';
COMMENT ON COLUMN public.bookings.notes IS 'Internal notes for service providers';
COMMENT ON COLUMN public.bookings.customer_notes IS 'Notes visible to customer';
COMMENT ON COLUMN public.bookings.actual_completion_date IS 'Actual date when service was completed';
COMMENT ON COLUMN public.bookings.deposit_paid IS 'Amount of deposit paid by customer';
COMMENT ON COLUMN public.bookings.customer_id IS 'Foreign key linking booking to customer for salon services';

-- Create storage bucket for service photos if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('service-photos', 'service-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policy for service photos
DO $$
BEGIN
  -- Check if policy exists before creating
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy WHERE polname = 'Anyone can view service photos'
  ) THEN
    CREATE POLICY "Anyone can view service photos" ON storage.objects
      FOR SELECT
      USING (bucket_id = 'service-photos');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can upload service photos'
  ) THEN
    CREATE POLICY "Authenticated users can upload service photos" ON storage.objects
      FOR INSERT
      WITH CHECK (bucket_id = 'service-photos' AND auth.role() = 'authenticated');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can update service photos'
  ) THEN
    CREATE POLICY "Authenticated users can update service photos" ON storage.objects
      FOR UPDATE
      USING (bucket_id = 'service-photos' AND auth.role() = 'authenticated');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can delete service photos'
  ) THEN
    CREATE POLICY "Authenticated users can delete service photos" ON storage.objects
      FOR DELETE
      USING (bucket_id = 'service-photos' AND auth.role() = 'authenticated');
  END IF;
END $$;