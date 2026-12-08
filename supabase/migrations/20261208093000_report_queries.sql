
-- S4-DBA-03: Report Queries for Seven Reports

-- 1. Product Master List
CREATE OR REPLACE VIEW public.report_product_master_list
WITH (security_invoker = true)
AS
SELECT
    prodcode,
    description,
    unit,
    is_deleted
FROM public.product;

-- 2. Active Employees
CREATE OR REPLACE VIEW public.report_active_employees
WITH (security_invoker = true)
AS
SELECT
    empno,
    lastname,
    firstname,
    gender,
    birthdate,
    hiredate,
    sepdate
FROM public.employee_active;

-- 3. All Employees
CREATE OR REPLACE VIEW public.report_all_employees
WITH (security_invoker = true)
AS
SELECT
    empno,
    lastname,
    firstname,
    gender,
    birthdate,
    hiredate,
    sepdate,
    is_deleted
FROM public.employee;

-- 4. Employee Job History
CREATE OR REPLACE VIEW public.report_employee_job_history
WITH (security_invoker = true)
AS
SELECT
    e.empno,
    e.firstname,
    e.lastname,
    jh.effdate,
    jh.jobcode,
    j.jobdesc,
    jh.deptcode,
    d.deptname,
    jh.salary,
    jh.is_deleted
FROM public.employee_active e
JOIN public.jobhistory_active jh
    ON jh.empno = e.empno
LEFT JOIN public.job_active j
    ON j.jobcode = jh.jobcode
LEFT JOIN public.department_active d
    ON d.deptcode = jh.deptcode;

-- 5. Top Customers
CREATE OR REPLACE FUNCTION public.report_top_customers(
    p_start_date date,
    p_end_date date,
    p_top_n integer DEFAULT 10
)
RETURNS TABLE (
    custno varchar,
    custname varchar,
    transaction_count bigint,
    total_sales numeric
)
LANGUAGE sql
STABLE
AS $$
    SELECT
        c.custno,
        c.custname,
        COUNT(DISTINCT s.transno) AS transaction_count,
        SUM(sd.quantity * ph.unitprice) AS total_sales
    FROM public.sales_active s
    JOIN public.customer c
        ON c.custno = s.custno
       AND c.is_deleted = false
    JOIN public.salesdetail_active sd
        ON sd.transno = s.transno
    JOIN LATERAL (
        SELECT p.unitprice
        FROM public.pricehist p
        WHERE p.prodcode = sd.prodcode
          AND p.effdate <= s.salesdate
          AND p.is_deleted = false
        ORDER BY p.effdate DESC
        LIMIT 1
    ) ph ON true
    WHERE s.salesdate BETWEEN p_start_date AND p_end_date
    GROUP BY c.custno, c.custname
    ORDER BY total_sales DESC
    LIMIT GREATEST(COALESCE(p_top_n, 10), 0);
$$;

-- 6. Top Products
CREATE OR REPLACE FUNCTION public.report_top_products(
    p_start_date date,
    p_end_date date,
    p_top_n integer DEFAULT 10
)
RETURNS TABLE (
    prodcode varchar,
    description varchar,
    total_quantity numeric,
    total_sales numeric
)
LANGUAGE sql
STABLE
AS $$
    SELECT
        p.prodcode,
        p.description,
        SUM(sd.quantity) AS total_quantity,
        SUM(sd.quantity * ph.unitprice) AS total_sales
    FROM public.sales_active s
    JOIN public.salesdetail_active sd
        ON sd.transno = s.transno
    JOIN public.product p
        ON p.prodcode = sd.prodcode
       AND p.is_deleted = false
    JOIN LATERAL (
        SELECT ph.unitprice
        FROM public.pricehist ph
        WHERE ph.prodcode = sd.prodcode
          AND ph.effdate <= s.salesdate
          AND ph.is_deleted = false
        ORDER BY ph.effdate DESC
        LIMIT 1
    ) ph ON true
    WHERE s.salesdate BETWEEN p_start_date AND p_end_date
    GROUP BY p.prodcode, p.description
    ORDER BY total_sales DESC
    LIMIT GREATEST(COALESCE(p_top_n, 10), 0);
$$;

-- 7. Top Sales Transactions
CREATE OR REPLACE FUNCTION public.report_top_sales(
    p_start_date date,
    p_end_date date,
    p_top_n integer DEFAULT 10
)
RETURNS TABLE (
    transno varchar,
    salesdate date,
    custno varchar,
    custname varchar,
    empno varchar,
    sales_total numeric
)
LANGUAGE sql
STABLE
AS $$
    SELECT
        s.transno,
        s.salesdate,
        s.custno,
        c.custname,
        s.empno,
        SUM(sd.quantity * ph.unitprice) AS sales_total
    FROM public.sales_active s
    LEFT JOIN public.customer c
        ON c.custno = s.custno
    JOIN public.salesdetail_active sd
        ON sd.transno = s.transno
    JOIN LATERAL (
        SELECT ph.unitprice
        FROM public.pricehist ph
        WHERE ph.prodcode = sd.prodcode
          AND ph.effdate <= s.salesdate
          AND ph.is_deleted = false
        ORDER BY ph.effdate DESC
        LIMIT 1
    ) ph ON true
    WHERE s.salesdate BETWEEN p_start_date AND p_end_date
    GROUP BY
        s.transno,
        s.salesdate,
        s.custno,
        c.custname,
        s.empno
    ORDER BY sales_total DESC
    LIMIT GREATEST(COALESCE(p_top_n, 10), 0);
$$;
