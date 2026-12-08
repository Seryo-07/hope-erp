const express = require('express');
const router = express.Router();
const supabase = require('../config/supabaseClient');
const checkPermission = require('../middleware/checkPermission');

const formatStamp = (action, user) => {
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

// Sends the full Supabase/Postgres error (message, code, details, hint)
// so the frontend banner and the server terminal show the real cause.
const sendDbError = (res, status, err, fallback) => {
    console.error('[sales]', fallback, err);
    return res.status(status).json({
        error: err?.message || fallback,
        code: err?.code,
        details: err?.details,
        hint: err?.hint,
    });
};

const getActorUser = (req) => ({
    ...(req.user || {}),
    full_name:
        req.user?.full_name ||
        req.headers['x-user-name'] ||
        req.body?.actor ||
        req.user?.role ||
        req.headers['x-user-role'] ||
        'user',
});

const getNextTransNo = async () => {
    const { data, error } = await supabase
        .from('sales')
        .select('transno');

    if (error || !Array.isArray(data)) {
        return 'SL-0001';
    }

    let maxNum = 0;
    for (const row of data) {
        const match = String(row?.transno || '').trim().match(/(\d+)$/);
        if (match) {
            const parsed = parseInt(match[1], 10);
            if (!Number.isNaN(parsed) && parsed > maxNum) {
                maxNum = parsed;
            }
        }
    }

    return `SL-${String(maxNum + 1).padStart(4, '0')}`;
};

const resolveLatestPrice = (priceRows, prodcode, asOfDate) => {
    const targetDateStr = String(asOfDate || '').slice(0, 10);
    const matching = (priceRows || [])
        .filter(
            (p) =>
                !p.is_deleted &&
                String(p.prodcode || '').toUpperCase() === String(prodcode || '').toUpperCase() &&
                (!targetDateStr || String(p.effdate || '').slice(0, 10) <= targetDateStr)
        )
        .sort((a, b) => String(b.effdate || '').localeCompare(String(a.effdate || '')));

    return matching[0] || null;
};

const formatEmployeeName = (emp) => {
    if (!emp) return '';
    return (
        emp.full_name ||
        emp.empname ||
        `${emp.firstname || ''} ${emp.lastname || ''}`.trim() ||
        emp.empno ||
        ''
    );
};

const buildSaleDetailsPayload = async (transno) => {
    const { data: saleRow, error: saleErr } = await supabase
        .from('sales')
        .select('transno, salesdate, custno, empno, is_deleted, stamp')
        .eq('transno', transno)
        .eq('is_deleted', false)
        .single();

    if (saleErr || !saleRow) {
        return { notFound: true };
    }

    const [{ data: detailRows }, { data: prodRows }, { data: priceRows }, { data: custRow }, { data: empRow }] =
        await Promise.all([
            supabase
                .from('salesdetail')
                .select('prodcode, quantity, is_deleted, stamp')
                .eq('transno', transno)
                .eq('is_deleted', false)
                .order('prodcode', { ascending: true }),
            supabase.from('product').select('*'),
            supabase.from('pricehist').select('*'),
            supabase.from('customer').select('*').eq('custno', saleRow.custno).maybeSingle(),
            supabase.from('employee').select('*').eq('empno', saleRow.empno).maybeSingle(),
        ]);

    const prodMap = new Map(
        (prodRows || []).map((p) => [String(p.prodcode), p.description || p.prodname || '\u2014'])
    );
    let missingPriceCount = 0;
    let runningTotal = 0;

    const items = (detailRows || []).map((d) => {
        const priceRec = resolveLatestPrice(priceRows, d.prodcode, saleRow.salesdate);
        const qty = Number(d.quantity ?? 0);
        const unitprice =
            priceRec && priceRec.unitprice !== null && priceRec.unitprice !== undefined
                ? Number(priceRec.unitprice)
                : null;

        if (unitprice === null) {
            missingPriceCount += 1;
        } else {
            runningTotal += Math.round(qty * unitprice * 100) / 100;
        }

        const lineAmount = unitprice === null ? null : Math.round(qty * unitprice * 100) / 100;

        return {
            prodcode: d.prodcode,
            description: prodMap.get(String(d.prodcode)) || '\u2014',
            quantity: qty,
            price_effective_date: priceRec?.effdate || null,
            unitprice,
            line_amount: lineAmount,
        };
    });

    const empName = formatEmployeeName(empRow) || saleRow.empno;
    const computedTotal =
        items.length > 0
            ? missingPriceCount > 0
                ? null
                : Math.round(runningTotal * 100) / 100
            : 0;

    return {
        notFound: false,
        payload: {
            sale: {
                ...saleRow,
                custname: custRow?.custname || saleRow.custno,
                salesperson_name: empName,
                missing_prices: missingPriceCount,
                computed_total: computedTotal,
                total_amount: computedTotal,
            },
            items,
        },
    };
};

// GET /api/sales/meta/products
router.get('/meta/products', checkPermission('Sales', 'can_view'), async (req, res) => {
    try {
        const asOfDate = String(req.query?.as_of || req.query?.asOfDate || '').trim();
        const [{ data: prodRows, error: prodErr }, { data: priceRows, error: priceErr }] =
            await Promise.all([
                supabase.from('product').select('*').order('prodcode', { ascending: true }),
                supabase.from('pricehist').select('*'),
            ]);

        if (prodErr) {
            return res.status(500).json({ error: prodErr.message || 'Failed to load products.' });
        }
        if (priceErr) {
            return res.status(500).json({ error: priceErr.message || 'Failed to load price history.' });
        }

        const products = (prodRows || [])
            .filter((p) => !p.is_deleted)
            .map((p) => {
                const priceRec = resolveLatestPrice(priceRows, p.prodcode, asOfDate);
                const unitprice =
                    priceRec && priceRec.unitprice !== null && priceRec.unitprice !== undefined
                        ? Number(priceRec.unitprice)
                        : null;
                return {
                    prodcode: p.prodcode,
                    description: p.description || p.prodname || p.prodcode,
                    unitprice,
                    price_effective_date: priceRec?.effdate || null,
                };
            });

        return res.json(products);
    } catch (err) {
        return res.status(500).json({ error: err?.message || 'Failed to load product metadata.' });
    }
});

// GET /api/sales  (returns active AND inactive rows; the frontend tabs filter them)
router.get('/', checkPermission('Sales', 'can_view'), async (req, res) => {
    try {
        const { search = '' } = req.query;
        const q = String(search).trim().toLowerCase();

        const { data: salesRows, error } = await supabase
            .from('sales')
            .select('transno, salesdate, custno, empno, is_deleted, stamp')
            .order('transno', { ascending: false });

        if (error) {
            return res.status(500).json({ error: error.message || 'Failed to fetch sales.' });
        }

        const [{ data: custRows }, { data: empRows }, { data: detailRows }, { data: priceRows }] =
            await Promise.all([
                supabase.from('customer').select('*'),
                supabase.from('employee').select('*'),
                supabase.from('salesdetail').select('transno, prodcode, quantity, is_deleted, stamp'),
                supabase.from('pricehist').select('*'),
            ]);

        const custMap = new Map((custRows || []).map((c) => [String(c.custno), c.custname || c.custno]));
        const empMap = new Map(
            (empRows || []).map((e) => [String(e.empno), formatEmployeeName(e) || e.empno])
        );

        const activeDetails = (detailRows || []).filter((d) => !d.is_deleted);

        let rows = (salesRows || []).map((s) => {
            // A deleted sale keeps showing its total, computed from the items deleted with it
            const saleDetails = (s.is_deleted ? (detailRows || []).filter((d) => d.stamp === s.stamp) : activeDetails)
                .filter((d) => String(d.transno) === String(s.transno));
            let computedTotal = 0;
            let missingPriceCount = 0;

            for (const item of saleDetails) {
                const priceRec = resolveLatestPrice(priceRows, item.prodcode, s.salesdate);
                if (!priceRec || priceRec.unitprice === null || priceRec.unitprice === undefined) {
                    missingPriceCount += 1;
                } else {
                    const qty = Number(item.quantity ?? 0);
                    const unitprice = Number(priceRec.unitprice);
                    computedTotal += Math.round(qty * unitprice * 100) / 100;
                }
            }

            const finalTotal =
                saleDetails.length > 0
                    ? missingPriceCount > 0
                        ? null
                        : Math.round(computedTotal * 100) / 100
                    : 0;

            return {
                ...s,
                custname: custMap.get(String(s.custno)) || s.custno,
                salesperson_name: empMap.get(String(s.empno)) || s.empno,
                total_amount: finalTotal,
                missing_prices: missingPriceCount,
                line_item_count: saleDetails.length,
            };
        });

        if (q) {
            rows = rows.filter(
                (r) =>
                    String(r.transno || '').toLowerCase().includes(q) ||
                    String(r.custname || '').toLowerCase().includes(q) ||
                    String(r.salesperson_name || '').toLowerCase().includes(q)
            );
        }

        return res.json(rows);
    } catch (err) {
        return res.status(500).json({ error: err?.message || 'Unexpected server error.' });
    }
});

// GET /api/sales/:transno/details
router.get('/:transno/details', checkPermission('Sales', 'can_view'), async (req, res) => {
    try {
        const transno = String(req.params.transno || '').trim();
        if (!transno) {
            return res.status(400).json({ error: 'Transaction number is required.' });
        }

        const result = await buildSaleDetailsPayload(transno);
        if (result.notFound) {
            return res.status(404).json({ error: 'Sale transaction not found.' });
        }

        return res.json(result.payload);
    } catch (err) {
        return res.status(500).json({ error: err?.message || 'Failed to load sale details.' });
    }
});

// POST /api/sales/:transno/items
router.post('/:transno/items', checkPermission('Sales', 'can_edit'), async (req, res) => {
    try {
        const transno = String(req.params.transno || '').trim();
        const prodcode = String(req.body?.prodcode || '').trim();
        const quantity = Number(req.body?.quantity);

        if (!transno) {
            return res.status(400).json({ error: 'Transaction number is required.' });
        }
        if (!prodcode) {
            return res.status(400).json({ error: 'Product code is required.' });
        }
        if (!Number.isFinite(quantity) || quantity <= 0) {
            return res.status(400).json({ error: 'Quantity must be greater than 0.' });
        }

        const { data: saleRow, error: saleErr } = await supabase
            .from('sales')
            .select('transno, is_deleted')
            .eq('transno', transno)
            .eq('is_deleted', false)
            .maybeSingle();

        if (saleErr || !saleRow) {
            return res.status(404).json({ error: 'Sale transaction not found.' });
        }

        const { data: existingRow, error: existErr } = await supabase
            .from('salesdetail')
            .select('transno, prodcode, quantity, is_deleted')
            .eq('transno', transno)
            .eq('prodcode', prodcode)
            .maybeSingle();

        if (existErr) {
            return res.status(500).json({ error: existErr.message || 'Failed to check existing line item.' });
        }

        const stamp = formatStamp('ADD', req.user);

        if (existingRow && !existingRow.is_deleted) {
            return res.status(409).json({
                error: `Product ${prodcode} already exists in ${transno}. Edit its quantity instead.`,
            });
        }

        if (existingRow && existingRow.is_deleted) {
            const { error: updErr } = await supabase
                .from('salesdetail')
                .update({ quantity, is_deleted: false, stamp })
                .eq('transno', transno)
                .eq('prodcode', prodcode);

            if (updErr) {
                return res.status(400).json({ error: updErr.message || 'Failed to re-add line item.' });
            }
        } else {
            const { error: insErr } = await supabase
                .from('salesdetail')
                .insert([{ transno, prodcode, quantity, is_deleted: false, stamp }]);

            if (insErr) {
                const status = insErr.code === '23505' ? 409 : 400;
                return res.status(status).json({ error: insErr.message || 'Failed to add line item.' });
            }
        }

        const updated = await buildSaleDetailsPayload(transno);
        return res.status(201).json(updated.payload);
    } catch (err) {
        return res.status(500).json({ error: err?.message || 'Failed to add line item.' });
    }
});

// PUT /api/sales/:transno/items/:prodcode
router.put('/:transno/items/:prodcode', checkPermission('Sales', 'can_edit'), async (req, res) => {
    try {
        const transno = String(req.params.transno || '').trim();
        const currentProdcode = String(req.params.prodcode || '').trim();
        const nextProdcode = String(req.body?.prodcode || currentProdcode).trim();
        const quantity = Number(req.body?.quantity);

        if (!transno || !currentProdcode || !nextProdcode) {
            return res.status(400).json({ error: 'Transaction number and product code are required.' });
        }
        if (!Number.isFinite(quantity) || quantity <= 0) {
            return res.status(400).json({ error: 'Quantity must be greater than 0.' });
        }

        const { data: currentRow, error: curErr } = await supabase
            .from('salesdetail')
            .select('transno, prodcode, quantity, is_deleted')
            .eq('transno', transno)
            .eq('prodcode', currentProdcode)
            .eq('is_deleted', false)
            .maybeSingle();

        if (curErr || !currentRow) {
            return res.status(404).json({ error: 'Line item not found.' });
        }

        const stamp = formatStamp('EDIT', req.user);

        if (currentProdcode === nextProdcode) {
            const { error: updErr } = await supabase
                .from('salesdetail')
                .update({ quantity, stamp })
                .eq('transno', transno)
                .eq('prodcode', currentProdcode);

            if (updErr) {
                return res.status(400).json({ error: updErr.message || 'Failed to update line item.' });
            }
        } else {
            const { data: targetRow } = await supabase
                .from('salesdetail')
                .select('transno, prodcode, is_deleted')
                .eq('transno', transno)
                .eq('prodcode', nextProdcode)
                .maybeSingle();

            if (targetRow && !targetRow.is_deleted) {
                return res.status(409).json({
                    error: `Product ${nextProdcode} is already a line item in ${transno}.`,
                });
            }

            if (targetRow && targetRow.is_deleted) {
                const { error: reactivateErr } = await supabase
                    .from('salesdetail')
                    .update({ quantity, is_deleted: false, stamp })
                    .eq('transno', transno)
                    .eq('prodcode', nextProdcode);

                if (reactivateErr) {
                    return res.status(400).json({ error: reactivateErr.message || 'Failed to switch product.' });
                }
            } else {
                const { error: insErr } = await supabase
                    .from('salesdetail')
                    .insert([{ transno, prodcode: nextProdcode, quantity, is_deleted: false, stamp }]);

                if (insErr) {
                    return res.status(400).json({ error: insErr.message || 'Failed to insert updated product.' });
                }
            }

            const { error: delOldErr } = await supabase
                .from('salesdetail')
                .update({ is_deleted: true, stamp: formatStamp('DEL', req.user) })
                .eq('transno', transno)
                .eq('prodcode', currentProdcode);

            if (delOldErr) {
                return res.status(400).json({ error: delOldErr.message || 'Failed to retire previous product row.' });
            }
        }

        const updated = await buildSaleDetailsPayload(transno);
        return res.json(updated.payload);
    } catch (err) {
        return res.status(500).json({ error: err?.message || 'Failed to update line item.' });
    }
});

// DELETE /api/sales/:transno/items/:prodcode
router.delete('/:transno/items/:prodcode', checkPermission('Sales', 'can_delete'), async (req, res) => {
    try {
        const transno = String(req.params.transno || '').trim();
        const prodcode = String(req.params.prodcode || '').trim();

        if (!transno || !prodcode) {
            return res.status(400).json({ error: 'Transaction number and product code are required.' });
        }

        const { data: existingRow, error: existErr } = await supabase
            .from('salesdetail')
            .select('transno, prodcode, is_deleted')
            .eq('transno', transno)
            .eq('prodcode', prodcode)
            .eq('is_deleted', false)
            .maybeSingle();

        if (existErr || !existingRow) {
            return res.status(404).json({ error: 'Line item not found.' });
        }

        const { error: delErr } = await supabase
            .from('salesdetail')
            .update({ is_deleted: true, stamp: formatStamp('DEL', req.user) })
            .eq('transno', transno)
            .eq('prodcode', prodcode);

        if (delErr) {
            return res.status(400).json({ error: delErr.message || 'Failed to delete line item.' });
        }

        const updated = await buildSaleDetailsPayload(transno);
        return res.json(updated.payload);
    } catch (err) {
        return res.status(500).json({ error: err?.message || 'Failed to delete line item.' });
    }
});

// POST /api/sales
router.post('/', checkPermission('Sales', 'can_edit'), async (req, res) => {
    try {
        const salesdate = String(req.body?.salesdate || req.body?.sales_date || '').trim();
        const custno = String(req.body?.custno || '').trim();
        const empno = String(req.body?.empno || '').trim();
        const requestedTransNo = String(req.body?.transno || req.body?.trans_no || '').trim();

        if (!salesdate) {
            return res.status(400).json({ error: 'Sales date is required.' });
        }
        if (!custno) {
            return res.status(400).json({ error: 'Customer is required.' });
        }
        if (!empno) {
            return res.status(400).json({ error: 'Salesperson is required.' });
        }

        const transno = requestedTransNo || (await getNextTransNo());
        const stamp = formatStamp('ADD', req.user);

        const { data, error } = await supabase
            .from('sales')
            .insert([{ transno, salesdate, custno, empno, is_deleted: false, stamp }])
            .select('transno, salesdate, custno, empno, is_deleted, stamp')
            .single();

        if (error) {
            const status = error.code === '23505' ? 409 : 400;
            return res.status(status).json({ error: error.message || 'Failed to create sale.' });
        }

        return res.status(201).json({ ...data, total_amount: 0 });
    } catch (err) {
        return res.status(500).json({ error: err?.message || 'Unexpected server error.' });
    }
});

// DELETE /api/sales/:transno  (soft delete: sale + its active line items)
router.delete('/:transno', checkPermission('Sales', 'can_delete'), async (req, res) => {
    try {
        const transno = String(req.params.transno || '').trim();
        if (!transno) {
            return res.status(400).json({ error: 'Transaction number is required.' });
        }

        const { data: existingSale, error: findErr } = await supabase
            .from('sales')
            .select('transno, is_deleted, stamp')
            .eq('transno', transno)
            .maybeSingle();

        if (findErr) return sendDbError(res, 500, findErr, 'Failed to find sale transaction.');
        if (!existingSale) return res.status(404).json({ error: 'Sale transaction not found.' });
        if (existingSale.is_deleted) {
            return res.status(409).json({ error: `Sale ${transno} is already inactive.` });
        }

        const stamp = formatStamp('DEL', getActorUser(req));

        // No .single(): if RLS or a trigger blocks the update we report it clearly
        const { data: updatedRows, error: updErr } = await supabase
            .from('sales')
            .update({ is_deleted: true, stamp })
            .eq('transno', transno)
            .select('transno, salesdate, custno, empno, is_deleted, stamp');

        if (updErr) return sendDbError(res, 400, updErr, 'Failed to soft delete sale.');
        if (!updatedRows || updatedRows.length === 0) {
            return res.status(403).json({
                error:
                    'The database did not update the sale. This usually means a Row Level Security ' +
                    'policy on the "sales" table does not allow UPDATE for the key the server uses.',
            });
        }

        // Line items get the SAME stamp so restore can find them later
        const { error: detailErr } = await supabase
            .from('salesdetail')
            .update({ is_deleted: true, stamp })
            .eq('transno', transno)
            .eq('is_deleted', false);

        if (detailErr) return sendDbError(res, 400, detailErr, 'Sale was deleted but its line items were not.');

        const updatedSale = updatedRows[0];
        return res.json({ sale: updatedSale, ...updatedSale });
    } catch (err) {
        return sendDbError(res, 500, err, 'Failed to delete sale transaction.');
    }
});

// PATCH /api/sales/:transno/restore  (undo the soft delete: sale + the line items it removed)
router.patch('/:transno/restore', checkPermission('Sales', 'can_delete'), async (req, res) => {
    try {
        const transno = String(req.params.transno || '').trim();
        if (!transno) {
            return res.status(400).json({ error: 'Transaction number is required.' });
        }

        const { data: existingSale, error: findErr } = await supabase
            .from('sales')
            .select('transno, is_deleted, stamp')
            .eq('transno', transno)
            .maybeSingle();

        if (findErr) return sendDbError(res, 500, findErr, 'Failed to find sale transaction.');
        if (!existingSale) return res.status(404).json({ error: 'Sale transaction not found.' });
        if (!existingSale.is_deleted) {
            return res.status(409).json({ error: `Sale ${transno} is already active.` });
        }

        const deleteStamp = existingSale.stamp;
        const stamp = formatStamp('RESTORE', getActorUser(req));

        const { data: restoredRows, error: restErr } = await supabase
            .from('sales')
            .update({ is_deleted: false, stamp })
            .eq('transno', transno)
            .select('transno, salesdate, custno, empno, is_deleted, stamp');

        if (restErr) return sendDbError(res, 400, restErr, 'Failed to restore sale.');
        if (!restoredRows || restoredRows.length === 0) {
            return res.status(403).json({
                error: 'The database did not update the sale (check the RLS UPDATE policy on "sales").',
            });
        }

        // Only bring back items deleted together with the sale (same stamp)
        if (deleteStamp) {
            const { error: detailErr } = await supabase
                .from('salesdetail')
                .update({ is_deleted: false, stamp })
                .eq('transno', transno)
                .eq('is_deleted', true)
                .eq('stamp', deleteStamp);

            if (detailErr) return sendDbError(res, 400, detailErr, 'Sale restored but its line items were not.');
        }

        const restoredSale = restoredRows[0];
        return res.json({ sale: restoredSale, ...restoredSale });
    } catch (err) {
        return sendDbError(res, 500, err, 'Failed to restore sale transaction.');
    }
});

module.exports = router;