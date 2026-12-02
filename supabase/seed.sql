-- S2-DBA-05: Demo data for customer, product, price history

-- 1. Demo Customers
INSERT INTO public.customer
(custno, custname, address, payterm, is_deleted)
VALUES
('C0083', 'Hope Demo Trading', 'Quezon City', '30D', false),
('C0084', 'Manila Tech Supply', 'Manila', 'COD', false),
('C0085', 'Prime Office Sol.', 'Makati', '45D', false),
('C0086', 'Global IT Resources', 'Pasig', '30D', false),
('C0087', 'Metro Business Ctr', 'Taguig', 'COD', false)
ON CONFLICT (custno) DO NOTHING;

-- 2. Demo Products
INSERT INTO public.product
(prodcode, description, unit, is_deleted)
VALUES
('PS0004', 'Wireless Keyboard', 'ea', false),
('PS0005', 'Optical Mouse', 'ea', false),
('PS0006', 'USB Flash Drive 64GB', 'pc', false),
('PS0007', 'HDMI Cable 2M', 'pc', false),
('PS0008', 'Laptop Stand', 'ea', false)
ON CONFLICT (prodcode) DO NOTHING;

-- 3. Demo Price History
INSERT INTO public.pricehist
(prodcode, effdate, unitprice, is_deleted)
VALUES
('PS0004', '2011-03-01', 850.00, false),
('PS0005', '2011-03-01', 450.00, false),
('PS0006', '2011-03-01', 350.00, false),
('PS0007', '2011-03-01', 250.00, false),
('PS0008', '2011-03-01', 650.00, false)
ON CONFLICT (prodcode, effdate) DO NOTHING;