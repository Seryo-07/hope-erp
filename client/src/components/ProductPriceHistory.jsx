import React, { useState, useEffect, useMemo } from 'react';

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
    boxSizing: 'border-box',
};

const DEFAULT_PRICE_HISTORY_BY_PRODUCT = {
    'P-001': [
        {
            id: 'ph-1',
            dateTime: 'Oct 13, 2026, 1:15 PM',
            previousPrice: 4200.00,
            newPrice: 4500.00,
            updatedBy: 'Admin',
        },
        {
            id: 'ph-2',
            dateTime: 'Oct 5, 2026, 10:30 AM',
            previousPrice: 4000.00,
            newPrice: 4200.00,
            updatedBy: 'Superadmin',
        },
        {
            id: 'ph-3',
            dateTime: 'Oct 1, 2026, 9:15 AM',
            previousPrice: 3800.00,
            newPrice: 4000.00,
            updatedBy: 'Superadmin',
        },
        {
            id: 'ph-4',
            dateTime: 'Sep 18, 2026, 3:45 PM',
            previousPrice: 3950.00,
            newPrice: 3800.00,
            updatedBy: 'Superadmin',
        },
        {
            id: 'ph-5',
            dateTime: 'Sep 1, 2026, 8:30 AM',
            previousPrice: 3500.00,
            newPrice: 3950.00,
            updatedBy: 'Admin',
        },
    ],
    'P-005': [],
};

export default function ProductPriceHistory({
                                                onNavigate,
                                                currentUser,
                                                product = {
                                                    id: 'P-001',
                                                    name: 'Ergonomic Office Chair',
                                                    category: 'Furniture',
                                                    unit_price: 4500.00,
                                                },
                                            }) {
    const loggedInUser = currentUser || {
        full_name: 'Jose Marie',
        email: 'superadmin@hope.com',
        role: 'Superadmin',
    };

    const roleLower = String(loggedInUser.role || '').toLowerCase();
    const isSuperadmin = roleLower === 'superadmin';
    const isAdmin = roleLower === 'admin';
    const canViewHistory = isSuperadmin || isAdmin;

    const productId = product?.id || 'P-001';
    const productName = product?.name || 'Ergonomic Office Chair';
    const productCategory = product?.category || 'Furniture';
    const currentUnitPrice = product?.unit_price ?? 4500.00;

    const initialEntries = useMemo(() => {
        if (Object.prototype.hasOwnProperty.call(DEFAULT_PRICE_HISTORY_BY_PRODUCT, productId)) {
            return DEFAULT_PRICE_HISTORY_BY_PRODUCT[productId];
        }
        return [];
    }, [productId]);

    const [entries, setEntries] = useState(initialEntries);
    const [hasFetchedFromApi, setHasFetchedFromApi] = useState(false);
    const [changeFilter, setChangeFilter] = useState('All Changes');
    const [searchQuery, setSearchQuery] = useState('');
    const [currentPage, setCurrentPage] = useState(1);
    const pageSize = 5;

    useEffect(() => {
        setEntries(initialEntries);
        setHasFetchedFromApi(false);
        setCurrentPage(1);
    }, [initialEntries]);

    useEffect(() => {
        if (!canViewHistory || !productId) return;

        const fetchPriceHistory = async () => {
            try {
                const res = await fetch(
                    `http://localhost:5000/api/products/${encodeURIComponent(productId)}/price-history`
                );
                if (res.ok) {
                    const data = await res.json();
                    const list = Array.isArray(data) ? data : data?.history;
                    if (Array.isArray(list)) {
                        setEntries(list);
                        setHasFetchedFromApi(true);
                    }
                }
            } catch (err) {
                console.log('Using default price history dataset.');
            }
        };

        fetchPriceHistory();
    }, [canViewHistory, productId]);

    const formatPeso = (amount) => {
        const num = Number(amount) || 0;
        return `₱${num.toLocaleString('en-US', {
            minimumFractionDigits: 2,
            maximumFractionDigits: 2,
        })}`;
    };

    const filteredEntries = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();

        return entries.filter((entry) => {
            const prev = Number(entry.previousPrice) || 0;
            const next = Number(entry.newPrice) || 0;
            const diff = next - prev;

            const matchesFilter =
                changeFilter === 'All Changes' ||
                (changeFilter === 'Increases' && diff > 0) ||
                (changeFilter === 'Decreases' && diff < 0);

            const matchesSearch =
                !q ||
                String(entry.dateTime || '').toLowerCase().includes(q) ||
                String(entry.updatedBy || '').toLowerCase().includes(q) ||
                formatPeso(prev).toLowerCase().includes(q) ||
                formatPeso(next).toLowerCase().includes(q);

            return matchesFilter && matchesSearch;
        });
    }, [entries, changeFilter, searchQuery]);

    const totalPages = Math.max(1, Math.ceil(filteredEntries.length / pageSize));
    const safePage = Math.min(currentPage, totalPages);
    const paginatedEntries = filteredEntries.slice(
        (safePage - 1) * pageSize,
        safePage * pageSize
    );

    const startEntry = filteredEntries.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
    const endEntry = Math.min(safePage * pageSize, filteredEntries.length);

    const isProductEmpty =
        entries.length === 0 &&
        (hasFetchedFromApi ||
            Object.prototype.hasOwnProperty.call(DEFAULT_PRICE_HISTORY_BY_PRODUCT, productId) ||
            !initialEntries.length);

    const getInitials = (name) => {
        if (!name) return 'JM';
        const parts = name.trim().split(' ').filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    const getAvatarStyle = () => {
        if (isSuperadmin) {
            return {
                bg: '#FACC15',
                text: '#0F172A',
                badgeBg: '#FEF08A',
                badgeText: '#854D0E',
            };
        }
        if (isAdmin) {
            return {
                bg: '#9333EA',
                text: '#FFFFFF',
                badgeBg: '#F3E8FF',
                badgeText: '#7E22CE',
            };
        }
        return {
            bg: '#00C853',
            text: '#0F172A',
            badgeBg: '#DCFCE7',
            badgeText: '#15803D',
        };
    };

    const avatarColors = getAvatarStyle();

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

    const handleBackToProducts = () => {
        if (onNavigate) {
            onNavigate('products');
        }
    };

    return (
        <div
            style={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%',
                background: '#F8FAFC',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                boxSizing: 'border-box',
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

                        <div onClick={() => onNavigate && onNavigate('dashboard')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="14" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                            </svg>
                            <span>Dashboard</span>
                        </div>

                        <div onClick={() => onNavigate && onNavigate('customers')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            <span>Customers</span>
                        </div>

                        <div
                            onClick={handleBackToProducts}
                            style={{
                                padding: '10px 12px',
                                background: '#1E293B',
                                borderRadius: '8px',
                                color: '#FFFFFF',
                                fontWeight: 600,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '12px',
                                marginBottom: '4px',
                                cursor: 'pointer',
                                boxSizing: 'border-box',
                            }}
                        >
                            <BrandLayersIcon size={17} stroke="currentColor" />
                            <span>Products</span>
                        </div>

                        <div onClick={() => onNavigate && onNavigate('hr')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                            </svg>
                            <span>Human Resources</span>
                        </div>

                        <div onClick={() => onNavigate && onNavigate('sales')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <line x1="18" y1="20" x2="18" y2="10" />
                                <line x1="12" y1="20" x2="12" y2="4" />
                                <line x1="6" y1="20" x2="6" y2="14" />
                            </svg>
                            <span>Sales</span>
                        </div>

                        <div onClick={() => onNavigate && onNavigate('reports')} style={{ ...navItemStyle, marginBottom: '18px' }}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <span>Reports</span>
                        </div>

                        {(isSuperadmin || isAdmin) && (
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
                                <div onClick={() => onNavigate && onNavigate('user-management')} style={navItemStyle}>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                    <span>User Management</span>
                                </div>
                                {isSuperadmin && (
                                <div onClick={() => onNavigate?.('audit-logs')} className={typeof navItemClass === 'function' ? navItemClass('audit-logs') : undefined} style={typeof navItemStyle !== 'undefined' ? navItemStyle : undefined}>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                        <line x1="8" y1="13" x2="16" y2="13" />
                                        <line x1="8" y1="17" x2="16" y2="17" />
                                    </svg>
                                    <span>Audit Logs</span>
                                </div>
                                )}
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
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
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
                            {getInitials(loggedInUser.full_name)}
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
                                {loggedInUser.full_name}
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
                                {loggedInUser.role.toUpperCase()}
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => onNavigate && onNavigate('landing')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#64748B',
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
                        Products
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
                        {loggedInUser.role.toUpperCase()}
                    </span>
                </header>

                <div style={{ padding: '32px 40px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                    {!canViewHistory ? (
                        <div
                            style={{
                                background: '#FFFFFF',
                                border: '1px solid #FECACA',
                                borderRadius: '12px',
                                padding: '40px',
                                textAlign: 'center',
                            }}
                        >
                            <h3 style={{ color: '#991B1B', margin: '0 0 8px 0', fontWeight: 800 }}>
                                Admin / Superadmin Access Only
                            </h3>
                            <p style={{ color: '#64748B', fontSize: '0.88rem', margin: '0 0 18px 0' }}>
                                Product Price History is restricted to Admin and Superadmin accounts.
                            </p>
                            <button
                                type="button"
                                onClick={handleBackToProducts}
                                style={{
                                    height: '38px',
                                    padding: '0 16px',
                                    borderRadius: '8px',
                                    border: '1px solid #CBD5E1',
                                    background: '#FFFFFF',
                                    color: '#0F172A',
                                    fontSize: '0.82rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                Back to Products
                            </button>
                        </div>
                    ) : (
                        <>
                            {/* Back Link */}
                            <button
                                type="button"
                                onClick={handleBackToProducts}
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    gap: '6px',
                                    background: 'none',
                                    border: 'none',
                                    padding: 0,
                                    marginBottom: '10px',
                                    color: '#4F46E5',
                                    fontSize: '0.82rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                <span aria-hidden="true">&larr;</span>
                                <span>Back to Products</span>
                            </button>

                            {/* Page Heading + Filter & Search Controls (hidden on empty product history) */}
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '20px',
                                    gap: '14px',
                                    flexWrap: 'wrap',
                                }}
                            >
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                    <h1
                                        style={{
                                            fontSize: '1.65rem',
                                            fontWeight: 800,
                                            color: '#0F172A',
                                            margin: 0,
                                            letterSpacing: '-0.5px',
                                        }}
                                    >
                                        Product Price History
                                    </h1>
                                    <span
                                        style={{
                                            background: '#F1F5F9',
                                            color: '#475569',
                                            border: '1px solid #E2E8F0',
                                            borderRadius: '6px',
                                            padding: '3px 8px',
                                            fontSize: '0.72rem',
                                            fontWeight: 700,
                                        }}
                                    >
                                        Read-Only
                                    </span>
                                </div>

                                {!isProductEmpty && (
                                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                        <select
                                            value={changeFilter}
                                            onChange={(e) => {
                                                setChangeFilter(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            style={{
                                                height: '38px',
                                                padding: '0 12px',
                                                borderRadius: '8px',
                                                border: '1px solid #CBD5E1',
                                                background: '#FFFFFF',
                                                fontSize: '0.82rem',
                                                color: '#0F172A',
                                                outline: 'none',
                                                cursor: 'pointer',
                                                boxSizing: 'border-box',
                                            }}
                                        >
                                            <option value="All Changes">All Changes</option>
                                            <option value="Increases">Price Increases</option>
                                            <option value="Decreases">Price Decreases</option>
                                        </select>

                                        <input
                                            type="text"
                                            placeholder="Search by user or date..."
                                            value={searchQuery}
                                            onChange={(e) => {
                                                setSearchQuery(e.target.value);
                                                setCurrentPage(1);
                                            }}
                                            style={{
                                                height: '38px',
                                                padding: '0 14px',
                                                borderRadius: '8px',
                                                border: '1px solid #CBD5E1',
                                                background: '#FFFFFF',
                                                fontSize: '0.82rem',
                                                color: '#0F172A',
                                                width: '215px',
                                                outline: 'none',
                                                boxSizing: 'border-box',
                                            }}
                                        />
                                    </div>
                                )}
                            </div>

                            {/* Product Summary Strip */}
                            <div
                                style={{
                                    background: '#FFFFFF',
                                    border: '1px solid #E2E8F0',
                                    borderRadius: '12px',
                                    padding: '18px 24px',
                                    marginBottom: '20px',
                                    display: 'grid',
                                    gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                                    gap: '20px',
                                    boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <div>
                                    <div
                                        style={{
                                            fontSize: '0.68rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            color: '#64748B',
                                            letterSpacing: '0.04em',
                                            marginBottom: '4px',
                                        }}
                                    >
                                        PRODUCT NO.
                                    </div>
                                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0F172A' }}>
                                        {productId}
                                    </div>
                                </div>

                                <div>
                                    <div
                                        style={{
                                            fontSize: '0.68rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            color: '#64748B',
                                            letterSpacing: '0.04em',
                                            marginBottom: '4px',
                                        }}
                                    >
                                        PRODUCT NAME
                                    </div>
                                    <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0F172A' }}>
                                        {productName}
                                    </div>
                                </div>

                                <div>
                                    <div
                                        style={{
                                            fontSize: '0.68rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            color: '#64748B',
                                            letterSpacing: '0.04em',
                                            marginBottom: '4px',
                                        }}
                                    >
                                        CATEGORY
                                    </div>
                                    <div style={{ fontSize: '0.9rem', fontWeight: 500, color: '#334155' }}>
                                        {productCategory}
                                    </div>
                                </div>

                                <div>
                                    <div
                                        style={{
                                            fontSize: '0.68rem',
                                            fontWeight: 700,
                                            textTransform: 'uppercase',
                                            color: '#64748B',
                                            letterSpacing: '0.04em',
                                            marginBottom: '4px',
                                        }}
                                    >
                                        CURRENT UNIT PRICE
                                    </div>
                                    <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#312E81' }}>
                                        {formatPeso(currentUnitPrice)}
                                    </div>
                                </div>
                            </div>

                            {/* Empty State Card vs Price History Audit Table */}
                            {isProductEmpty ? (
                                <div
                                    style={{
                                        background: '#FFFFFF',
                                        borderRadius: '12px',
                                        border: '1px solid #E2E8F0',
                                        padding: '72px 24px',
                                        width: '100%',
                                        textAlign: 'center',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    <div
                                        style={{
                                            width: '44px',
                                            height: '44px',
                                            borderRadius: '50%',
                                            background: '#F1F5F9',
                                            color: '#64748B',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            justifyContent: 'center',
                                            marginBottom: '14px',
                                        }}
                                    >
                                        <svg
                                            width="20"
                                            height="20"
                                            viewBox="0 0 24 24"
                                            fill="none"
                                            stroke="currentColor"
                                            strokeWidth="2"
                                            strokeLinecap="round"
                                            strokeLinejoin="round"
                                        >
                                            <path d="M3 12a9 9 0 1 0 9-9 9.75 9.75 0 0 0-6.74 2.74L3 8" />
                                            <path d="M3 3v5h5" />
                                            <path d="M12 7v5l4 2" />
                                        </svg>
                                    </div>

                                    <h3
                                        style={{
                                            margin: '0 0 8px 0',
                                            fontSize: '1rem',
                                            fontWeight: 700,
                                            color: '#0F172A',
                                        }}
                                    >
                                        No price history recorded
                                    </h3>

                                    <p
                                        style={{
                                            margin: '0 auto 22px auto',
                                            maxWidth: '470px',
                                            fontSize: '0.84rem',
                                            color: '#64748B',
                                            lineHeight: 1.55,
                                        }}
                                    >
                                        No unit price changes have been recorded for {productName} ({productId}). Entries are created automatically when the product&apos;s unit price is updated.
                                    </p>

                                    <button
                                        type="button"
                                        onClick={handleBackToProducts}
                                        style={{
                                            height: '38px',
                                            padding: '0 18px',
                                            borderRadius: '8px',
                                            border: 'none',
                                            background: '#2E2A72',
                                            color: '#FFFFFF',
                                            fontSize: '0.82rem',
                                            fontWeight: 600,
                                            cursor: 'pointer',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '8px',
                                        }}
                                    >
                                        <span aria-hidden="true">&larr;</span>
                                        <span>Back to Products</span>
                                    </button>
                                </div>
                            ) : (
                                <div
                                    style={{
                                        background: '#FFFFFF',
                                        borderRadius: '12px',
                                        border: '1px solid #E2E8F0',
                                        overflow: 'hidden',
                                        width: '100%',
                                        boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                                        boxSizing: 'border-box',
                                    }}
                                >
                                    <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.85rem' }}>
                                        <thead>
                                        <tr
                                            style={{
                                                background: '#F8FAFC',
                                                color: '#64748B',
                                                textTransform: 'uppercase',
                                                fontSize: '0.7rem',
                                                fontWeight: 700,
                                                letterSpacing: '0.04em',
                                                borderBottom: '1px solid #E2E8F0',
                                            }}
                                        >
                                            <th style={{ padding: '14px 18px' }}>DATE AND TIME</th>
                                            <th style={{ padding: '14px 18px' }}>PREVIOUS PRICE (₱)</th>
                                            <th style={{ padding: '14px 18px' }}>NEW PRICE (₱)</th>
                                            <th style={{ padding: '14px 18px' }}>PRICE CHANGE</th>
                                            <th style={{ padding: '14px 18px' }}>UPDATED BY</th>
                                        </tr>
                                        </thead>
                                        <tbody>
                                        {paginatedEntries.map((entry) => {
                                            const prev = Number(entry.previousPrice) || 0;
                                            const next = Number(entry.newPrice) || 0;
                                            const diff = next - prev;
                                            const isIncrease = diff >= 0;
                                            const formattedDiff = `${isIncrease ? '+' : '-'}₱${Math.abs(diff).toLocaleString('en-US', {
                                                minimumFractionDigits: 2,
                                                maximumFractionDigits: 2,
                                            })}`;

                                            return (
                                                <tr
                                                    key={entry.id}
                                                    style={{
                                                        borderBottom: '1px solid #F1F5F9',
                                                        background: '#FFFFFF',
                                                    }}
                                                >
                                                    <td style={{ padding: '16px 18px', color: '#0F172A', fontWeight: 500 }}>
                                                        {entry.dateTime}
                                                    </td>
                                                    <td style={{ padding: '16px 18px', color: '#64748B', fontWeight: 500 }}>
                                                        {formatPeso(prev)}
                                                    </td>
                                                    <td style={{ padding: '16px 18px', color: '#0F172A', fontWeight: 700 }}>
                                                        {formatPeso(next)}
                                                    </td>
                                                    <td style={{ padding: '16px 18px' }}>
                                                            <span
                                                                style={{
                                                                    display: 'inline-flex',
                                                                    alignItems: 'center',
                                                                    gap: '4px',
                                                                    background: isIncrease ? '#DCFCE7' : '#FEE2E2',
                                                                    color: isIncrease ? '#15803D' : '#B91C1C',
                                                                    padding: '3px 9px',
                                                                    borderRadius: '999px',
                                                                    fontSize: '0.72rem',
                                                                    fontWeight: 700,
                                                                }}
                                                            >
                                                                <span>{isIncrease ? '↑' : '↓'}</span>
                                                                <span>{formattedDiff}</span>
                                                            </span>
                                                    </td>
                                                    <td style={{ padding: '16px 18px', color: '#334155', fontWeight: 500 }}>
                                                        {entry.updatedBy}
                                                    </td>
                                                </tr>
                                            );
                                        })}

                                        {paginatedEntries.length === 0 && (
                                            <tr>
                                                <td colSpan="5" style={{ padding: '32px', textAlign: 'center', color: '#94A3B8' }}>
                                                    No matching price history entries found.
                                                </td>
                                            </tr>
                                        )}
                                        </tbody>
                                    </table>

                                    {/* Table Footer & Pagination */}
                                    <div
                                        style={{
                                            padding: '14px 18px',
                                            borderTop: '1px solid #E2E8F0',
                                            background: '#FFFFFF',
                                            display: 'flex',
                                            alignItems: 'center',
                                            justifyContent: 'space-between',
                                            gap: '12px',
                                            flexWrap: 'wrap',
                                        }}
                                    >
                                        <div style={{ fontSize: '0.78rem', color: '#64748B' }}>
                                            Showing {startEntry} to {endEntry} of {filteredEntries.length} price history entries (read-only audit log)
                                        </div>

                                        <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                            <button
                                                type="button"
                                                disabled={safePage <= 1}
                                                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
                                                style={{
                                                    height: '32px',
                                                    padding: '0 12px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #E2E8F0',
                                                    background: '#FFFFFF',
                                                    color: safePage <= 1 ? '#94A3B8' : '#334155',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 600,
                                                    cursor: safePage <= 1 ? 'not-allowed' : 'pointer',
                                                }}
                                            >
                                                Previous
                                            </button>

                                            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => {
                                                const active = pageNum === safePage;
                                                return (
                                                    <button
                                                        key={pageNum}
                                                        type="button"
                                                        onClick={() => setCurrentPage(pageNum)}
                                                        style={{
                                                            width: '32px',
                                                            height: '32px',
                                                            borderRadius: '6px',
                                                            border: active ? 'none' : '1px solid #E2E8F0',
                                                            background: active ? '#312E81' : '#FFFFFF',
                                                            color: active ? '#FFFFFF' : '#334155',
                                                            fontSize: '0.78rem',
                                                            fontWeight: 700,
                                                            cursor: 'pointer',
                                                        }}
                                                    >
                                                        {pageNum}
                                                    </button>
                                                );
                                            })}

                                            <button
                                                type="button"
                                                disabled={safePage >= totalPages}
                                                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
                                                style={{
                                                    height: '32px',
                                                    padding: '0 12px',
                                                    borderRadius: '6px',
                                                    border: '1px solid #E2E8F0',
                                                    background: '#FFFFFF',
                                                    color: safePage >= totalPages ? '#94A3B8' : '#334155',
                                                    fontSize: '0.78rem',
                                                    fontWeight: 600,
                                                    cursor: safePage >= totalPages ? 'not-allowed' : 'pointer',
                                                }}
                                            >
                                                Next
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </main>
        </div>
    );
}
