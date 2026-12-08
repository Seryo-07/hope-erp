-- S4-DBA-01: Sales Totals and Line Amounts

-- 1. Line Amounts per Sales Transaction
SELECT
    s.transno,
    s.salesdate,
    sd.prodcode,
    p.description,
    sd.quantity,
    ph.effdate AS price_effective_date,
    ph.unitprice,
    ROUND(sd.quantity * ph.unitprice, 2) AS line_amount
FROM sales s
JOIN salesdetail sd
    ON sd.transno = s.transno
LEFT JOIN product p
    ON p.prodcode = sd.prodcode
LEFT JOIN LATERAL (
    SELECT unitprice, effdate
    FROM pricehist
    WHERE prodcode = sd.prodcode
      AND effdate <= s.salesdate
      AND is_deleted = false
    ORDER BY effdate DESC
    LIMIT 1
) ph ON true
WHERE s.is_deleted = false
  AND sd.is_deleted = false
ORDER BY s.transno, sd.prodcode;

-- 2. Sales Totals per Transaction
WITH line_amounts AS (
    SELECT
        s.transno,
        s.salesdate,
        sd.prodcode,
        sd.quantity,
        ph.unitprice,
        ROUND(sd.quantity * ph.unitprice, 2) AS line_amount
    FROM sales s
    JOIN salesdetail sd
        ON sd.transno = s.transno
    LEFT JOIN LATERAL (
        SELECT unitprice
        FROM pricehist
        WHERE prodcode = sd.prodcode
          AND effdate <= s.salesdate
          AND is_deleted = false
        ORDER BY effdate DESC
        LIMIT 1
    ) ph ON true
    WHERE s.is_deleted = false
      AND sd.is_deleted = false
)
SELECT
    transno,
    salesdate,
    COUNT(*) AS total_line_items,
    SUM(quantity) AS total_quantity,
    COUNT(*) FILTER (WHERE unitprice IS NULL) AS missing_prices,
    CASE
        WHEN COUNT(*) FILTER (WHERE unitprice IS NULL) > 0
            THEN NULL
        ELSE ROUND(SUM(line_amount), 2)
    END AS sales_total
FROM line_amounts
GROUP BY transno, salesdate
ORDER BY transno;