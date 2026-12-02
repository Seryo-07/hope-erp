\# S2-DBA-06: Search Performance Check and Index Tuning



\## 1. Objective

Evaluate customer and product search performance and review existing indexes.



\## 2. Existing Indexes



\### Customer

\- `customer\_pkey` – B-tree unique index on `custno`

\- `idx\_customer\_active\_name` – B-tree index on `custname` for active records (`is\_deleted = false`)



\### Product

\- `product\_pkey` – B-tree unique index on `prodcode`

\- `idx\_product\_active\_description` – B-tree index on `description` for active records (`is\_deleted = false`)



\## 3. Performance Testing



Queries were tested using `EXPLAIN (ANALYZE, BUFFERS)`.



\### Customer Search

\- Search condition: `custname ILIKE '%Hope%'`

\- Execution time: \*\*0.296 ms\*\*

\- Scan type: Sequential Scan

\- Shared buffers hit: 3



\### Product Search

\- Search condition: `description ILIKE '%Keyboard%'`

\- Execution time: \*\*0.188 ms\*\*

\- Scan type: Sequential Scan

\- Shared buffers hit: 2



\## 4. Table Size



| Table | Estimated Rows | Total Size |

|---|---:|---:|

| customer | 5 | 88 kB |

| product | 5 | 80 kB |



\## 5. Index Tuning Analysis



The tested searches used sequential scans. This is reasonable for the current small tables.



The existing B-tree indexes are useful for exact and prefix searches, but they do not efficiently support substring searches that begin with a wildcard, such as `ILIKE '%Hope%'`.



The `pg\_trgm` extension was checked but was not installed.



\## 6. Recommendation



No additional indexes were created because the current tables are small and the measured search execution times are already very low.



If the customer and product tables grow significantly, consider enabling `pg\_trgm` and evaluating GIN trigram indexes for substring searches.



\## 7. Conclusion



The existing indexes were reviewed and search performance was measured. Current performance is acceptable for the available data. Additional index tuning is not necessary at this stage.

