import React, { useState, useEffect, useMemo } from 'react';

export function PriceHistoryModal({
                                      isOpen,
                                      onClose,
                                      product = null,
                                      userId = '',
                                      currentUserName = 'Jose Marie',
                                      canCreate = true,
                                      canEdit = true,
                                      canDelete = true,
                                      showStatusAndStamp = true,
                                      onUpdateProductPrice
                                  }) {
    const [activeTab, setActiveTab] = useState('Active');
    const [entries, setEntries] = useState([]);
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState(null);
    const [formValues, setFormValues] = useState({
        effective_date: '',
        unit_price: '',
        status: 'Active'
    });
    const [formError, setFormError] = useState('');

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

    const formatPeso = (amount) => {
        const num = Number(amount) || 0;
        return `₱${num.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    useEffect(() => {
        if (!isOpen || !product) return;

        const basePrice = Number(product.unit_price) || 0;
        const initialHistory = Array.isArray(product.priceHistory) && product.priceHistory.length > 0
            ? product.priceHistory
            : [
                {
                    id: `${product.id}-PH-1`,
                    effective_date: '2026-06-01',
                    unit_price: basePrice,
                    status: 'Active',
                    stamp: product.stamp || 'CREATED system 2026-06-01 8:00 AM'
                },
                {
                    id: `${product.id}-PH-2`,
                    effective_date: '2026-01-01',
                    unit_price: Math.max(0, Number((basePrice * 0.9).toFixed(2))),
                    status: 'Active',
                    stamp: 'CREATED system 2026-01-01 8:00 AM'
                }
            ];

        setEntries(initialHistory);
        setActiveTab('Active');
        setIsEditorOpen(false);
        setEditingEntry(null);
        setFormError('');
    }, [isOpen, product]);

    const activeCount = useMemo(
        () => entries.filter((item) => item.status?.toLowerCase() === 'active').length,
        [entries]
    );
    const inactiveCount = useMemo(
        () => entries.filter((item) => item.status?.toLowerCase() === 'inactive').length,
        [entries]
    );
    const allCount = entries.length;

    const filteredEntries = useMemo(() => {
        const list = Array.isArray(entries) ? entries : [];
        const byTab = activeTab === 'All'
            ? list
            : list.filter((item) => item.status?.toLowerCase() === activeTab.toLowerCase());

        return [...byTab].sort((a, b) =>
            String(b.effective_date || '').localeCompare(String(a.effective_date || ''))
        );
    }, [entries, activeTab]);

    if (!isOpen || !product) return null;

    const isProductInactive = product.status?.toLowerCase() === 'inactive';
    const allowAddPrice = canCreate && !isProductInactive;
    const allowEditPrice = canEdit && !isProductInactive;
    const allowDeletePrice = canDelete && !isProductInactive;

    const syncCurrentPrice = (nextEntries) => {
        if (!onUpdateProductPrice) return;
        const sortedActive = [...nextEntries]
            .filter((item) => item.status?.toLowerCase() === 'active')
            .sort((a, b) => String(b.effective_date || '').localeCompare(String(a.effective_date || '')));
        const latestActive = sortedActive[0];
        onUpdateProductPrice(
            product.id,
            latestActive ? Number(latestActive.unit_price) : null,
            nextEntries
        );
    };

    const openAddPrice = () => {
        if (!allowAddPrice) return;
        const today = new Date().toISOString().slice(0, 10);
        setEditingEntry(null);
        setFormValues({
            effective_date: today,
            unit_price: product.unit_price ?? '',
            status: 'Active'
        });
        setFormError('');
        setIsEditorOpen(true);
    };

    const openEditPrice = (entry) => {
        if (!allowEditPrice) return;
        setEditingEntry(entry);
        setFormValues({
            effective_date: entry.effective_date || '',
            unit_price: entry.unit_price ?? '',
            status: entry.status || 'Active'
        });
        setFormError('');
        setIsEditorOpen(true);
    };

    const handleSavePriceEntry = (e) => {
        e.preventDefault();
        const priceNum = Number(formValues.unit_price);

        if (!formValues.effective_date) {
            setFormError('Piliin ang effective date.');
            return;
        }
        if (!Number.isFinite(priceNum) || priceNum <= 0) {
            setFormError('Maglagay ng valid na presyong mas mataas sa 0.');
            return;
        }

        const formattedPrice = parseFloat(priceNum.toFixed(2));
        const stamp = formatStamp(editingEntry ? 'EDITED' : 'CREATED');

        let updatedList;
        if (editingEntry) {
            updatedList = entries.map((item) =>
                item.id === editingEntry.id
                    ? {
                        ...item,
                        effective_date: formValues.effective_date,
                        unit_price: formattedPrice,
                        status: formValues.status,
                        stamp
                    }
                    : item
            );
        } else {
            const newEntry = {
                id: `${product.id}-PH-${Date.now()}`,
                effective_date: formValues.effective_date,
                unit_price: formattedPrice,
                status: formValues.status,
                stamp
            };
            updatedList = [newEntry, ...entries];
        }

        setEntries(updatedList);
        syncCurrentPrice(updatedList);
        setIsEditorOpen(false);
        setEditingEntry(null);
        setFormError('');
    };

    const handleDeletePriceEntry = (entry) => {
        if (!allowDeletePrice) return;
        const stamp = formatStamp('DELETED');
        const updatedList = entries.map((item) =>
            item.id === entry.id
                ? { ...item, status: 'Inactive', stamp }
                : item
        );
        setEntries(updatedList);
        syncCurrentPrice(updatedList);
    };

    const handleRestorePriceEntry = (entry) => {
        if (!allowEditPrice && !allowDeletePrice) return;
        const stamp = formatStamp('RESTORED');
        const updatedList = entries.map((item) =>
            item.id === entry.id
                ? { ...item, status: 'Active', stamp }
                : item
        );
        setEntries(updatedList);
        syncCurrentPrice(updatedList);
    };

    return (
        <div style={backdropStyle} data-user-id={userId}>
            <div style={modalCardStyle}>
                <div style={headerStyle}>
                    <div>
                        <h3 style={titleStyle}>Price History — {product.id}</h3>
                        <p style={subtitleStyle}>
                            {product.name} · Unit: {product.unit || 'pc'}
                        </p>
                    </div>
                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close price history modal"
                        style={closeBtnStyle}
                    >
                        ×
                    </button>
                </div>

                <div style={summaryStripStyle}>
                    <div>
                        <div style={summaryLabelStyle}>PRODUCT NO.</div>
                        <div style={summaryValueStyle}>{product.id}</div>
                    </div>
                    <div>
                        <div style={summaryLabelStyle}>PRODUCT NAME</div>
                        <div style={summaryValueStyle}>{product.name}</div>
                    </div>
                    <div>
                        <div style={summaryLabelStyle}>CATEGORY</div>
                        <div style={summaryValueRegularStyle}>{product.category || 'General'}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={summaryLabelStyle}>CURRENT UNIT PRICE</div>
                        <div style={summaryPriceStyle}>{formatPeso(product.unit_price)}</div>
                    </div>
                </div>

                <div style={toolbarStyle}>
                    <div style={tabGroupStyle}>
                        {[
                            { key: 'Active', label: `Active (${activeCount})` },
                            { key: 'Inactive', label: `Inactive (${inactiveCount})` },
                            { key: 'All', label: `All (${allCount})` }
                        ].map((tab) => {
                            const selected = activeTab === tab.key;
                            return (
                                <button
                                    key={tab.key}
                                    type="button"
                                    onClick={() => setActiveTab(tab.key)}
                                    style={{
                                        padding: '6px 14px',
                                        borderRadius: '7px',
                                        border: 'none',
                                        fontSize: '0.8rem',
                                        fontWeight: selected ? 700 : 500,
                                        background: selected ? '#FFFFFF' : 'transparent',
                                        color: selected ? '#0F172A' : '#64748B',
                                        boxShadow: selected ? '0 1px 2px rgba(15, 23, 42, 0.08)' : 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {tab.label}
                                </button>
                            );
                        })}
                    </div>

                    {allowAddPrice && (
                        <button
                            type="button"
                            onClick={openAddPrice}
                            style={addPriceBtnStyle}
                        >
                            + Add Price
                        </button>
                    )}
                </div>

                <div style={tableWrapperStyle}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                        <thead>
                        <tr style={theadRowStyle}>
                            <th style={thStyle}>EFFECTIVE DATE</th>
                            <th style={thStyle}>UNIT PRICE</th>
                            {showStatusAndStamp && <th style={thStyle}>STATUS</th>}
                            {showStatusAndStamp && <th style={thStyle}>STAMP</th>}
                            {(allowEditPrice || allowDeletePrice) && (
                                <th style={thStyle}>ACTIONS</th>
                            )}
                        </tr>
                        </thead>
                        <tbody>
                        {filteredEntries.map((entry) => {
                            const isInactive = entry.status?.toLowerCase() === 'inactive';
                            return (
                                <tr key={entry.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                    <td style={{ ...tdStyle, color: '#0F172A', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                        {entry.effective_date}
                                    </td>
                                    <td style={{ ...tdStyle, color: '#0F172A', fontWeight: 700, whiteSpace: 'nowrap' }}>
                                        {formatPeso(entry.unit_price)}
                                    </td>
                                    {showStatusAndStamp && (
                                        <td style={tdStyle}>
                                            <span
                                                style={{
                                                    background: isInactive ? '#FEE2E2' : '#DCFCE7',
                                                    color: isInactive ? '#B91C1C' : '#15803D',
                                                    padding: '3px 10px',
                                                    borderRadius: '999px',
                                                    fontSize: '0.72rem',
                                                    fontWeight: 700,
                                                    display: 'inline-block'
                                                }}
                                            >
                                                {entry.status}
                                            </span>
                                        </td>
                                    )}
                                    {showStatusAndStamp && (
                                        <td style={{ ...tdStyle, color: '#475569', fontSize: '0.75rem', lineHeight: 1.4 }}>
                                            {entry.stamp}
                                        </td>
                                    )}
                                    {(allowEditPrice || allowDeletePrice) && (
                                        <td style={tdStyle}>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                {allowEditPrice && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openEditPrice(entry)}
                                                        style={smallBtnStyle}
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                                {isInactive && (allowEditPrice || allowDeletePrice) && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRestorePriceEntry(entry)}
                                                        style={{
                                                            ...smallBtnStyle,
                                                            borderColor: '#BBF7D0',
                                                            background: '#F0FDF4',
                                                            color: '#15803D',
                                                        }}
                                                    >
                                                        Restore
                                                    </button>
                                                )}
                                                {allowDeletePrice && !isInactive && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeletePriceEntry(entry)}
                                                        style={smallBtnStyle}
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    )}
                                </tr>
                            );
                        })}
                        </tbody>
                    </table>
                </div>
            </div>

            {isEditorOpen && (
                <div style={subBackdropStyle}>
                    <div style={subModalCardStyle}>
                        <div style={subHeaderStyle}>
                            <div>
                                <h4 style={subTitleStyle}>
                                    {editingEntry ? 'Edit Price' : 'Add Price'}
                                </h4>
                                <p style={subSubtitleStyle}>
                                    {editingEntry
                                        ? 'Update effective unit price and status'
                                        : 'Set a new effective unit price'}
                                </p>
                            </div>
                            <button
                                type="button"
                                onClick={() => setIsEditorOpen(false)}
                                aria-label="Close price form"
                                style={closeBtnStyle}
                            >
                                ×
                            </button>
                        </div>

                        <form onSubmit={handleSavePriceEntry}>
                            <div style={formFieldGroupStyle}>
                                <label style={labelStyle}>Product Code</label>
                                <input
                                    type="text"
                                    value={product.id}
                                    disabled
                                    style={disabledInputStyle}
                                />
                            </div>

                            <div style={formFieldGroupStyle}>
                                <label style={labelStyle}>Effective Date</label>
                                <input
                                    type="date"
                                    value={formValues.effective_date}
                                    onChange={(e) => setFormValues({ ...formValues, effective_date: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>

                            <div style={formFieldGroupStyle}>
                                <label style={labelStyle}>Unit Price (₱)</label>
                                <input
                                    type="number"
                                    step="0.01"
                                    min="0"
                                    placeholder="0.00"
                                    value={formValues.unit_price}
                                    onChange={(e) => setFormValues({ ...formValues, unit_price: e.target.value })}
                                    style={inputStyle}
                                />
                            </div>

                            {editingEntry && (
                                <div style={formFieldGroupStyle}>
                                    <label style={labelStyle}>Status</label>
                                    <select
                                        value={formValues.status}
                                        onChange={(e) => setFormValues({ ...formValues, status: e.target.value })}
                                        style={inputStyle}
                                    >
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>
                                </div>
                            )}

                            {formError && <div style={errorTextStyle}>{formError}</div>}

                            <div style={subActionsStyle}>
                                <button
                                    type="submit"
                                    style={savePriceBtnStyle}
                                >
                                    Save Price
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsEditorOpen(false)}
                                    style={cancelBtnStyle}
                                >
                                    Cancel
                                </button>
                            </div>
                        </form>
                    </div>
                </div>
            )}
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
    padding: '20px',
    zIndex: 60,
    fontFamily: "'Plus Jakarta Sans', sans-serif",
    boxSizing: 'border-box'
};

const modalCardStyle = {
    background: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    width: '100%',
    maxWidth: '760px',
    padding: '24px 28px',
    boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.22)',
    boxSizing: 'border-box'
};

const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '18px'
};

const titleStyle = {
    margin: 0,
    fontSize: '1.2rem',
    fontWeight: 800,
    color: '#0F172A',
    letterSpacing: '-0.02em'
};

const subtitleStyle = {
    margin: '4px 0 0 0',
    fontSize: '0.82rem',
    color: '#64748B'
};

const closeBtnStyle = {
    background: 'none',
    border: 'none',
    fontSize: '1.2rem',
    color: '#64748B',
    cursor: 'pointer',
    padding: '4px 8px',
    lineHeight: 1
};

const summaryStripStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '16px',
    flexWrap: 'wrap',
    background: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: '10px',
    padding: '12px 16px',
    marginBottom: '16px'
};

const summaryLabelStyle = {
    fontSize: '0.66rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    color: '#64748B',
    marginBottom: '3px'
};

const summaryValueStyle = {
    fontSize: '0.86rem',
    fontWeight: 700,
    color: '#0F172A'
};

const summaryValueRegularStyle = {
    fontSize: '0.84rem',
    fontWeight: 600,
    color: '#334155'
};

const summaryPriceStyle = {
    fontSize: '0.92rem',
    fontWeight: 800,
    color: '#25329A'
};

const toolbarStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '12px',
    flexWrap: 'wrap',
    marginBottom: '16px'
};

const tabGroupStyle = {
    display: 'inline-flex',
    background: '#F1F5F9',
    padding: '4px',
    borderRadius: '10px',
    border: '1px solid #E2E8F0'
};

const addPriceBtnStyle = {
    background: '#25329A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '9px 16px',
    fontSize: '0.82rem',
    fontWeight: 700,
    cursor: 'pointer'
};

const subBackdropStyle = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.5)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    zIndex: 70,
    boxSizing: 'border-box'
};

const subModalCardStyle = {
    background: '#FFFFFF',
    borderRadius: '14px',
    border: '1px solid #E2E8F0',
    width: '100%',
    maxWidth: '420px',
    padding: '20px 24px',
    boxShadow: '0 20px 40px -12px rgba(15, 23, 42, 0.25)',
    boxSizing: 'border-box'
};

const subHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px'
};

const subTitleStyle = {
    margin: 0,
    fontSize: '1.05rem',
    fontWeight: 800,
    color: '#0F172A'
};

const subSubtitleStyle = {
    margin: '3px 0 0 0',
    fontSize: '0.78rem',
    color: '#64748B'
};

const formFieldGroupStyle = {
    marginBottom: '12px'
};

const labelStyle = {
    display: 'block',
    fontSize: '0.75rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '5px'
};

const inputStyle = {
    width: '100%',
    height: '38px',
    padding: '0 10px',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    background: '#FFFFFF',
    fontSize: '0.82rem',
    color: '#0F172A',
    boxSizing: 'border-box'
};

const disabledInputStyle = {
    ...inputStyle,
    background: '#F8FAFC',
    color: '#334155',
    cursor: 'not-allowed'
};

const errorTextStyle = {
    color: '#DC2626',
    fontSize: '0.75rem',
    fontWeight: 600,
    marginTop: '8px'
};

const subActionsStyle = {
    display: 'flex',
    justifyContent: 'flex-end',
    gap: '8px',
    marginTop: '16px'
};

const savePriceBtnStyle = {
    background: '#25329A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '8px 16px',
    fontSize: '0.8rem',
    fontWeight: 700,
    cursor: 'pointer'
};

const cancelBtnStyle = {
    background: '#FFFFFF',
    color: '#334155',
    border: '1px solid #CBD5E1',
    borderRadius: '8px',
    padding: '8px 14px',
    fontSize: '0.8rem',
    fontWeight: 600,
    cursor: 'pointer'
};

const tableWrapperStyle = {
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    overflow: 'hidden',
    background: '#FFFFFF'
};

const theadRowStyle = {
    background: '#F8FAFC',
    color: '#64748B',
    textTransform: 'uppercase',
    fontSize: '0.7rem',
    fontWeight: 700,
    letterSpacing: '0.04em',
    borderBottom: '1px solid #E2E8F0'
};

const thStyle = {
    padding: '12px 16px'
};

const tdStyle = {
    padding: '14px 16px'
};

const smallBtnStyle = {
    padding: '5px 11px',
    borderRadius: '6px',
    border: '1px solid #E2E8F0',
    background: '#FFFFFF',
    color: '#334155',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer'
};
