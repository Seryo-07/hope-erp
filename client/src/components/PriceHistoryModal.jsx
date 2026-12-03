import React, { useState, useEffect, useMemo, useCallback } from 'react';

const resolveApiBaseUrl = () => {
    try {
        if (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) {
            return String(import.meta.env.VITE_API_URL).replace(/\/+$/, '');
        }
    } catch (_) {
        // Fallback to default localhost URL
    }
    return 'http://localhost:5000';
};

const API_BASE_URL = resolveApiBaseUrl();
const DEFAULT_USER_ID = 'f01f0ba6-c00d-43bc-ac53-018ec4cd9a95';

export function PriceHistoryModal({
                                      isOpen,
                                      onClose,
                                      product = null,
                                      userId = DEFAULT_USER_ID,
                                      currentUserName = 'Jose Marie',
                                      canCreate = true,
                                      canEdit = true,
                                      canDelete = true,
                                      onUpdateProductPrice
                                  }) {
    const [activeTab, setActiveTab] = useState('Active');
    const [entries, setEntries] = useState([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [listError, setListError] = useState('');
    const [isEditorOpen, setIsEditorOpen] = useState(false);
    const [editingEntry, setEditingEntry] = useState(null);
    const [formValues, setFormValues] = useState({
        effective_date: '',
        unit_price: '',
        status: 'Active'
    });
    const [formError, setFormError] = useState('');

    const prodCode = useMemo(
        () => String(product?.prodcode ?? product?.id ?? '').trim(),
        [product]
    );

    const buildHeaders = useCallback((includeJson = false) => {
        const headers = {
            'x-user-id': userId || DEFAULT_USER_ID
        };
        if (currentUserName) {
            headers['x-user-name'] = currentUserName;
        }
        if (includeJson) {
            headers['Content-Type'] = 'application/json';
        }
        return headers;
    }, [userId, currentUserName]);

    const normalizeEntry = useCallback((row) => {
        const effDate = row.effective_date || row.effdate || '';
        const priceVal = Number(row.unit_price ?? row.unitprice ?? 0);
        const isInactive =
            Boolean(row.is_deleted) || String(row.status || '').toLowerCase() === 'inactive';

        return {
            id: row.id || `${prodCode}__${effDate}`,
            prodcode: row.prodcode || prodCode,
            effective_date: effDate,
            effdate: effDate,
            unit_price: Number.isFinite(priceVal) ? priceVal : 0,
            unitprice: Number.isFinite(priceVal) ? priceVal : 0,
            is_deleted: isInactive,
            status: isInactive ? 'Inactive' : 'Active',
            stamp: row.stamp || ''
        };
    }, [prodCode]);

    const formatPeso = (amount) => {
        const num = Number(amount) || 0;
        return `₱${num.toLocaleString('en-PH', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2
        })}`;
    };

    const syncCurrentPrice = useCallback((nextEntries) => {
        if (!onUpdateProductPrice || !product) return;
        const sortedActive = [...nextEntries]
            .filter((item) => item.status?.toLowerCase() === 'active')
            .sort((a, b) => String(b.effective_date || '').localeCompare(String(a.effective_date || '')));
        const latestActive = sortedActive[0];
        onUpdateProductPrice(
            product.id ?? prodCode,
            latestActive ? Number(latestActive.unit_price) : null,
            nextEntries
        );
    }, [onUpdateProductPrice, product, prodCode]);

    const fetchPriceHistory = useCallback(async ({ syncParent = false } = {}) => {
        if (!prodCode) return;
        setIsLoading(true);
        setListError('');

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/products/${encodeURIComponent(prodCode)}/price-history`,
                {
                    method: 'GET',
                    headers: buildHeaders(false)
                }
            );

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data.error || `Failed to load price history (${response.status})`);
            }

            const rawList = Array.isArray(data.priceHistory)
                ? data.priceHistory
                : Array.isArray(data.entries)
                    ? data.entries
                    : [];

            const normalized = rawList.map(normalizeEntry);
            setEntries(normalized);
            if (syncParent) {
                syncCurrentPrice(normalized);
            }
        } catch (err) {
            setListError(err.message || 'Unable to fetch price history from server.');
        } finally {
            setIsLoading(false);
        }
    }, [prodCode, buildHeaders, normalizeEntry, syncCurrentPrice]);

    useEffect(() => {
        if (!isOpen || !product || !prodCode) return;

        setActiveTab('Active');
        setIsEditorOpen(false);
        setEditingEntry(null);
        setFormError('');
        fetchPriceHistory({ syncParent: false });
    }, [isOpen, product, prodCode, fetchPriceHistory]);

    const activeCount = useMemo(
        () => entries.filter((item) => item.status?.toLowerCase() === 'active').length,
        [entries]
    );
    const inactiveCount = useMemo(
        () => entries.filter((item) => item.status?.toLowerCase() === 'inactive').length,
        [entries]
    );
    const allCount = entries.length;

    const activePriceForDisplay = useMemo(() => {
        const latestActive = [...entries]
            .filter((item) => item.status?.toLowerCase() === 'active')
            .sort((a, b) => String(b.effective_date || '').localeCompare(String(a.effective_date || '')))[0];
        if (latestActive) return latestActive.unit_price;
        return product?.unit_price ?? product?.unitprice ?? 0;
    }, [entries, product]);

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

    const displayName = product.name || product.description || prodCode;

    const openAddPrice = () => {
        if (!allowAddPrice) return;
        const today = new Date().toISOString().slice(0, 10);
        setEditingEntry(null);
        setFormValues({
            effective_date: today,
            unit_price: activePriceForDisplay || '',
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

    const handleSavePriceEntry = async (e) => {
        e.preventDefault();
        const priceNum = Number(formValues.unit_price);

        if (!formValues.effective_date) {
            setFormError('Please select an effective date.');
            return;
        }
        if (!Number.isFinite(priceNum) || priceNum <= 0) {
            setFormError('Please enter a valid unit price greater than 0.');
            return;
        }

        const formattedPrice = Number(priceNum.toFixed(2));
        setIsSubmitting(true);
        setFormError('');

        try {
            let response;
            if (editingEntry) {
                const targetDate = editingEntry.effective_date || formValues.effective_date;
                response = await fetch(
                    `${API_BASE_URL}/api/products/${encodeURIComponent(prodCode)}/price-history/${encodeURIComponent(targetDate)}`,
                    {
                        method: 'PATCH',
                        headers: buildHeaders(true),
                        body: JSON.stringify({
                            unitprice: formattedPrice,
                            status: formValues.status,
                            is_deleted: formValues.status?.toLowerCase() === 'inactive'
                        })
                    }
                );
            } else {
                response = await fetch(
                    `${API_BASE_URL}/api/products/${encodeURIComponent(prodCode)}/price-history`,
                    {
                        method: 'POST',
                        headers: buildHeaders(true),
                        body: JSON.stringify({
                            effdate: formValues.effective_date,
                            unitprice: formattedPrice,
                            status: formValues.status,
                            is_deleted: formValues.status?.toLowerCase() === 'inactive'
                        })
                    }
                );
            }

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data.error || `Failed to save price entry (${response.status})`);
            }

            await fetchPriceHistory({ syncParent: true });
            setIsEditorOpen(false);
            setEditingEntry(null);
        } catch (err) {
            setFormError(err.message || 'Unable to save price entry.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeletePriceEntry = async (entry) => {
        if (!allowDeletePrice || isSubmitting) return;
        const targetDate = entry.effective_date || entry.effdate;
        if (!targetDate) return;

        setIsSubmitting(true);
        setListError('');

        try {
            const response = await fetch(
                `${API_BASE_URL}/api/products/${encodeURIComponent(prodCode)}/price-history/${encodeURIComponent(targetDate)}`,
                {
                    method: 'PATCH',
                    headers: buildHeaders(true),
                    body: JSON.stringify({
                        status: 'Inactive',
                        is_deleted: true
                    })
                }
            );

            const data = await response.json().catch(() => ({}));
            if (!response.ok) {
                throw new Error(data.error || `Failed to deactivate price entry (${response.status})`);
            }

            await fetchPriceHistory({ syncParent: true });
        } catch (err) {
            setListError(err.message || 'Unable to mark price entry as Inactive.');
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div style={backdropStyle}>
            <div style={modalCardStyle}>
                <div style={headerStyle}>
                    <div>
                        <h3 style={titleStyle}>Price History — {prodCode}</h3>
                        <p style={subtitleStyle}>
                            {displayName} · Unit: {product.unit || 'pcs'}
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
                        <div style={summaryValueStyle}>{prodCode}</div>
                    </div>
                    <div>
                        <div style={summaryLabelStyle}>PRODUCT NAME</div>
                        <div style={summaryValueStyle}>{displayName}</div>
                    </div>
                    <div>
                        <div style={summaryLabelStyle}>CATEGORY</div>
                        <div style={summaryValueRegularStyle}>{product.category || 'General'}</div>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                        <div style={summaryLabelStyle}>CURRENT UNIT PRICE</div>
                        <div style={summaryPriceStyle}>{formatPeso(activePriceForDisplay)}</div>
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
                                        fontFamily: 'inherit',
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
                            disabled={isSubmitting}
                            style={addPriceBtnStyle}
                        >
                            + Add Price
                        </button>
                    )}
                </div>

                {listError && <div style={errorBannerStyle}>{listError}</div>}

                <div style={tableWrapperStyle}>
                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                        <thead>
                        <tr style={theadRowStyle}>
                            <th style={thStyle}>EFFECTIVE DATE</th>
                            <th style={thStyle}>UNIT PRICE</th>
                            <th style={thStyle}>STATUS</th>
                            <th style={thStyle}>STAMP</th>
                            {(allowEditPrice || allowDeletePrice) && (
                                <th style={thStyle}>ACTIONS</th>
                            )}
                        </tr>
                        </thead>
                        <tbody>
                        {isLoading ? (
                            <tr>
                                <td colSpan={5} style={{ ...tdStyle, textAlign: 'center', color: '#64748B' }}>
                                    Loading price history...
                                </td>
                            </tr>
                        ) : filteredEntries.length === 0 ? (
                            <tr>
                                <td colSpan={5} style={{ ...tdStyle, textAlign: 'center', color: '#64748B' }}>
                                    No {activeTab.toLowerCase()} price history records found.
                                </td>
                            </tr>
                        ) : (
                            filteredEntries.map((entry) => {
                                const isInactive = entry.status?.toLowerCase() === 'inactive';
                                return (
                                    <tr key={entry.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                        <td style={{ ...tdStyle, color: '#0F172A', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                            {entry.effective_date}
                                        </td>
                                        <td style={{ ...tdStyle, color: '#0F172A', fontWeight: 700, whiteSpace: 'nowrap' }}>
                                            {formatPeso(entry.unit_price)}
                                        </td>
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
                                        <td style={{ ...tdStyle, color: '#475569', fontSize: '0.75rem', lineHeight: 1.4 }}>
                                            {entry.stamp}
                                        </td>
                                        {(allowEditPrice || allowDeletePrice) && (
                                            <td style={tdStyle}>
                                                <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                    {allowEditPrice && (
                                                        <button
                                                            type="button"
                                                            onClick={() => openEditPrice(entry)}
                                                            disabled={isSubmitting}
                                                            style={smallBtnStyle}
                                                        >
                                                            Edit
                                                        </button>
                                                    )}
                                                    {allowDeletePrice && !isInactive && (
                                                        <button
                                                            type="button"
                                                            onClick={() => handleDeletePriceEntry(entry)}
                                                            disabled={isSubmitting}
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
                            })
                        )}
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
                                    value={prodCode}
                                    disabled
                                    style={disabledInputStyle}
                                />
                            </div>

                            <div style={formFieldGroupStyle}>
                                <label style={labelStyle}>Effective Date</label>
                                <input
                                    type="date"
                                    value={formValues.effective_date}
                                    disabled={Boolean(editingEntry)}
                                    onChange={(e) => setFormValues({ ...formValues, effective_date: e.target.value })}
                                    style={editingEntry ? disabledInputStyle : inputStyle}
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
                                    disabled={isSubmitting}
                                    style={savePriceBtnStyle}
                                >
                                    {isSubmitting ? 'Saving...' : 'Save Price'}
                                </button>
                                <button
                                    type="button"
                                    onClick={() => setIsEditorOpen(false)}
                                    disabled={isSubmitting}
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
    maxWidth: '820px',
    padding: '24px 28px',
    boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.22)',
    boxSizing: 'border-box'
};

const headerStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '16px'
};

const titleStyle = {
    margin: 0,
    fontSize: '1.25rem',
    fontWeight: 800,
    color: '#0F172A',
    letterSpacing: '-0.02em'
};

const subtitleStyle = {
    margin: '4px 0 0 0',
    fontSize: '0.82rem',
    color: '#64748B'
};

const summaryStripStyle = {
    display: 'grid',
    gridTemplateColumns: 'repeat(auto-fit, minmax(140px, 1fr))',
    gap: '16px',
    background: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: '12px',
    padding: '14px 18px',
    marginBottom: '16px',
    alignItems: 'center'
};

const summaryLabelStyle = {
    fontSize: '0.68rem',
    fontWeight: 700,
    color: '#64748B',
    textTransform: 'uppercase',
    letterSpacing: '0.04em',
    marginBottom: '4px'
};

const summaryValueStyle = {
    fontSize: '0.9rem',
    fontWeight: 800,
    color: '#0F172A'
};

const summaryValueRegularStyle = {
    fontSize: '0.88rem',
    fontWeight: 500,
    color: '#334155'
};

const summaryPriceStyle = {
    fontSize: '1rem',
    fontWeight: 800,
    color: '#25329A'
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
    fontFamily: 'inherit',
    fontSize: '0.82rem',
    fontWeight: 700,
    cursor: 'pointer'
};

const subBackdropStyle = {
    position: 'fixed',
    inset: 0,
    background: 'rgba(15, 23, 42, 0.35)',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    padding: '20px',
    zIndex: 70,
    boxSizing: 'border-box'
};

const subModalCardStyle = {
    background: '#FFFFFF',
    borderRadius: '16px',
    border: '1px solid #E2E8F0',
    width: '100%',
    maxWidth: '460px',
    padding: '24px',
    boxShadow: '0 24px 48px -12px rgba(15, 23, 42, 0.25)',
    boxSizing: 'border-box'
};

const subHeaderStyle = {
    display: 'flex',
    justifyContent: 'space-between',
    alignItems: 'flex-start',
    marginBottom: '18px'
};

const subTitleStyle = {
    margin: 0,
    fontSize: '1.15rem',
    fontWeight: 800,
    color: '#0F172A',
    letterSpacing: '-0.02em'
};

const subSubtitleStyle = {
    margin: '4px 0 0 0',
    fontSize: '0.8rem',
    color: '#64748B'
};

const formFieldGroupStyle = {
    marginBottom: '14px'
};

const labelStyle = {
    display: 'block',
    fontSize: '0.8rem',
    fontWeight: 700,
    color: '#0F172A',
    marginBottom: '6px'
};

const inputStyle = {
    width: '100%',
    height: '40px',
    padding: '0 12px',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    background: '#FFFFFF',
    fontFamily: 'inherit',
    fontSize: '0.84rem',
    color: '#0F172A',
    boxSizing: 'border-box'
};

const disabledInputStyle = {
    ...inputStyle,
    background: '#F8FAFC',
    color: '#334155',
    cursor: 'not-allowed'
};

const errorBannerStyle = {
    background: '#FEF2F2',
    border: '1px solid #FECACA',
    color: '#B91C1C',
    borderRadius: '8px',
    padding: '10px 14px',
    fontSize: '0.8rem',
    fontWeight: 600,
    marginBottom: '14px'
};

const errorTextStyle = {
    color: '#DC2626',
    fontSize: '0.76rem',
    fontWeight: 600,
    marginTop: '6px'
};

const subActionsStyle = {
    display: 'flex',
    alignItems: 'center',
    gap: '10px',
    marginTop: '20px'
};

const savePriceBtnStyle = {
    background: '#25329A',
    color: '#FFFFFF',
    border: 'none',
    borderRadius: '8px',
    padding: '10px 20px',
    fontFamily: 'inherit',
    fontSize: '0.84rem',
    fontWeight: 700,
    cursor: 'pointer'
};

const cancelBtnStyle = {
    background: '#FFFFFF',
    color: '#0F172A',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    padding: '10px 18px',
    fontFamily: 'inherit',
    fontSize: '0.84rem',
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
    fontFamily: 'inherit',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer'
};