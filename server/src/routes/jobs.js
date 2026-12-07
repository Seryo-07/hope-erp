const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');
const checkPermission = require('../middleware/checkPermission');

// Palitan kung iba ang exact module name sa `public.module` (hal. 'Job' o 'Jobs')
const MODULE_NAME = 'Job';

const requireHrAdminOrPermission = (requiredAction) => {
    const permMiddleware = checkPermission(MODULE_NAME, requiredAction);
    return async (req, res, next) => {
        const userId = req.headers['x-user-id'];
        if (!userId) {
            return res.status(401).json({ error: 'Unauthorized: User ID header missing' });
        }

        const { data: appUser } = await supabase
            .from('app_user')
            .select('id, role, status, is_blocked, empno, full_name')
            .eq('id', userId)
            .single();

        const roleLower = String(appUser?.role || '').toLowerCase();
        if (appUser && (roleLower === 'superadmin' || roleLower === 'admin')) {
            req.user = appUser;
            return next();
        }

        return permMiddleware(req, res, next);
    };
};

const normalizeJobCode = (rawCode) =>
    String(rawCode || '')
        .trim()
        .replace(/[^A-Za-z0-9_-]/g, '')
        .toUpperCase();

const formatStamp = (action, user, providedStamp) => {
    if (providedStamp && String(providedStamp).trim()) {
        return String(providedStamp).trim();
    }

    const actor = 'system';

    const now = new Date();
    const yyyy = now.getFullYear();
    const mm = String(now.getMonth() + 1).padStart(2, '0');
    const dd = String(now.getDate()).padStart(2, '0');
    let hours = now.getHours();
    const minutes = String(now.getMinutes()).padStart(2, '0');
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;

    return `${action} ${actor} ${yyyy}-${mm}-${dd} ${hours}:${minutes} ${ampm}`;
};

const toJobDto = (row) => {
    const isDeleted = Boolean(row.is_deleted);
    return {
        id: row.jobcode,
        jobcode: row.jobcode,
        name: row.jobdesc || '',
        jobdesc: row.jobdesc || '',
        is_deleted: isDeleted,
        status: isDeleted ? 'Inactive' : 'Active',
        stamp: row.stamp || '',
    };
};

const mapJobDbError = (err, fallbackMessage) => {
    const message = err?.message || fallbackMessage;
    const lower = message.toLowerCase();
    const code = err?.code || '';

    if (
        lower.includes('active related record') ||
        lower.includes('related record') ||
        code === '23503'
    ) {
        return {
            status: 409,
            error: 'Cannot deactivate job because active related records exist.',
        };
    }

    if (code === '23505') {
        return { status: 409, error: 'Job code already exists.' };
    }

    if (code === '22P02' || code === '23514' || lower.includes('value too long')) {
        return { status: 400, error: message };
    }

    return { status: 500, error: message };
};

// GET /api/jobs
router.get('/', requireHrAdminOrPermission('can_view'), async (req, res) => {
    try {
        const { status = 'All', search = '' } = req.query;
        const normalizedStatus = String(status).trim().toLowerCase();
        const q = String(search).trim().toLowerCase();

        let query = supabase
            .from('job')
            .select('jobcode, jobdesc, is_deleted, stamp')
            .order('jobcode', { ascending: true });

        if (normalizedStatus === 'active') {
            query = query.eq('is_deleted', false);
        } else if (normalizedStatus === 'inactive') {
            query = query.eq('is_deleted', true);
        }

        const { data, error } = await query;
        if (error) {
            const mapped = mapJobDbError(error, 'Failed to fetch jobs.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        let rows = (data || []).map(toJobDto);
        if (q) {
            rows = rows.filter(
                (j) =>
                    j.id.toLowerCase().includes(q) ||
                    j.name.toLowerCase().includes(q) ||
                    j.status.toLowerCase().includes(q)
            );
        }

        return res.json(rows);
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while fetching jobs.' });
    }
});

// POST /api/jobs
router.post('/', requireHrAdminOrPermission('can_edit'), async (req, res) => {
    try {
        const rawCode = req.body.jobcode ?? req.body.id;
        const rawDesc = req.body.jobdesc ?? req.body.name;

        const jobcode = normalizeJobCode(rawCode);
        const jobdesc = String(rawDesc || '').trim();

        if (!jobcode || jobcode.length > 10) {
            return res.status(400).json({ error: 'Job Code is required and must be at most 10 characters (e.g. HRS).' });
        }
        if (!jobdesc || jobdesc.length > 50) {
            return res.status(400).json({ error: 'Job Description is required and must be at most 50 characters.' });
        }

        const requestedInactive =
            req.body.is_deleted === true || String(req.body.status || '').trim().toLowerCase() === 'inactive';
        const stamp = formatStamp('CREATED', req.user, req.body.stamp);

        const { data, error } = await supabase
            .from('job')
            .insert([
                {
                    jobcode,
                    jobdesc,
                    is_deleted: requestedInactive,
                    stamp,
                },
            ])
            .select('jobcode, jobdesc, is_deleted, stamp')
            .single();

        if (error) {
            const mapped = mapJobDbError(error, 'Failed to create job.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.status(201).json(toJobDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while creating job.' });
    }
});

// PUT /api/jobs/:id
router.put('/:id', requireHrAdminOrPermission('can_edit'), async (req, res) => {
    try {
        const jobcode = normalizeJobCode(req.params.id);
        const rawDesc = req.body.jobdesc ?? req.body.name;
        const jobdesc = String(rawDesc || '').trim();

        if (!jobcode || jobcode.length > 10) {
            return res.status(400).json({ error: 'Invalid job code.' });
        }
        if (!jobdesc || jobdesc.length > 50) {
            return res.status(400).json({ error: 'Job Description is required and must be at most 50 characters.' });
        }

        const updatePayload = {
            jobdesc,
            stamp: formatStamp('EDITED', req.user, req.body.stamp),
        };

        if (typeof req.body.is_deleted === 'boolean') {
            updatePayload.is_deleted = req.body.is_deleted;
        } else if (typeof req.body.status === 'string' && req.body.status.trim()) {
            updatePayload.is_deleted = req.body.status.trim().toLowerCase() === 'inactive';
        }

        const { data, error } = await supabase
            .from('job')
            .update(updatePayload)
            .eq('jobcode', jobcode)
            .select('jobcode, jobdesc, is_deleted, stamp')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: `Job '${jobcode}' not found.` });
            }
            const mapped = mapJobDbError(error, 'Failed to update job.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.json(toJobDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while updating job.' });
    }
});

// PATCH /api/jobs/:id/deactivate
router.patch('/:id/deactivate', requireHrAdminOrPermission('can_edit'), async (req, res) => {
    try {
        const jobcode = normalizeJobCode(req.params.id);
        if (!jobcode || jobcode.length > 10) {
            return res.status(400).json({ error: 'Invalid job code.' });
        }

        const { data, error } = await supabase
            .from('job')
            .update({
                is_deleted: true,
                stamp: formatStamp('DELETED', req.user, req.body?.stamp),
            })
            .eq('jobcode', jobcode)
            .select('jobcode, jobdesc, is_deleted, stamp')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: `Job '${jobcode}' not found.` });
            }
            const mapped = mapJobDbError(error, 'Failed to deactivate job.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.json(toJobDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while deactivating job.' });
    }
});

// PATCH /api/jobs/:id/restore
router.patch('/:id/restore', requireHrAdminOrPermission('can_edit'), async (req, res) => {
    try {
        const jobcode = normalizeJobCode(req.params.id);
        if (!jobcode || jobcode.length > 10) {
            return res.status(400).json({ error: 'Invalid job code.' });
        }

        const { data, error } = await supabase
            .from('job')
            .update({
                is_deleted: false,
                stamp: formatStamp('RESTORED', req.user, req.body?.stamp),
            })
            .eq('jobcode', jobcode)
            .select('jobcode, jobdesc, is_deleted, stamp')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: `Job '${jobcode}' not found.` });
            }
            const mapped = mapJobDbError(error, 'Failed to restore job.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.json(toJobDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while restoring job.' });
    }
});

module.exports = router;