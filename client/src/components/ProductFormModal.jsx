import React, { useState, useEffect } from 'react';

const API_BASE_URL = (
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
    'http://localhost:5000'
).replace(/\/+$/, '');

const DEFAULT_USER_ID = 'f01f0ba6-c00d-43bc-ac53-018ec4cd9a95';

export function ProductFormModal({
                                     isOpen,
                                     onClose,
                                     mode = 'create', // 'create' | 'edit'
                                     product = null,
                                     nextProdNo = 'P-006',
                                     userId = DEFAULT_USER_ID,
                                     currentUserName = 'Jose Marie',
                                     canSubmit = true,
                                     allowEditProdNo = false,
                                     onSave
                                 }) {
    const isEdit = mode === 'edit';
    const isInactiveEdit = isEdit && product?.status?.toLowerCase() === 'inactive';
    const isActionAllowed = Boolean(canSubmit) && !isInactiveEdit;
    const isProdNoEditable = Boolean(allowEditProdNo) && isActionAllowed;

    const [formData, setFormData] = useState({
        id: nextProdNo,
        name: '',
        category: 'Electronics',
        unit_price: '',
        stock: '',
        status: 'Active'
    });
    const [errors, setErrors] = useState({});
    const [submitError, setSubmitError] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setErrors({});
        setSubmitError('');

        if (isEdit && product) {
            setFormData({
                id: product.id,
                name: product.name || '',
                category: product.category || 'Electronics',
                unit_price: product.unit_price ?? '',
                stock: product.stock ?? '',
                status: product.status || 'Active'
            });
        } else {
            setFormData({
                id: nextProdNo,
                name: '',
                category: 'Electronics',
                unit_price: '',
                stock: '',
                status: 'Active'
            });
        }
    }, [isOpen, isEdit, product, nextProdNo]);

    if (!isOpen) return null;

    const formatStamp = (actionType) => {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        const actor = currentUserName?.trim().split(' ')[0].toLowerCase() || 'user';
        return `${actionType} ${actor} ${yyyy}-${mm}-${dd} ${hours}:${minutes} ${ampm}`;
    };

    const validate = () => {
        const nextErrors = {};
        if (!isActionAllowed) {
            nextErrors.name = isInactiveEdit
                ? 'Inactive products cannot be edited unless restored.'
                : 'You do not have permission to perform this action.';
        }
        if (!formData.name.trim()) {
            nextErrors.name = 'Product name is required.';
        }
        if (!formData.category.trim()) {
            nextErrors.category = 'Category is required.';
        }
        const priceNum = Number(formData.unit_price);
        if (formData.unit_price === '' || isNaN(priceNum) || priceNum < 0) {
            nextErrors.unit_price = 'Enter a valid non-negative price.';
        }
        const stockNum = Number(formData.stock);
        if (formData.stock === '' || isNaN(stockNum) || stockNum < 0 || !Number.isInteger(stockNum)) {
            nextErrors.stock = 'Enter a valid whole number for stock.';
        }
        setErrors(nextErrors);
        return Object.keys(nextErrors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!isActionAllowed || !validate() || isSubmitting) return;

        setIsSubmitting(true);
        setSubmitError('');

        const nextPrice = parseFloat(Number(formData.unit_price).toFixed(2));
        const prevPrice = isEdit && product?.unit_price !== undefined ? Number(product.unit_price) : nextPrice;
        const priceChanged = isEdit && prevPrice !== nextPrice;

        const targetProdCode = isEdit ? String(product?.prodcode ?? product?.id ?? formData.id).trim() : String(formData.id).trim();
        const nextProdCode = String(formData.id).trim();
        const payload = {
            id: nextProdCode,
            prodcode: nextProdCode,
            ...(isEdit ? { original_prodcode: targetProdCode, previous_prodcode: targetProdCode } : {}),
            prodcode: formData.id,
            name: formData.name.trim(),
            description: formData.name.trim(),
            category: formData.category.trim(),
            unit_price: nextPrice,
            unitprice: nextPrice,
            stock: parseInt(formData.stock, 10),
            status: formData.status,
            is_deleted: formData.status.toLowerCase() === 'inactive',
            stamp: formatStamp(isEdit ? 'EDITED' : 'CREATED'),
            ...(priceChanged ? { previous_price: prevPrice, price_changed: true } : {})
        };

        try {
            const url = isEdit
                ? `${API_BASE_URL}/api/products/${encodeURIComponent(payload.id)}`
                : `${API_BASE_URL}/api/products`;
            const method = isEdit ? 'PUT' : 'POST';

            const res = await fetch(url, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    'x-user-id': userId || DEFAULT_USER_ID,
                    'x-user-name': currentUserName || 'Jose Marie'
                },
                body: JSON.stringify(payload)
            });

            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                throw new Error(data.error || `Failed to save product (${res.status})`);
            }

            const savedProduct = data.product || data;
            await onSave?.({ ...payload, ...savedProduct }, mode);
            onClose();
        } catch (err) {
            setSubmitError(err.message || 'Unable to save product to server.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const categoryOptions = ['Electronics', 'Furniture', 'Accessories', 'Office Supplies', 'Hardware', 'Software'];

    return (
        <div style={backdropStyle}>
            <div style={modalCardStyle}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '18px' }}>
                    <div>
                        <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 800, color: '#0F172A' }}>
                            {isEdit ? 'Edit Product' : 'Add New Product'}
                        </h3>
                        <p style={{ margin: '2px 0 0 0', fontSize: '0.78rem', color: '#64748B' }}>
                            {isEdit ? `Updating record for ${formData.id}` : 'Fill in the product catalog details below.'}
                        </p>
                    </div>
                    <button type="button" onClick={onClose} disabled={isSubmitting} style={closeBtnStyle}>✕</button>
                </div>

                {submitError && (
                    <div role="alert" style={submitErrorBoxStyle}>
                        {submitError}
                    </div>
                )}

                <form onSubmit={handleSubmit}>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                        <div>
                            <label style={labelStyle}>Product No.</label>
                            <input
                                type="text"
                                value={formData.id}
                                readOnly
                                style={{ ...inputStyle, background: '#F8FAFC', color: '#64748B', fontWeight: 700 }}
                            />
                        </div>

                        <div>
                            <label style={labelStyle}>Category *</label>
                            <select
                                value={formData.category}
                                onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                                style={inputStyle}
                            >
                                {categoryOptions.map((cat) => (
                                    <option key={cat} value={cat}>{cat}</option>
                                ))}
                            </select>
                            {errors.category && <span style={errorTextStyle}>{errors.category}</span>}
                        </div>
                    </div>

                    <div style={{ marginBottom: '14px' }}>
                        <label style={labelStyle}>Product Name *</label>
                        <input
                            type="text"
                            placeholder="e.g., Wireless Ergonomic Mouse"
                            value={formData.name}
                            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                            style={{ ...inputStyle, borderColor: errors.name ? '#EF4444' : '#CBD5E1' }}
                        />
                        {errors.name && <span style={errorTextStyle}>{errors.name}</span>}
                    </div>

                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px', marginBottom: '14px' }}>
                        <div>
                            <label style={labelStyle}>Current / Unit Price (₱) *</label>
                            <input
                                type="number"
                                step="0.01"
                                min="0"
                                placeholder="0.00"
                                value={formData.unit_price}
                                onChange={(e) => setFormData({ ...formData, unit_price: e.target.value })}
                                style={{ ...inputStyle, borderColor: errors.unit_price ? '#EF4444' : '#CBD5E1' }}
                            />
                            {errors.unit_price && <span style={errorTextStyle}>{errors.unit_price}</span>}
                        </div>

                        <div>
                            <label style={labelStyle}>Stock Quantity *</label>
                            <input
                                type="number"
                                step="1"
                                min="0"
                                placeholder="0"
                                value={formData.stock}
                                onChange={(e) => setFormData({ ...formData, stock: e.target.value })}
                                style={{ ...inputStyle, borderColor: errors.stock ? '#EF4444' : '#CBD5E1' }}
                            />
                            {errors.stock && <span style={errorTextStyle}>{errors.stock}</span>}
                        </div>
                    </div>

                    <div style={{ marginBottom: '22px' }}>
                        <label style={labelStyle}>Status</label>
                        <select
                            value={formData.status}
                            onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                            style={inputStyle}
                        >
                            <option value="Active">Active</option>
                            <option value="Inactive">Inactive</option>
                        </select>
                    </div>

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', borderTop: '1px solid #F1F5F9', paddingTop: '16px' }}>
                        <button type="button" onClick={onClose} disabled={isSubmitting} style={cancelBtnStyle}>
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || !isActionAllowed}
                            style={{
                                ...submitBtnStyle,
                                opacity: isSubmitting || !isActionAllowed ? 0.6 : 1,
                                cursor: isSubmitting || !isActionAllowed ? 'not-allowed' : 'pointer'
                            }}
                        >
                            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create Product'}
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

const submitErrorBoxStyle = {
    background: '#FEF2F2',
    border: '1px solid #FECACA',
    color: '#991B1B',
    borderRadius: '8px',
    padding: '10px 12px',
    marginBottom: '14px',
    fontSize: '0.78rem',
    fontWeight: 600
};

const labelStyle = {
    display: 'block',
    fontSize: '0.78rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '6px'
};

const inputStyle = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    fontSize: '0.84rem',
    color: '#0F172A',
    outline: 'none',
    boxSizing: 'border-box'
};

const errorTextStyle = {
    display: 'block',
    color: '#DC2626',
    fontSize: '0.72rem',
    marginTop: '4px',
    fontWeight: 600
};

const closeBtnStyle = {
    background: 'none',
    border: 'none',
    fontSize: '1rem',
    color: '#64748B',
    cursor: 'pointer',
    padding: '4px'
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

const submitBtnStyle = {
    background: '#1D4ED8',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 18px',
    fontSize: '0.82rem',
    fontWeight: 700,
    color: '#FFFFFF',
    cursor: 'pointer'
};