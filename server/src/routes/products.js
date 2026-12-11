const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');
const checkPermission = require('../middleware/checkPermission');

const ALLOWED_UNITS = ['pc', 'ea', 'mtr', 'pkg', 'ltr'];

const normalizeUnit = (rawUnit) => {
    const cleaned = String(rawUnit || '').trim().toLowerCase();
    if (cleaned === 'pcs' || cleaned === 'piece' || cleaned === 'pieces') {
        return 'pc';
    }
    return ALLOWED_UNITS.includes(cleaned) ? cleaned : 'pc';
};

const formatPriceStamp = (action, user) => {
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

const toPriceHistoryDto = (row) => ({
    id: `${row.prodcode}__${row.effdate}`,
    prodcode: row.prodcode,
    effdate: row.effdate,
    effective_date: row.effdate,
    unitprice: Number(row.unitprice),
    unit_price: Number(row.unitprice),
    is_deleted: Boolean(row.is_deleted),
    status: row.is_deleted ? 'Inactive' : 'Active',
    stamp: row.stamp || ''
});

const getLatestActivePriceMap = async () => {
    const { data: prices, error: priceError } = await supabase
        .from('pricehist')
        .select('prodcode, effdate, unitprice, is_deleted, stamp')
        .order('effdate', { ascending: false });

    if (priceError) {
        return { latestPriceByProd: null, priceError };
    }

    const latestPriceByProd = new Map();
    for (const row of prices || []) {
        if (row.is_deleted) continue;
        if (!latestPriceByProd.has(row.prodcode)) {
            latestPriceByProd.set(row.prodcode, row);
        }
    }

    return { latestPriceByProd, priceError: null };
};

const isRegularUserRole = (user) => String(user?.role || '').trim().toLowerCase() === 'user';

const deactivateProductRelatedRecords = async (prodcode, stamp) => {
    const tables = ['pricehist', 'salesdetail'];
    for (const tbl of tables) {
        const { error } = await supabase
            .from(tbl)
            .update({ is_deleted: true, stamp })
            .eq('prodcode', prodcode)
            .eq('is_deleted', false);

        if (error) {
            throw error;
        }
    }
};

const isRegularUserRole = (user) => String(user?.role || '').trim().toLowerCase() === 'user';

const deactivateProductRelatedRecords = async (prodcode, stamp) => {
    const tables = ['pricehist', 'salesdetail'];
    for (const tbl of tables) {
        const { error } = await supabase
            .from(tbl)
            .update({ is_deleted: true, stamp })
            .eq('prodcode', prodcode)
            .eq('is_deleted', false);

        if (error) {
            throw error;
        }
    }
};

const mapSupabaseStatusError = (err, fallbackMessage) => {
    const message = err?.message || fallbackMessage;
    const lower = message.toLowerCase();
    const code = err?.code || '';

    if (
        lower.includes('active related record') ||
        lower.includes('related record') ||
        code === '23503'
    ) {
        return { status: 409, error: message };
    }

    if (code === '23505') {
        return { status: 409, error: message };
    }

    if (code === '22P02' || code === '23502' || code === '23514' || code === 'P0001') {
        return { status: 400, error: message };
    }

    return { status: 500, error: message };
};

// GET /api/products
router.get('/', checkPermission('Product', 'can_view'), async (req, res) => {
    try {
        const { data: products, error: prodError } = await supabase
            .from('product')
            .select('prodcode, description, unit, is_deleted, stamp')
            .order('prodcode', { ascending: true });

        if (prodError) {
            return res.status(500).json({ error: prodError.message || 'Failed to fetch products' });
        }

        const { latestPriceByProd, priceError } = await getLatestActivePriceMap();

        if (priceError) {
            return res.status(500).json({ error: priceError.message || 'Failed to fetch price history' });
        }

        const formatted = (products || []).map((p) => {
            const latest = latestPriceByProd.get(p.prodcode);
            return {
                id: p.prodcode,
                prodcode: p.prodcode,
                name: p.description,
                description: p.description,
                unit: p.unit || 'pc',
                status: p.is_deleted ? 'Inactive' : 'Active',
                is_deleted: Boolean(p.is_deleted),
                unit_price: latest ? Number(latest.unitprice) : 0,
                unitprice: latest ? Number(latest.unitprice) : 0,
                stamp: latest?.stamp || p.stamp || ''
            };
        });

        return res.status(200).json({
            products: formatted,
            data: formatted
        });
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error fetching products' });
    }
});

// POST /api/products
router.post('/', checkPermission('Product', 'can_edit'), async (req, res) => {
    try {
        const prodcode = String(req.body.prodcode ?? req.body.id ?? '').trim();
        const description = String(req.body.description ?? req.body.name ?? '').trim();
        const unit = normalizeUnit(req.body.unit);

        let isDeleted = false;
        if (typeof req.body.is_deleted === 'boolean') {
            isDeleted = req.body.is_deleted;
        } else if (typeof req.body.status === 'string') {
            isDeleted = req.body.status.trim().toLowerCase() === 'inactive';
        }

        const rawPrice = req.body.unit_price ?? req.body.unitprice;
        const hasPrice = rawPrice !== undefined && rawPrice !== null && String(rawPrice).trim() !== '';
        const priceNum = hasPrice ? Number(rawPrice) : 0;

        if (!prodcode) {
            return res.status(400).json({ error: 'Product code (prodcode / id) is required' });
        }
        if (!description) {
            return res.status(400).json({ error: 'Product name / description is required' });
        }
        if (!Number.isFinite(priceNum) || priceNum < 0) {
            return res.status(400).json({ error: 'Unit price must be a non-negative number' });
        }

        const { data: existing, error: dupError } = await supabase
            .from('product')
            .select('prodcode')
            .eq('prodcode', prodcode)
            .maybeSingle();

        if (dupError) {
            return res.status(500).json({ error: dupError.message || 'Failed to check existing product' });
        }

        if (existing) {
            return res.status(409).json({ error: `Product '${prodcode}' already exists` });
        }

        const stamp = formatPriceStamp('CREATED', req.user);

        const { data: inserted, error: insertError } = await supabase
            .from('product')
            .insert({
                prodcode,
                description,
                unit,
                is_deleted: isDeleted,
                stamp
            })
            .select('prodcode, description, unit, is_deleted, stamp')
            .single();

        if (insertError) {
            const mapped = mapSupabaseStatusError(insertError, 'Failed to create product');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        let finalPrice = 0;
        let finalStamp = inserted.stamp || '';

        if (priceNum > 0) {
            const now = new Date();
            const yyyy = now.getFullYear();
            const mm = String(now.getMonth() + 1).padStart(2, '0');
            const dd = String(now.getDate()).padStart(2, '0');
            const effdate = `${yyyy}-${mm}-${dd}`;
            const roundedPrice = Number(priceNum.toFixed(2));

            const { data: priceInserted, error: priceInsertError } = await supabase
                .from('pricehist')
                .insert({
                    prodcode: inserted.prodcode,
                    effdate,
                    unitprice: roundedPrice,
                    is_deleted: false,
                    stamp
                })
                .select('unitprice, stamp')
                .single();

            if (priceInsertError) {
                return res.status(500).json({
                    error: priceInsertError.message || 'Product created, but failed to create initial price history'
                });
            }

            finalPrice = Number(priceInserted.unitprice);
            finalStamp = priceInserted.stamp || finalStamp;
        }

        return res.status(201).json({
            message: `Product '${inserted.prodcode}' created successfully`,
            product: {
                id: inserted.prodcode,
                prodcode: inserted.prodcode,
                name: inserted.description,
                description: inserted.description,
                unit: inserted.unit || 'pc',
                status: inserted.is_deleted ? 'Inactive' : 'Active',
                is_deleted: Boolean(inserted.is_deleted),
                unit_price: finalPrice,
                unitprice: finalPrice,
                stamp: finalStamp
            }
        });
    } catch (err) {
        const mapped = mapSupabaseStatusError(err, 'Server error creating product');
        return res.status(mapped.status).json({ error: mapped.error });
    }
});

// GET /api/products/:prodcode/price-history
router.get('/:prodcode/price-history', checkPermission('Product', 'can_view'), async (req, res) => {
    try {
        const prodcode = (req.params.prodcode || '').trim();
        const statusFilter = (req.query.status || 'All').trim().toLowerCase();

        if (!prodcode) {
            return res.status(400).json({ error: 'Product code (prodcode) is required' });
        }

        const { data: product, error: prodError } = await supabase
            .from('product')
            .select('prodcode, description, unit, is_deleted')
            .eq('prodcode', prodcode)
            .single();

        if (prodError || !product) {
            return res.status(404).json({ error: `Product '${prodcode}' not found` });
        }

        let query = supabase
            .from('pricehist')
            .select('prodcode, effdate, unitprice, is_deleted, stamp')
            .eq('prodcode', prodcode)
            .order('effdate', { ascending: false });

        if (statusFilter === 'active') {
            query = query.eq('is_deleted', false);
        } else if (statusFilter === 'inactive') {
            query = query.eq('is_deleted', true);
        }

        const { data, error } = await query;

        if (error) {
            return res.status(500).json({ error: error.message || 'Failed to fetch price history' });
        }

        const history = (data || []).map(toPriceHistoryDto);

        return res.status(200).json({
            prodcode,
            count: history.length,
            priceHistory: history
        });
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error fetching price history' });
    }
});

// POST /api/products/:prodcode/price-history
router.post('/:prodcode/price-history', checkPermission('Product', 'can_edit'), async (req, res) => {
    try {
        const prodcode = (req.params.prodcode || '').trim();
        const effdate = String(req.body.effdate ?? req.body.effective_date ?? '').trim();
        const rawPrice = req.body.unitprice ?? req.body.unit_price;
        const unitpriceNum = Number(rawPrice);

        let isDeleted = false;
        if (typeof req.body.is_deleted === 'boolean') {
            isDeleted = req.body.is_deleted;
        } else if (typeof req.body.status === 'string') {
            isDeleted = req.body.status.trim().toLowerCase() === 'inactive';
        }

        if (!prodcode) {
            return res.status(400).json({ error: 'Product code (prodcode) is required' });
        }
        if (!/^\d{4}-\d{2}-\d{2}$/.test(effdate)) {
            return res.status(400).json({ error: 'Effective date (effdate) must be in YYYY-MM-DD format' });
        }
        if (!Number.isFinite(unitpriceNum) || unitpriceNum <= 0) {
            return res.status(400).json({ error: 'Unit price must be a number greater than 0' });
        }

        const { data: product, error: prodError } = await supabase
            .from('product')
            .select('prodcode, is_deleted')
            .eq('prodcode', prodcode)
            .single();

        if (prodError || !product) {
            return res.status(404).json({ error: `Product '${prodcode}' not found` });
        }

        const { data: existing, error: dupError } = await supabase
            .from('pricehist')
            .select('prodcode, effdate')
            .eq('prodcode', prodcode)
            .eq('effdate', effdate)
            .maybeSingle();

        if (dupError) {
            return res.status(500).json({ error: dupError.message || 'Failed to check existing price entry' });
        }

        if (existing) {
            return res.status(409).json({
                error: `Price history for '${prodcode}' on '${effdate}' already exists. Use PATCH to update it.`
            });
        }

        const payload = {
            prodcode,
            effdate,
            unitprice: Number(unitpriceNum.toFixed(2)),
            is_deleted: isDeleted,
            stamp: formatPriceStamp('CREATED', req.user)
        };

        const { data: inserted, error: insertError } = await supabase
            .from('pricehist')
            .insert(payload)
            .select('prodcode, effdate, unitprice, is_deleted, stamp')
            .single();

        if (insertError) {
            return res.status(500).json({ error: insertError.message || 'Failed to create price history entry' });
        }

        return res.status(201).json({
            message: 'Price history entry created successfully',
            entry: toPriceHistoryDto(inserted)
        });
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error creating price history entry' });
    }
});

// PATCH /api/products/:prodcode/price-history/:effdate
router.patch('/:prodcode/price-history/:effdate', checkPermission('Product', 'can_edit'), async (req, res) => {
    try {
        const prodcode = (req.params.prodcode || '').trim();
        const effdate = (req.params.effdate || '').trim();

        if (!prodcode || !/^\d{4}-\d{2}-\d{2}$/.test(effdate)) {
            return res.status(400).json({ error: 'Valid prodcode and effdate (YYYY-MM-DD) are required' });
        }

        const { data: existing, error: fetchError } = await supabase
            .from('pricehist')
            .select('prodcode, effdate, unitprice, is_deleted, stamp')
            .eq('prodcode', prodcode)
            .eq('effdate', effdate)
            .single();

        if (fetchError || !existing) {
            return res.status(404).json({
                error: `Price history entry for '${prodcode}' on '${effdate}' not found`
            });
        }

        const updates = {};

        const hasPriceField = req.body.unitprice !== undefined || req.body.unit_price !== undefined;
        if (hasPriceField) {
            const priceNum = Number(req.body.unitprice ?? req.body.unit_price);
            if (!Number.isFinite(priceNum) || priceNum <= 0) {
                return res.status(400).json({ error: 'Unit price must be a number greater than 0' });
            }
            updates.unitprice = Number(priceNum.toFixed(2));
        }

        let actionLabel = 'EDITED';
        if (typeof req.body.is_deleted === 'boolean') {
            updates.is_deleted = req.body.is_deleted;
            if (req.body.is_deleted && !hasPriceField) {
                actionLabel = 'DELETED';
            }
        } else if (typeof req.body.status === 'string') {
            const normalizedStatus = req.body.status.trim().toLowerCase();
            if (!['active', 'inactive'].includes(normalizedStatus)) {
                return res.status(400).json({ error: "Status must be 'Active' or 'Inactive'" });
            }
            updates.is_deleted = normalizedStatus === 'inactive';
            if (normalizedStatus === 'inactive' && !hasPriceField) {
                actionLabel = 'DELETED';
            }
        }

        if (Object.keys(updates).length === 0) {
            return res.status(400).json({ error: 'No valid fields provided to update' });
        }

        updates.stamp = formatPriceStamp(actionLabel, req.user);

        const { data: updated, error: updateError } = await supabase
            .from('pricehist')
            .update(updates)
            .eq('prodcode', prodcode)
            .eq('effdate', effdate)
            .select('prodcode, effdate, unitprice, is_deleted, stamp')
            .single();

        if (updateError) {
            return res.status(500).json({ error: updateError.message || 'Failed to update price history entry' });
        }

        return res.status(200).json({
            message: 'Price history entry updated successfully',
            entry: toPriceHistoryDto(updated)
        });
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error updating price history entry' });
    }
});

// PATCH /api/products/:prodcode/status
router.patch('/:prodcode/status', checkPermission('Product', 'can_edit'), async (req, res) => {
    try {
        const prodcode = (req.params.prodcode || '').trim();
        if (!prodcode) {
            return res.status(400).json({ error: 'Product code (prodcode) is required' });
        }

        let isDeleted;
        if (typeof req.body.is_deleted === 'boolean') {
            isDeleted = req.body.is_deleted;
        } else if (typeof req.body.status === 'string') {
            const normalized = req.body.status.trim().toLowerCase();
            if (!['active', 'inactive'].includes(normalized)) {
                return res.status(400).json({ error: "Status must be 'Active' or 'Inactive'" });
            }
            isDeleted = normalized === 'inactive';
        } else {
            return res.status(400).json({ error: 'Provide status ("Active" | "Inactive") or is_deleted (boolean)' });
        }

        const { data: existing, error: fetchError } = await supabase
            .from('product')
            .select('prodcode, description, unit, is_deleted, stamp')
            .eq('prodcode', prodcode)
            .single();

        if (fetchError || !existing) {
            return res.status(404).json({ error: `Product '${prodcode}' not found` });
        }

        const actionLabel = isDeleted ? 'DELETED' : 'RESTORED';
        const stamp = formatPriceStamp(actionLabel, req.user);

        const { data: updated, error: updateError } = await supabase
            .from('product')
            .update({ is_deleted: isDeleted, stamp })
            .eq('prodcode', prodcode)
            .select('prodcode, description, unit, is_deleted, stamp')
            .single();

        if (updateError) {
            console.error('[products] status update error:', updateError);
            const mapped = mapSupabaseStatusError(updateError, 'Failed to update product status');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        const { latestPriceByProd } = await getLatestActivePriceMap();
        const latestPrice = latestPriceByProd?.get(updated.prodcode);

        return res.status(200).json({
            message: `Product '${prodcode}' marked as ${isDeleted ? 'Inactive' : 'Active'}`,
            product: {
                id: updated.prodcode,
                prodcode: updated.prodcode,
                name: updated.description,
                description: updated.description,
                unit: updated.unit || 'pc',
                status: updated.is_deleted ? 'Inactive' : 'Active',
                is_deleted: Boolean(updated.is_deleted),
                unit_price: latestPrice ? Number(latestPrice.unitprice) : 0,
                unitprice: latestPrice ? Number(latestPrice.unitprice) : 0,
                stamp: updated.stamp || ''
            }
        });
    } catch (err) {
        console.error('[products] unexpected status update error:', err);
        const mapped = mapSupabaseStatusError(err, 'Server error updating product status');
        return res.status(mapped.status).json({ error: mapped.error });
    }
});


// PUT /api/products/:prodcode (update product details & optional prodcode rename)
router.put('/:prodcode', checkPermission('Product', 'can_edit'), async (req, res) => {
    try {
        const currentCode = (req.params.prodcode || '').trim();
        if (!currentCode) {
            return res.status(400).json({ error: 'Product code (prodcode) is required' });
        }

        const nextCode = String(req.body.prodcode ?? req.body.id ?? currentCode).trim();
        if (!nextCode) {
            return res.status(400).json({ error: 'Product No. cannot be empty' });
        }

        const { data: existing, error: fetchError } = await supabase
            .from('product')
            .select('prodcode, description, unit, is_deleted, stamp')
            .eq('prodcode', currentCode)
            .single();

        if (fetchError || !existing) {
            return res.status(404).json({ error: `Product '${currentCode}' not found` });
        }

        if (nextCode !== currentCode) {
            const { data: duplicate } = await supabase
                .from('product')
                .select('prodcode')
                .eq('prodcode', nextCode)
                .maybeSingle();

            if (duplicate) {
                return res.status(409).json({ error: `Product No. '${nextCode}' already exists` });
            }
        }

        const description = String(req.body.description ?? req.body.name ?? existing.description ?? '').trim();
        if (!description) {
            return res.status(400).json({ error: 'Product name/description is required' });
        }

        const unit = String(req.body.unit ?? existing.unit ?? 'pc').trim() || 'pc';
        let isDeleted = Boolean(existing.is_deleted);
        if (typeof req.body.is_deleted === 'boolean') {
            isDeleted = req.body.is_deleted;
        } else if (typeof req.body.status === 'string') {
            isDeleted = req.body.status.trim().toLowerCase() === 'inactive';
        }

        const stamp = req.body.stamp || formatPriceStamp('EDITED', req.user);

        const { data: updated, error: updateError } = await supabase
            .from('product')
            .update({
                prodcode: nextCode,
                description,
                unit,
                is_deleted: isDeleted,
                stamp
            })
            .eq('prodcode', currentCode)
            .select('prodcode, description, unit, is_deleted, stamp')
            .single();

        if (updateError) {
            console.error('[products] update error:', updateError);
            const mapped = mapSupabaseStatusError(updateError, 'Failed to update product');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        const { latestPriceByProd } = await getLatestActivePriceMap();
        const latestPrice = latestPriceByProd?.get(updated.prodcode);

        return res.status(200).json({
            id: updated.prodcode,
            prodcode: updated.prodcode,
            name: updated.description,
            description: updated.description,
            unit: updated.unit || 'pc',
            status: updated.is_deleted ? 'Inactive' : 'Active',
            is_deleted: Boolean(updated.is_deleted),
            unit_price: latestPrice ? Number(latestPrice.unitprice) : Number(req.body.unit_price ?? 0) || 0,
            unitprice: latestPrice ? Number(latestPrice.unitprice) : Number(req.body.unit_price ?? 0) || 0,
            stamp: updated.stamp || stamp
        });
    } catch (err) {
        console.error('[products] unexpected update error:', err);
        const mapped = mapSupabaseStatusError(err, 'Server error updating product');
        return res.status(mapped.status).json({ error: mapped.error });
    }
});

// DELETE /api/products/:prodcode (soft delete: marks is_deleted = true)
router.delete('/:prodcode', checkPermission('Product', 'can_delete'), async (req, res) => {
    try {
        const prodcode = (req.params.prodcode || '').trim();
        if (!prodcode) {
            return res.status(400).json({ error: 'Product code (prodcode) is required' });
        }

        const { data: existing, error: fetchError } = await supabase
            .from('product')
            .select('prodcode, description, unit, is_deleted, stamp')
            .eq('prodcode', prodcode)
            .single();

        if (fetchError || !existing) {
            return res.status(404).json({ error: `Product '${prodcode}' not found` });
        }

        const stamp = formatPriceStamp('DELETED', req.user);
        const { data: updated, error: updateError } = await supabase
            .from('product')
            .update({ is_deleted: true, stamp })
            .eq('prodcode', prodcode)
            .select('prodcode, description, unit, is_deleted, stamp')
            .single();

        if (updateError) {
            console.error('[products] soft delete error:', updateError);
            const mapped = mapSupabaseStatusError(updateError, 'Failed to soft delete product');
            return res.status(mapped.status).json({ error: mapped.error });
        }

        return res.status(200).json({
            message: `Product '${prodcode}' marked as Inactive`,
            product: {
                id: updated.prodcode,
                prodcode: updated.prodcode,
                name: updated.description,
                description: updated.description,
                unit: updated.unit || 'pc',
                status: 'Inactive',
                is_deleted: true,
                stamp: updated.stamp || stamp
            }
        });
    } catch (err) {
        console.error('[products] unexpected soft delete error:', err);
        const mapped = mapSupabaseStatusError(err, 'Server error soft deleting product');
        return res.status(mapped.status).json({ error: mapped.error });
    }
});
module.exports = router;