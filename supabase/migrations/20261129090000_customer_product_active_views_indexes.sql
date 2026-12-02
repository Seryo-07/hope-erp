-- S2-DBA-01: Customer and Product Active Views, Indexes

CREATE OR REPLACE VIEW public.active_customers AS
SELECT *
FROM public.customer
WHERE is_deleted = false;

CREATE OR REPLACE VIEW public.active_products AS
SELECT *
FROM public.product
WHERE is_deleted = false;

CREATE INDEX IF NOT EXISTS idx_customer_active_name
ON public.customer (custname)
WHERE is_deleted = false;

CREATE INDEX IF NOT EXISTS idx_product_active_description
ON public.product (description)
WHERE is_deleted = false;
