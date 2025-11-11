-- Migration 039: Update bookings RLS policies to support customer relationship
-- Description: Update bookings RLS policies to properly handle the new customer_id relationship

-- Drop existing policies for bookings table that might conflict
DROP POLICY IF EXISTS "Public can view booking basic info" ON public.bookings;

-- Create policy for customer access to their own bookings
-- Customers can view bookings linked to them
CREATE POLICY "Customers can view their own bookings" ON public.bookings
FOR SELECT USING (
  customer_id IN (
    SELECT id 
    FROM public.customers 
    WHERE user_id = auth.uid()
  )
);

-- Update the "Users can view own bookings" policy to be more explicit
CREATE POLICY "Users can view bookings they created" ON public.bookings
FOR SELECT USING (
  user_id = auth.uid()
);

-- Create policy for customer updates to their own bookings
-- Customers can update bookings linked to them (limited fields)
CREATE POLICY "Customers can update their own bookings" ON public.bookings
FOR UPDATE USING (
  customer_id IN (
    SELECT id 
    FROM public.customers 
    WHERE user_id = auth.uid()
  )
) WITH CHECK (
  customer_id IN (
    SELECT id 
    FROM public.customers 
    WHERE user_id = auth.uid()
  )
);

-- Ensure admins can still view all bookings
CREATE POLICY "Admins can view all bookings" ON public.bookings
FOR SELECT USING (
  EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

-- Ensure admins can create bookings
CREATE POLICY "Admins can create bookings" ON public.bookings
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

-- Ensure admins can update any booking
CREATE POLICY "Admins can update any booking" ON public.bookings
FOR UPDATE USING (
  EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

-- Ensure admins can delete bookings
CREATE POLICY "Admins can delete bookings" ON public.bookings
FOR DELETE USING (
  EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

-- Grant necessary permissions
GRANT SELECT, INSERT, UPDATE, DELETE ON public.bookings TO authenticated;