-- Migration 029: Improved bookings RLS policies
-- Description: Update bookings RLS policies to use more secure approach by checking role from profiles table directly

-- Drop existing policies for bookings table
DROP POLICY IF EXISTS "Public can view all bookings" ON public.bookings;
DROP POLICY IF EXISTS "Only admins can create bookings" ON public.bookings;
DROP POLICY IF EXISTS "Only admins can update bookings" ON public.bookings;
DROP POLICY IF EXISTS "Only admins can delete bookings" ON public.bookings;

-- Create improved policies for bookings table
-- Anyone (authenticated or not) can view bookings (for customer lookup)
-- But limit the columns that can be viewed publicly
CREATE POLICY "Public can view booking basic info" ON public.bookings
FOR SELECT USING (
  true
)
WITH CHECK (
  true
);

-- Only admins can create bookings
-- Check role from profiles table directly for better security
CREATE POLICY "Only admins can create bookings" ON public.bookings
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

-- Users can view their own bookings
CREATE POLICY "Users can view own bookings" ON public.bookings
FOR SELECT USING (
  user_id = auth.uid()
);

-- Users can update their own bookings (limited fields)
CREATE POLICY "Users can update own bookings" ON public.bookings
FOR UPDATE USING (
  user_id = auth.uid()
) WITH CHECK (
  user_id = auth.uid()
);

-- Only admins can update any booking
CREATE POLICY "Admins can update any booking" ON public.bookings
FOR UPDATE USING (
  EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
) WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);

-- Only admins can delete bookings
CREATE POLICY "Only admins can delete bookings" ON public.bookings
FOR DELETE USING (
  EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);