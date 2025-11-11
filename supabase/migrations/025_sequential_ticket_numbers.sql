-- Migration 025: Implement sequential booking number generation
-- Description: Replace random booking number generation with sequential numbering system

-- Function to generate sequential booking number
CREATE OR REPLACE FUNCTION public.generate_booking_number()
RETURNS TEXT AS $$
DECLARE
    new_number TEXT;
    counter INTEGER;
BEGIN
    -- Get the count of bookings created today
    SELECT COUNT(*) INTO counter
    FROM bookings
    WHERE DATE(created_at) = CURRENT_DATE;
    
    -- Generate booking number: BKG-YYYYMMDD-XXXX
    new_number := 'BKG-' || TO_CHAR(CURRENT_DATE, 'YYYYMMDD') || '-' || LPAD((counter + 1)::TEXT, 4, '0');
    
    RETURN new_number;
END;
$$ LANGUAGE plpgsql;

-- Update the trigger function to use the new booking number generation
CREATE OR REPLACE FUNCTION public.set_booking_number()
RETURNS TRIGGER AS $$
BEGIN
    IF NEW.booking_number IS NULL OR NEW.booking_number = '' THEN
        NEW.booking_number := public.generate_booking_number();
    END IF;
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Create or replace the trigger
DROP TRIGGER IF EXISTS trigger_set_booking_number ON public.bookings;
CREATE TRIGGER trigger_set_booking_number
BEFORE INSERT ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.set_booking_number();

-- Add helpful comment for documentation
COMMENT ON FUNCTION public.generate_booking_number() IS 'Generates sequential booking numbers in format BKG-YYYYMMDD-XXXX';