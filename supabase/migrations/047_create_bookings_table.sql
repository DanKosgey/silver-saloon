-- Migration 047: Create bookings table for salon appointment management
-- Description: Create a new table to manage salon appointments with fields specific to beauty services

-- Create bookings table
CREATE TABLE IF NOT EXISTS public.bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
  booking_number TEXT NOT NULL UNIQUE,
  customer_name TEXT NOT NULL,
  customer_email TEXT,
  customer_phone TEXT,
  service_type TEXT NOT NULL,
  service_category TEXT,
  appointment_date DATE NOT NULL,
  appointment_time TIME NOT NULL,
  stylist TEXT,
  status booking_status NOT NULL DEFAULT 'booked',
  priority service_priority NOT NULL DEFAULT 'normal',
  estimated_cost NUMERIC,
  final_cost NUMERIC,
  estimated_completion TIMESTAMPTZ,
  actual_cost NUMERIC,
  payment_status TEXT DEFAULT 'unpaid' CHECK (payment_status IN ('unpaid', 'partial', 'paid')),
  service_photos TEXT[] DEFAULT '{}',
  notes TEXT,
  customer_notes TEXT,
  actual_completion_date TIMESTAMPTZ,
  deposit_paid NUMERIC DEFAULT 0,
  customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  deleted_at TIMESTAMPTZ
);

-- Create indexes for better query performance
CREATE INDEX IF NOT EXISTS idx_bookings_user_id ON public.bookings(user_id);
CREATE INDEX IF NOT EXISTS idx_bookings_status ON public.bookings(status);
CREATE INDEX IF NOT EXISTS idx_bookings_priority ON public.bookings(priority);
CREATE INDEX IF NOT EXISTS idx_bookings_created_at ON public.bookings(created_at);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_email ON public.bookings(customer_email);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_phone ON public.bookings(customer_phone);
CREATE INDEX IF NOT EXISTS idx_bookings_payment_status ON public.bookings(payment_status);
CREATE INDEX IF NOT EXISTS idx_bookings_actual_completion_date ON public.bookings(actual_completion_date);
CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON public.bookings(customer_id);
CREATE INDEX IF NOT EXISTS idx_bookings_deleted_at ON public.bookings(deleted_at);

-- Add helpful comments for documentation
COMMENT ON TABLE public.bookings IS 'Salon appointment bookings';
COMMENT ON COLUMN public.bookings.id IS 'Unique identifier for the booking';
COMMENT ON COLUMN public.bookings.user_id IS 'Foreign key linking booking to user who created it';
COMMENT ON COLUMN public.bookings.booking_number IS 'Unique booking number for identification';
COMMENT ON COLUMN public.bookings.customer_name IS 'Full name of the customer';
COMMENT ON COLUMN public.bookings.customer_email IS 'Email address of the customer for communication';
COMMENT ON COLUMN public.bookings.customer_phone IS 'Phone number of the customer for communication';
COMMENT ON COLUMN public.bookings.service_type IS 'Type of service being booked (e.g., haircut, coloring, treatment)';
COMMENT ON COLUMN public.bookings.service_category IS 'Category of service (e.g., hair, nails, makeup)';
COMMENT ON COLUMN public.bookings.appointment_date IS 'Date of the appointment';
COMMENT ON COLUMN public.bookings.appointment_time IS 'Time of the appointment';
COMMENT ON COLUMN public.bookings.stylist IS 'Assigned stylist for the appointment';
COMMENT ON COLUMN public.bookings.status IS 'Current status of the booking (booked, confirmed, in_progress, completed, cancelled)';
COMMENT ON COLUMN public.bookings.priority IS 'Priority level of the booking';
COMMENT ON COLUMN public.bookings.estimated_cost IS 'Estimated cost of the service';
COMMENT ON COLUMN public.bookings.final_cost IS 'Final cost of the service';
COMMENT ON COLUMN public.bookings.estimated_completion IS 'Estimated completion date and time';
COMMENT ON COLUMN public.bookings.actual_cost IS 'Actual cost of service after consultation';
COMMENT ON COLUMN public.bookings.payment_status IS 'Payment status: unpaid, partial, or paid';
COMMENT ON COLUMN public.bookings.service_photos IS 'Array of URLs to service photos stored in Supabase Storage';
COMMENT ON COLUMN public.bookings.notes IS 'Internal notes for service providers';
COMMENT ON COLUMN public.bookings.customer_notes IS 'Notes visible to customer';
COMMENT ON COLUMN public.bookings.actual_completion_date IS 'Actual date when service was completed';
COMMENT ON COLUMN public.bookings.deposit_paid IS 'Amount of deposit paid by customer';
COMMENT ON COLUMN public.bookings.customer_id IS 'Foreign key linking booking to customer for salon services';
COMMENT ON COLUMN public.bookings.created_at IS 'Timestamp when the booking was created';
COMMENT ON COLUMN public.bookings.updated_at IS 'Timestamp when the booking was last updated';
COMMENT ON COLUMN public.bookings.deleted_at IS 'Timestamp when the booking was soft deleted';

-- Create function to automatically update the updated_at column
CREATE OR REPLACE FUNCTION public.set_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create trigger to automatically update the updated_at column
DROP TRIGGER IF EXISTS set_bookings_updated_at ON public.bookings;
CREATE TRIGGER set_bookings_updated_at
  BEFORE UPDATE ON public.bookings
  FOR EACH ROW
  EXECUTE FUNCTION public.set_updated_at();

-- Enable Row Level Security
ALTER TABLE public.bookings ENABLE ROW LEVEL SECURITY;

-- Create policies for bookings
-- Admins can view all bookings
CREATE POLICY "Admins can view all bookings" ON public.bookings
  FOR SELECT
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  ));

-- Admins can insert bookings
CREATE POLICY "Admins can insert bookings" ON public.bookings
  FOR INSERT
  WITH CHECK (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  ));

-- Admins can update bookings
CREATE POLICY "Admins can update bookings" ON public.bookings
  FOR UPDATE
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  ));

-- Admins can delete bookings (soft delete)
CREATE POLICY "Admins can delete bookings" ON public.bookings
  FOR DELETE
  USING (EXISTS (
    SELECT 1 FROM public.profiles 
    WHERE profiles.id = auth.uid() 
    AND profiles.role = 'admin'
  ));

-- Users can view their own bookings
CREATE POLICY "Users can view own bookings" ON public.bookings
  FOR SELECT
  USING (user_id = auth.uid());

-- Customers can view bookings linked to them
CREATE POLICY "Customers can view their own bookings" ON public.bookings
  FOR SELECT
  USING (customer_id IN (
    SELECT id FROM public.customers WHERE user_id = auth.uid()
  ));

-- Create storage bucket for booking photos if it doesn't exist
INSERT INTO storage.buckets (id, name, public)
VALUES ('booking-photos', 'booking-photos', true)
ON CONFLICT (id) DO NOTHING;

-- Create storage policies for booking photos
DO $$
BEGIN
  -- Check if policy exists before creating
  IF NOT EXISTS (
    SELECT 1 FROM pg_policy WHERE polname = 'Anyone can view booking photos'
  ) THEN
    CREATE POLICY "Anyone can view booking photos" ON storage.objects
      FOR SELECT
      USING (bucket_id = 'booking-photos');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can upload booking photos'
  ) THEN
    CREATE POLICY "Authenticated users can upload booking photos" ON storage.objects
      FOR INSERT
      WITH CHECK (bucket_id = 'booking-photos' AND auth.role() = 'authenticated');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can update booking photos'
  ) THEN
    CREATE POLICY "Authenticated users can update booking photos" ON storage.objects
      FOR UPDATE
      USING (bucket_id = 'booking-photos' AND auth.role() = 'authenticated');
  END IF;

  IF NOT EXISTS (
    SELECT 1 FROM pg_policy WHERE polname = 'Authenticated users can delete booking photos'
  ) THEN
    CREATE POLICY "Authenticated users can delete booking photos" ON storage.objects
      FOR DELETE
      USING (bucket_id = 'booking-photos' AND auth.role() = 'authenticated');
  END IF;
END $$;