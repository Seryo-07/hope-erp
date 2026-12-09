import React, { useEffect, useState } from 'react';

export default function SalePaymentsSection({
  transno,
  saleTotal = 0,
  isSuperadmin = false,
  authHeaders = {},
  actor = '',
  formatCurrency,
  onPaymentChange,
}) {
  const [payments, setPayments] = useState([]);
  const [nextOrNo, setNextOrNo] = useState('OR000001');
  const [paydate, setPaydate] = useState(() => new Date().toISOString().slice(0, 10));
  const [amount, setAmount] = useState('');
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  const buildRequestHeaders = () => ({
    ...authHeaders,
    'Content-Type': 'application/json',
    ...(actor ? { 'x-user-name': actor } : {}),
  });

  const loadPayments = async () => {
    if (!transno) return;
    setLoading(true);
    setErrorMsg('');
    try {
      const res = await fetch(`/api/payments?transno=${encodeURIComponent(transno)}`, {
        headers: authHeaders,
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to load payments');
      setPayments(data.payments || []);
      if (data.nextOrNo) setNextOrNo(data.nextOrNo);
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPayments();
  }, [transno]);

  const totalPaid = payments.reduce((sum, p) => sum + Number(p.amount || 0), 0);
  const balance = Math.max(0, Number(saleTotal || 0) - totalPaid);

  const handleRecordPayment = async (e) => {
    e.preventDefault();
    setErrorMsg('');

    const numericAmount = Number(amount);
    if (!paydate || Number.isNaN(numericAmount) || numericAmount <= 0) {
      setErrorMsg('Ilagay ang valid na petsa at halagang mas malaki sa 0.');
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch('/api/payments', {
        method: 'POST',
        headers: buildRequestHeaders(),
        body: JSON.stringify({
          transno,
          paydate,
          amount: numericAmount,
          actor,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to record payment');

      setAmount('');
      await loadPayments();
      if (typeof onPaymentChange === 'function') onPaymentChange();
    } catch (err) {
      setErrorMsg(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSoftDelete = async (orno) => {
    if (!isSuperadmin) return;
    setErrorMsg('');
    try {
      const res = await fetch(`/api/payments/${encodeURIComponent(orno)}/soft-delete`, {
        method: 'PATCH',
        headers: buildRequestHeaders(),
        body: JSON.stringify({ actor, ...(isSuperadmin ? { role: 'superadmin' } : {}) }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to delete payment');
      await loadPayments();
      if (typeof onPaymentChange === 'function') onPaymentChange();
    } catch (err) {
      setErrorMsg(err.message);
    }
  };

  const money = (val) =>
    typeof formatCurrency === 'function'
      ? formatCurrency(val)
      : Number(val || 0).toLocaleString('en-US', {
          style: 'currency',
          currency: 'USD',
        });

  return (
    <div
      style={{
        marginTop: '20px',
        paddingTop: '16px',
        borderTop: '1px solid #E2E8F0',
        color: '#0F172A',
      }}
    >
      <div
        style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '8px',
          marginBottom: '12px',
        }}
      >
        <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>
          Payments — {transno}
        </h3>
        <div style={{ display: 'flex', gap: '16px', fontSize: '0.85rem', fontWeight: 600 }}>
          <span>Paid: {money(totalPaid)}</span>
          <span style={{ color: balance > 0 ? '#B45309' : '#15803D' }}>
            Balance: {money(balance)}
          </span>
        </div>
      </div>

      <form
        onSubmit={handleRecordPayment}
        style={{
          display: 'grid',
          gridTemplateColumns: '140px 160px 1fr auto',
          gap: '10px',
          alignItems: 'end',
          background: '#F8FAFC',
          padding: '12px',
          borderRadius: '8px',
          border: '1px solid #E2E8F0',
          marginBottom: '12px',
        }}
      >
        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
            OR No. (Auto)
          </label>
          <input
            type="text"
            value={nextOrNo}
            readOnly
            style={{
              width: '100%',
              padding: '7px 10px',
              borderRadius: '6px',
              border: '1px solid #CBD5E1',
              background: '#E2E8F0',
              color: '#0F172A',
              fontWeight: 600,
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
            Pay Date
          </label>
          <input
            type="date"
            value={paydate}
            onChange={(e) => setPaydate(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '7px 10px',
              borderRadius: '6px',
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#0F172A',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <div>
          <label style={{ display: 'block', fontSize: '0.75rem', fontWeight: 600, marginBottom: '4px' }}>
            Amount
          </label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="0.00"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            required
            style={{
              width: '100%',
              padding: '7px 10px',
              borderRadius: '6px',
              border: '1px solid #CBD5E1',
              background: '#FFFFFF',
              color: '#0F172A',
              boxSizing: 'border-box',
            }}
          />
        </div>

        <button
          type="submit"
          disabled={submitting}
          style={{
            padding: '8px 14px',
            borderRadius: '6px',
            border: 'none',
            background: '#312E81',
            color: '#FFFFFF',
            fontWeight: 700,
            cursor: submitting ? 'not-allowed' : 'pointer',
            whiteSpace: 'nowrap',
          }}
        >
          {submitting ? 'Saving...' : '+ Record Payment'}
        </button>
      </form>

      {errorMsg && (
        <div style={{ color: '#DC2626', fontSize: '0.82rem', marginBottom: '10px', fontWeight: 600 }}>
          {errorMsg}
        </div>
      )}

      <div style={{ overflowX: 'auto' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.84rem', color: '#0F172A' }}>
          <thead>
            <tr style={{ borderBottom: '1px solid #CBD5E1', textAlign: 'left', color: '#475569' }}>
              <th style={{ padding: '8px' }}>OR No.</th>
              <th style={{ padding: '8px' }}>Pay Date</th>
              <th style={{ padding: '8px' }}>Amount</th>
              <th style={{ padding: '8px' }}>Stamp</th>
              {isSuperadmin && <th style={{ padding: '8px', textAlign: 'right' }}>Action</th>}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={isSuperadmin ? 5 : 4} style={{ padding: '10px', color: '#64748B' }}>
                  Loading payments...
                </td>
              </tr>
            ) : payments.length === 0 ? (
              <tr>
                <td colSpan={isSuperadmin ? 5 : 4} style={{ padding: '16px', textAlign: 'center', color: '#64748B' }}>
                  No recorded payments for {transno} yet.
                </td>
              </tr>
            ) : (
              payments.map((p) => (
                <tr key={p.orno} style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A' }}>
                  <td style={{ padding: '8px', fontWeight: 700, color: '#0F172A' }}>{p.orno}</td>
                  <td style={{ padding: '8px', color: '#1E293B' }}>{p.paydate}</td>
                  <td style={{ padding: '8px', fontWeight: 700, color: '#0F172A' }}>{money(p.amount)}</td>
                  <td style={{ padding: '8px', color: '#475569', fontSize: '0.78rem' }}>{p.stamp}</td>
                  {isSuperadmin && (
                    <td style={{ padding: '8px', textAlign: 'right' }}>
                      <button
                        type="button"
                        onClick={() => handleSoftDelete(p.orno)}
                        style={{
                          padding: '4px 10px',
                          borderRadius: '5px',
                          border: '1px solid #FCA5A5',
                          background: '#FEF2F2',
                          color: '#B91C1C',
                          fontSize: '0.76rem',
                          fontWeight: 600,
                          cursor: 'pointer',
                        }}
                      >
                        Delete
                      </button>
                    </td>
                  )}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
