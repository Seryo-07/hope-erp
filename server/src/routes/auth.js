const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');

// ==========================================
// 1. AUTHENTICATION ROUTES
// ==========================================

const resolveFullName = (authUser, explicitName = '') => {
    const candidates = [
        explicitName,
        authUser?.user_metadata?.full_name,
        authUser?.user_metadata?.fullName,
        authUser?.user_metadata?.name,
        authUser?.full_name,
        authUser?.name,
    ];
    for (const val of candidates) {
        if (typeof val === 'string' && val.trim()) {
            return val.trim();
        }
    }
    if (typeof authUser?.email === 'string' && authUser.email.includes('@')) {
        return authUser.email.split('@')[0].trim();
    }
    return 'User';
};

const syncAppUser = async (authUser, explicitName = '') => {
    if (!authUser?.id || !authUser?.email) return null;
    const resolvedName = resolveFullName(authUser, explicitName);

    const { data: existing, error: lookupError } = await supabase
        .from('app_user')
        .select('*')
        .eq('id', authUser.id)
        .maybeSingle();

    if (lookupError) {
        console.error('[syncAppUser] lookup error:', lookupError.message);
    }

    if (existing) {
        const nextFullName =
            (typeof existing.full_name === 'string' && existing.full_name.trim())
                ? existing.full_name.trim()
                : resolvedName;
        if (nextFullName !== existing.full_name) {
            const { data: updated, error: updateErr } = await supabase
                .from('app_user')
                .update({ full_name: nextFullName, email: authUser.email })
                .eq('id', authUser.id)
                .select()
                .maybeSingle();
            if (!updateErr && updated) return updated;
        }
        return existing;
    }

    const { data: inserted, error: insertError } = await supabase
        .from('app_user')
        .insert([
            {
                id: authUser.id,
                email: authUser.email,
                full_name: resolvedName,
                role: 'USER',
                status: 'Pending',
            },
        ])
        .select()
        .maybeSingle();

    if (insertError) {
        console.error('[syncAppUser] insert error:', insertError.message);
        return null;
    }

    return inserted;
};

// Login Route (With Demo Accounts Bypass)
router.post('/login', async (req, res) => {
    const { email, password } = req.body;

    // Demo Accounts Bypass Logic
    const demoAccounts = [
        'superadmin@hope.com',
        'ceo@hope.com',
        'admin@hope.com',
        'manager@hope.com'
    ];

    if (email && demoAccounts.includes(email.toLowerCase().trim())) {
        const isSuperadmin = email.toLowerCase().includes('superadmin') || email.toLowerCase().includes('ceo');
        const role = isSuperadmin ? 'Superadmin' : 'Admin';

        return res.status(200).json({
            message: 'Demo login successful',
            session: {
                access_token: 'demo-fake-jwt-token',
                user: {
                    id: 'demo-user-id',
                    email: email,
                    role: role,
                    full_name: isSuperadmin ? 'Demo Superadmin' : 'Demo Admin'
                }
            },
            user: {
                email: email,
                role: role,
                full_name: isSuperadmin ? 'Demo Superadmin' : 'Demo Admin'
            }
        });
    }

    // Real Supabase Auth Logic
    try {
        const { data, error } = await supabase.auth.signInWithPassword({
            email,
            password,
        });

        if (error) return res.status(400).json({ error: error.message });

        const syncedUser = await syncAppUser(data.user);
        const enrichedUser = {
            ...data.user,
            full_name: syncedUser?.full_name || resolveFullName(data.user),
            role: syncedUser?.role || data.user?.user_metadata?.role || 'USER',
            status: syncedUser?.status || data.user?.user_metadata?.status || 'Pending',
        };

        return res.status(200).json({ message: 'Login successful', session: data.session, user: enrichedUser });
    } catch (err) {
        return res.status(500).json({ error: 'Server error during login' });
    }
});

// Register Route
router.post('/register', async (req, res) => {
    const fullName = typeof req.body?.full_name === 'string' ? req.body.full_name.trim() : '';
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';
    const password = typeof req.body?.password === 'string' ? req.body.password : '';

    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required.' });
    }

    try {
        const emailRedirectTo =
            process.env.EMAIL_REDIRECT_URL || 'http://localhost:5173';

        const { data, error } = await supabase.auth.signUp({
            email,
            password,
            options: {
                data: { full_name: fullName },
                emailRedirectTo,
            },
        });

        if (error) {
            console.error('[register] supabase error:', error.message);
            return res.status(400).json({ error: error.message });
        }

        const syncedUser = await syncAppUser(data.user, fullName);
        const enrichedUser = data.user
            ? {
                  ...data.user,
                  full_name: syncedUser?.full_name || fullName || resolveFullName(data.user),
                  role: syncedUser?.role || 'USER',
                  status: syncedUser?.status || 'Pending',
              }
            : null;

        return res.status(200).json({
            message: 'Registration successful! Please check your email to confirm your account.',
            user: enrichedUser
        });
    } catch (err) {
        console.error('[register] unexpected error:', err);
        return res.status(500).json({ error: 'Server error during registration' });
    }
});

// Request Password Reset Link
router.post('/forgot-password', async (req, res) => {
    const email = typeof req.body?.email === 'string' ? req.body.email.trim() : '';

    if (!email) {
        return res.status(400).json({ error: 'Email is required.' });
    }

    try {
        const redirectTo =
            process.env.PASSWORD_RESET_REDIRECT_URL || 'http://localhost:5173/reset-password';

        const { error } = await supabase.auth.resetPasswordForEmail(email, {
            redirectTo,
        });

        if (error) {
            console.error('[forgot-password] supabase error:', error.message);
            return res.status(400).json({ error: error.message });
        }

        return res.status(200).json({
            message: 'Password reset link sent to your email.',
        });
    } catch (err) {
        console.error('[forgot-password] unexpected error:', err);
        return res.status(500).json({ error: 'Server error requesting password reset' });
    }
});

// Update Password with New Password
router.post('/reset-password', async (req, res) => {
    const { new_password, access_token, refresh_token } = req.body;

    try {
        if (access_token) {
            await supabase.auth.setSession({
                access_token,
                refresh_token: refresh_token || '',
            });
        }

        const { data, error } = await supabase.auth.updateUser({
            password: new_password
        });

        if (error) return res.status(400).json({ error: error.message });

        return res.status(200).json({
            message: 'Password has been reset successfully! You can now log in.',
            user: data.user
        });
    } catch (err) {
        return res.status(500).json({ error: 'Server error updating password' });
    }
});

// ==========================================
// 2. USER MANAGEMENT ROUTES (FOR SUPERADMIN UI)
// ==========================================

// Get All Users (Para sa Superadmin User Management Table)
router.get('/users', async (req, res) => {
    try {
        const { data, error } = await supabase
            .from('app_user')
            .select('*')
            .order('full_name', { ascending: true });

        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json(data);
    } catch (err) {
        return res.status(500).json({ error: 'Server error fetching users' });
    }
});

// Approve User ('Pending' -> 'Active')
router.patch('/users/:id/approve', async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .from('app_user')
            .update({ status: 'Active' })
            .eq('id', id)
            .select();

        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ message: 'User approved successfully', user: data[0] });
    } catch (err) {
        return res.status(500).json({ error: 'Server error approving user' });
    }
});

// Block User ('Active' -> 'Blocked')
router.patch('/users/:id/block', async (req, res) => {
    const { id } = req.params;
    try {
        const { data, error } = await supabase
            .from('app_user')
            .update({ status: 'Blocked' })
            .eq('id', id)
            .select();

        if (error) return res.status(400).json({ error: error.message });
        return res.status(200).json({ message: 'User blocked successfully', user: data[0] });
    } catch (err) {
        return res.status(500).json({ error: 'Server error blocking user' });
    }
});

// Create New User (Admin / Superadmin User Management)
router.post('/users', async (req, res) => {
    const { first_name, last_name, email, role, status } = req.body || {};
    const cleanFirst = String(first_name || '').trim();
    const cleanLast = String(last_name || '').trim();
    const cleanEmail = String(email || '').trim().toLowerCase();
    const fullName = [cleanFirst, cleanLast].filter(Boolean).join(' ').trim() || (cleanEmail ? cleanEmail.split('@')[0] : 'User');
    const nextRole = String(role || 'User').trim() || 'User';
    const nextStatus = String(status || 'Active').trim() || 'Active';

    if (!cleanEmail) {
        return res.status(400).json({ error: 'Email is required' });
    }

    try {
        const newId = crypto.randomUUID();
        const { data, error } = await supabase
            .from('app_user')
            .insert([
                {
                    id: newId,
                    email: cleanEmail,
                    full_name: fullName,
                    role: nextRole,
                    status: nextStatus,
                    rights: {},
                },
            ])
            .select()
            .single();

        if (error) {
            return res.status(400).json({ error: error.message });
        }

        return res.status(201).json({
            message: 'User created successfully',
            user: data,
        });
    } catch (err) {
        return res.status(500).json({ error: 'Server error creating user' });
    }
});

// Update Full User Details (First Name, Last Name, Email, Role, Status)
router.put('/users/:id', async (req, res) => {
    const { id } = req.params;
    const { first_name, last_name, role, status, email } = req.body;

    try {
        const full_name = `${first_name || ''} ${last_name || ''}`.trim();

        const { data, error } = await supabase
            .from('app_user')
            .update({
                full_name: full_name,
                role: role,
                status: status,
                email: email
            })
            .eq('id', id)
            .select();

        if (error) return res.status(400).json({ error: error.message });

        return res.status(200).json({
            message: 'User details updated successfully',
            user: data[0]
        });
    } catch (err) {
        return res.status(500).json({ error: 'Server error updating user details' });
    }
});

// Update User Rights (ManageRightsModal)
router.put('/users/:id/rights', async (req, res) => {
    const { id } = req.params;
    const { rights } = req.body;
    const normalizedRights = rights && typeof rights === 'object' ? rights : {};

    try {
        const { data, error } = await supabase
            .from('app_user')
            .update({ rights: normalizedRights })
            .eq('id', id)
            .select();

        if (error) return res.status(400).json({ error: error.message });

        const { data: modulesList, error: modErr } = await supabase
            .from('module')
            .select('id, name');

        if (!modErr && Array.isArray(modulesList) && modulesList.length > 0) {
            const norm = (s) => String(s || '').trim().toLowerCase();
            const activeRights = Object.entries(normalizedRights)
                .filter(([, val]) => Boolean(val))
                .map(([key]) => norm(key));

            const permRows = modulesList.map((mod) => {
                const modKey = norm(mod.name).replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '');
                const matched = activeRights.filter((rightName) => {
                    if (modKey.includes('customer') && rightName.includes('customer')) return true;
                    if (modKey.includes('product') && (rightName.includes('product') || rightName.includes('price'))) return true;
                    if (modKey.includes('department') && rightName.includes('department')) return true;
                    if (modKey.includes('job_history') && rightName.includes('job history')) return true;
                    if (modKey.includes('job') && !modKey.includes('history') && rightName.includes('job') && !rightName.includes('history')) return true;
                    if (modKey.includes('employee') && !modKey.includes('history') && rightName.includes('employee') && !rightName.includes('history')) return true;
                    if ((modKey === 'hr' || modKey === 'human_resources') && (rightName.includes('job') || rightName.includes('department') || rightName.includes('employee'))) return true;
                    if (modKey.includes('sale') && rightName.includes('sale')) return true;
                    if (modKey.includes('report') && ['top customers', 'product master list', 'top products', 'active employees', 'all employees', 'employee job history', 'top sales'].includes(rightName)) return true;
                    return false;
                });

                const canView = matched.length > 0;
                const canSearch = matched.length > 0;
                const canCreate = matched.some((r) => r.startsWith('add ') || r.includes('create'));
                const canEdit = matched.some((r) => r.startsWith('edit ') || r.includes('update'));
                const canDelete = matched.some((r) => r.startsWith('delete ') || r.includes('remove'));

                return {
                    user_id: id,
                    module_id: mod.id,
                    can_view: canView,
                    can_search: canSearch,
                    can_create: canCreate,
                    can_edit: canEdit,
                    can_delete: canDelete,
                    status: canView || canSearch || canCreate || canEdit || canDelete ? 'active' : 'revoked',
                };
            });

            if (permRows.length > 0) {
                await supabase
                    .from('user_permission')
                    .upsert(permRows, { onConflict: 'user_id,module_id' });
            }
        }

        return res.status(200).json({
            message: 'User rights updated successfully',
            user: data?.[0] || null,
            rights: data?.[0]?.rights ?? normalizedRights
        });
    } catch (err) {
        return res.status(500).json({ error: 'Server error updating user rights' });
    }
});

module.exports = router;