\# S3-DBA-06: Database Indexes, Backup and Restore



\## 1. Overview



This task covers database index verification and the implementation of PostgreSQL backup and restore scripts for the HOPE ERP project.



\## 2. Database Indexes



The following indexes were verified in the database backup archive:



| Index Name | Table | Purpose |

|---|---|---|

| `idx\_customer\_active\_name` | customer | Improves searches for active customers by name |

| `idx\_product\_active\_description` | product | Improves searches for active products by description |

| `idx\_pricehist\_active\_product\_date` | pricehist | Improves price history lookups by product and date |



\## 3. Backup Script



File: `scripts/backup-db.ps1`



The backup script:

\- Connects to the Supabase PostgreSQL database.

\- Uses PostgreSQL 17 `pg\_dump`.

\- Backs up the `public` schema using custom archive format.

\- Saves timestamped backup files in the `backups/` directory.

\- Validates the generated archive using `pg\_restore --list`.

\- Removes temporary password environment variables after execution.



\## 4. Restore Script



File: `scripts/restore-db.ps1`



The restore script:

\- Accepts a backup archive path.

\- Validates the archive before restoration.

\- Requires explicit confirmation before restoring.

\- Uses PostgreSQL 17 `pg\_restore`.

\- Uses a single transaction and stops on errors.

\- Restores the `public` schema without ownership and privilege settings.



\*\*Important:\*\* Restore must only be performed on a separate, empty target database. Do not restore over the existing production or project database.



\## 5. Backup Verification



Backup file: `hope\_erp\_20261207\_102908.dump`



Backup size: 100,079 bytes



Verification results:

\- Backup creation: Successful

\- Archive validation: Successful

\- Database tables and table data: Found

\- Index definitions: Found

\- PostgreSQL server version: 17.11

\- PostgreSQL client tools: 17



The backup contains 16 tables with data and the three indexes listed above.



\## 6. Security and Git Configuration



The `.gitignore` file excludes database backups and sensitive backup files:



\- `backups/`

\- `\*.dump`

\- `\*.backup`

\- `\*.sql.gz`



Database passwords are entered interactively and are not stored in the scripts.



\## 7. Conclusion



The HOPE ERP database backup script was successfully executed and its generated custom archive was validated. The restore script was prepared for restoration to a separate empty database. A full restore test has not yet been performed.

