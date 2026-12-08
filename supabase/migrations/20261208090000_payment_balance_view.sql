
-- S4-DBA-02: Payment Balance View

CREATE OR REPLACE VIEW public.payment_balance_view
WITH (security_invoker = true)
AS
WITH sales_totals AS (
    SELECT
        sd.transno,
        SUM(sd.quantity * ph.unitprice) AS sales_total
    FROM public.salesdetail_active sd
    JOIN public.sales_active s
        ON s.transno = sd.transno
    JOIN LATERAL (
        SELECT unitprice
        FROM public.pricehist
        WHERE prodcode = sd.prodcode
          AND effdate <= s.salesdate
          AND is_deleted = false
        ORDER BY effdate DESC
        LIMIT 1
    ) ph ON true
    GROUP BY sd.transno
),
payment_totals AS (
    SELECT
        transno,
        SUM(amount) AS total_paid
    FROM public.payment_active
    GROUP BY transno
)
SELECT
    s.transno,
    s.salesdate,
    s.custno,
    COALESCE(st.sales_total, 0) AS sales_total,
    COALESCE(pt.total_paid, 0) AS total_paid,
    COALESCE(st.sales_total, 0)
        - COALESCE(pt.total_paid, 0) AS outstanding_balance
FROM public.sales_active s
LEFT JOIN sales_totals st
    ON st.transno = s.transno
LEFT JOIN payment_totals pt
    ON pt.transno = s.transno;
