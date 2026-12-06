const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');

const normalizeGender = (val) => {
    const clean = String(val || '').trim().toUpperCase();
    if (clean === 'M' || clean === 'MALE') return 'M';
    if (clean === 'F' || clean === 'FEMALE') return 'F';
    return clean ? clean.slice(0, 1) : null;
};

const normalizeEmployee = (emp) => {
    const fullName = `${emp.firstname || ''} ${emp.lastname || ''}`.trim();
    const hasSepDate = Boolean(emp.sepdate && String(emp.sepdate).trim() !== '');
    const derivedStatus = hasSepDate ? 'Inactive' : 'Active';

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
        is_deleted: Boolean(emp.is_deleted),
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
    const birthdate = req.body?.birthdate ? String(req.body.birthdate).trim() : null;
    const hiredate = req.body?.hiredate ? String(req.body.hiredate).trim() : null;
    const sepdate = req.body?.sepdate ? String(req.body.sepdate).trim() : null;

    if (!empno || empno.length > 20) {
        return res.status(400).json({ error: 'Employee No. (empno) is required and must be at most 20 characters.' });
    }
    if (!firstname || !lastname) {
        return res.status(400).json({ error: 'First name and last name are required.' });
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

        const insertPayload = {
            empno,
            firstname,
            lastname,
            gender,
            birthdate: birthdate || null,
            hiredate: hiredate || null,
            sepdate: sepdate || null,
            is_deleted: false,
        };

        const { data, error } = await supabase
            .from('employee')
            .insert([insertPayload])
            .select('*')
            .single();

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
    const birthdate = req.body?.birthdate ? String(req.body.birthdate).trim() : null;
    const hiredate = req.body?.hiredate ? String(req.body.hiredate).trim() : null;
    const sepdate = req.body?.sepdate ? String(req.body.sepdate).trim() : null;

    if (!targetEmpno) {
        return res.status(400).json({ error: 'Employee No. is required in URL.' });
    }
    if (!firstname || !lastname) {
        return res.status(400).json({ error: 'First name and last name are required.' });
    }

    try {
        const updatePayload = {
            firstname,
            lastname,
            gender,
            birthdate: birthdate || null,
            hiredate: hiredate || null,
            sepdate: sepdate || null,
        };

        const { data, error } = await supabase
            .from('employee')
            .update(updatePayload)
            .eq('empno', targetEmpno)
            .select('*')
            .single();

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
        const nextSepDate = currentRow.sepdate ? currentRow.sepdate : todayStr;

        const { data, error } = await supabase
            .from('employee')
            .update({
                sepdate: nextSepDate,
                is_deleted: true,
            })
            .eq('empno', targetEmpno)
            .select('*')
            .single();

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

    if (!targetEmpno) {
        return res.status(400).json({ error: 'Employee No. is required in URL.' });
    }

    try {
        const { data, error } = await supabase
            .from('employee')
            .update({
                sepdate: null,
                is_deleted: false,
            })
            .eq('empno', targetEmpno)
            .select('*')
            .single();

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