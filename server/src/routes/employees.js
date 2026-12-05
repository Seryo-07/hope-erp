const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');

// GET /api/employees?search=...&status=All|Active|Inactive&includeDeleted=false
router.get('/', async (req, res) => {
    const search = typeof req.query?.search === 'string' ? req.query.search.trim().toLowerCase() : '';
    const status = typeof req.query?.status === 'string' ? req.query.status.trim() : 'All';
    const includeDeleted = req.query?.includeDeleted === 'true';

    try {
        let query = supabase.from('employee').select('*');

        if (!includeDeleted) {
            query = query.eq('is_deleted', false);
        }

        const { data, error } = await query.order('empno', { ascending: true });

        if (error) {
            console.error('[employees GET] supabase error:', error.message);
            return res.status(400).json({ error: error.message });
        }

        const rows = Array.isArray(data) ? data : [];

        const normalized = rows
            .map((emp) => {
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
            })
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

module.exports = router;