import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api/customers';
const ALLOWED_PAYTERMS = ['COD', '30D', '45D'];

const normalizeInitialPayTerm = (rawTerm) => {
    const cleaned = String(rawTerm || '').trim().toUpperCase().replace(/\s+/g, '');
    if (cleaned === 'NET30' || cleaned === '30' || cleaned === '30D') return '30D';
    if (cleaned === 'NET45' || cleaned === '45' || cleaned === '45D') return '45D';
    if (cleaned === 'COD') return 'COD';
    return '30D';
};

export function CustomerFormModal({
                                      isOpen,
                                      onClose,
                                      mode = 'create', // 'create' | 'edit'
                                      customer = null,
                                      nextCustNo = 'C0001',
                                      userId = null,
                                      currentUserName = 'User',
                                      actorName,
                                      onSave
                                  }) {
    const effectiveActorName = currentUserName || actorName || 'User';

    const [formData, setFormData] = useState({
        id: '',
        name: '',
        address: '',
        pay_terms: '30D',
        status: 'Active'
    });
    const [error, setError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setError('');
        if (mode === 'edit' && customer) {
            setFormData({
                id: customer.id || '',
                name: customer.name || '',
                address: customer.address || '',
                pay_terms: normalizeInitialPayTerm(customer.pay_terms),
                status: customer.status || 'Active'
            });
        } else {
            setFormData({
                id: String(nextCustNo || 'C0001').slice(0, 5),
                name: '',
                address: '',
                pay_terms: '30D',
                status: 'Active'
            });
        }
    }, [isOpen, mode, customer, nextCustNo]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');

        const trimmedId = String(formData.id || '').trim().slice(0, 5);
        const trimmedName = formData.name.trim();
        const trimmedAddress = formData.address.trim();

        if (!trimmedId) {
            setError('Customer No is required.');
            return;
        }
        if (!trimmedName) {
            setError('Customer Name is required.');
            return;
        }
        if (trimmedName.length > 20) {
            setError('Customer Name must be at most 20 characters.');
            return;
        }
        if (!trimmedAddress) {
            setError('Address is required.');
            return;
        }
        if (trimmedAddress.length > 50) {
            setError('Address must be at most 50 characters.');
            return;
        }

        setIsSubmitting(true);
        const payload = {
            id: trimmedId,
            name: trimmedName,
            address: trimmedAddress,
            pay_terms: formData.pay_terms,
            status: formData.status
        };

        const headers = { 'Content-Type': 'application/json' };
        if (userId) {
            headers['x-user-id'] = userId;
        }

        try {
            const url =
                mode === 'edit'
                    ? `${API_BASE_URL}/${encodeURIComponent(payload.id)}`
                    : API_BASE_URL;
            const method = mode === 'edit' ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers,
                body: JSON.stringify(payload)
            });

            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setError(
                    data?.error ||
                    (res.status === 409
                        ? 'Conflict: Customer record could not be saved.'
                        : 'Failed to save customer.')
                );
                return;
            }

            onSave(data && data.id ? data : payload, mode);
            onClose();
        } catch (err) {
            setError('Network error while saving customer.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={backdropStyle}>
            <div style={modalCardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0F172A' }}>
                            {mode === 'edit' ? 'Edit Customer' : 'Add New Customer'}
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: '#64748B' }}>
                            {mode === 'edit'
                                ? `Update record details for ${formData.id} (${effectiveActorName})`
                                : 'Fill in the customer details below.'}
                        </p>
                    </div>
                    <button type="button" onClick={onClose} style={closeBtnStyle} aria-label="Close modal">
                        ✕
                    </button>
                </div>

                {error && (
                    <div style={{ background: '#FEE2E2', color: '#B91C1C', padding: '10px 12px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 600, marginBottom: '16px' }}>
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                        <div>
                            <label style={labelStyle}>CUST NO (MAX 5)</label>
                            <input
                                type="text"
                                maxLength={5}
                                value={formData.id}
                                readOnly={mode === 'edit'}
                                onChange={(e) =>
                                    setFormData({ ...formData, id: e.target.value.toUpperCase().slice(0, 5) })
                                }
                                style={{
                                    ...inputStyle,
                                    background: mode === 'edit' ? '#F8FAFC' : '#FFFFFF',
                                    color: mode === 'edit' ? '#64748B' : '#0F172A',
                                    fontWeight: 700,
                                    cursor: mode === 'edit' ? 'not-allowed' : 'text'
                                }}
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>STATUS</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                style={inputStyle}
                            >
                                <option value="Active">Active</option>
                                <option value="Inactive">Inactive</option>
                            </select>
                        </div>
                    </div>

                    <div style={{ marginBottom: '14px' }}>
                        <label style={labelStyle}>CUSTOMER NAME * (MAX 20)</label>
                        <input
                            type="text"
                            maxLength={20}
                            placeholder="e.g. Globus Medical"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            style={inputStyle}
                        />
                    </div>

                    <div style={{ marginBottom: '14px' }}>
                        <label style={labelStyle}>ADDRESS * (MAX 50)</label>
                        <input
                            type="text"
                            maxLength={50}
                            placeholder="e.g. 2560 Gen Armistead Ave"
                            value={formData.address}
                            onChange={(e) => setFormData({ ...formData, address: e.target.value })}
                            style={inputStyle}
                        />
                    </div>

                    <div style={{ marginBottom: '22px' }}>
                        <label style={labelStyle}>PAY TERMS</label>
                        <select
                            value={formData.pay_terms}
                            onChange={(e) => setFormData({ ...formData, pay_terms: e.target.value })}
                            style={inputStyle}
                        >
                            {ALLOWED_PAYTERMS.map((term) => (
                                <option key={term} value={term}>
                                    {term}
                                </option>
                            ))}
                        </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
                        <button type="button" onClick={onClose} style={cancelBtnStyle}>
                            Cancel
                        </button>
                        <button type="submit" disabled={isSubmitting} style={saveBtnStyle}>
                            {isSubmitting ? 'Saving...' : mode === 'edit' ? 'Save Changes' : 'Create Customer'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}

const backdropStyle = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.45)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    zIndex: 50,
    padding: '16px'
};

const modalCardStyle = {
    background: '#FFFFFF',
    borderRadius: '12px',
    border: '1px solid #E2E8F0',
    width: '100%',
    maxWidth: '480px',
    padding: '24px',
    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
    boxSizing: 'border-box'
};

const closeBtnStyle = {
    background: 'none',
    border: 'none',
    color: '#94A3B8',
    fontSize: '1rem',
    cursor: 'pointer',
    padding: '4px'
};

const labelStyle = {
    display: 'block',
    fontSize: '0.72rem',
    fontWeight: 700,
    color: '#475569',
    marginBottom: '6px',
    letterSpacing: '0.3px'
};

const inputStyle = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    fontSize: '0.84rem',
    color: '#0F172A',
    background: '#FFFFFF',
    boxSizing: 'border-box',
    outline: 'none'
};

const cancelBtnStyle = {
    background: '#FFFFFF',
    border: '1px solid #CBD5E1',
    borderRadius: '8px',
    padding: '8px 16px',
    fontSize: '0.82rem',
    fontWeight: 600,
    color: '#475569',
    cursor: 'pointer'
};

const saveBtnStyle = {
    background: '#1D4ED8',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 18px',
    fontSize: '0.82rem',
    fontWeight: 700,
    color: '#FFFFFF',
    cursor: 'pointer'
};