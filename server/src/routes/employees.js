const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');

const normalizeGender = (val) => {
    const clean = String(val || '').trim().toUpperCase();
    if (clean === 'M' || clean === 'MALE') return 'M';
    if (clean === 'F' || clean === 'FEMALE') return 'F';
    return clean ? clean.slice(0, 1) : null;
};

const normalizeDateOnly = (val) => {
    if (!val) return null;
    const str = String(val).trim();
    if (!str) return null;
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
        return str.slice(0, 10);
    }
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toISOString().slice(0, 10);
    }
    return str;
};

const validateEmployeeDates = ({ birthdate, hiredate, sepdate }) => {
    const b = normalizeDateOnly(birthdate);
    const h = normalizeDateOnly(hiredate);
    const s = normalizeDateOnly(sepdate);

    if (b && h && h < b) {
        return 'Hire date cannot be earlier than birth date.';
    }
    if (b && s && s < b) {
        return 'Separation date cannot be earlier than birth date.';
    }
    if (h && s && s < h) {
        return 'Separation date cannot be earlier than hire date.';
    }
    return null;
};

const formatStamp = (action, actorName) => {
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

const isStampColumnMissing = (error) => {
    const msg = String(error?.message || '').toLowerCase();
    return msg.includes('stamp') && (msg.includes('column') || msg.includes('schema cache'));
};

const updateEmployeeWithOptionalStamp = async (eqColumn, eqValue, payload, stampValue) => {
    const withStamp = stampValue ? { ...payload, stamp: stampValue } : payload;

    let { data, error } = await supabase
        .from('employee')
        .update(withStamp)
        .eq(eqColumn, eqValue)
        .select('*')
        .single();

    if (error && stampValue && isStampColumnMissing(error)) {
        ({ data, error } = await supabase
            .from('employee')
            .update(payload)
            .eq(eqColumn, eqValue)
            .select('*')
            .single());
    }

    return { data, error };
};

const normalizeEmployee = (emp) => {
    const fullName = `${emp.firstname || ''} ${emp.lastname || ''}`.trim();
    const hasSepDate = Boolean(emp.sepdate && String(emp.sepdate).trim() !== '');
    const isDeleted = Boolean(emp.is_deleted);
    const derivedStatus = isDeleted || hasSepDate ? 'Inactive' : 'Active';

    return {
        id: emp.empno,
        empno: emp.empno || '',
        employee_code: emp.empno || '',
        firstname: emp.firstname || '',
        lastname: emp.lastname || '',
        full_name: fullName,
        gender: emp.gender || '',
        birthdate: emp.birthdate || '',
        hiredate: emp.hiredate || '',
        sepdate: emp.sepdate || '',
        is_deleted: isDeleted,
        status: derivedStatus,
        stamp: emp.stamp || '',
    };
};

// GET /api/employees?search=...&status=All|Active|Inactive&includeDeleted=false
router.get('/', async (req, res) => {
    const search = typeof req.query?.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const status = typeof req.query?.status === 'string' ? req.query.status.trim() : 'All';
    const includeDeleted = req.query?.includeDeleted === 'true';

    try {
        let query = supabase.from('employee').select('*');

        if (!includeDeleted && status.toLowerCase() === 'active') {
            query = query.eq('is_deleted', false);
        }

        const { data, error } = await query.order('empno', { ascending: true });

        if (error) {
            console.error('[employees GET] supabase error:', error.message);
            return res.status(400).json({ error: error.message });
        }

        const rows = Array.isArray(data) ? data : [];

        const normalized = rows
            .map(normalizeEmployee)
            .filter((emp) => {
                const matchesStatus =
                    !status ||
                    status.toLowerCase() === 'all' ||
                    String(emp.status).toLowerCase() === status.toLowerCase();

                if (!matchesStatus) return false;
                if (!search) return true;

                return (
                    String(emp.empno).toLowerCase().includes(search) ||
                    String(emp.full_name).toLowerCase().includes(search) ||
                    String(emp.gender).toLowerCase().includes(search) ||
                    String(emp.hiredate).toLowerCase().includes(search) ||
                    String(emp.sepdate).toLowerCase().includes(search) ||
                    String(emp.status).toLowerCase().includes(search)
                );
            });

        return res.status(200).json(normalized);
    } catch (err) {
        console.error('[employees GET] unexpected error:', err);
        return res.status(500).json({ error: 'Server error while loading employees.' });
    }
});

// POST /api/employees — Create new employee
router.post('/', async (req, res) => {
    const empno = typeof req.body?.empno === 'string' ? req.body.empno.trim().toUpperCase() : '';
    const firstname = typeof req.body?.firstname === 'string' ? req.body.firstname.trim() : '';
    const lastname = typeof req.body?.lastname === 'string' ? req.body.lastname.trim() : '';
    const gender = normalizeGender(req.body?.gender);
    const birthdate = normalizeDateOnly(req.body?.birthdate);
    const hiredate = normalizeDateOnly(req.body?.hiredate);
    const sepdate = normalizeDateOnly(req.body?.sepdate);
    const actorName = req.body?.actor_name || req.headers['x-user-name'] || 'system';

    if (!empno || empno.length > 20) {
        return res.status(400).json({ error: 'Employee No. (empno) is required and must be at most 20 characters.' });
    }
    if (!firstname || !lastname) {
        return res.status(400).json({ error: 'First name and last name are required.' });
    }

    const dateError = validateEmployeeDates({ birthdate, hiredate, sepdate });
    if (dateError) {
        return res.status(400).json({ error: dateError });
    }

    try {
        const { data: existing, error: checkError } = await supabase
            .from('employee')
            .select('empno')
            .eq('empno', empno)
            .maybeSingle();

        if (checkError) {
            console.error('[employees POST] check error:', checkError.message);
            return res.status(400).json({ error: checkError.message });
        }
        if (existing) {
            return res.status(409).json({ error: `Employee No. "${empno}" already exists.` });
        }

        const stamp = formatStamp('CREATED', actorName);
        const basePayload = {
            empno,
            firstname,
            lastname,
            gender,
            birthdate,
            hiredate,
            sepdate,
            is_deleted: Boolean(sepdate),
        };

        let { data, error } = await supabase
            .from('employee')
            .insert([{ ...basePayload, stamp }])
            .select('*')
            .single();

        if (error && isStampColumnMissing(error)) {
            ({ data, error } = await supabase
                .from('employee')
                .insert([basePayload])
                .select('*')
                .single());
        }

        if (error) {
            console.error('[employees POST] insert error:', error.message);
            return res.status(400).json({ error: error.message });
        }

        return res.status(201).json(normalizeEmployee(data));
    } catch (err) {
        console.error('[employees POST] unexpected error:', err);
        return res.status(500).json({ error: 'Server error while creating employee.' });
    }
});

// PUT /api/employees/:empno — Update existing employee
router.put('/:empno', async (req, res) => {
    const targetEmpno = String(req.params?.empno || '').trim();
    const firstname = typeof req.body?.firstname === 'string' ? req.body.firstname.trim() : '';
    const lastname = typeof req.body?.lastname === 'string' ? req.body.lastname.trim() : '';
    const gender = normalizeGender(req.body?.gender);
    const birthdate = normalizeDateOnly(req.body?.birthdate);
    const hiredate = normalizeDateOnly(req.body?.hiredate);
    const sepdate = normalizeDateOnly(req.body?.sepdate);
    const actorName = req.body?.actor_name || req.headers['x-user-name'] || 'system';

    if (!targetEmpno) {
        return res.status(400).json({ error: 'Employee No. is required in URL.' });
    }
    if (!firstname || !lastname) {
        return res.status(400).json({ error: 'First name and last name are required.' });
    }

    const dateError = validateEmployeeDates({ birthdate, hiredate, sepdate });
    if (dateError) {
        return res.status(400).json({ error: dateError });
    }

    try {
        const updatePayload = {
            firstname,
            lastname,
            gender,
            birthdate,
            hiredate,
            sepdate,
            is_deleted: Boolean(sepdate),
        };
        const stamp = formatStamp('EDITED', actorName);

        const { data, error } = await updateEmployeeWithOptionalStamp(
            'empno',
            targetEmpno,
            updatePayload,
            stamp
        );

        if (error) {
            console.error('[employees PUT] update error:', error.message);
            return res.status(400).json({ error: error.message });
        }

        return res.status(200).json(normalizeEmployee(data));
    } catch (err) {
        console.error('[employees PUT] unexpected error:', err);
        return res.status(500).json({ error: 'Server error while updating employee.' });
    }
});

// PATCH /api/employees/:empno/deactivate — Set sepdate & is_deleted so status becomes Inactive
router.patch('/:empno/deactivate', async (req, res) => {
    const targetEmpno = String(req.params?.empno || '').trim();
    const actorName = req.body?.actor_name || req.headers['x-user-name'] || 'system';

    if (!targetEmpno) {
        return res.status(400).json({ error: 'Employee No. is required in URL.' });
    }

    try {
        const { data: currentRow, error: fetchError } = await supabase
            .from('employee')
            .select('*')
            .eq('empno', targetEmpno)
            .single();

        if (fetchError || !currentRow) {
            return res.status(404).json({ error: 'Employee not found.' });
        }

        const todayStr = new Date().toISOString().slice(0, 10);
        const existingSep = normalizeDateOnly(currentRow.sepdate);
        const nextSepDate = existingSep || todayStr;

        const hireDateNormalized = normalizeDateOnly(currentRow.hiredate);
        if (hireDateNormalized && nextSepDate < hireDateNormalized) {
            return res.status(400).json({ error: 'Separation date cannot be earlier than hire date.' });
        }

        const stamp = formatStamp('DEACTIVATED', actorName);
        const { data, error } = await updateEmployeeWithOptionalStamp(
            'empno',
            targetEmpno,
            {
                sepdate: nextSepDate,
                is_deleted: true,
            },
            stamp
        );

        if (error) {
            console.error('[employees PATCH deactivate] error:', error.message);
            return res.status(400).json({ error: error.message });
        }

        return res.status(200).json(normalizeEmployee(data));
    } catch (err) {
        console.error('[employees PATCH deactivate] unexpected error:', err);
        return res.status(500).json({ error: 'Server error while deactivating employee.' });
    }
});

// PATCH /api/employees/:empno/restore — Clear sepdate & is_deleted so status becomes Active
router.patch('/:empno/restore', async (req, res) => {
    const targetEmpno = String(req.params?.empno || '').trim();
    const actorName = req.body?.actor_name || req.headers['x-user-name'] || 'system';

    if (!targetEmpno) {
        return res.status(400).json({ error: 'Employee No. is required in URL.' });
    }

    try {
        const stamp = formatStamp('RESTORED', actorName);
        const { data, error } = await updateEmployeeWithOptionalStamp(
            'empno',
            targetEmpno,
            {
                sepdate: null,
                is_deleted: false,
            },
            stamp
        );

        if (error) {
            console.error('[employees PATCH restore] error:', error.message);
            return res.status(400).json({ error: error.message });
        }

        return res.status(200).json(normalizeEmployee(data));
    } catch (err) {
        console.error('[employees PATCH restore] unexpected error:', err);
        return res.status(500).json({ error: 'Server error while restoring employee.' });
    }
});

module.exports = router;