const supabase = require('../config/supabaseClient');

/**
 * Middleware to enforce server-side permission checks by role & module rights.
 * @param {string} requiredModule - e.g., 'Customer', 'Product', 'Human Resources', 'Sales', 'Reports', 'Job'
 * @param {string} requiredAction - 'can_view' | 'can_search' | 'can_edit' | 'can_delete'
 */
const ALLOWED_ACTIONS = ['can_view', 'can_search', 'can_edit', 'can_delete'];

const checkPermission = (requiredModule, requiredAction = 'can_view') => {
    return async (req, res, next) => {
        try {
            if (!ALLOWED_ACTIONS.includes(requiredAction)) {
                return res.status(400).json({ error: `Invalid permission action '${requiredAction}'` });
            }

            const userId = req.headers['x-user-id'];
            if (!userId) {
                return res.status(401).json({ error: 'Unauthorized: User ID header missing' });
            }

            // 1. Fetch user status & role from public.app_user
            const { data: user, error: userError } = await supabase
                .from('app_user')
                .select('id, role, status, is_blocked, empno, full_name')
                .eq('id', userId)
                .single();

            if (userError || !user) {
                return res.status(401).json({ error: 'Unauthorized: Invalid user account' });
            }

            // Block only if explicitly flagged or rejected/inactive; allow 'pending' unless restricted later
            if (user.is_blocked || ['blocked', 'inactive', 'rejected', 'disabled'].includes((user.status || '').toLowerCase())) {
                return res.status(403).json({ error: 'Forbidden: Account is blocked or inactive' });
            }

            // 2. Superadmin bypasses module-level restrictions
            if (user.role === 'superadmin') {
                req.user = user;
                return next();
            }

            // 3. Resolve module name -> module_id from public.module
            const { data: mod, error: modError } = await supabase
                .from('module')
                .select('id, status')
                .eq('name', requiredModule)
                .single();

            if (modError || !mod) {
                return res.status(403).json({
                    error: `Access Denied: Unknown module '${requiredModule}'`
                });
            }

            // 4. Query module permissions from public.user_permission
            const { data: perm, error: permError } = await supabase
                .from('user_permission')
                .select('can_view, can_search, can_edit, can_delete, status')
                .eq('user_id', userId)
                .eq('module_id', mod.id)
                .single();

            if (
                permError ||
                !perm ||
                ['revoked', 'inactive', 'disabled'].includes((perm.status || '').toLowerCase()) ||
                !perm[requiredAction]
            ) {
                return res.status(403).json({
                    error: `Access Denied: Missing ${requiredAction} permission for module '${requiredModule}'`
                });
            }

            req.user = user;
            return next();
        } catch (err) {
            return res.status(500).json({ error: err.message || 'Server permission check failed' });
        }
    };
};

module.exports = checkPermission;