-- S3-DBA-04: HR Demo Data
-- Adds 5 sample employees and their job history records.
-- Safe to rerun: existing records will not be duplicated.

BEGIN;

-- Insert demo employees
INSERT INTO public.employee
    (empno, firstname, lastname, gender, birthdate, hiredate, sepdate, is_deleted)
VALUES
    ('00064', 'Marco',  'Santos',  'M', '1990-03-15', '2012-07-01', NULL, false),
    ('00065', 'Angela', 'Reyes',   'F', '1992-06-20', '2012-07-01', NULL, false),
    ('00066', 'Daniel', 'Cruz',    'M', '1988-11-10', '2012-07-01', NULL, false),
    ('00067', 'Sofia',  'Garcia',  'F', '1991-08-25', '2012-07-01', NULL, false),
    ('00068', 'Miguel', 'Torres',  'M', '1989-01-12', '2012-07-01', NULL, false)
ON CONFLICT (empno) DO NOTHING;

-- Insert corresponding job history records
INSERT INTO public.jobhistory
    (empno, jobcode, effdate, salary, deptcode, is_deleted)
VALUES
    ('00064', 'HRS',  '2012-07-01', 28000, 'HRD', false),
    ('00065', 'ACCT', '2012-07-01', 30000, 'ACT', false),
    ('00066', 'PR2',  '2012-07-01', 35000, 'IT',  false),
    ('00067', 'SA1',  '2012-07-01', 24000, 'BR1', false),
    ('00068', 'WMAN', '2012-07-01', 22000, 'WHS', false)
ON CONFLICT (empno, jobcode, effdate) DO NOTHING;

COMMIT;
