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