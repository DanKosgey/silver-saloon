-- Implement proper data archiving strategy for soft deleted records

-- Add deleted_at column to all tables for soft delete functionality
ALTER TABLE public.profiles ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE public.products ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE public.bookings ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE public.orders ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE public.order_items ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE public.customers ADD COLUMN deleted_at TIMESTAMPTZ;
ALTER TABLE public.second_hand_products ADD COLUMN deleted_at TIMESTAMPTZ;

-- Create indexes for deleted_at columns
CREATE INDEX idx_profiles_deleted_at ON public.profiles(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX idx_products_deleted_at ON public.products(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX idx_bookings_deleted_at ON public.bookings(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX idx_orders_deleted_at ON public.orders(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX idx_order_items_deleted_at ON public.order_items(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX idx_customers_deleted_at ON public.customers(deleted_at) WHERE deleted_at IS NOT NULL;
CREATE INDEX idx_second_hand_products_deleted_at ON public.second_hand_products(deleted_at) WHERE deleted_at IS NOT NULL;

-- Create archive tables for long-term data retention
CREATE TABLE public.profiles_archive (
  id UUID,
  email TEXT,
  role user_role,
  password_changed_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.products_archive (
  id UUID,
  user_id UUID,
  name TEXT,
  slug TEXT,
  category TEXT,
  description TEXT,
  price NUMERIC,
  stock_quantity INTEGER,
  image_url TEXT,
  is_featured BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.bookings_archive (
  id UUID,
  user_id UUID,
  booking_number TEXT,
  customer_name TEXT,
  customer_email TEXT,
  customer_phone TEXT,
  service_type TEXT,
  service_category TEXT,
  stylist TEXT,
  appointment_date DATE,
  appointment_time TIME,
  status booking_status,
  priority service_priority,
  estimated_cost NUMERIC,
  final_cost NUMERIC,
  estimated_completion TIMESTAMPTZ,
  actual_cost NUMERIC,
  payment_status TEXT,
  service_photos TEXT[],
  notes TEXT,
  customer_notes TEXT,
  actual_completion_date TIMESTAMPTZ,
  deposit_paid NUMERIC,
  customer_id UUID,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.orders_archive (
  id UUID,
  user_id UUID,
  order_number TEXT,
  customer_name TEXT,
  status order_status,
  total_amount NUMERIC,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.order_items_archive (
  id UUID,
  order_id UUID,
  product_id UUID,
  quantity INTEGER,
  price_per_unit NUMERIC,
  created_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.customers_archive (
  id UUID,
  user_id UUID,
  name TEXT,
  email TEXT,
  phone TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE public.second_hand_products_archive (
  id UUID,
  product_id UUID,
  seller_id UUID,
  condition TEXT,
  seller_name TEXT,
  seller_phone TEXT,
  seller_email TEXT,
  price NUMERIC(10, 2),
  description TEXT,
  is_available BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  deleted_at TIMESTAMPTZ,
  archived_at TIMESTAMPTZ DEFAULT NOW()
);

-- Create indexes for archive tables
CREATE INDEX idx_profiles_archive_deleted_at ON public.profiles_archive(deleted_at);
CREATE INDEX idx_products_archive_deleted_at ON public.products_archive(deleted_at);
CREATE INDEX idx_bookings_archive_deleted_at ON public.bookings_archive(deleted_at);
CREATE INDEX idx_orders_archive_deleted_at ON public.orders_archive(deleted_at);
CREATE INDEX idx_order_items_archive_deleted_at ON public.order_items_archive(deleted_at);
CREATE INDEX idx_customers_archive_deleted_at ON public.customers_archive(deleted_at);
CREATE INDEX idx_second_hand_products_archive_deleted_at ON public.second_hand_products_archive(deleted_at);

-- Create function to archive deleted records
CREATE OR REPLACE FUNCTION public.archive_deleted_record()
RETURNS TRIGGER AS $$
BEGIN
  -- Archive the deleted record based on the table name
  IF TG_TABLE_NAME = 'profiles' THEN
    INSERT INTO public.profiles_archive (id, email, role, password_changed_at, created_at, deleted_at, archived_at)
    VALUES (OLD.id, OLD.email, OLD.role, OLD.password_changed_at, OLD.created_at, OLD.deleted_at, NOW());
  ELSIF TG_TABLE_NAME = 'products' THEN
    INSERT INTO public.products_archive (id, user_id, name, slug, category, description, price, stock_quantity, image_url, is_featured, created_at, updated_at, deleted_at, archived_at)
    VALUES (OLD.id, OLD.user_id, OLD.name, OLD.slug, OLD.category, OLD.description, OLD.price, OLD.stock_quantity, OLD.image_url, OLD.is_featured, OLD.created_at, OLD.updated_at, OLD.deleted_at, NOW());
  ELSIF TG_TABLE_NAME = 'bookings' THEN
    INSERT INTO public.bookings_archive (id, user_id, booking_number, customer_name, customer_email, customer_phone, service_type, service_category, stylist, appointment_date, appointment_time, status, priority, estimated_cost, final_cost, estimated_completion, actual_cost, payment_status, service_photos, notes, customer_notes, actual_completion_date, deposit_paid, customer_id, created_at, updated_at, deleted_at, archived_at)
    VALUES (OLD.id, OLD.user_id, OLD.booking_number, OLD.customer_name, OLD.customer_email, OLD.customer_phone, OLD.service_type, OLD.service_category, OLD.stylist, OLD.appointment_date, OLD.appointment_time, OLD.status, OLD.priority, OLD.estimated_cost, OLD.final_cost, OLD.estimated_completion, OLD.actual_cost, OLD.payment_status, OLD.service_photos, OLD.notes, OLD.customer_notes, OLD.actual_completion_date, OLD.deposit_paid, OLD.customer_id, OLD.created_at, OLD.updated_at, OLD.deleted_at, NOW());
  ELSIF TG_TABLE_NAME = 'orders' THEN
    INSERT INTO public.orders_archive (id, user_id, order_number, customer_name, status, total_amount, created_at, updated_at, deleted_at, archived_at)
    VALUES (OLD.id, OLD.user_id, OLD.order_number, OLD.customer_name, OLD.status, OLD.total_amount, OLD.created_at, OLD.updated_at, OLD.deleted_at, NOW());
  ELSIF TG_TABLE_NAME = 'order_items' THEN
    INSERT INTO public.order_items_archive (id, order_id, product_id, quantity, price_per_unit, created_at, deleted_at, archived_at)
    VALUES (OLD.id, OLD.order_id, OLD.product_id, OLD.quantity, OLD.price_per_unit, OLD.created_at, OLD.deleted_at, NOW());
  ELSIF TG_TABLE_NAME = 'customers' THEN
    INSERT INTO public.customers_archive (id, user_id, name, email, phone, created_at, updated_at, deleted_at, archived_at)
    VALUES (OLD.id, OLD.user_id, OLD.name, OLD.email, OLD.phone, OLD.created_at, OLD.updated_at, OLD.deleted_at, NOW());
  ELSIF TG_TABLE_NAME = 'second_hand_products' THEN
    INSERT INTO public.second_hand_products_archive (id, product_id, seller_id, condition, seller_name, seller_phone, seller_email, price, description, is_available, created_at, updated_at, deleted_at, archived_at)
    VALUES (OLD.id, OLD.product_id, OLD.seller_id, OLD.condition, OLD.seller_name, OLD.seller_phone, OLD.seller_email, OLD.price, OLD.description, OLD.is_available, OLD.created_at, OLD.updated_at, OLD.deleted_at, NOW());
  END IF;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;

-- Create triggers for archiving deleted records
DROP TRIGGER IF EXISTS archive_deleted_profiles ON public.profiles;
CREATE TRIGGER archive_deleted_profiles
BEFORE DELETE ON public.profiles
FOR EACH ROW
EXECUTE FUNCTION public.archive_deleted_record();

DROP TRIGGER IF EXISTS archive_deleted_products ON public.products;
CREATE TRIGGER archive_deleted_products
BEFORE DELETE ON public.products
FOR EACH ROW
EXECUTE FUNCTION public.archive_deleted_record();

DROP TRIGGER IF EXISTS archive_deleted_bookings ON public.bookings;
CREATE TRIGGER archive_deleted_bookings
BEFORE DELETE ON public.bookings
FOR EACH ROW
EXECUTE FUNCTION public.archive_deleted_record();

DROP TRIGGER IF EXISTS archive_deleted_orders ON public.orders;
CREATE TRIGGER archive_deleted_orders
BEFORE DELETE ON public.orders
FOR EACH ROW
EXECUTE FUNCTION public.archive_deleted_record();

DROP TRIGGER IF EXISTS archive_deleted_order_items ON public.order_items;
CREATE TRIGGER archive_deleted_order_items
BEFORE DELETE ON public.order_items
FOR EACH ROW
EXECUTE FUNCTION public.archive_deleted_record();

DROP TRIGGER IF EXISTS archive_deleted_customers ON public.customers;
CREATE TRIGGER archive_deleted_customers
BEFORE DELETE ON public.customers
FOR EACH ROW
EXECUTE FUNCTION public.archive_deleted_record();

DROP TRIGGER IF EXISTS archive_deleted_second_hand_products ON public.second_hand_products;
CREATE TRIGGER archive_deleted_second_hand_products
BEFORE DELETE ON public.second_hand_products
FOR EACH ROW
EXECUTE FUNCTION public.archive_deleted_record();

-- Update RLS policies to exclude soft deleted records
DROP POLICY IF EXISTS "Users can view own bookings" ON public.bookings;
CREATE POLICY "Users can view own bookings" ON public.bookings
FOR SELECT USING (user_id = auth.uid() AND deleted_at IS NULL OR EXISTS (
  SELECT 1 FROM public.profiles p 
  WHERE p.id = auth.uid() AND p.role = 'admin' AND p.deleted_at IS NULL
));

DROP POLICY IF EXISTS "Users can view own orders" ON public.orders;
CREATE POLICY "Users can view own orders" ON public.orders
FOR SELECT USING (user_id = auth.uid() AND deleted_at IS NULL OR EXISTS (
  SELECT 1 FROM public.profiles p 
  WHERE p.id = auth.uid() AND p.role = 'admin' AND p.deleted_at IS NULL
));

DROP POLICY IF EXISTS "Users can view own customer record" ON public.customers;
CREATE POLICY "Users can view own customer record" ON public.customers
FOR SELECT USING (user_id = auth.uid() AND deleted_at IS NULL OR EXISTS (
  SELECT 1 FROM public.profiles p 
  WHERE p.id = auth.uid() AND p.role = 'admin' AND p.deleted_at IS NULL
));

DROP POLICY IF EXISTS "Public can view products" ON public.products;
CREATE POLICY "Public can view products" ON public.products
FOR SELECT USING (deleted_at IS NULL);

DROP POLICY IF EXISTS "Users can view second hand products" ON public.second_hand_products;
CREATE POLICY "Users can view second hand products" ON public.second_hand_products
FOR SELECT USING (deleted_at IS NULL);