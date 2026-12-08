import React, { useEffect, useMemo, useState } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const FALLBACK_APP_USER_ID = 'f01f0ba6-c00d-43bc-ac53-018ec4cd9a95';

const navItemStyle = {
    padding: '10px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    color: '#94A3B8',
    fontWeight: 500,
    marginBottom: '4px',
    background: 'transparent',
    border: 'none',
    width: '100%',
    textAlign: 'left',
    fontFamily: 'inherit',
    fontSize: '0.86rem',
    lineHeight: 'normal',
    appearance: 'none',
    boxSizing: 'border-box',
};

const activeNavItemStyle = {
    ...navItemStyle,
    background: '#3730A3',
    color: '#FFFFFF',
    fontWeight: 600,
};

const rowActionBtnStyle = {
    padding: '5px 12px',
    borderRadius: '6px',
    border: '1px solid #E2E8F0',
    background: '#FFFFFF',
    color: '#334155',
    fontFamily: 'inherit',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    lineHeight: 1.2,
    boxSizing: 'border-box',
};

const formatCurrency = (value) => {
    if (value === null || value === undefined || value === '') return 'Missing Price';
    const num = Number(value);
    if (Number.isNaN(num)) return '₱0.00';
    return new Intl.NumberFormat('en-PH', {
        style: 'currency',
        currency: 'PHP',
        minimumFractionDigits: 2,
    }).format(num);
};

const formatDateDisplay = (dateStr) => {
    if (!dateStr) return '—';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
    });
};

const getTodayDateInput = () => {
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - tzOffset).toISOString().slice(0, 10);
};

const generateNextTransNo = (salesList = []) => {
    let maxNum = 0;
    for (const sale of salesList) {
        const raw = String(sale?.transno ?? sale?.trans_no ?? '').trim();
        const match = raw.match(/(\d+)$/);
        if (match) {
            const parsed = parseInt(match[1], 10);
            if (!Number.isNaN(parsed) && parsed > maxNum) {
                maxNum = parsed;
            }
        }
    }
    return `SL-${String(maxNum + 1).padStart(4, '0')}`;
};

const getInitials = (name) => {
    if (!name) return 'JM';
    const parts = String(name).trim().split(' ').filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return String(name).slice(0, 2).toUpperCase();
};

const BrandLayersIcon = ({ size = 16, stroke = '#FFFFFF' }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
    >
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
    </svg>
);

export default function Sales({ onNavigate, currentUser, onSelectSale }) {
    const [sales, setSales] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [salespersons, setSalespersons] = useState([]);

    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [errorBanner, setErrorBanner] = useState('');
    const [statusToast, setStatusToast] = useState('');

    // New Sale Header / Form State
    const [isNewSaleOpen, setIsNewSaleOpen] = useState(true);
    const [transNo, setTransNo] = useState('SL-0001');
    const [salesDate, setSalesDate] = useState(getTodayDateInput());
    const [selectedCustNo, setSelectedCustNo] = useState('');
    const [selectedEmpNo, setSelectedEmpNo] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    // Sale Details Modal State
    const [selectedSaleDetail, setSelectedSaleDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState('');

    const roleText = String(currentUser?.role || 'User');
    const roleLower = roleText.toLowerCase();
    const isSuperadmin = roleLower === 'superadmin';
    const isAdmin = roleLower === 'admin';
    const canManageHr = isSuperadmin || isAdmin;
    const canManageUsers = isSuperadmin || isAdmin;
    const displayName = currentUser?.full_name || currentUser?.email || 'User';

    const getAvatarStyle = () => {
        if (isSuperadmin) return { bg: '#FACC15', text: '#0F172A', badgeBg: '#FEF08A', badgeText: '#854D0E' };
        if (isAdmin) return { bg: '#9333EA', text: '#FFFFFF', badgeBg: '#F3E8FF', badgeText: '#7E22CE' };
        return { bg: '#00C853', text: '#0F172A', badgeBg: '#DCFCE7', badgeText: '#15803D' };
    };

    const avatarColors = getAvatarStyle();

    const authHeaders = useMemo(() => {
        const headers = { 'Content-Type': 'application/json' };
        const userId = currentUser?.id || currentUser?.user_id || FALLBACK_APP_USER_ID;
        if (userId) headers['x-user-id'] = userId;
        if (currentUser?.role) headers['x-user-role'] = currentUser.role;
        const token = currentUser?.token || currentUser?.access_token;
        if (token) headers.Authorization = `Bearer ${token}`;
        return headers;
    }, [currentUser]);

    const loadReferenceAndSalesData = async () => {
        setLoading(true);
        setErrorBanner('');

        try {
            const [custRes, empRes, salesRes] = await Promise.allSettled([
                fetch(`${API_BASE_URL}/api/customers?status=Active`, { headers: authHeaders }),
                fetch(`${API_BASE_URL}/api/employees?status=Active`, { headers: authHeaders }),
                fetch(`${API_BASE_URL}/api/sales`, { headers: authHeaders }),
            ]);

            if (custRes.status === 'fulfilled' && custRes.value.ok) {
                const custJson = await custRes.value.json();
                const custList = Array.isArray(custJson)
                    ? custJson
                    : custJson?.customers || custJson?.data || [];
                setCustomers(custList.filter((c) => !c.is_deleted));
            }

            if (empRes.status === 'fulfilled' && empRes.value.ok) {
                const empJson = await empRes.value.json();
                const empList = Array.isArray(empJson)
                    ? empJson
                    : empJson?.employees || empJson?.data || [];
                setSalespersons(empList.filter((e) => !e.is_deleted));
            }

            let loadedSales = [];
            if (salesRes.status === 'fulfilled' && salesRes.value.ok) {
                const salesJson = await salesRes.value.json();
                loadedSales = Array.isArray(salesJson)
                    ? salesJson
                    : salesJson?.sales || salesJson?.data || [];
                loadedSales = loadedSales.filter((s) => !s.is_deleted);
            }

            setSales(loadedSales);
            setTransNo(generateNextTransNo(loadedSales));
        } catch (err) {
            setErrorBanner(err?.message || 'Failed to load sales data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadReferenceAndSalesData();
    }, []);

    const customerMap = useMemo(() => {
        const map = new Map();
        for (const c of customers) {
            map.set(String(c.custno), c.custname || c.custno);
        }
        return map;
    }, [customers]);

    const salespersonMap = useMemo(() => {
        const map = new Map();
        for (const e of salespersons) {
            const fullName =
                e.full_name ||
                `${e.firstname || ''} ${e.lastname || ''}`.trim() ||
                e.empno;
            map.set(String(e.empno), fullName);
        }
        return map;
    }, [salespersons]);

    const filteredSales = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        if (!q) return sales;
        return sales.filter((sale) => {
            const tNo = String(sale.transno ?? sale.trans_no ?? '').toLowerCase();
            const custName = String(
                sale.custname || customerMap.get(String(sale.custno)) || sale.custno || ''
            ).toLowerCase();
            const empName = String(
                sale.salesperson_name ||
                    sale.emp_name ||
                    salespersonMap.get(String(sale.empno)) ||
                    sale.empno ||
                    ''
            ).toLowerCase();
            return tNo.includes(q) || custName.includes(q) || empName.includes(q);
        });
    }, [sales, searchQuery, customerMap, salespersonMap]);

    const resetNewSaleHeader = (currentSalesList = sales) => {
        setTransNo(generateNextTransNo(currentSalesList));
        setSalesDate(getTodayDateInput());
        setSelectedCustNo('');
        setSelectedEmpNo('');
        setFieldErrors({});
    };

    const handleCreateSale = async (e) => {
        e.preventDefault();
        setStatusToast('');
        setErrorBanner('');

        const errors = {};
        if (!salesDate) errors.salesDate = 'Sales date is required.';
        if (!selectedCustNo) errors.custno = 'Please select a customer.';
        if (!selectedEmpNo) errors.empno = 'Please select a salesperson.';

        setFieldErrors(errors);
        if (Object.keys(errors).length > 0) return;

        setSubmitting(true);
        const custName = customerMap.get(String(selectedCustNo)) || selectedCustNo;
        const empName = salespersonMap.get(String(selectedEmpNo)) || selectedEmpNo;

        const payload = {
            transno: transNo,
            salesdate: salesDate,
            custno: selectedCustNo,
            empno: selectedEmpNo,
            total_amount: 0,
            is_deleted: false,
        };

        try {
            const res = await fetch(`${API_BASE_URL}/api/sales`, {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify(payload),
            });

            if (res.ok) {
                const savedJson = await res.json();
                const createdSale = {
                    ...(savedJson?.sale || savedJson?.data || savedJson || payload),
                    custname: custName,
                    salesperson_name: empName,
                };
                const updatedList = [createdSale, ...sales];
                setSales(updatedList);
                resetNewSaleHeader(updatedList);
                setStatusToast(`Sale ${createdSale.transno || transNo} created.`);
            } else {
                const fallbackSale = {
                    ...payload,
                    custname: custName,
                    salesperson_name: empName,
                };
                const updatedList = [fallbackSale, ...sales];
                setSales(updatedList);
                resetNewSaleHeader(updatedList);
                setStatusToast(
                    `Sale ${transNo} added to session list (/api/sales endpoint pending).`
                );
            }
        } catch (err) {
            const fallbackSale = {
                ...payload,
                custname: custName,
                salesperson_name: empName,
            };
            const updatedList = [fallbackSale, ...sales];
            setSales(updatedList);
            resetNewSaleHeader(updatedList);
            setStatusToast(`Sale ${transNo} prepared locally (${err?.message || 'offline'}).`);
        } finally {
            setSubmitting(false);
        }
    };

    const handleRowClick = async (sale) => {
        if (typeof onSelectSale === 'function') {
            onSelectSale(sale);
            return;
        }

        const tNo = String(sale?.transno ?? sale?.trans_no ?? '').trim();
        const fallbackSale = {
            ...sale,
            transno: tNo,
            custname: sale.custname || customerMap.get(String(sale.custno)) || sale.custno || '—',
            salesperson_name:
                sale.salesperson_name ||
                sale.emp_name ||
                salespersonMap.get(String(sale.empno)) ||
                sale.empno ||
                '—',
        };

        setSelectedSaleDetail({ sale: fallbackSale, items: [] });
        setDetailError('');
        setDetailLoading(true);

        if (!tNo) {
            setDetailLoading(false);
            return;
        }

        try {
            const res = await fetch(`${API_BASE_URL}/api/sales/${encodeURIComponent(tNo)}/details`, {
                headers: authHeaders,
            });
            if (res.ok) {
                const json = await res.json();
                setSelectedSaleDetail({
                    sale: json?.sale || fallbackSale,
                    items: Array.isArray(json?.items) ? json.items : [],
                });
            } else {
                const errJson = await res.json().catch(() => null);
                setDetailError(errJson?.error || 'Showing saved header summary (no line items returned).');
            }
        } catch {
            setDetailError('Showing saved header summary (unable to load line items).');
        } finally {
            setDetailLoading(false);
        }
    };

    return (
        <div
            style={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%',
                background: '#F8FAFC',
                color: '#0F172A',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                boxSizing: 'border-box',
                scrollbarGutter: 'stable',
            }}
        >
            {/* ----------------- SIDEBAR (LOCKED 256px) ----------------- */}
            <aside
                style={{
                    width: '256px',
                    minWidth: '256px',
                    maxWidth: '256px',
                    background: '#0B1120',
                    color: '#94A3B8',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                    boxSizing: 'border-box',
                }}
            >
                <div>
                    <div
                        style={{
                            height: '64px',
                            minHeight: '64px',
                            padding: '0 20px',
                            borderBottom: '1px solid rgba(255,255,255,0.05)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            boxSizing: 'border-box',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <div
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    background: '#4F46E5',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <BrandLayersIcon size={16} stroke="#FFFFFF" />
                            </div>
                            <span
                                style={{
                                    fontWeight: 800,
                                    fontSize: '0.95rem',
                                    color: '#FFFFFF',
                                    whiteSpace: 'nowrap',
                                    letterSpacing: '-0.2px',
                                }}
                            >
                                HOPE, Inc. ERP
                            </span>
                        </div>
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#64748B"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ cursor: 'pointer', flexShrink: 0 }}
                        >
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <line x1="9" y1="3" x2="9" y2="21" />
                        </svg>
                    </div>

                    <nav style={{ padding: '16px 12px', fontSize: '0.86rem', boxSizing: 'border-box' }}>
                        <div
                            style={{
                                padding: '4px 12px 10px',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                color: '#64748B',
                                letterSpacing: '0.6px',
                            }}
                        >
                            WORKSPACE
                        </div>

                        <button type="button" onClick={() => onNavigate?.('dashboard')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="14" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                            </svg>
                            <span>Dashboard</span>
                        </button>

                        <button type="button" onClick={() => onNavigate?.('customers')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            <span>Customers</span>
                        </button>

                        <button type="button" onClick={() => onNavigate?.('products')} style={navItemStyle}>
                            <BrandLayersIcon size={17} stroke="currentColor" />
                            <span>Products</span>
                        </button>

                        {canManageHr && (
                            <button type="button" onClick={() => onNavigate?.('hr')} style={navItemStyle}>
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                                <span>Human Resources</span>
                            </button>
                        )}

                        <button type="button" onClick={() => onNavigate?.('sales')} style={activeNavItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <line x1="18" y1="20" x2="18" y2="10" />
                                <line x1="12" y1="20" x2="12" y2="4" />
                                <line x1="6" y1="20" x2="6" y2="14" />
                            </svg>
                            <span>Sales</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => onNavigate?.('reports')}
                            style={{ ...navItemStyle, marginBottom: '18px' }}
                        >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <span>Reports</span>
                        </button>

                        {canManageUsers && (
                            <>
                                <div
                                    style={{
                                        padding: '4px 12px 10px',
                                        fontSize: '0.68rem',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        color: '#64748B',
                                        letterSpacing: '0.6px',
                                    }}
                                >
                                    ADMINISTRATION
                                </div>
                                <button type="button" onClick={() => onNavigate?.('user-management')} style={navItemStyle}>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                    <span>User Management</span>
                                </button>
                            </>
                        )}
                    </nav>
                </div>

                {/* Footer Profile */}
                <div
                    style={{
                        padding: '16px 20px',
                        borderTop: '1px solid rgba(255,255,255,0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        boxSizing: 'border-box',
                    }}
                >
                    <div
                        style={{
                            width: '36px',
                            height: '36px',
                            minWidth: '36px',
                            minHeight: '36px',
                            flexShrink: 0,
                            background: avatarColors.bg,
                            color: avatarColors.text,
                            fontWeight: 800,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.82rem',
                            lineHeight: 1,
                            letterSpacing: '0px',
                        }}
                    >
                        {getInitials(displayName)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div
                            style={{
                                color: '#FFFFFF',
                                fontWeight: 600,
                                fontSize: '0.82rem',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            }}
                        >
                            {displayName}
                        </div>
                        <span
                            style={{
                                display: 'inline-block',
                                background: avatarColors.badgeBg,
                                color: avatarColors.badgeText,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                fontSize: '0.62rem',
                                fontWeight: 800,
                                lineHeight: 1.2,
                            }}
                        >
                            {roleText.toUpperCase()}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => onNavigate?.('landing')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#64748B',
                            fontFamily: 'inherit',
                            fontSize: '0.78rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            flexShrink: 0,
                            padding: '4px',
                        }}
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* ----------------- MAIN CONTENT AREA ----------------- */}
            <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
                <header
                    style={{
                        height: '64px',
                        minHeight: '64px',
                        background: '#FFFFFF',
                        borderBottom: '1px solid #E2E8F0',
                        padding: '0 32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxSizing: 'border-box',
                    }}
                >
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                        Sales
                    </h2>
                    <span
                        style={{
                            background: avatarColors.badgeBg,
                            color: avatarColors.badgeText,
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '0.68rem',
                            fontWeight: 800,
                        }}
                    >
                        {roleText.toUpperCase()}
                    </span>
                </header>

                <div style={{ padding: '28px 40px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                    {/* Page Header */}
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            marginBottom: '22px',
                            flexWrap: 'wrap',
                            gap: '16px',
                        }}
                    >
                        <div>
                            <h1
                                style={{
                                    margin: 0,
                                    fontSize: '1.65rem',
                                    fontWeight: 800,
                                    color: '#09090B',
                                    letterSpacing: '-0.5px',
                                }}
                            >
                                Sales
                            </h1>
                            <p style={{ margin: '4px 0 0', fontSize: '0.84rem', color: '#64748B' }}>
                                Create new sales headers and search recorded sales transactions.
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={() => {
                                setIsNewSaleOpen((prev) => !prev);
                                if (!isNewSaleOpen) {
                                    setTransNo(generateNextTransNo(sales));
                                }
                            }}
                            style={{
                                background: '#312E81',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '9px',
                                padding: '8px 16px',
                                fontWeight: 700,
                                fontSize: '0.8rem',
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            + New Sale
                        </button>
                    </div>

                    {errorBanner && (
                        <div
                            style={{
                                background: '#FEE2E2',
                                border: '1px solid #FCA5A5',
                                color: '#991B1B',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                marginBottom: '16px',
                                fontSize: '0.82rem',
                                fontWeight: 600,
                            }}
                        >
                            {errorBanner}
                        </div>
                    )}

                    {statusToast && (
                        <div
                            style={{
                                background: '#EEF2FF',
                                border: '1px solid #C7D2FE',
                                color: '#3730A3',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                marginBottom: '16px',
                                fontSize: '0.82rem',
                                fontWeight: 600,
                            }}
                        >
                            {statusToast}
                        </div>
                    )}

                    {/* New Sale Header Card */}
                    {isNewSaleOpen && (
                        <form
                            onSubmit={handleCreateSale}
                            style={{
                                background: '#FFFFFF',
                                borderRadius: '12px',
                                border: '1px solid #E2E8F0',
                                padding: '20px 24px',
                                marginBottom: '22px',
                            }}
                        >
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                                <h2 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0F172A' }}>
                                    New Sale Header
                                </h2>
                                <span
                                    style={{
                                        fontSize: '0.72rem',
                                        fontWeight: 600,
                                        color: '#475569',
                                        background: '#F8FAFC',
                                        padding: '4px 10px',
                                        borderRadius: '999px',
                                        border: '1px solid #E2E8F0',
                                    }}
                                >
                                    Auto-numbered Transaction
                                </span>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '16px' }}>
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, color: '#475569', marginBottom: '6px', textTransform: 'uppercase' }}>
                                        Transaction No.
                                    </label>
                                    <input
                                        type="text"
                                        value={transNo}
                                        readOnly
                                        aria-label="Transaction No."
                                        style={{
                                            width: '100%',
                                            boxSizing: 'border-box',
                                            padding: '9px 12px',
                                            borderRadius: '9px',
                                            border: '1px solid #E2E8F0',
                                            background: '#F8FAFC',
                                            color: '#0F172A',
                                            fontWeight: 700,
                                            fontSize: '0.84rem',
                                        }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, color: '#475569', marginBottom: '6px', textTransform: 'uppercase' }}>
                                        Sales Date *
                                    </label>
                                    <input
                                        type="date"
                                        value={salesDate}
                                        onChange={(e) => setSalesDate(e.target.value)}
                                        aria-label="Sales Date"
                                        style={{
                                            width: '100%',
                                            boxSizing: 'border-box',
                                            padding: '9px 12px',
                                            borderRadius: '9px',
                                            border: `1px solid ${fieldErrors.salesDate ? '#EF4444' : '#E2E8F0'}`,
                                            background: '#FFFFFF',
                                            color: '#0F172A',
                                            fontSize: '0.84rem',
                                        }}
                                    />
                                    {fieldErrors.salesDate && (
                                        <div style={{ color: '#DC2626', fontSize: '0.74rem', marginTop: '4px' }}>
                                            {fieldErrors.salesDate}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, color: '#475569', marginBottom: '6px', textTransform: 'uppercase' }}>
                                        Customer *
                                    </label>
                                    <select
                                        value={selectedCustNo}
                                        onChange={(e) => setSelectedCustNo(e.target.value)}
                                        aria-label="Customer"
                                        style={{
                                            width: '100%',
                                            boxSizing: 'border-box',
                                            padding: '9px 12px',
                                            borderRadius: '9px',
                                            border: `1px solid ${fieldErrors.custno ? '#EF4444' : '#E2E8F0'}`,
                                            background: '#FFFFFF',
                                            color: '#0F172A',
                                            fontSize: '0.84rem',
                                        }}
                                    >
                                        <option value="">Select customer...</option>
                                        {customers.map((cust) => (
                                            <option key={cust.custno} value={cust.custno}>
                                                {cust.custname ? `${cust.custname} (${cust.custno})` : cust.custno}
                                            </option>
                                        ))}
                                    </select>
                                    {fieldErrors.custno && (
                                        <div style={{ color: '#DC2626', fontSize: '0.74rem', marginTop: '4px' }}>
                                            {fieldErrors.custno}
                                        </div>
                                    )}
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.74rem', fontWeight: 700, color: '#475569', marginBottom: '6px', textTransform: 'uppercase' }}>
                                        Salesperson *
                                    </label>
                                    <select
                                        value={selectedEmpNo}
                                        onChange={(e) => setSelectedEmpNo(e.target.value)}
                                        aria-label="Salesperson"
                                        style={{
                                            width: '100%',
                                            boxSizing: 'border-box',
                                            padding: '9px 12px',
                                            borderRadius: '9px',
                                            border: `1px solid ${fieldErrors.empno ? '#EF4444' : '#E2E8F0'}`,
                                            background: '#FFFFFF',
                                            color: '#0F172A',
                                            fontSize: '0.84rem',
                                        }}
                                    >
                                        <option value="">Select salesperson...</option>
                                        {salespersons.map((emp) => {
                                            const fullName =
                                                emp.full_name ||
                                                `${emp.firstname || ''} ${emp.lastname || ''}`.trim() ||
                                                emp.empno;
                                            return (
                                                <option key={emp.empno} value={emp.empno}>
                                                    {fullName} ({emp.empno})
                                                </option>
                                            );
                                        })}
                                    </select>
                                    {fieldErrors.empno && (
                                        <div style={{ color: '#DC2626', fontSize: '0.74rem', marginTop: '4px' }}>
                                            {fieldErrors.empno}
                                        </div>
                                    )}
                                </div>
                            </div>

                            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
                                <button
                                    type="button"
                                    onClick={() => resetNewSaleHeader(sales)}
                                    style={rowActionBtnStyle}
                                >
                                    Clear
                                </button>
                                <button
                                    type="submit"
                                    disabled={submitting}
                                    style={{
                                        background: '#312E81',
                                        color: '#FFFFFF',
                                        border: 'none',
                                        borderRadius: '9px',
                                        padding: '8px 16px',
                                        fontWeight: 700,
                                        fontSize: '0.8rem',
                                        cursor: submitting ? 'not-allowed' : 'pointer',
                                        opacity: submitting ? 0.7 : 1,
                                    }}
                                >
                                    {submitting ? 'Saving...' : 'Save Sale'}
                                </button>
                            </div>
                        </form>
                    )}

                    {/* Sales List Card */}
                    <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflowX: 'auto' }}>
                        <div
                            style={{
                                padding: '16px 20px',
                                borderBottom: '1px solid #E2E8F0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                                flexWrap: 'wrap',
                                gap: '12px',
                            }}
                        >
                            <h2 style={{ margin: 0, fontSize: '0.95rem', fontWeight: 700, color: '#0F172A' }}>
                                Sales Transactions ({filteredSales.length})
                            </h2>
                            <input
                                type="search"
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                placeholder="Search sales..."
                                aria-label="Search sales"
                                style={{
                                    width: '240px',
                                    padding: '8px 13px',
                                    borderRadius: '9px',
                                    border: '1px solid #E2E8F0',
                                    fontSize: '0.8rem',
                                    color: '#0F172A',
                                    background: '#FFFFFF',
                                    outline: 'none',
                                }}
                            />
                        </div>

                        {loading ? (
                            <div style={{ padding: '32px', textAlign: 'center', color: '#64748B', fontSize: '0.84rem' }}>
                                Loading sales transactions...
                            </div>
                        ) : filteredSales.length === 0 ? (
                            <div style={{ padding: '32px', textAlign: 'center', color: '#64748B', fontSize: '0.84rem' }}>
                                {searchQuery.trim()
                                    ? 'No sales transactions match your search.'
                                    : 'No sales transactions found.'}
                            </div>
                        ) : (
                            <table
                                style={{
                                    width: '100%',
                                    borderCollapse: 'collapse',
                                    fontSize: '0.84rem',
                                    textAlign: 'left',
                                }}
                            >
                                <thead>
                                    <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                                        <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Transaction No.</th>
                                        <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Sales Date</th>
                                        <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Customer</th>
                                        <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Salesperson</th>
                                        <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>Total Amount</th>
                                        <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>Actions</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {filteredSales.map((sale, idx) => {
                                        const tNo = sale.transno ?? sale.trans_no ?? `ROW-${idx + 1}`;
                                        const custDisplay =
                                            sale.custname ||
                                            customerMap.get(String(sale.custno)) ||
                                            sale.custno ||
                                            '—';
                                        const empDisplay =
                                            sale.salesperson_name ||
                                            sale.emp_name ||
                                            salespersonMap.get(String(sale.empno)) ||
                                            sale.empno ||
                                            '—';
                                        const totalVal =
                                            sale.total_amount !== undefined
                                                ? sale.total_amount
                                                : sale.totalamount ?? sale.total ?? 0;

                                        return (
                                            <tr
                                                key={`${tNo}-${idx}`}
                                                onClick={() => handleRowClick(sale)}
                                                style={{
                                                    borderBottom: '1px solid #F1F5F9',
                                                    background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>
                                                    {tNo}
                                                </td>
                                                <td style={{ padding: '13px 18px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                    {formatDateDisplay(sale.salesdate ?? sale.sales_date)}
                                                </td>
                                                <td style={{ padding: '13px 18px', color: '#334155' }}>
                                                    {custDisplay}
                                                </td>
                                                <td style={{ padding: '13px 18px', color: '#334155' }}>
                                                    {empDisplay}
                                                </td>
                                                <td style={{ padding: '13px 18px', textAlign: 'right', fontWeight: 700, color: totalVal === null ? '#B91C1C' : '#0F172A', whiteSpace: 'nowrap' }}>
                                                    {formatCurrency(totalVal)}
                                                </td>
                                                <td style={{ padding: '13px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                                    <button
                                                        type="button"
                                                        onClick={(e) => {
                                                            e.stopPropagation();
                                                            handleRowClick(sale);
                                                        }}
                                                        style={rowActionBtnStyle}
                                                    >
                                                        View
                                                    </button>
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        )}
                    </div>
                </div>
            </main>

            {/* ----------------- SALE DETAILS MODAL ----------------- */}
            {selectedSaleDetail && (
                <div
                    onClick={() => setSelectedSaleDetail(null)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '16px',
                        zIndex: 1000,
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: '760px',
                            background: '#FFFFFF',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            overflow: 'hidden',
                        }}
                    >
                        <div
                            style={{
                                padding: '16px 22px',
                                borderBottom: '1px solid #E2E8F0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}
                        >
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0F172A' }}>
                                    Sale Details — {selectedSaleDetail.sale?.transno || 'Transaction'}
                                </h3>
                                <div style={{ fontSize: '0.78rem', color: '#64748B', marginTop: '2px' }}>
                                    Date: {formatDateDisplay(selectedSaleDetail.sale?.salesdate)} • Customer:{' '}
                                    {selectedSaleDetail.sale?.custname || '—'} • Salesperson:{' '}
                                    {selectedSaleDetail.sale?.salesperson_name || '—'}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={() => setSelectedSaleDetail(null)}
                                style={rowActionBtnStyle}
                            >
                                Close
                            </button>
                        </div>

                        <div style={{ padding: '18px 22px' }}>
                            {detailError && (
                                <div
                                    style={{
                                        background: '#FEF3C7',
                                        border: '1px solid #FDE68A',
                                        color: '#92400E',
                                        padding: '10px 12px',
                                        borderRadius: '8px',
                                        fontSize: '0.78rem',
                                        fontWeight: 600,
                                        marginBottom: '14px',
                                    }}
                                >
                                    {detailError}
                                </div>
                            )}

                            {detailLoading ? (
                                <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', fontSize: '0.84rem' }}>
                                    Loading line items...
                                </div>
                            ) : selectedSaleDetail.items.length === 0 ? (
                                <div style={{ padding: '24px', textAlign: 'center', color: '#64748B', fontSize: '0.84rem' }}>
                                    No line items recorded for this transaction yet.
                                </div>
                            ) : (
                                <div style={{ overflowX: 'auto', border: '1px solid #E2E8F0', borderRadius: '10px' }}>
                                    <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.82rem', textAlign: 'left' }}>
                                        <thead>
                                            <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#475569' }}>Prod Code</th>
                                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#475569' }}>Description</th>
                                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#475569', textAlign: 'right' }}>Qty</th>
                                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#475569' }}>Eff. Date</th>
                                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#475569', textAlign: 'right' }}>Unit Price</th>
                                                <th style={{ padding: '10px 14px', fontWeight: 700, color: '#475569', textAlign: 'right' }}>Line Amount</th>
                                            </tr>
                                        </thead>
                                        <tbody>
                                            {selectedSaleDetail.items.map((item, idx) => (
                                                <tr key={`${item.prodcode}-${idx}`} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                    <td style={{ padding: '10px 14px', fontWeight: 700, color: '#0F172A' }}>{item.prodcode}</td>
                                                    <td style={{ padding: '10px 14px', color: '#334155' }}>{item.description}</td>
                                                    <td style={{ padding: '10px 14px', textAlign: 'right', color: '#334155' }}>{item.quantity}</td>
                                                    <td style={{ padding: '10px 14px', color: '#64748B' }}>{formatDateDisplay(item.price_effective_date)}</td>
                                                    <td style={{ padding: '10px 14px', textAlign: 'right', color: '#334155' }}>{formatCurrency(item.unitprice)}</td>
                                                    <td style={{ padding: '10px 14px', textAlign: 'right', fontWeight: 700, color: item.line_amount === null ? '#B91C1C' : '#0F172A' }}>
                                                        {formatCurrency(item.line_amount)}
                                                    </td>
                                                </tr>
                                            ))}
                                        </tbody>
                                    </table>
                                </div>
                            )}

                            <div
                                style={{
                                    marginTop: '16px',
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    paddingTop: '12px',
                                    borderTop: '1px solid #E2E8F0',
                                }}
                            >
                                <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                                    Line items: {selectedSaleDetail.items.length}
                                </span>
                                <div style={{ fontSize: '0.92rem', fontWeight: 800, color: '#0F172A' }}>
                                    Total:{' '}
                                    {formatCurrency(
                                        selectedSaleDetail.sale?.computed_total !== undefined
                                            ? selectedSaleDetail.sale.computed_total
                                            : selectedSaleDetail.sale?.total_amount ?? 0
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}