const supabase = require('../config/supabaseClient');

/**
 * Middleware to enforce server-side permission checks by role & module rights.
 * @param {string} requiredModule - e.g., 'Customer', 'Product', 'Human Resources', 'Sales', 'Reports', 'Job', 'Job History'
 * @param {string} requiredAction - 'can_view' | 'can_search' | 'can_edit' | 'can_delete'
 */
const ALLOWED_ACTIONS = ['can_view', 'can_search', 'can_create', 'can_edit', 'can_delete'];

const isJobHistoryRequest = (req, requiredModule) => {
    const modLower = String(requiredModule || '').trim().toLowerCase();
    const urlLower = String(req.originalUrl || req.baseUrl || req.path || '').toLowerCase();
    return (
        modLower.includes('job history') ||
        modLower === 'job_history' ||
        urlLower.includes('job-history') ||
        urlLower.includes('job_history') ||
        urlLower.endsWith('/history') ||
        urlLower.includes('/history?')
    );
};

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
                .select('id, role, status, is_blocked, empno, full_name, rights')
                .eq('id', userId)
                .single();

            if (userError || !user) {
                return res.status(401).json({ error: 'Unauthorized: Invalid user account' });
            }

            const normalizedRole = String(user.role || '').trim().toLowerCase();

            // Block only if explicitly flagged or rejected/inactive; allow 'pending' unless restricted later
            if (
                user.is_blocked ||
                ['blocked', 'inactive', 'rejected', 'disabled'].includes(String(user.status || '').toLowerCase())
            ) {
                return res.status(403).json({ error: 'Forbidden: Account is blocked or inactive' });
            }

            // Explicitly block Admin from viewing or managing Job History
            if (normalizedRole === 'admin' && isJobHistoryRequest(req, requiredModule)) {
                return res.status(403).json({
                    error: 'Forbidden: Admin role is not allowed to access job history',
                });
            }

            // 2. Superadmin and Admin bypass module-level restrictions (Job History for Admin is already guarded above)
            if (normalizedRole === 'superadmin' || normalizedRole === 'admin') {
                req.user = user;
                return next();
            }

            // 3. Resolve module name -> module_id from public.module (fallback to user.rights if module row is absent)
            const { data: mod, error: modError } = await supabase
                .from('module')
                .select('id, status')
                .eq('name', requiredModule)
                .maybeSingle();

            if (modError) {
                return res.status(500).json({ error: modError.message || 'Failed to resolve module' });
            }

            if (mod && ['inactive', 'disabled', 'archived'].includes(String(mod.status || '').toLowerCase())) {
                return res.status(403).json({
                    error: `Access Denied: Module '${requiredModule}' is inactive`,
                });
            }

            // 4. Query module permissions from public.user_permission (when module exists), with dynamic derivation from user.rights
            let perm = null;
            let permError = null;
            if (mod?.id) {
                const resPerm = await supabase
                    .from('user_permission')
                    .select('can_view, can_search, can_create, can_edit, can_delete, status')
                    .eq('user_id', userId)
                    .eq('module_id', mod.id)
                    .maybeSingle();
                perm = resPerm.data;
                permError = resPerm.error;
            }

            const hasValidPermRow =
                !permError &&
                Boolean(perm) &&
                !['revoked', 'inactive', 'disabled'].includes(String(perm.status || '').toLowerCase());

            let allowed = hasValidPermRow ? Boolean(perm[requiredAction]) : false;

            if (!allowed && user.rights && typeof user.rights === 'object') {
                const norm = (s) => String(s || '').trim().toLowerCase();
                const modKey = norm(requiredModule).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');

                const categoryMap = {
                    customer: ['add customer', 'edit customer', 'delete customer'],
                    customers: ['add customer', 'edit customer', 'delete customer'],
                    product: ['add product', 'edit product', 'delete product', 'add price', 'edit price', 'delete price'],
                    products: ['add product', 'edit product', 'delete product', 'add price', 'edit price', 'delete price'],
                    human_resources: [
                        'add job', 'edit job', 'delete job',
                        'add department', 'edit department', 'delete department',
                        'add employee', 'edit employee', 'delete employee',
                        'view job history', 'add job history', 'edit job history', 'delete job history'
                    ],
                    hr: [
                        'add job', 'edit job', 'delete job',
                        'add department', 'edit department', 'delete department',
                        'add employee', 'edit employee', 'delete employee',
                        'view job history', 'add job history', 'edit job history', 'delete job history'
                    ],
                    department: ['add department', 'edit department', 'delete department'],
                    departments: ['add department', 'edit department', 'delete department'],
                    job: ['add job', 'edit job', 'delete job'],
                    jobs: ['add job', 'edit job', 'delete job'],
                    employee: ['add employee', 'edit employee', 'delete employee'],
                    employees: ['add employee', 'edit employee', 'delete employee'],
                    job_history: ['view job history', 'add job history', 'edit job history', 'delete job history'],
                    sales: ['add sale', 'edit sale', 'delete sale', 'view sale details', 'add sale detail', 'edit sale detail', 'delete sale detail'],
                    sale: ['add sale', 'edit sale', 'delete sale', 'view sale details', 'add sale detail', 'edit sale detail', 'delete sale detail'],
                    reports: ['top customers', 'product master list', 'top products', 'active employees', 'all employees', 'employee job history', 'top sales'],
                    report: ['top customers', 'product master list', 'top products', 'active employees', 'all employees', 'employee job history', 'top sales'],
                };

                const matchedLabels = categoryMap[modKey] || [];
                const activeRights = Object.entries(user.rights)
                    .filter(([, val]) => Boolean(val))
                    .map(([key]) => norm(key));

                const matchingActive = activeRights.filter((rightName) => {
                    if (matchedLabels.includes(rightName)) return true;
                    if (modKey.includes('customer') && rightName.includes('customer')) return true;
                    if (modKey.includes('product') && (rightName.includes('product') || rightName.includes('price'))) return true;
                    if (modKey.includes('department') && rightName.includes('department')) return true;
                    if (modKey.includes('job_history') && (rightName.includes('job history') || rightName === 'employee job history')) return true;
                    if (modKey.includes('job') && !modKey.includes('history') && rightName.includes('job') && !rightName.includes('history')) return true;
                    if (modKey.includes('employee') && !modKey.includes('history') && rightName.includes('employee') && !rightName.includes('history')) return true;
                    if ((modKey === 'hr' || modKey === 'human_resources') && (rightName.includes('job') || rightName.includes('department') || rightName.includes('employee'))) return true;
                    if (modKey.includes('sale') && rightName.includes('sale')) return true;
                    return false;
                });

                if (matchingActive.length > 0) {
                    if (requiredAction === 'can_view' || requiredAction === 'can_search') {
                        allowed = true;
                    } else if (requiredAction === 'can_create') {
                        allowed = matchingActive.some((r) => r.startsWith('add ') || r.includes('create'));
                    } else if (requiredAction === 'can_edit') {
                        allowed = matchingActive.some((r) => r.startsWith('edit ') || r.includes('update'));
                    } else if (requiredAction === 'can_delete') {
                        allowed = matchingActive.some((r) => r.startsWith('delete ') || r.includes('remove'));
                    }
                }
            }

            if (!allowed) {
                return res.status(403).json({
                    error: `Access Denied: Missing ${requiredAction} permission for module '${requiredModule}'`,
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