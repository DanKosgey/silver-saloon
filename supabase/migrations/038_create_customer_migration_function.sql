-- Migration 038: Create function to migrate existing booking customers to customer table
-- Description: Create a stored procedure to handle migration of existing booking customer data to the customers table

-- Create function to migrate booking customers to customers table
CREATE OR REPLACE FUNCTION public.migrate_booking_customers_to_customers()
RETURNS TABLE(
    migrated_count INTEGER,
    created_count INTEGER,
    linked_count INTEGER
) 
LANGUAGE plpgsql
AS $$
DECLARE
    v_migrated_count INTEGER := 0;
    v_created_count INTEGER := 0;
    v_linked_count INTEGER := 0;
    v_booking RECORD;
    v_customer_id UUID;
BEGIN
    -- Process bookings that don't have a customer_id but have customer information
    FOR v_booking IN 
        SELECT id, customer_name, customer_email, customer_phone
        FROM public.bookings
        WHERE customer_id IS NULL 
          AND (customer_name IS NOT NULL OR customer_email IS NOT NULL OR customer_phone IS NOT NULL)
    LOOP
        -- Try to find existing customer by email
        IF v_booking.customer_email IS NOT NULL THEN
            SELECT id INTO v_customer_id
            FROM public.customers
            WHERE email = v_booking.customer_email
            LIMIT 1;
        END IF;
        
        -- If not found by email, try to find by phone
        IF v_customer_id IS NULL AND v_booking.customer_phone IS NOT NULL THEN
            SELECT id INTO v_customer_id
            FROM public.customers
            WHERE phone = v_booking.customer_phone
            LIMIT 1;
        END IF;
        
        -- If still not found, create new customer
        IF v_customer_id IS NULL THEN
            INSERT INTO public.customers (name, email, phone)
            VALUES (
                COALESCE(v_booking.customer_name, 'Unknown Customer'),
                v_booking.customer_email,
                v_booking.customer_phone
            )
            RETURNING id INTO v_customer_id;
            
            v_created_count := v_created_count + 1;
        ELSE
            v_linked_count := v_linked_count + 1;
        END IF;
        
        -- Link booking to customer
        UPDATE public.bookings
        SET customer_id = v_customer_id
        WHERE id = v_booking.id;
        
        v_migrated_count := v_migrated_count + 1;
    END LOOP;
    
    -- Return migration statistics
    RETURN QUERY SELECT v_migrated_count, v_created_count, v_linked_count;
END;
$$;

-- Add comment for documentation
COMMENT ON FUNCTION public.migrate_booking_customers_to_customers() IS 'Migrate existing booking customer data to customers table and link bookings to customers';

-- Grant execute permission to authenticated users
GRANT EXECUTE ON FUNCTION public.migrate_booking_customers_to_customers() TO authenticated;