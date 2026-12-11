import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { CustomerFormModal } from './CustomerFormModal';
import { ConfirmActionModal } from './ConfirmActionModal';

const API_BASE_URL = 'http://localhost:5000/api/customers';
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

const getStoredHopeUser = () => {
    try {
        const raw = localStorage.getItem('hope_user');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                return {
                    ...parsed,
                    id: parsed.id || parsed.user_id || FALLBACK_APP_USER_ID,
                };
            }
        }
    } catch {
        // Ignore storage read error and use fallback
    }

    return {
        id: FALLBACK_APP_USER_ID,
        full_name: 'Maria Clara',
        email: 'admin@hope.com',
        role: 'Superadmin',
        rights: {
            customers: { view: true, create: true, edit: true, delete: true },
        },
    };
};

export default function Customers({ onNavigate, currentUser }) {
    const loggedInUser = useMemo(() => {
        const stored = getStoredHopeUser();
        const base = currentUser || stored || {};
        const resolvedId =
            base.id ||
            base.user_id ||
            stored?.id ||
            stored?.user_id ||
            FALLBACK_APP_USER_ID;

        return {
            ...stored,
            ...currentUser,
            id: resolvedId,
            full_name:
                currentUser?.full_name ||
                stored?.full_name ||
                currentUser?.name || stored?.name || currentUser?.email || stored?.email || 'User',
            email:
                currentUser?.email ||
                stored?.email ||
                'superadmin@hope.com',
            role:
                currentUser?.role ||
                stored?.role ||
                'Superadmin',
            rights:
                currentUser?.rights ||
                stored?.rights || {
                    customers: { view: true, create: true, edit: true, delete: true }
                }
        };
    }, [currentUser]);

    const role = loggedInUser.role?.toLowerCase();
    const isSuperadmin = role === 'superadmin';
    const isAdmin = role === 'admin';
    const isRegularUser = role === 'user';

    const rawRights = loggedInUser.rights || {};
    const customerRights = rawRights.customers || rawRights.customerManagement || {};
    const hasCreateRight = Boolean(
        customerRights.create ??
        customerRights['Add Customer'] ??
        rawRights['Add Customer'] ??
        rawRights.customers?.create
    );
    const hasEditRight = Boolean(
        customerRights.edit ??
        customerRights['Edit Customer'] ??
        rawRights['Edit Customer'] ??
        rawRights.customers?.edit
    );
    const hasDeleteRight = Boolean(
        customerRights.delete ??
        customerRights['Delete Customer'] ??
        rawRights['Delete Customer'] ??
        rawRights.customers?.delete
    );
    const hasAnyCustomerRight =
        Boolean(rawRights['Add Customer']) ||
        Boolean(rawRights['Edit Customer']) ||
        Boolean(rawRights['Delete Customer']) ||
        Boolean(customerRights.view === true) ||
        Boolean(customerRights.create) ||
        Boolean(customerRights.edit) ||
        Boolean(customerRights.delete);
    const canView = isSuperadmin || isAdmin || customerRights.view === true || hasAnyCustomerRight;
    const canCreate = isSuperadmin || isAdmin || hasCreateRight;
    const canEdit = isSuperadmin || isAdmin || isRegularUser || hasEditRight;
    const canDelete = isSuperadmin || isAdmin || hasDeleteRight;

    const [customers, setCustomers] = useState([]);
    const [activeTab, setActiveTab] = useState('Active');
    const [searchQuery, setSearchQuery] = useState('');
    const [apiError, setApiError] = useState('');
    const [isLoadingCustomers, setIsLoadingCustomers] = useState(false);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState('create');
    const [editingCustomer, setEditingCustomer] = useState(null);

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        actionType: 'delete',
        customer: null,
        errorMessage: '',
    });
    const [isActionLoading, setIsActionLoading] = useState(false);

    const getAuthHeaders = useCallback(() => {
        const headers = { 'Content-Type': 'application/json' };
        if (loggedInUser?.id) {
            headers['x-user-id'] = loggedInUser.id;
        }
        return headers;
    }, [loggedInUser?.id]);

    const fetchCustomers = useCallback(async () => {
        if (!canView) return;
        setIsLoadingCustomers(true);
        setApiError('');

        try {
            const res = await fetch(`${API_BASE_URL}?status=All`, {
                headers: getAuthHeaders(),
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setApiError(data?.error || 'Failed to load customers from server.');
                return;
            }

            if (Array.isArray(data)) {
                setCustomers(data);
            }
        } catch (err) {
            setApiError('Unable to reach the server while loading customers.');
        } finally {
            setIsLoadingCustomers(false);
        }
    }, [canView, getAuthHeaders]);

    useEffect(() => {
        fetchCustomers();
    }, [fetchCustomers]);

    const getNextCustNo = () => {
        const maxNum = customers.reduce((max, c) => {
            const match = String(c.id || '').match(/\d+/);
            const num = match ? parseInt(match[0], 10) : 0;
            return num > max ? num : max;
        }, 0);
        return `C${String(maxNum + 1).padStart(4, '0')}`.slice(0, 5);
    };

    const handleOpenCreate = () => {
        if (!canCreate) return;
        setApiError('');
        setFormMode('create');
        setEditingCustomer(null);
        setIsFormOpen(true);
    };

    const handleOpenEdit = (cust) => {
        if (!canEdit || cust.status?.toLowerCase() === 'inactive') return;
        setApiError('');
        setFormMode('edit');
        setEditingCustomer(cust);
        setIsFormOpen(true);
    };

    const handleSaveCustomer = (savedCustomer, mode) => {
        if (mode === 'edit' && !canEdit) return;
        if (mode !== 'edit' && !canCreate) return;

        setApiError('');
        if (mode === 'edit') {
            setCustomers((prev) =>
                prev.map((c) => (c.id === savedCustomer.id ? savedCustomer : c))
            );
        } else {
            setCustomers((prev) => [...prev, savedCustomer]);
        }
    };

    const openSoftDeleteModal = (cust) => {
        if (!canDelete) return;
        setConfirmModal({
            isOpen: true,
            actionType: 'delete',
            customer: cust,
            errorMessage: '',
        });
    };

    const openRestoreModal = (cust) => {
        if (!canDelete && !canEdit) return;
        setConfirmModal({
            isOpen: true,
            actionType: 'restore',
            customer: cust,
            errorMessage: '',
        });
    };

    const handleConfirmStatusAction = async () => {
        const { actionType, customer } = confirmModal;
        if (!customer) return;

        setIsActionLoading(true);
        const isDelete = actionType === 'delete';
        const endpoint = isDelete ? 'deactivate' : 'restore';

        try {
            const res = await fetch(
                `${API_BASE_URL}/${encodeURIComponent(customer.id)}/${endpoint}`,
                {
                    method: 'PATCH',
                    headers: getAuthHeaders(),
                    body: JSON.stringify({}),
                }
            );
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setConfirmModal((prev) => ({
                    ...prev,
                    errorMessage:
                        data?.error ||
                        (res.status === 409
                            ? 'Cannot delete customer because active related records exist.'
                            : 'Failed to update customer status.'),
                }));
                return;
            }

            setCustomers((prev) =>
                prev.map((c) => (c.id === customer.id ? (data?.id ? data : c) : c))
            );
            setConfirmModal({
                isOpen: false,
                actionType: 'delete',
                customer: null,
                errorMessage: '',
            });
        } catch (err) {
            setConfirmModal((prev) => ({
                ...prev,
                errorMessage: 'Network error while updating customer status.',
            }));
        } finally {
            setIsActionLoading(false);
        }
    };

    const activeCount = customers.filter((c) => c.status?.toLowerCase() === 'active').length;
    const inactiveCount = customers.filter((c) => c.status?.toLowerCase() === 'inactive').length;
    const allCount = customers.length;

    const filteredCustomers = customers.filter((c) => {
        const matchesTab =
            activeTab === 'All' ||
            c.status?.toLowerCase() === activeTab.toLowerCase();

        const q = searchQuery.toLowerCase();
        const matchesSearch =
            c.id?.toLowerCase().includes(q) ||
            c.name?.toLowerCase().includes(q) ||
            c.address?.toLowerCase().includes(q) ||
            c.pay_terms?.toLowerCase().includes(q);

        return matchesTab && matchesSearch;
    });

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
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="14" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                            </svg>
                            <span>Dashboard</span>
                        </button>

                        <button type="button" style={activeNavItemStyle}>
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

                        <button type="button" onClick={() => onNavigate?.('hr')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                            </svg>
                            <span>Human Resources</span>
                        </button>

                        <button type="button" onClick={() => onNavigate?.('sales')} style={navItemStyle}>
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
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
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
                            {loggedInUser.full_name || loggedInUser.name || loggedInUser.email || 'User'}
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
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                        Customers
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
                    {!canView ? (
                        <div style={{ background: '#FFFFFF', border: '1px solid #FECACA', borderRadius: '12px', padding: '40px', textAlign: 'center' }}>
                            <h3 style={{ color: '#991B1B', margin: '0 0 8px 0', fontWeight: 800 }}>Access Denied</h3>
                            <p style={{ color: '#64748B', fontSize: '0.9rem', margin: '0 0 18px 0' }}>
                                You do not have permission to view Customer Management.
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
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '20px',
                                    gap: '16px',
                                    flexWrap: 'wrap',
                                }}
                            >
                                <h1 style={{ fontSize: '1.35rem', fontWeight: 800, color: '#0F172A', margin: 0, letterSpacing: '-0.3px' }}>
                                    Customer Management
                                </h1>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '12px', flexWrap: 'wrap' }}>
                                    <div
                                        style={{
                                            display: 'inline-flex',
                                            background: '#F1F5F9',
                                            padding: '4px',
                                            borderRadius: '8px',
                                            border: '1px solid #E2E8F0',
                                        }}
                                    >
                                        {[
                                            { key: 'Active', label: `Active (${activeCount})` },
                                            { key: 'Inactive', label: `Inactive (${inactiveCount})` },
                                            { key: 'All', label: `All (${allCount})` },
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

                                    <input
                                        type="text"
                                        placeholder="Search customers..."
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
                                            + Add Customer
                                        </button>
                                    )}
                                </div>
                            </div>

                            {apiError && (
                                <div
                                    style={{
                                        background: '#FEE2E2',
                                        border: '1px solid #FCA5A5',
                                        color: '#991B1B',
                                        padding: '12px 16px',
                                        borderRadius: '10px',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        marginBottom: '16px',
                                    }}
                                >
                                    {apiError}
                                </div>
                            )}

                            <div
                                style={{
                                    background: '#FFFFFF',
                                    borderRadius: '12px',
                                    border: '1px solid #E2E8F0',
                                    overflowX: 'auto',
                                    width: '100%',
                                    boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                                    <thead>
                                    <tr
                                        style={{
                                            background: '#F8FAFC',
                                            color: '#64748B',
                                            textTransform: 'uppercase',
                                            fontSize: '0.72rem',
                                            fontWeight: 700,
                                            letterSpacing: '0.4px',
                                            borderBottom: '1px solid #E2E8F0',
                                        }}
                                    >
                                        <th style={{ padding: '14px 20px', whiteSpace: 'nowrap', textAlign: 'left' }}>CUST NO</th>
                                        <th style={{ padding: '14px 20px', whiteSpace: 'nowrap', textAlign: 'left' }}>CUSTOMER NAME</th>
                                        <th style={{ padding: '14px 20px', whiteSpace: 'nowrap', textAlign: 'left' }}>ADDRESS</th>
                                        <th style={{ padding: '14px 20px', whiteSpace: 'nowrap', textAlign: 'left' }}>PAY TERMS</th>
                                        {!isRegularUser && <th style={{ padding: '14px 20px', whiteSpace: 'nowrap', textAlign: 'left' }}>STATUS</th>}
                                        {!isRegularUser && <th style={{ padding: '14px 20px', whiteSpace: 'nowrap', textAlign: 'left' }}>STAMP</th>}
                                        {(canEdit || canDelete) && <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>ACTIONS</th>}
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {isLoadingCustomers ? (
                                        <tr>
                                            <td
                                                colSpan={(isRegularUser ? 4 : 6) + ((canEdit || canDelete) ? 1 : 0)}
                                                style={{ padding: '24px 20px', color: '#64748B', textAlign: 'center' }}
                                            >
                                                Loading customers...
                                            </td>
                                        </tr>
                                    ) : filteredCustomers.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={(isRegularUser ? 4 : 6) + ((canEdit || canDelete) ? 1 : 0)}
                                                style={{ padding: '24px 20px', color: '#64748B', textAlign: 'center' }}
                                            >
                                                No customers found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredCustomers.map((cust, index) => {
                                            const isInactive = cust.status?.toLowerCase() === 'inactive';
                                            return (
                                                <tr
                                                    key={`${cust.id}-${index}`}
                                                    style={{
                                                        borderBottom: '1px solid #F1F5F9',
                                                        background: isInactive ? '#FAFAFA' : '#FFFFFF',
                                                    }}
                                                >
                                                    <td style={{ padding: '16px 20px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                                                        {cust.id}
                                                    </td>
                                                    <td style={{ padding: '16px 20px', color: '#0F172A', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                                        {cust.name}
                                                    </td>
                                                    <td style={{ padding: '16px 20px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                        {cust.address}
                                                    </td>
                                                    <td style={{ padding: '16px 20px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                        {cust.pay_terms}
                                                    </td>
                                                    {!isRegularUser && (
                                                        <td style={{ padding: '16px 20px', whiteSpace: 'nowrap', fontWeight: 600, color: isInactive ? '#64748B' : '#15803D' }}>
                                                            {cust.status || 'Active'}
                                                        </td>
                                                    )}
                                                    {!isRegularUser && (
                                                        <td style={{ padding: '16px 20px', color: '#64748B', fontSize: '0.75rem', maxWidth: '190px', lineHeight: 1.4 }}>
                                                        {cust.stamp}
                                                    </td>
                                                    )}
                                                    {(canEdit || canDelete) && (
                                                        <td style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>
                                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                                {canEdit && !isInactive && (
                                                                    <button type="button" onClick={() => handleOpenEdit(cust)} style={rowActionBtnStyle}>
                                                                        Edit
                                                                    </button>
                                                                )}
                                                                {isInactive ? (
                                                                    (canDelete || canEdit) && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => openRestoreModal(cust)}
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
                                                                            onClick={() => openSoftDeleteModal(cust)}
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

            <CustomerFormModal
                isOpen={isFormOpen}
                mode={formMode}
                customer={editingCustomer}
                nextCustNo={getNextCustNo()}
                userId={loggedInUser.id}
                currentUserName={loggedInUser.full_name || loggedInUser.name || loggedInUser.email || 'User'}
                onClose={() => setIsFormOpen(false)}
                onSave={handleSaveCustomer}
            />

            <ConfirmActionModal
                isOpen={confirmModal.isOpen}
                title={confirmModal.actionType === 'delete' ? 'Delete Customer' : 'Restore Customer'}
                message={
                    confirmModal.actionType === 'delete'
                        ? `Are you sure you want to delete customer ${confirmModal.customer?.id || ''}?`
                        : `Restore customer ${confirmModal.customer?.id || ''} to Active status?`
                }
                confirmLabel={confirmModal.actionType === 'delete' ? 'Delete' : 'Restore'}
                variant={confirmModal.actionType === 'delete' ? 'danger' : 'success'}
                isSubmitting={isActionLoading}
                isProcessing={isActionLoading}
                errorMessage={confirmModal.errorMessage}
                onClose={() =>
                    setConfirmModal({
                        isOpen: false,
                        actionType: 'delete',
                        customer: null,
                        errorMessage: '',
                    })
                }
                onConfirm={handleConfirmStatusAction}
            />
        </div>
    );
}
