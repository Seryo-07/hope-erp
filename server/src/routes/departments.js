const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');
const checkPermission = require('../middleware/checkPermission');

const MODULE_NAME = 'Department';

const normalizeDeptCode = (rawCode) =>
    String(rawCode || '')
        .trim()
        .replace(/[^A-Za-z0-9_-]/g, '')
        .toUpperCase();

const formatStamp = (action, user, providedStamp) => {
    if (providedStamp && String(providedStamp).trim()) {
        return String(providedStamp).trim();
    }

    const actor = (user?.full_name || user?.empno || user?.role || 'user')
        .toString()
        .trim()
        .split(/\s+/)[0]
        .toLowerCase();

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

const toDepartmentDto = (row) => {
    const isDeleted = Boolean(row.is_deleted);
    return {
        id: row.deptcode,
        deptcode: row.deptcode,
        name: row.deptname || '',
        deptname: row.deptname || '',
        is_deleted: isDeleted,
        status: isDeleted ? 'Inactive' : 'Active',
        stamp: row.stamp || '',
    };
};

const mapDepartmentDbError = (err, fallbackMessage) => {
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
            error: 'Cannot deactivate department because active related records exist.',
        };
    }

    if (code === '23505') {
        return { status: 409, error: 'Department code already exists.' };
    }

    if (code === '22P02' || code === '23514' || lower.includes('value too long')) {
        return { status: 400, error: message };
    }

    return { status: 500, error: message };
};

// GET /api/departments
router.get('/', checkPermission(MODULE_NAME, 'can_view'), async (req, res) => {
    try {
        const { status = 'All', search = '' } = req.query;
        const normalizedStatus = String(status).trim().toLowerCase();
        const q = String(search).trim().toLowerCase();

        let query = supabase
            .from('department')
            .select('deptcode, deptname, is_deleted, stamp')
            .order('deptcode', { ascending: true });

        if (normalizedStatus === 'active') {
            query = query.eq('is_deleted', false);
        } else if (normalizedStatus === 'inactive') {
            query = query.eq('is_deleted', true);
        }

        const { data, error } = await query;
        if (error) {
            const mapped = mapDepartmentDbError(error, 'Failed to fetch departments.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        let rows = (data || []).map(toDepartmentDto);
        if (q) {
            rows = rows.filter(
                (d) =>
                    d.id.toLowerCase().includes(q) ||
                    d.name.toLowerCase().includes(q) ||
                    d.status.toLowerCase().includes(q)
            );
        }

        return res.json(rows);
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while fetching departments.' });
    }
});

// POST /api/departments
router.post('/', checkPermission(MODULE_NAME, 'can_edit'), async (req, res) => {
    try {
        const rawCode = req.body.deptcode ?? req.body.id;
        const rawName = req.body.deptname ?? req.body.name;

        const deptcode = normalizeDeptCode(rawCode);
        const deptname = String(rawName || '').trim();

        if (!deptcode || deptcode.length > 10) {
            return res.status(400).json({ error: 'Department Code is required and must be at most 10 characters (e.g. HRD).' });
        }
        if (!deptname || deptname.length > 50) {
            return res.status(400).json({ error: 'Department Name is required and must be at most 50 characters.' });
        }

        const requestedInactive =
            req.body.is_deleted === true || String(req.body.status || '').trim().toLowerCase() === 'inactive';
        const stamp = formatStamp('CREATED', req.user, req.body.stamp);

        const { data, error } = await supabase
            .from('department')
            .insert([
                {
                    deptcode,
                    deptname,
                    is_deleted: requestedInactive,
                    stamp,
                },
            ])
            .select('deptcode, deptname, is_deleted, stamp')
            .single();

        if (error) {
            const mapped = mapDepartmentDbError(error, 'Failed to create department.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.status(201).json(toDepartmentDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while creating department.' });
    }
});

// PUT /api/departments/:id
router.put('/:id', checkPermission(MODULE_NAME, 'can_edit'), async (req, res) => {
    try {
        const deptcode = normalizeDeptCode(req.params.id);
        const rawName = req.body.deptname ?? req.body.name;
        const deptname = String(rawName || '').trim();

        if (!deptcode || deptcode.length > 10) {
            return res.status(400).json({ error: 'Invalid department code.' });
        }
        if (!deptname || deptname.length > 50) {
            return res.status(400).json({ error: 'Department Name is required and must be at most 50 characters.' });
        }

        const updatePayload = {
            deptname,
            stamp: formatStamp('EDITED', req.user, req.body.stamp),
        };

        if (typeof req.body.is_deleted === 'boolean') {
            updatePayload.is_deleted = req.body.is_deleted;
        } else if (typeof req.body.status === 'string' && req.body.status.trim()) {
            updatePayload.is_deleted = req.body.status.trim().toLowerCase() === 'inactive';
        }

        const { data, error } = await supabase
            .from('department')
            .update(updatePayload)
            .eq('deptcode', deptcode)
            .select('deptcode, deptname, is_deleted, stamp')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: `Department '${deptcode}' not found.` });
            }
            const mapped = mapDepartmentDbError(error, 'Failed to update department.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.json(toDepartmentDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while updating department.' });
    }
});

// PATCH /api/departments/:id/deactivate
router.patch('/:id/deactivate', checkPermission(MODULE_NAME, 'can_edit'), async (req, res) => {
    try {
        const deptcode = normalizeDeptCode(req.params.id);
        if (!deptcode || deptcode.length > 10) {
            return res.status(400).json({ error: 'Invalid department code.' });
        }

        const { data, error } = await supabase
            .from('department')
            .update({
                is_deleted: true,
                stamp: formatStamp('DELETED', req.user, req.body?.stamp),
            })
            .eq('deptcode', deptcode)
            .select('deptcode, deptname, is_deleted, stamp')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: `Department '${deptcode}' not found.` });
            }
            const mapped = mapDepartmentDbError(error, 'Failed to deactivate department.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.json(toDepartmentDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while deactivating department.' });
    }
});

// PATCH /api/departments/:id/restore
router.patch('/:id/restore', checkPermission(MODULE_NAME, 'can_edit'), async (req, res) => {
    try {
        const deptcode = normalizeDeptCode(req.params.id);
        if (!deptcode || deptcode.length > 10) {
            return res.status(400).json({ error: 'Invalid department code.' });
        }

        const { data, error } = await supabase
            .from('department')
            .update({
                is_deleted: false,
                stamp: formatStamp('RESTORED', req.user, req.body?.stamp),
            })
            .eq('deptcode', deptcode)
            .select('deptcode, deptname, is_deleted, stamp')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: `Department '${deptcode}' not found.` });
            }
            const mapped = mapDepartmentDbError(error, 'Failed to restore department.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.json(toDepartmentDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while restoring department.' });
    }
});

module.exports = router;