const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');
const checkPermission = require('../middleware/checkPermission');

// GET /api/products
// Fetches active (non-soft-deleted) products via public.active_products view
router.get('/', checkPermission('Product', 'can_view'), async (req, res) => {
    try {
        const search = (req.query.search || '').trim();

        let query = supabase
            .from('active_products')
            .select('*')
            .order('prodcode', { ascending: true });

        if (search) {
            query = query.ilike('description', `%${search}%`);
        }

        const { data, error } = await query;

        if (error) {
            return res.status(500).json({ error: error.message || 'Failed to fetch active products' });
        }

        return res.status(200).json({
            count: data ? data.length : 0,
            products: data || []
        });
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error fetching products' });
    }
});

// DELETE /api/products/:prodcode
// Soft-deletes a product by setting is_deleted = true in public.product
router.delete('/:prodcode', checkPermission('Product', 'can_delete'), async (req, res) => {
    try {
        const prodcode = (req.params.prodcode || '').trim();

        if (!prodcode) {
            return res.status(400).json({ error: 'Product code (prodcode) is required' });
        }

        // 1. Verify product exists and is not already soft-deleted
        const { data: existing, error: fetchError } = await supabase
            .from('product')
            .select('prodcode, description, is_deleted')
            .eq('prodcode', prodcode)
            .single();

        if (fetchError || !existing) {
            return res.status(404).json({ error: `Product '${prodcode}' not found` });
        }

        if (existing.is_deleted) {
            return res.status(409).json({ error: `Product '${prodcode}' is already deleted` });
        }

        // 2. Check active child records in pricehist before soft-deleting
        const { data: activePrices, error: priceError } = await supabase
            .from('pricehist')
            .select('prodcode')
            .eq('prodcode', prodcode)
            .eq('is_deleted', false)
            .limit(1);

        if (priceError) {
            return res.status(500).json({ error: priceError.message || 'Failed to check product price history' });
        }

        if (activePrices && activePrices.length > 0) {
            return res.status(409).json({
                error: `Cannot delete product '${prodcode}' because it has active price history records`
            });
        }

        // 3. Perform soft delete on public.product
        const timestamp = new Date().toISOString().replace('T', ' ').substring(0, 19);
        const { data: updated, error: updateError } = await supabase
            .from('product')
            .update({
                is_deleted: true,
                stamp: `SOFT_DELETE ${req.user?.role || 'user'} ${timestamp}`
            })
            .eq('prodcode', prodcode)
            .select()
            .single();

        if (updateError) {
            return res.status(500).json({ error: updateError.message || 'Failed to soft-delete product' });
        }

        return res.status(200).json({
            message: `Product '${prodcode}' soft-deleted successfully`,
            product: updated
        });
    } catch (err) {
        return res.status(500).json({ error: err.message || 'Server error soft-deleting product' });
    }
});

module.exports = router;