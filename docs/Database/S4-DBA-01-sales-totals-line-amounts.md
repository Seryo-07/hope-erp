# S4-DBA-01: Sales Totals and Line Amounts

## Objective
Create and verify SQL queries that calculate individual sales line amounts and total amounts per sales transaction.

## Tables Used
- `sales` – contains transaction information.
- `salesdetail` – contains products and quantities sold.
- `product` – contains product descriptions.
- `pricehist` – contains historical product prices.

## Calculation Rules
1. Line amount = quantity × unit price.
2. Use the latest product price effective on or before the sales date.
3. Exclude deleted sales, sales details, and price history records.
4. Check for missing historical prices before calculating the sales total.

## SQL Query: Line Amounts

```sql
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
```

## SQL Query: Sales Totals

```sql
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
```

## Verification Results
- 100 sales transactions were returned.
- All transactions had zero missing historical prices.
- TR000001 had four line items.
- TR000001 sales total: 3,284.70.

### TR000001 Line Amount Breakdown

| Product Code | Quantity | Unit Price | Line Amount |
|---|---:|---:|---:|
| AK0002 | 10 | 8.37 | 83.70 |
| AM0003 | 10 | 20.43 | 204.30 |
| MD0001 | 10 | 119.68 | 1,196.80 |
| PC0002 | 10 | 179.99 | 1,799.90 |
| **Total** | | | **3,284.70** |

## Data Quality Observation
Transaction TR000042 has a sales date of 2020-10-25, while neighboring transaction records have dates in 2010. This should be reviewed as a possible data anomaly. No correction was made.

## Status
- [x] Verified line amount query
- [x] Verified sales totals query
- [x] Checked missing historical prices
- [ ] Documentation committed and submitted through pull request