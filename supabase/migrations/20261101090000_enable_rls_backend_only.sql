-- ============================================================
-- HOPE ERP
-- S1-DBA-03: Enable RLS - Backend Only Architecture
-- Aligned with December 7 database backup
-- ============================================================

BEGIN;

-- 1. ENABLE RLS ON ALL 16 TABLES

ALTER TABLE public.employee ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.department ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.job ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.jobhistory ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.customer ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.sales ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.salesdetail ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.product ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.payment ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.pricehist ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.audit_log ENABLE ROW LEVEL SECURITY;

ALTER TABLE public.app_user ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.role ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.module ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.rights_catalogue ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_permission ENABLE ROW LEVEL SECURITY;

-- 2. MAKE BUSINESS ACTIVE VIEWS RESPECT RLS

ALTER VIEW public.employee_active SET (security_invoker = true);
ALTER VIEW public.department_active SET (security_invoker = true);
ALTER VIEW public.job_active SET (security_invoker = true);
ALTER VIEW public.jobhistory_active SET (security_invoker = true);
ALTER VIEW public.customer_active SET (security_invoker = true);
ALTER VIEW public.sales_active SET (security_invoker = true);
ALTER VIEW public.salesdetail_active SET (security_invoker = true);
ALTER VIEW public.product_active SET (security_invoker = true);
ALTER VIEW public.payment_active SET (security_invoker = true);
ALTER VIEW public.pricehist_active SET (security_invoker = true);

COMMIT;

-- Backend-only architecture:
-- No policies are created intentionally.
-- The trusted backend uses the Supabase service role key.
-- Never expose the service role key in the frontend.