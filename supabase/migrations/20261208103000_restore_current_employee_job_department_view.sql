-- S4-DBA-06: Restore current employee job and department view
-- Uses security_invoker to respect underlying table RLS.

CREATE OR REPLACE VIEW public.v_employee_current_job_department
WITH (security_invoker = true)
AS
SELECT
    e.empno,
    e.firstname,
    e.lastname,
    jh.jobcode,
    j.jobdesc,
    jh.deptcode,
    d.deptname,
    jh.salary,
    jh.effdate
FROM public.employee e
JOIN LATERAL (
    SELECT
        jobhistory.empno,
        jobhistory.jobcode,
        jobhistory.effdate,
        jobhistory.salary,
        jobhistory.deptcode
    FROM public.jobhistory
    WHERE jobhistory.empno = e.empno
      AND jobhistory.is_deleted = false
    ORDER BY jobhistory.effdate DESC
    LIMIT 1
) jh ON true
LEFT JOIN public.job j
    ON j.jobcode = jh.jobcode
   AND j.is_deleted = false
LEFT JOIN public.department d
    ON d.deptcode = jh.deptcode
   AND d.is_deleted = false
WHERE e.is_deleted = false;
