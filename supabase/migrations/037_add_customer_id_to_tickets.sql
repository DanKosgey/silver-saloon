-- Migration 037: Add customer_id column to bookings table
-- Description: Create a proper foreign key relationship between bookings and customers for better customer management

-- Add customer_id column to bookings table (now part of core schema, so this is just for documentation)
-- ALTER TABLE public.bookings 
-- ADD COLUMN IF NOT EXISTS customer_id UUID REFERENCES public.customers(id) ON DELETE SET NULL;

-- Create index for better query performance (now part of core schema)
-- CREATE INDEX IF NOT EXISTS idx_bookings_customer_id ON public.bookings(customer_id);

-- Add helpful comment for documentation (now part of core schema)
-- COMMENT ON COLUMN public.bookings.customer_id IS 'Foreign key linking booking to customer for salon services';

-- Update existing bookings to link to customers where possible
-- This will match customers based on email or phone number
UPDATE public.bookings 
SET customer_id = c.id
FROM public.customers c
WHERE public.bookings.customer_id IS NULL 
  AND (
    (public.bookings.customer_email IS NOT NULL AND public.bookings.customer_email = c.email) OR
    (public.bookings.customer_phone IS NOT NULL AND public.bookings.customer_phone = c.phone)
  );

-- For any remaining bookings without a customer link, create customer records
-- and link them to the bookings
-- This will be handled by the application logic during data migration

-- Grant necessary permissions for the new column (now part of core schema)
-- GRANT SELECT, INSERT, UPDATE ON public.bookings TO authenticated;