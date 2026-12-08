
-- S4-DBA-04: Audit log query with filters

CREATE OR REPLACE FUNCTION public.get_audit_logs(
    p_table_name TEXT DEFAULT NULL,
    p_action TEXT DEFAULT NULL,
    p_action_by TEXT DEFAULT NULL,
    p_record_key TEXT DEFAULT NULL,
    p_start_date TIMESTAMPTZ DEFAULT NULL,
    p_end_date TIMESTAMPTZ DEFAULT NULL
)
RETURNS TABLE (
    audit_id BIGINT,
    table_name VARCHAR,
    action VARCHAR,
    record_key VARCHAR,
    old_values JSONB,
    new_values JSONB,
    action_by VARCHAR,
    action_at TIMESTAMPTZ
)
LANGUAGE SQL
STABLE
SECURITY INVOKER
AS $$
    SELECT
        al.audit_id,
        al.table_name,
        al.action,
        al.record_key,
        al.old_values,
        al.new_values,
        al.action_by,
        al.action_at
    FROM public.audit_log AS al
    WHERE
        (p_table_name IS NULL OR al.table_name ILIKE '%' || p_table_name || '%')
        AND (p_action IS NULL OR UPPER(al.action) = UPPER(p_action))
        AND (p_action_by IS NULL OR al.action_by ILIKE '%' || p_action_by || '%')
        AND (p_record_key IS NULL OR al.record_key ILIKE '%' || p_record_key || '%')
        AND (p_start_date IS NULL OR al.action_at >= p_start_date)
        AND (p_end_date IS NULL OR al.action_at <= p_end_date)
    ORDER BY al.action_at DESC, al.audit_id DESC;
$$;

-- Restrict execution to database administrators.
REVOKE ALL ON FUNCTION public.get_audit_logs(
    TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ, TIMESTAMPTZ
) FROM PUBLIC, anon, authenticated;

GRANT EXECUTE ON FUNCTION public.get_audit_logs(
    TEXT, TEXT, TEXT, TEXT, TIMESTAMPTZ, TIMESTAMPTZ
) TO service_role;
