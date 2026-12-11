import React, { useState, useEffect, useCallback } from 'react';
import { ProductFormModal } from './ProductFormModal';
import { PriceHistoryModal } from './PriceHistoryModal';
import { ConfirmActionModal } from './ConfirmActionModal';

const API_BASE_URL = (
    (typeof import.meta !== 'undefined' && import.meta.env && import.meta.env.VITE_API_URL) ||
    'http://localhost:5000'
).replace(/\/+$/, '');

const DEFAULT_USER_ID = 'f01f0ba6-c00d-43bc-ac53-018ec4cd9a95';

const INITIAL_MOCK_PRODUCTS = [
    { id: 'P-001', prodcode: 'P-001', name: 'Ergonomic Office Chair', category: 'Furniture', unit: 'pcs', unit_price: 4500.00, stock: 24, status: 'Active', stamp: 'CREATED system 2026-10-01 9:15 AM' },
    { id: 'P-002', prodcode: 'P-002', name: 'Mechanical Keyboard Pro', category: 'Electronics', unit: 'pcs', unit_price: 2850.00, stock: 45, status: 'Active', stamp: 'CREATED system 2026-10-02 11:00 AM' },
    { id: 'P-003', prodcode: 'P-003', name: 'A4 Copy Paper (500 Sheets)', category: 'Office Supplies', unit: 'pcs', unit_price: 240.00, stock: 180, status: 'Active', stamp: 'EDITED user1 2026-10-13 1:15 PM' },
    { id: 'P-004', prodcode: 'P-004', name: '27-inch 4K IPS Monitor', category: 'Electronics', unit: 'pcs', unit_price: 16500.00, stock: 0, status: 'Inactive', stamp: 'DELETED system 2026-10-06 3:45 PM' },
    { id: 'P-005', prodcode: 'P-005', name: 'Standing Desk Converter', category: 'Furniture', unit: 'pcs', unit_price: 6200.00, stock: 12, status: 'Active', stamp: 'EDITED user1 2026-10-14 9:30 AM' },
];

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
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    padding: '5px 12px',
    fontFamily: 'inherit',
    fontSize: '0.75rem',
    fontWeight: 600,
    color: '#334155',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    lineHeight: 1.2,
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    boxSizing: 'border-box',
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

export default function Products({ onNavigate, currentUser }) {
    const loggedInUser = currentUser || {
        id: DEFAULT_USER_ID,
        full_name: 'Jose Marie',
        email: 'superadmin@hope.com',
        role: 'Superadmin',
        rights: { products: { view: true, create: true, edit: true, delete: true } }
    };

    const activeUserId = loggedInUser.id || loggedInUser.user_id || DEFAULT_USER_ID;

    const role = loggedInUser.role?.toLowerCase();
    const isSuperadmin = role === 'superadmin';
    const isAdmin = role === 'admin';
    const isRegularUser = role === 'user';

    const userRights = loggedInUser.rights || {};
    const productRights = userRights.products || {};
    const hasAnyProductRight =
        Boolean(userRights['Add Product']) ||
        Boolean(userRights['Edit Product']) ||
        Boolean(userRights['Delete Product']) ||
        Boolean(userRights['Add Price']) ||
        Boolean(userRights['Edit Price']) ||
        Boolean(userRights['Delete Price']) ||
        productRights.view === true ||
        Boolean(productRights.create) ||
        Boolean(productRights.edit) ||
        Boolean(productRights.delete);

    const canView = isSuperadmin || isAdmin || productRights.view === true || hasAnyProductRight;
    const canCreate = isSuperadmin || isAdmin || Boolean(userRights['Add Product'] ?? productRights.create);
    const canEdit = isSuperadmin || isAdmin || Boolean(userRights['Edit Product'] ?? productRights.edit);
    const canDelete = isSuperadmin || isAdmin || Boolean(userRights['Delete Product'] ?? productRights.delete);
    const canPriceCreate =
        Boolean(userRights['Add Price']) ||
        Boolean(productRights.create);
    const canPriceEdit =
        isSuperadmin ||
        isAdmin ||
        canEdit ||
        Boolean(userRights['Add Price']) ||
        Boolean(userRights['Edit Price']) ||
        Boolean(productRights.edit);
    const canPriceDelete =
        isSuperadmin ||
        isAdmin ||
        canDelete ||
        Boolean(userRights['Delete Price']) ||
        Boolean(productRights.delete);

    const [products, setProducts] = useState(INITIAL_MOCK_PRODUCTS);
    const [isLoadingProducts, setIsLoadingProducts] = useState(false);

    const [activeTab, setActiveTab] = useState('Active');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState('create');
    const [editingProduct, setEditingProduct] = useState(null);
    const [priceHistoryTarget, setPriceHistoryTarget] = useState(null);

    const [statusTargetProduct, setStatusTargetProduct] = useState(null);
    const [nextStatusValue, setNextStatusValue] = useState('Inactive');
    const [isStatusSubmitting, setIsStatusSubmitting] = useState(false);
    const [statusError, setStatusError] = useState('');

    const normalizeProduct = useCallback((row) => {
        const code = String(row.prodcode ?? row.id ?? '').trim();
        const isInactive = Boolean(row.is_deleted) || String(row.status || '').toLowerCase() === 'inactive';
        return {
            id: code,
            prodcode: code,
            name: row.name || row.description || code,
            description: row.description || row.name || code,
            category: row.category || 'General',
            unit: row.unit || 'pcs',
            unit_price: Number(row.unit_price ?? row.unitprice ?? 0) || 0,
            stock: Number(row.stock ?? 0) || 0,
            status: isInactive ? 'Inactive' : 'Active',
            is_deleted: isInactive,
            stamp: row.stamp || ''
        };
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            setIsLoadingProducts(true);
            try {
                const res = await fetch(`${API_BASE_URL}/api/products`, {
                    headers: {
                        'x-user-id': activeUserId,
                        'x-user-name': (loggedInUser.full_name || loggedInUser.name || loggedInUser.email || (isAdmin ? 'Maria Clara' : (isSuperadmin ? 'Jose Marie' : 'User')))
                    }
                });
                if (res.ok) {
                    const payload = await res.json();
                    const rawList = Array.isArray(payload)
                        ? payload
                        : Array.isArray(payload.products)
                            ? payload.products
                            : Array.isArray(payload.data)
                                ? payload.data
                                : [];

                    if (rawList.length > 0) {
                        setProducts(rawList.map(normalizeProduct));
                    }
                }
            } catch (err) {
                console.log('Using default product dataset.');
            } finally {
                setIsLoadingProducts(false);
            }
        };

        if (canView) fetchProducts();
    }, [canView, activeUserId, loggedInUser.full_name, normalizeProduct]);

    const formatStamp = (actionType) => {
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        let hours = now.getHours();
        const minutes = String(now.getMinutes()).padStart(2, '0');
        const ampm = hours >= 12 ? 'PM' : 'AM';
        hours = hours % 12 || 12;
        const actor = loggedInUser.full_name?.trim().split(' ')[0].toLowerCase() || 'user';
        return `${actionType} ${actor} ${yyyy}-${mm}-${dd} ${hours}:${minutes} ${ampm}`;
    };

    const getNextProdNo = () => {
        const maxNum = products.reduce((max, p) => {
            const match = String(p.id).match(/\d+/);
            const num = match ? parseInt(match[0], 10) : 0;
            return num > max ? num : max;
        }, 0);
        return `P-${String(maxNum + 1).padStart(3, '0')}`;
    };

    const handleOpenCreate = () => {
        if (!canCreate) return;
        setFormMode('create');
        setEditingProduct(null);
        setIsFormOpen(true);
    };

    const handleOpenEdit = (prod) => {
        if (!canEdit || prod.status?.toLowerCase() === 'inactive') return;
        setFormMode('edit');
        setEditingProduct(prod);
        setIsFormOpen(true);
    };

    const handleOpenHistory = (prod) => {
        if (prod.status?.toLowerCase() === 'inactive') return;
        setPriceHistoryTarget(prod);
    };

    const handleSaveProduct = (savedProduct, mode) => {
        const normalized = normalizeProduct(savedProduct);
        if (mode === 'edit') {
            setProducts((prev) => prev.map((p) => (p.id === normalized.id ? normalized : p)));
        } else {
            setProducts((prev) => [...prev, normalized]);
        }
    };

    const handleUpdateProductPriceFromHistory = (productId, nextPrice, nextHistory) => {
        const stamp = formatStamp('EDITED');
        setProducts((prev) =>
            prev.map((item) => {
                if (item.id !== productId && item.prodcode !== productId) return item;
                const updated = {
                    ...item,
                    unit_price: nextPrice !== null && nextPrice !== undefined ? nextPrice : item.unit_price,
                    priceHistory: nextHistory,
                    stamp
                };
                setPriceHistoryTarget((currentTarget) =>
                    (currentTarget?.id === productId || currentTarget?.prodcode === productId) ? updated : currentTarget
                );
                return updated;
            })
        );
    };

    const handleStatusToggle = (prod, targetStatus) => {
        setStatusError('');
        setStatusTargetProduct(prod);
        setNextStatusValue(targetStatus);
    };

    const handleConfirmToggleStatus = async () => {
        if (!statusTargetProduct || isStatusSubmitting) return;
        setIsStatusSubmitting(true);
        setStatusError('');

        const targetProdCode = String(statusTargetProduct.prodcode ?? statusTargetProduct.id ?? '').trim();
        const isNextInactive = nextStatusValue === 'Inactive';

        try {
            const res = await fetch(
                `${API_BASE_URL}/api/products/${encodeURIComponent(targetProdCode)}/status`,
                {
                    method: 'PATCH',
                    headers: {
                        'Content-Type': 'application/json',
                        'x-user-id': activeUserId,
                        'x-user-name': (loggedInUser.full_name || loggedInUser.name || loggedInUser.email || (isAdmin ? 'Maria Clara' : (isSuperadmin ? 'Jose Marie' : 'User')))
                    },
                    body: JSON.stringify({
                        status: nextStatusValue,
                        is_deleted: isNextInactive
                    })
                }
            );

            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data.error || `Failed to update product status (${res.status})`);
            }

            const updatedFromServer = data.product || {};
            const fallbackStamp = formatStamp(isNextInactive ? 'DELETED' : 'RESTORED');

            setProducts((prev) =>
                prev.map((item) => {
                    if (item.id !== statusTargetProduct.id && item.prodcode !== targetProdCode) {
                        return item;
                    }
                    return {
                        ...item,
                        status: isNextInactive ? 'Inactive' : 'Active',
                        is_deleted: isNextInactive,
                        stamp: updatedFromServer.stamp || fallbackStamp
                    };
                })
            );

            setStatusTargetProduct(null);
        } catch (err) {
            console.error('Error toggling product status:', err);
            setStatusError(err.message || 'Unable to update product status.');
        } finally {
            setIsStatusSubmitting(false);
        }
    };

    const categories = ['All', ...Array.from(new Set(products.map((p) => p.category).filter(Boolean)))];

    const activeCount = products.filter((p) => p.status?.toLowerCase() === 'active').length;
    const inactiveCount = products.filter((p) => p.status?.toLowerCase() === 'inactive').length;
    const allCount = products.length;

    const filteredProducts = products.filter((p) => {
        const matchesTab =
            activeTab === 'All' ||
            p.status?.toLowerCase() === activeTab.toLowerCase();

        const matchesCategory =
            selectedCategory === 'All' ||
            p.category?.toLowerCase() === selectedCategory.toLowerCase();

        const q = searchQuery.toLowerCase();
        const matchesSearch =
            p.id?.toLowerCase().includes(q) ||
            p.name?.toLowerCase().includes(q) ||
            p.category?.toLowerCase().includes(q);

        return matchesTab && matchesCategory && matchesSearch;
    });

    const hasActionsColumn = true;
    const isTargetInactive = statusTargetProduct?.status?.toLowerCase() === 'inactive';

    const formatCurrency = (amount) => {
        const num = Number(amount) || 0;
        return `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const getInitials = (name) => {
        if (!name || ['user'].includes(name.trim().toLowerCase())) return isRegularUser ? 'JJ' : (isAdmin ? 'MC' : 'JM');
        const parts = name.trim().split(' ').filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    const getAvatarStyle = () => {
        if (isSuperadmin) return { bg: '#FACC15', text: '#0F172A', badgeBg: '#FEF08A', badgeText: '#854D0E' };
        if (isAdmin) return { bg: '#9333EA', text: '#FFFFFF', badgeBg: '#F3E8FF', badgeText: '#7E22CE' };
        return { bg: '#00C853', text: '#0F172A', badgeBg: '#DCFCE7', badgeText: '#15803D' };
    };

    const avatarColors = getAvatarStyle();

    return (
        <div
            style={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%',
                background: '#F8FAFC',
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
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ flexShrink: 0 }}
                            >
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="14" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                            </svg>
                            <span>Dashboard</span>
                        </button>

                        <button type="button" onClick={() => onNavigate?.('customers')} style={navItemStyle}>
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ flexShrink: 0 }}
                            >
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            <span>Customers</span>
                        </button>

                        <button type="button" style={activeNavItemStyle}>
                            <BrandLayersIcon size={17} stroke="currentColor" />
                            <span>Products</span>
                        </button>

                        <button type="button" onClick={() => onNavigate?.('hr')} style={navItemStyle}>
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ flexShrink: 0 }}
                            >
                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                            </svg>
                            <span>Human Resources</span>
                        </button>

                        <button type="button" onClick={() => onNavigate?.('sales')} style={navItemStyle}>
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ flexShrink: 0 }}
                            >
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
                            <svg
                                width="17"
                                height="17"
                                viewBox="0 0 24 24"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.9"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                style={{ flexShrink: 0 }}
                            >
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <span>Reports</span>
                        </button>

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
                                <button type="button" onClick={() => onNavigate?.('user-management')} style={navItemStyle}>
                                    <svg
                                        width="17"
                                        height="17"
                                        viewBox="0 0 24 24"
                                        fill="none"
                                        stroke="currentColor"
                                        strokeWidth="1.9"
                                        strokeLinecap="round"
                                        strokeLinejoin="round"
                                        style={{ flexShrink: 0 }}
                                    >
                                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                    <span>User Management</span>
                                </button>
                                {isSuperadmin && (
                                <button type="button" onClick={() => onNavigate?.('audit-logs')} className={typeof navItemClass === 'function' ? navItemClass('audit-logs') : undefined} style={typeof navItemStyle !== 'undefined' ? navItemStyle : undefined}>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                        <line x1="8" y1="13" x2="16" y2="13" />
                                        <line x1="8" y1="17" x2="16" y2="17" />
                                    </svg>
                                    <span>Audit Logs</span>
                                </button>
                                )}
                            </>
                        )}
                    </nav>
                </div>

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
                            {(loggedInUser.full_name || loggedInUser.name || loggedInUser.email || (isAdmin ? 'Maria Clara' : (isSuperadmin ? 'Jose Marie' : 'User')))}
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
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>Products</h2>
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
                    {!canView ? (
                        <div style={{ background: '#FFFFFF', border: '1px solid #FECACA', borderRadius: '12px', padding: '40px', textAlign: 'center' }}>
                            <h3 style={{ color: '#991B1B', margin: '0 0 8px 0', fontWeight: 800 }}>Access Denied</h3>
                            <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '0 0 18px 0' }}>
                                You do not have permission to view Product Management.
                            </p>
                            <button
                                type="button"
                                onClick={() => onNavigate?.('dashboard')}
                                style={{
                                    background: '#312E81',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    padding: '10px 18px',
                                    borderRadius: '8px',
                                    fontFamily: 'inherit',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                Back to Dashboard
                            </button>
                        </div>
                    ) : (
                        <>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', gap: '16px', flexWrap: 'wrap' }}>
                                <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.3px' }}>
                                    Product Management
                                </h1>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                    <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '4px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                                        {[
                                            { key: 'Active', label: `Active (${activeCount})` },
                                            { key: 'Inactive', label: `Inactive (${inactiveCount})` },
                                            { key: 'All', label: `All (${allCount})` }
                                        ].map((tab) => {
                                            const isSelected = activeTab === tab.key;
                                            return (
                                                <button
                                                    type="button"
                                                    key={tab.key}
                                                    onClick={() => setActiveTab(tab.key)}
                                                    style={{
                                                        padding: '6px 14px',
                                                        borderRadius: '6px',
                                                        border: 'none',
                                                        fontFamily: 'inherit',
                                                        fontSize: '0.8rem',
                                                        fontWeight: isSelected ? 700 : 500,
                                                        background: isSelected ? '#FFFFFF' : 'transparent',
                                                        color: isSelected ? '#0F172A' : '#64748B',
                                                        boxShadow: isSelected ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                                                        cursor: 'pointer',
                                                        whiteSpace: 'nowrap',
                                                    }}
                                                >
                                                    {tab.label}
                                                </button>
                                            );
                                        })}
                                    </div>

                                    <select
                                        value={selectedCategory}
                                        onChange={(e) => setSelectedCategory(e.target.value)}
                                        style={{
                                            padding: '8px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #E2E8F0',
                                            background: '#FFFFFF',
                                            fontFamily: 'inherit',
                                            fontSize: '0.82rem',
                                            color: '#0F172A',
                                            outline: 'none',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        {categories.map((cat) => (
                                            <option key={cat} value={cat}>
                                                {cat === 'All' ? 'All Categories' : cat}
                                            </option>
                                        ))}
                                    </select>

                                    <input
                                        type="text"
                                        placeholder="Search products..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        style={{
                                            padding: '8px 14px',
                                            borderRadius: '8px',
                                            border: '1px solid #E2E8F0',
                                            background: '#FFFFFF',
                                            fontFamily: 'inherit',
                                            fontSize: '0.82rem',
                                            color: '#0F172A',
                                            width: '200px',
                                            outline: 'none',
                                            boxSizing: 'border-box',
                                        }}
                                    />

                                    {canCreate && (
                                        <button
                                            type="button"
                                            onClick={handleOpenCreate}
                                            style={{
                                                background: '#312E81',
                                                color: '#FFFFFF',
                                                border: 'none',
                                                borderRadius: '8px',
                                                padding: '8px 16px',
                                                fontFamily: 'inherit',
                                                fontSize: '0.82rem',
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            + Add Product
                                        </button>
                                    )}
                                </div>
                            </div>

                            {statusError && (
                                <div
                                    role="alert"
                                    style={{
                                        background: '#FEF2F2',
                                        border: '1px solid #FECACA',
                                        color: '#991B1B',
                                        borderRadius: '8px',
                                        padding: '12px 16px',
                                        marginBottom: '16px',
                                        fontSize: '0.85rem',
                                        fontWeight: 600,
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                        gap: '12px',
                                    }}
                                >
                                    <span>{statusError}</span>
                                    <button
                                        type="button"
                                        onClick={() => setStatusError('')}
                                        style={{
                                            background: 'transparent',
                                            border: 'none',
                                            color: '#991B1B',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            fontSize: '0.82rem',
                                            padding: '2px 6px',
                                        }}
                                    >
                                        Dismiss
                                    </button>
                                </div>
                            )}

                            <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflowX: 'auto', width: '100%', boxShadow: '0 1px 2px rgba(0,0,0,0.03)', boxSizing: 'border-box' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                                    <thead>
                                    <tr style={{ background: '#F8FAFC', color: '#64748B', textTransform: 'uppercase', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.4px', borderBottom: '1px solid #E2E8F0' }}>
                                        <th style={{ padding: '14px 20px' }}>PROD CODE</th>
                                        <th style={{ padding: '14px 20px' }}>DESCRIPTION</th>
                                        <th style={{ padding: '14px 20px' }}>UNIT</th>
                                        <th style={{ padding: '14px 20px' }}>CURRENT PRICE</th>
                                        {hasActionsColumn && <th style={{ padding: '14px 20px' }}>ACTIONS</th>}
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {isLoadingProducts ? (
                                        <tr>
                                            <td colSpan={hasActionsColumn ? 5 : 4} style={{ padding: '24px 20px', textAlign: 'center', color: '#64748B' }}>
                                                Loading products...
                                            </td>
                                        </tr>
                                    ) : filteredProducts.length === 0 ? (
                                        <tr>
                                            <td colSpan={hasActionsColumn ? 5 : 4} style={{ padding: '24px 20px', textAlign: 'center', color: '#64748B' }}>
                                                No products found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredProducts.map((prod, index) => {
                                            const isInactive = prod.status?.toLowerCase() === 'inactive';
                                            return (
                                                <tr
                                                    key={`${prod.id}-${index}`}
                                                    style={{
                                                        borderBottom: '1px solid #F1F5F9',
                                                        background: isInactive ? '#FAFAFA' : '#FFFFFF',
                                                    }}
                                                >
                                                    <td style={{ padding: '16px 20px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                                                        {prod.prodcode || prod.prod_code || prod.id}
                                                    </td>
                                                    <td style={{ padding: '16px 20px', color: '#0F172A', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                                        {prod.description || prod.name}
                                                    </td>
                                                    <td style={{ padding: '16px 20px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                        {prod.unit || 'pcs'}
                                                    </td>
                                                    <td style={{ padding: '16px 20px', color: '#0F172A', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                                        {formatCurrency(prod.unit_price)}
                                                    </td>
                                                    {hasActionsColumn && (
                                                        <td style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>
                                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                                {!isInactive && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleOpenHistory(prod)}
                                                                        style={rowActionBtnStyle}
                                                                    >
                                                                        <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                            <circle cx="12" cy="12" r="9" />
                                                                            <polyline points="12 7 12 12 15 15" />
                                                                        </svg>
                                                                        <span>Price</span>
                                                                    </button>
                                                                )}
                                                                {!isInactive && canEdit && (
                                                                    <button type="button" onClick={() => handleOpenEdit(prod)} style={rowActionBtnStyle}>
                                                                        Edit
                                                                    </button>
                                                                )}
                                                                {isInactive ? (
                                                                    (canDelete || canEdit) && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleStatusToggle(prod, 'Active')}
                                                                            style={{
                                                                                ...rowActionBtnStyle,
                                                                                borderColor: '#86EFAC',
                                                                                background: '#F0FDF4',
                                                                                color: '#15803D',
                                                                            }}
                                                                        >
                                                                            Restore
                                                                        </button>
                                                                    )
                                                                ) : (
                                                                    canDelete && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => handleStatusToggle(prod, 'Inactive')}
                                                                            style={rowActionBtnStyle}
                                                                        >
                                                                            Delete
                                                                        </button>
                                                                    )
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
                        </>
                    )}
                </div>
            </main>

            <ProductFormModal
                isOpen={isFormOpen}
                mode={formMode}
                product={editingProduct}
                nextProdNo={getNextProdNo()}
                userId={activeUserId}
                currentUserName={(loggedInUser.full_name || loggedInUser.name || loggedInUser.email || (isAdmin ? 'Maria Clara' : (isSuperadmin ? 'Jose Marie' : 'User')))}
                canSubmit={formMode === 'edit' ? canEdit : canCreate}
                allowEditProdNo={isRegularUser}
                onClose={() => setIsFormOpen(false)}
                onSave={handleSaveProduct}
            />

            <PriceHistoryModal
                isOpen={Boolean(priceHistoryTarget)}
                onClose={() => setPriceHistoryTarget(null)}
                product={priceHistoryTarget}
                userId={activeUserId}
                currentUserName={(loggedInUser.full_name || loggedInUser.name || loggedInUser.email || (isAdmin ? 'Maria Clara' : (isSuperadmin ? 'Jose Marie' : 'User')))}
                canCreate={canPriceCreate}
                canEdit={canPriceEdit}
                canDelete={canPriceDelete}
                showStatusAndStamp={Boolean(isAdmin || isSuperadmin)}
                onUpdateProductPrice={handleUpdateProductPriceFromHistory}
            />

            <ConfirmActionModal
                isOpen={Boolean(statusTargetProduct)}
                title={isTargetInactive ? 'Restore Product' : 'Delete Product'}
                message={
                    statusTargetProduct
                        ? isTargetInactive
                            ? `Are you sure you want to restore ${statusTargetProduct.id} (${statusTargetProduct.name}) back to Active?`
                            : `Are you sure you want to mark ${statusTargetProduct.id} (${statusTargetProduct.name}) as Inactive? It will remain in the records and can be restored later.`
                        : ''
                }
                confirmLabel={isTargetInactive ? 'Restore Product' : 'Delete Product'}
                variant={isTargetInactive ? 'success' : 'danger'}
                isSubmitting={isStatusSubmitting}
                onConfirm={handleConfirmToggleStatus}
                onClose={() => !isStatusSubmitting && setStatusTargetProduct(null)}
            />
        </div>
    );
}
