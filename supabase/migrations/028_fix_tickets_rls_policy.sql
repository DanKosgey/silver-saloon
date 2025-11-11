-- Migration 028: Fix bookings RLS policy to check role from profiles table
-- Description: Update the RLS policy for bookings table to check the user's role from the profiles table instead of JWT

-- Drop the existing policy
DROP POLICY IF EXISTS "Only admins can create bookings" ON public.bookings;

-- Create a new policy that checks the role from the profiles table
CREATE POLICY "Only admins can create bookings" ON public.bookings
FOR INSERT WITH CHECK (
  EXISTS (
    SELECT 1 
    FROM public.profiles 
    WHERE id = auth.uid() 
    AND role = 'admin'
  )
);