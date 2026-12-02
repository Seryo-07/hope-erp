-- S2-DBA-02: Product Price History and Current Price Lookup

-- Improve lookup of the latest active product price
-- on or before a requested effective date.
CREATE INDEX IF NOT EXISTS idx_pricehist_active_product_date
ON public.pricehist (prodcode, effdate DESC)
WHERE is_deleted = false;
