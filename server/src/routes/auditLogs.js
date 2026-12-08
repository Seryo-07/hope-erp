const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const router = express.Router();

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const supabaseKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_ANON_KEY ||
    process.env.VITE_SUPABASE_ANON_KEY;

const supabase =
    supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

const getRole = (req) => {
    const headerRole = req.headers['x-user-role'] || req.headers['x-role'] || '';
    const queryRole = req.query.role || '';
    return String(headerRole || queryRole || '').trim().toLowerCase();
};

router.get('/', async (req, res) => {
    try {
        const role = getRole(req);
        if (role !== 'superadmin') {
            return res.status(403).json({
                error: 'Forbidden: Superadmin access required.',
            });
        }

        if (!supabase) {
            return res.status(500).json({
                error: 'Supabase client is not configured on the server.',
            });
        }

        const actionFilter = String(req.query.action || '').trim().toUpperCase();
        const searchFilter = String(req.query.search || '').trim().toLowerCase();
        const parsedLimit = Number.parseInt(String(req.query.limit || '250'), 10);
        const limit = Number.isFinite(parsedLimit) && parsedLimit > 0 ? Math.min(parsedLimit, 500) : 250;

        let query = supabase
            .from('audit_log')
            .select('audit_id, table_name, action, record_key, old_values, new_values, action_by, action_at')
            .order('action_at', { ascending: false })
            .limit(limit);

        if (actionFilter && actionFilter !== 'ALL') {
            query = query.eq('action', actionFilter);
        }

        const { data, error } = await query;
        if (error) {
            return res.status(500).json({
                error: error.message || 'Failed to query audit_log table.',
            });
        }

        const rows = Array.isArray(data) ? data : [];
        const formatted = rows
            .map((r, idx) => {
                const actorName = r.action_by || 'System';
                const targetName = r.table_name
                    ? `${r.table_name}${r.record_key ? ` (${r.record_key})` : ''}`
                    : (r.record_key || '-');

                return {
                    id: r.audit_id ?? `audit-${idx}`,
                    actor_name: actorName,
                    action: r.action || 'EVENT',
                    target_user_name: targetName,
                    details: {
                        table_name: r.table_name ?? null,
                        record_key: r.record_key ?? null,
                        old_values: r.old_values ?? null,
                        new_values: r.new_values ?? null,
                    },
                    created_at: r.action_at || null,
                };
            })
            .filter((item) => {
                if (!searchFilter) return true;
                const haystack = [
                    item.actor_name,
                    item.action,
                    item.target_user_name,
                    JSON.stringify(item.details || {}),
                ]
                    .join(' ')
                    .toLowerCase();
                return haystack.includes(searchFilter);
            });

        return res.json({ logs: formatted });
    } catch (err) {
        return res.status(500).json({
            error: err?.message || 'Unexpected error loading audit logs.',
        });
    }
});

module.exports = router;