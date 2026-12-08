const express = require('express');
const { createClient } = require('@supabase/supabase-js');

const router = express.Router();

const supabaseUrl = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL || 'https://yrtmgwdxtagrelaeczsu.supabase.co';
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY || process.env.VITE_SUPABASE_ANON_KEY;
const supabase = createClient(supabaseUrl, supabaseKey);

function getRole(req) {
  return String(
    req.user?.role ||
      req.headers['x-user-role'] ||
      req.body?.role ||
      'user'
  )
    .trim()
    .toLowerCase();
}

function getActor(req) {
  return String(
    req.user?.username ||
      req.user?.full_name ||
      req.user?.name ||
      req.user?.email ||
      req.body?.actor ||
      req.headers['x-user-name'] ||
      req.headers['x-user-id'] ||
      'system'
  ).trim();
}

function formatNextOrNo(rows = []) {
  let maxNum = 0;
  for (const row of rows) {
    const match = String(row.orno || '').match(/(\d+)$/);
    if (match) {
      const n = parseInt(match[1], 10);
      if (!Number.isNaN(n) && n > maxNum) maxNum = n;
    }
  }
  return `OR${String(maxNum + 1).padStart(6, '0')}`;
}

function buildStamp(action, req) {
  const actor = getActor(req);
  const now = new Date()
    .toLocaleString('en-US', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: true,
    })
    .replace(',', '');
  return `${action} ${actor} ${now}`;
}

// GET /api/payments?transno=TR000001
router.get('/', async (req, res) => {
  try {
    const { transno } = req.query;
    if (!transno) {
      return res.status(400).json({ error: 'transno is required' });
    }

    const { data: payments, error } = await supabase
      .from('payment')
      .select('orno, paydate, amount, transno, is_deleted, stamp')
      .eq('transno', transno)
      .or('is_deleted.is.null,is_deleted.eq.false')
      .order('paydate', { ascending: false })
      .order('orno', { ascending: false });

    if (error) return res.status(500).json({ error: error.message });

    const { data: allOrRows, error: orError } = await supabase
      .from('payment')
      .select('orno');

    if (orError) return res.status(500).json({ error: orError.message });

    return res.json({
      payments: payments || [],
      nextOrNo: formatNextOrNo(allOrRows || []),
    });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// POST /api/payments
router.post('/', async (req, res) => {
  try {
    const role = getRole(req);
    if (!['superadmin', 'admin', 'user'].includes(role)) {
      return res.status(403).json({ error: 'Forbidden' });
    }

    const { transno, paydate, amount } = req.body;
    const numericAmount = Number(amount);

    if (!transno || !paydate || Number.isNaN(numericAmount) || numericAmount <= 0) {
      return res.status(400).json({
        error: 'transno, valid paydate, and amount greater than 0 are required',
      });
    }

    const { data: allOrRows, error: orError } = await supabase
      .from('payment')
      .select('orno');

    if (orError) return res.status(500).json({ error: orError.message });

    const orno = formatNextOrNo(allOrRows || []);
    const stamp = buildStamp('ADD', req);

    const { data, error } = await supabase
      .from('payment')
      .insert([
        {
          orno,
          paydate,
          amount: numericAmount,
          transno,
          is_deleted: false,
          stamp,
        },
      ])
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });

    return res.status(201).json({ payment: data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

// PATCH /api/payments/:orno/soft-delete
router.patch('/:orno/soft-delete', async (req, res) => {
  try {
    const role = getRole(req);
    if (role !== 'superadmin') {
      return res.status(403).json({ error: 'Only superadmin can delete payments' });
    }

    const { orno } = req.params;
    const stamp = buildStamp('DEL', req);

    const { data, error } = await supabase
      .from('payment')
      .update({ is_deleted: true, stamp })
      .eq('orno', orno)
      .select()
      .single();

    if (error) return res.status(500).json({ error: error.message });

    return res.json({ payment: data });
  } catch (err) {
    return res.status(500).json({ error: err.message });
  }
});

module.exports = router;
