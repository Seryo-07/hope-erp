const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');
const checkPermission = require('../middleware/checkPermission');

const MODULE_NAME = 'Job History';

const parseRightsHeader = (rawHeader) => {
    if (!rawHeader) return {};
    if (typeof rawHeader === 'object') return rawHeader;
    try {
        const parsed = JSON.parse(String(rawHeader));
        return parsed && typeof parsed === 'object' ? parsed : {};
    } catch (_) {
        return {};
    }
};

const hasAnyJobHistoryRight = (rights) => {
    if (!rights || typeof rights !== 'object') return false;
    const jhObj = rights.jobHistory || rights.job_history || {};
    return Boolean(
        rights['View Job History'] ||
        rights['Add Job History'] ||
        rights['Edit Job History'] ||
        rights['Delete Job History'] ||
        rights['Employee Job History'] ||
        jhObj.view ||
        jhObj.create ||
        jhObj.add ||
        jhObj.edit ||
        jhObj.delete
    );
};

const resolveUserContext = async (req) => {
    const headerRole = String(
        req.headers['x-user-role'] || req.headers['x-role'] || req.user?.role || ''
    )
        .trim()
        .toLowerCase();

    const headerEmail = String(
        req.headers['x-user-email'] || req.user?.email || ''
    )
        .trim()
        .toLowerCase();

    const userId = String(req.headers['x-user-id'] || req.user?.id || '').trim();
    let role = headerRole;
    let rights = parseRightsHeader(req.headers['x-user-rights'] || req.user?.rights);

    if (userId) {
        const { data, error } = await supabase
            .from('app_user')
            .select('role, rights')
            .eq('id', userId)
            .maybeSingle();

        if (!error && data) {
            if (data.role) role = String(data.role).trim().toLowerCase();
            if (data.rights && typeof data.rights === 'object') rights = data.rights;
        }
    } else if (headerEmail) {
        const { data, error } = await supabase
            .from('app_user')
            .select('role, rights')
            .ilike('email', headerEmail)
            .maybeSingle();

        if (!error && data) {
            if (data.role) role = String(data.role).trim().toLowerCase();
            if (data.rights && typeof data.rights === 'object') rights = data.rights;
        }
    }

    return { role, rights };
};

const guardJobHistoryRole = async (req, res, next) => {
    try {
        const { role, rights } = await resolveUserContext(req);
        req.resolvedRole = role;
        req.resolvedRights = rights;

        if (role === 'superadmin' || role === 'admin' || hasAnyJobHistoryRight(rights)) {
            return next();
        }

        return res.status(403).json({
            error: 'Forbidden: You do not have permission to view or manage job history.',
        });
    } catch (err) {
        return res.status(500).json({
            error: err.message || 'Server error validating job history access.',
        });
    }
};

const allowSuperadminOrPermission = (moduleName, action) => {
    const permMiddleware = checkPermission(moduleName, action);
    return (req, res, next) => {
        if (req.resolvedRole === 'superadmin') {
            return next();
        }
        return permMiddleware(req, res, next);
    };
};

const normalizeCode = (rawVal) =>
    String(rawVal || '')
        .trim()
        .replace(/[^A-Za-z0-9_-]/g, '')
        .toUpperCase();

const normalizeDateOnly = (val) => {
    if (!val) return '';
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
        return str.slice(0, 10);
    }
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toISOString().slice(0, 10);
    }
    return '';
};

const normalizeSalary = (val) => {
    if (val === '' || val === null || val === undefined) return null;
    const cleaned = typeof val === 'string' ? val.replace(/,/g, '').trim() : val;
    const num = Number(cleaned);
    if (!Number.isFinite(num) || num < 0) return NaN;
    return Number(num.toFixed(2));
};

const formatStamp = (action, actorName, providedStamp) => {
    if (providedStamp && String(providedStamp).trim()) {
        return String(providedStamp).trim();
    }

    const rawActor = String(actorName || 'system').trim();
    const actor = (rawActor.split(/\s+/)[0] || 'system').toLowerCase();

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

const deriveMovementType = (currentRow, previousRow) => {
    if (!previousRow) return 'Initial / Adjustment';

    const jobChanged =
        String(currentRow.jobcode || '').toUpperCase() !==
        String(previousRow.jobcode || '').toUpperCase();
    const deptChanged =
        String(currentRow.deptcode || '').toUpperCase() !==
        String(previousRow.deptcode || '').toUpperCase();
    const salaryChanged =
        Number(currentRow.salary || 0) !== Number(previousRow.salary || 0);

    const isPromotion = jobChanged || salaryChanged;
    const isTransfer = deptChanged;

    if (isPromotion && isTransfer) return 'Promotion & Transfer';
    if (isPromotion) return 'Promotion';
    if (isTransfer) return 'Transfer';
    return 'Adjustment';
};

const toJobHistoryDto = (row, previousRow = null) => {
    const isDeleted = Boolean(row.is_deleted);
    const empno = normalizeCode(row.empno);
    const jobcode = normalizeCode(row.jobcode);
    const effdate = normalizeDateOnly(row.effdate);
    const deptcode = normalizeCode(row.deptcode);
    const salary = row.salary === null || row.salary === undefined ? 0 : Number(row.salary);

    return {
        id: `${empno}__${effdate}__${jobcode}`,
        empno,
        jobcode,
        effdate,
        salary,
        deptcode,
        movement_type: deriveMovementType({ jobcode, deptcode, salary }, previousRow),
        is_deleted: isDeleted,
        status: isDeleted ? 'Inactive' : 'Active',
        stamp: row.stamp || '',
    };
};

const mapJobHistoryDbError = (err, fallbackMessage) => {
    const message = err?.message || fallbackMessage;
    const code = err?.code || '';

    if (code === '23505') {
        return {
            status: 409,
            error: 'A job history record with the same Employee No., Effective Date, and Job Code already exists.',
        };
    }
    if (code === '23503') {
        return {
            status: 400,
            error: 'Invalid reference: check if Employee No., Job Code, or Department Code exists.',
        };
    }
    if (code === '22P02' || code === '23514') {
        return { status: 400, error: message };
    }

    return { status: 500, error: message };
};

// GET /api/job-history?empno=00001&status=All|Active|Inactive&search=...
router.get(
    '/',
    guardJobHistoryRole,
    allowSuperadminOrPermission(MODULE_NAME, 'can_view'),
    async (req, res) => {
        try {
            const empnoFilter = normalizeCode(req.query?.empno);
            const statusFilter = String(req.query?.status || 'All').trim().toLowerCase();
            const search = String(req.query?.search || '').trim().toLowerCase();

            let query = supabase
                .from('jobhistory')
                .select('empno, jobcode, effdate, salary, deptcode, is_deleted, stamp')
                .order('effdate', { ascending: true })
                .order('jobcode', { ascending: true });

            if (empnoFilter) {
                query = query.eq('empno', empnoFilter);
            }
            if (statusFilter === 'active') {
                query = query.eq('is_deleted', false);
            } else if (statusFilter === 'inactive') {
                query = query.eq('is_deleted', true);
            }

            const { data, error } = await query;
            if (error) {
                const mapped = mapJobHistoryDbError(error, 'Failed to fetch job history.');
                return res.status(mapped.status).json({ error: mapped.error });
            }

            const rawRows = Array.isArray(data) ? data : [];
            const lastByEmp = new Map();

            const enriched = rawRows.map((row) => {
                const empKey = normalizeCode(row.empno);
                const prev = lastByEmp.get(empKey) || null;
                const dto = toJobHistoryDto(row, prev);
                if (!row.is_deleted) {
                    lastByEmp.set(empKey, dto);
                }
                return dto;
            });

            const filtered = enriched
                .filter((item) => {
                    if (statusFilter === 'active' && item.is_deleted) return false;
                    if (statusFilter === 'inactive' && !item.is_deleted) return false;
                    if (!search) return true;

                    return (
                        item.empno.toLowerCase().includes(search) ||
                        item.jobcode.toLowerCase().includes(search) ||
                        item.deptcode.toLowerCase().includes(search) ||
                        item.effdate.toLowerCase().includes(search) ||
                        String(item.salary).toLowerCase().includes(search) ||
                        item.movement_type.toLowerCase().includes(search) ||
                        item.status.toLowerCase().includes(search)
                    );
                })
                .sort((a, b) => {
                    if (a.effdate !== b.effdate) return b.effdate.localeCompare(a.effdate);
                    return a.jobcode.localeCompare(b.jobcode);
                });

            return res.json(filtered);
        } catch (err) {
            return res.status(500).json({ error: err.message || 'Server error while fetching job history.' });
        }
    }
);

// POST /api/job-history — Add promotion or transfer history entry
router.post(
    '/',
    guardJobHistoryRole,
    allowSuperadminOrPermission(MODULE_NAME, 'can_edit'),
    async (req, res) => {
        try {
            const empno = normalizeCode(req.body?.empno);
            const jobcode = normalizeCode(req.body?.jobcode);
            const deptcode = normalizeCode(req.body?.deptcode);
            const effdate = normalizeDateOnly(req.body?.effdate);
            const salary = normalizeSalary(req.body?.salary);
            const actorName = req.body?.actor_name || req.headers['x-user-name'] || req.user?.full_name || 'system';

            if (!empno) {
                return res.status(400).json({ error: 'Employee No. (empno) is required.' });
            }
            if (!jobcode) {
                return res.status(400).json({ error: 'Job Code (jobcode) is required.' });
            }
            if (!deptcode) {
                return res.status(400).json({ error: 'Department Code (deptcode) is required.' });
            }
            if (!effdate) {
                return res.status(400).json({ error: 'Valid Effective Date (effdate) is required.' });
            }
            if (salary === null || Number.isNaN(salary)) {
                return res.status(400).json({ error: 'Salary must be a valid non-negative number.' });
            }

            const { data: existing, error: dupError } = await supabase
                .from('jobhistory')
                .select('empno, jobcode, effdate, is_deleted')
                .eq('empno', empno)
                .eq('effdate', effdate)
                .eq('jobcode', jobcode)
                .maybeSingle();

            if (dupError) {
                const mapped = mapJobHistoryDbError(dupError, 'Failed to validate existing job history.');
                return res.status(mapped.status).json({ error: mapped.error });
            }
            if (existing) {
                return res.status(409).json({
                    error: `Job history entry already exists for ${empno} on ${effdate} (${jobcode}).`,
                });
            }

            const stamp = formatStamp('CREATED', actorName, req.body?.stamp);

            const { data, error } = await supabase
                .from('jobhistory')
                .insert([
                    {
                        empno,
                        jobcode,
                        effdate,
                        salary,
                        deptcode,
                        is_deleted: false,
                        stamp,
                    },
                ])
                .select('empno, jobcode, effdate, salary, deptcode, is_deleted, stamp')
                .single();

            if (error) {
                const mapped = mapJobHistoryDbError(error, 'Failed to create job history entry.');
                return res.status(mapped.status).json({ error: mapped.error });
            }

            return res.status(201).json(toJobHistoryDto(data));
        } catch (err) {
            return res.status(500).json({ error: err.message || 'Server error while creating job history.' });
        }
    }
);

// PUT /api/job-history — Edit promotion or transfer using composite key (empno, effdate, jobcode)
router.put(
    '/',
    guardJobHistoryRole,
    allowSuperadminOrPermission(MODULE_NAME, 'can_edit'),
    async (req, res) => {
        try {
            const targetEmpno = normalizeCode(req.body?.original_empno ?? req.body?.empno);
            const targetEffdate = normalizeDateOnly(req.body?.original_effdate ?? req.body?.effdate);
            const targetJobcode = normalizeCode(req.body?.original_jobcode ?? req.body?.jobcode);

            const nextJobcode = normalizeCode(req.body?.jobcode ?? targetJobcode);
            const nextDeptcode = normalizeCode(req.body?.deptcode);
            const nextEffdate = normalizeDateOnly(req.body?.effdate ?? targetEffdate);
            const nextSalary = normalizeSalary(req.body?.salary);
            const actorName = req.body?.actor_name || req.headers['x-user-name'] || req.user?.full_name || 'system';

            if (!targetEmpno || !targetEffdate || !targetJobcode) {
                return res.status(400).json({
                    error: 'Original empno, effdate, and jobcode are required to update a job history record.',
                });
            }
            if (!nextJobcode || !nextDeptcode || !nextEffdate) {
                return res.status(400).json({
                    error: 'Job Code, Department Code, and Effective Date are required.',
                });
            }
            if (nextSalary === null || Number.isNaN(nextSalary)) {
                return res.status(400).json({ error: 'Salary must be a valid non-negative number.' });
            }

            const stamp = formatStamp('EDITED', actorName, req.body?.stamp);

            const { data, error } = await supabase
                .from('jobhistory')
                .update({
                    jobcode: nextJobcode,
                    deptcode: nextDeptcode,
                    effdate: nextEffdate,
                    salary: nextSalary,
                    stamp,
                })
                .eq('empno', targetEmpno)
                .eq('effdate', targetEffdate)
                .eq('jobcode', targetJobcode)
                .select('empno, jobcode, effdate, salary, deptcode, is_deleted, stamp')
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    return res.status(404).json({ error: 'Job history record not found.' });
                }
                const mapped = mapJobHistoryDbError(error, 'Failed to update job history entry.');
                return res.status(mapped.status).json({ error: mapped.error });
            }

            return res.json(toJobHistoryDto(data));
        } catch (err) {
            return res.status(500).json({ error: err.message || 'Server error while updating job history.' });
        }
    }
);

// PATCH /api/job-history/deactivate — Soft-delete entry (is_deleted = true)
router.patch(
    '/deactivate',
    guardJobHistoryRole,
    allowSuperadminOrPermission(MODULE_NAME, 'can_edit'),
    async (req, res) => {
        try {
            const empno = normalizeCode(req.body?.empno);
            const effdate = normalizeDateOnly(req.body?.effdate);
            const jobcode = normalizeCode(req.body?.jobcode);
            const actorName = req.body?.actor_name || req.headers['x-user-name'] || req.user?.full_name || 'system';

            if (!empno || !effdate || !jobcode) {
                return res.status(400).json({
                    error: 'empno, effdate, and jobcode are required to deactivate a job history record.',
                });
            }

            const stamp = formatStamp('DELETED', actorName, req.body?.stamp);

            const { data, error } = await supabase
                .from('jobhistory')
                .update({
                    is_deleted: true,
                    stamp,
                })
                .eq('empno', empno)
                .eq('effdate', effdate)
                .eq('jobcode', jobcode)
                .select('empno, jobcode, effdate, salary, deptcode, is_deleted, stamp')
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    return res.status(404).json({ error: 'Job history record not found.' });
                }
                const mapped = mapJobHistoryDbError(error, 'Failed to deactivate job history entry.');
                return res.status(mapped.status).json({ error: mapped.error });
            }

            return res.json(toJobHistoryDto(data));
        } catch (err) {
            return res.status(500).json({ error: err.message || 'Server error while deactivating job history.' });
        }
    }
);

// PATCH /api/job-history/restore — Restore soft-deleted entry (is_deleted = false)
router.patch(
    '/restore',
    guardJobHistoryRole,
    allowSuperadminOrPermission(MODULE_NAME, 'can_edit'),
    async (req, res) => {
        try {
            const empno = normalizeCode(req.body?.empno);
            const effdate = normalizeDateOnly(req.body?.effdate);
            const jobcode = normalizeCode(req.body?.jobcode);
            const actorName = req.body?.actor_name || req.headers['x-user-name'] || req.user?.full_name || 'system';

            if (!empno || !effdate || !jobcode) {
                return res.status(400).json({
                    error: 'empno, effdate, and jobcode are required to restore a job history record.',
                });
            }

            const stamp = formatStamp('RESTORED', actorName, req.body?.stamp);

            const { data, error } = await supabase
                .from('jobhistory')
                .update({
                    is_deleted: false,
                    stamp,
                })
                .eq('empno', empno)
                .eq('effdate', effdate)
                .eq('jobcode', jobcode)
                .select('empno, jobcode, effdate, salary, deptcode, is_deleted, stamp')
                .single();

            if (error) {
                if (error.code === 'PGRST116') {
                    return res.status(404).json({ error: 'Job history record not found.' });
                }
                const mapped = mapJobHistoryDbError(error, 'Failed to restore job history entry.');
                return res.status(mapped.status).json({ error: mapped.error });
            }

            return res.json(toJobHistoryDto(data));
        } catch (err) {
            return res.status(500).json({ error: err.message || 'Server error while restoring job history.' });
        }
    }
);

module.exports = router;