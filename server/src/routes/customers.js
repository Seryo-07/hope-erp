const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');
const checkPermission = require('../middleware/checkPermission');

const ALLOWED_PAYTERMS = ['COD', '30D', '45D'];

const normalizeCustNo = (rawId) =>
    String(rawId || '')
        .trim()
        .replace(/[^A-Za-z0-9]/g, '')
        .toUpperCase();

const normalizePayTerm = (rawTerm) => {
    const cleaned = String(rawTerm || '').trim().toUpperCase().replace(/\s+/g, '');
    if (cleaned === 'NET30' || cleaned === '30' || cleaned === '30D') return '30D';
    if (cleaned === 'NET45' || cleaned === '45' || cleaned === '45D') return '45D';
    if (cleaned === 'COD') return 'COD';
    return null;
};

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

const toCustomerDto = (row) => {
    const isDeleted = Boolean(row.is_deleted);
    return {
        id: row.custno,
        custno: row.custno,
        name: row.custname || '',
        custname: row.custname || '',
        address: row.address || '',
        pay_terms: row.payterm || 'COD',
        payterm: row.payterm || 'COD',
        is_deleted: isDeleted,
        status: isDeleted ? 'Inactive' : 'Active',
        stamp: row.stamp || ''
    };
};

const mapCustomerDbError = (err, fallbackMessage) => {
    const message = err?.message || fallbackMessage;
    const lower = message.toLowerCase();
    const code = err?.code || '';

    if (
        lower.includes('active related record') ||
        lower.includes('related record') ||
        lower.includes('sales') ||
        code === '23503'
    ) {
        return {
            status: 409,
            error: 'Cannot deactivate customer because active related records exist.'
        };
    }

    if (code === '23505') {
        return { status: 409, error: 'Customer number already exists.' };
    }

    if (code === '22P02' || code === '23514' || lower.includes('pay_ck') || lower.includes('value too long')) {
        return { status: 400, error: message };
    }

    return { status: 500, error: message };
};

// GET /api/customers
router.get('/', checkPermission('Customer', 'can_view'), async (req, res) => {
    try {
        const { status = 'All', search = '' } = req.query;
        const normalizedStatus = String(status).trim().toLowerCase();
        const q = String(search).trim().toLowerCase();

        let query = supabase
            .from('customer')
            .select('custno, custname, address, payterm, is_deleted, stamp')
            .order('custno', { ascending: true });

        if (normalizedStatus === 'active') {
            query = query.eq('is_deleted', false);
        } else if (normalizedStatus === 'inactive') {
            query = query.eq('is_deleted', true);
        }

        const { data, error } = await query;
        if (error) {
            const mapped = mapCustomerDbError(error, 'Failed to fetch customers.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        let rows = (data || []).map(toCustomerDto);
        if (q) {
            rows = rows.filter(
                (c) =>
                    c.id.toLowerCase().includes(q) ||
                    c.name.toLowerCase().includes(q) ||
                    c.address.toLowerCase().includes(q) ||
                    c.pay_terms.toLowerCase().includes(q)
            );
        }

        return res.json(rows);
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while fetching customers.' });
    }
});

// POST /api/customers
router.post('/', checkPermission('Customer', 'can_edit'), async (req, res) => {
    try {
        const rawId = req.body.id ?? req.body.custno;
        const rawName = req.body.name ?? req.body.custname;
        const rawAddress = req.body.address;
        const rawPayTerm = req.body.pay_terms ?? req.body.payterm;

        const custno = normalizeCustNo(rawId);
        const custname = String(rawName || '').trim();
        const address = String(rawAddress || '').trim();
        const payterm = normalizePayTerm(rawPayTerm);

        if (!custno || custno.length > 5) {
            return res.status(400).json({ error: 'Customer No is required and must be at most 5 characters (e.g. C0001).' });
        }
        if (!custname || custname.length > 20) {
            return res.status(400).json({ error: 'Customer Name is required and must be at most 20 characters.' });
        }
        if (!address || address.length > 50) {
            return res.status(400).json({ error: 'Address is required and must be at most 50 characters.' });
        }
        if (!payterm || !ALLOWED_PAYTERMS.includes(payterm)) {
            return res.status(400).json({ error: 'Invalid pay term. Allowed values are COD, 30D, or 45D.' });
        }

        const requestedInactive =
            req.body.is_deleted === true || String(req.body.status || '').trim().toLowerCase() === 'inactive';
        const stamp = formatStamp('CREATED', req.user, req.body.stamp);

        const { data, error } = await supabase
            .from('customer')
            .insert([
                {
                    custno,
                    custname,
                    address,
                    payterm,
                    is_deleted: requestedInactive,
                    stamp
                }
            ])
            .select('custno, custname, address, payterm, is_deleted, stamp')
            .single();

        if (error) {
            const mapped = mapCustomerDbError(error, 'Failed to create customer.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.status(201).json(toCustomerDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while creating customer.' });
    }
});

// PUT /api/customers/:id
router.put('/:id', checkPermission('Customer', 'can_edit'), async (req, res) => {
    try {
        const custno = normalizeCustNo(req.params.id);
        const rawName = req.body.name ?? req.body.custname;
        const rawAddress = req.body.address;
        const rawPayTerm = req.body.pay_terms ?? req.body.payterm;

        const custname = String(rawName || '').trim();
        const address = String(rawAddress || '').trim();
        const payterm = normalizePayTerm(rawPayTerm);

        if (!custno || custno.length > 5) {
            return res.status(400).json({ error: 'Invalid customer number.' });
        }
        if (!custname || custname.length > 20) {
            return res.status(400).json({ error: 'Customer Name is required and must be at most 20 characters.' });
        }
        if (!address || address.length > 50) {
            return res.status(400).json({ error: 'Address is required and must be at most 50 characters.' });
        }
        if (!payterm || !ALLOWED_PAYTERMS.includes(payterm)) {
            return res.status(400).json({ error: 'Invalid pay term. Allowed values are COD, 30D, or 45D.' });
        }

        const updatePayload = {
            custname,
            address,
            payterm,
            stamp: formatStamp('EDITED', req.user, req.body.stamp)
        };

        if (typeof req.body.is_deleted === 'boolean') {
            updatePayload.is_deleted = req.body.is_deleted;
        } else if (typeof req.body.status === 'string' && req.body.status.trim()) {
            updatePayload.is_deleted = req.body.status.trim().toLowerCase() === 'inactive';
        }

        const { data, error } = await supabase
            .from('customer')
            .update(updatePayload)
            .eq('custno', custno)
            .select('custno, custname, address, payterm, is_deleted, stamp')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: `Customer '${custno}' not found.` });
            }
            const mapped = mapCustomerDbError(error, 'Failed to update customer.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.json(toCustomerDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while updating customer.' });
    }
});

// PATCH /api/customers/:id/deactivate
router.patch('/:id/deactivate', checkPermission('Customer', 'can_edit'), async (req, res) => {
    try {
        const custno = normalizeCustNo(req.params.id);
        if (!custno || custno.length > 5) {
            return res.status(400).json({ error: 'Invalid customer number.' });
        }

        const { data, error } = await supabase
            .from('customer')
            .update({
                is_deleted: true,
                stamp: formatStamp('DELETED', req.user, req.body?.stamp)
            })
            .eq('custno', custno)
            .select('custno, custname, address, payterm, is_deleted, stamp')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: `Customer '${custno}' not found.` });
            }
            const mapped = mapCustomerDbError(error, 'Failed to deactivate customer.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.json(toCustomerDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while deactivating customer.' });
    }
});

// PATCH /api/customers/:id/restore
router.patch('/:id/restore', checkPermission('Customer', 'can_edit'), async (req, res) => {
    try {
        const custno = normalizeCustNo(req.params.id);
        if (!custno || custno.length > 5) {
            return res.status(400).json({ error: 'Invalid customer number.' });
        }

        const { data, error } = await supabase
            .from('customer')
            .update({
                is_deleted: false,
                stamp: formatStamp('RESTORED', req.user, req.body?.stamp)
            })
            .eq('custno', custno)
            .select('custno, custname, address, payterm, is_deleted, stamp')
            .single();

        if (error) {
            if (error.code === 'PGRST116') {
                return res.status(404).json({ error: `Customer '${custno}' not found.` });
            }
            const mapped = mapCustomerDbError(error, 'Failed to restore customer.');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.json(toCustomerDto(data));
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error while restoring customer.' });
    }
});

module.exports = router;