import React, { useEffect, useMemo, useState } from 'react';
import { DEFAULT_DASHBOARD_STATS, fetchDashboardAnalytics } from '../utils/dashboardAnalytics';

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
    background: '#1E293B',
    color: '#FFFFFF',
    fontWeight: 600,
};

const kpiCardStyle = {
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '10px',
    padding: '18px 20px',
    boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
    boxSizing: 'border-box',
};

const quickActionButtonStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    padding: '11px 16px',
    fontWeight: 700,
    fontSize: '0.82rem',
    color: '#1E293B',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    fontFamily: 'inherit',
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

const getStoredUser = () => {
    try {
        const raw = localStorage.getItem('hope_user');
        if (raw) {
            const parsed = JSON.parse(raw);
            if (parsed && typeof parsed === 'object') {
                return parsed;
            }
        }
        const sessionRaw = localStorage.getItem('hope_session');
        if (sessionRaw) {
            const parsedSession = JSON.parse(sessionRaw);
            const sessUser = parsedSession?.user || parsedSession?.session?.user;
            if (sessUser && typeof sessUser === 'object') {
                return {
                    ...sessUser,
                    full_name:
                        sessUser.full_name ||
                        sessUser.user_metadata?.full_name ||
                        sessUser.user_metadata?.name ||
                        '',
                };
            }
        }
    } catch {
        // Ignore storage read error
    }
    return null;
};

const extractFullName = (obj) => {
    if (!obj || typeof obj !== 'object') return '';
    return (
        obj.full_name ||
        obj.fullName ||
        obj.name ||
        obj.display_name ||
        obj.user_metadata?.full_name ||
        obj.user_metadata?.name ||
        obj.user?.full_name ||
        obj.user?.name ||
        ''
    );
};

const getFirstName = (fullName) => {
    const first = String(fullName || 'Jade').trim().split(/\s+/)[0];
    return first || 'Jade';
};

export function UserDashboard({ onNavigate, onLogout, user, currentUser, stats: externalStats = {} }) {
    const activeUser = useMemo(() => {
        const stored = getStoredUser() || {};
        const provided = user || currentUser || {};
        const rawFirst = String(
            provided.first_name || provided.firstName || stored.first_name || stored.firstName || ''
        ).trim();
        const rawLast = String(
            provided.last_name || provided.lastName || stored.last_name || stored.lastName || ''
        ).trim();
        const combinedFirstLast = [rawFirst, rawLast].filter(Boolean).join(' ').trim();
        const resolvedName =
            combinedFirstLast ||
            String(extractFullName(provided) || extractFullName(stored) || '').trim() ||
            'Jade Jenner';

        const nameParts = resolvedName.split(/\s+/).filter(Boolean);
        const resolvedFirst = rawFirst || nameParts[0] || resolvedName;
        const resolvedLast = rawLast || (nameParts.length > 1 ? nameParts.slice(1).join(' ') : '');
        const profileDisplayName = [resolvedFirst, resolvedLast].filter(Boolean).join(' ').trim() || resolvedName;

        return {
            id: provided.id || provided.user_id || stored.id || stored.user_id || FALLBACK_APP_USER_ID,
            first_name: resolvedFirst,
            last_name: resolvedLast,
            full_name: resolvedName,
            profile_name: profileDisplayName,
            email: provided.email || stored.email || 'user@hope.com',
            role: provided.role || stored.role || 'User',
        };
    }, [user, currentUser]);
    const isRegularUser = (activeUser.role || 'User').toLowerCase() === 'user';

    const firstName = activeUser.first_name || getFirstName(activeUser.full_name);

    const getInitials = (name) => {
        const parts = String(name || 'JJ').trim().split(' ').filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return String(name || 'JJ').slice(0, 2).toUpperCase();
    };

    const handleLogout = () => {
        try {
            localStorage.removeItem('hope_user');
        } catch {
            // Ignore storage remove error
        }
        if (typeof onLogout === 'function') {
            onLogout();
        }
        onNavigate?.('landing');
    };

    const userInitials = getInitials(activeUser.full_name);

    const [fetchedStats, setFetchedStats] = useState(DEFAULT_DASHBOARD_STATS);

    useEffect(() => {
        let active = true;
        fetchDashboardAnalytics(activeUser)
            .then((nextStats) => {
                if (active && nextStats) setFetchedStats(nextStats);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [activeUser]);

    const resolvedStats = {
        ...fetchedStats,
        ...externalStats,
    };

    const kpis = [
        {
            label: 'Total Customers',
            value: externalStats.totalCustomers ?? resolvedStats.totalCustomers ?? '0',
            subtext: externalStats.customersSubtext ?? resolvedStats.customersSubtext,
            tone: '#16A34A',
        },
        {
            label: 'Products',
            value: externalStats.productsCount ?? resolvedStats.productsCount ?? '0',
            subtext: externalStats.productsSubtext ?? resolvedStats.productsSubtext,
            tone: '#16A34A',
        },
        {
            label: 'Open Orders',
            value: externalStats.openOrders ?? resolvedStats.openOrders ?? '0',
            subtext: externalStats.ordersSubtext ?? resolvedStats.ordersSubtext,
            tone: '#16A34A',
        },
        {
            label: 'Revenue (MTD)',
            value: externalStats.revenueMtd ?? resolvedStats.revenueMtd ?? '$00.00',
            subtext: externalStats.revenueSubtext ?? resolvedStats.revenueSubtext,
            tone: '#16A34A',
        },
    ];

    return (
        <div
            style={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                background: '#F8FAFC',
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

                        <button type="button" style={activeNavItemStyle}>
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

                        <button type="button" onClick={() => onNavigate?.('reports')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <span>Reports</span>
                        </button>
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
                            background: '#00C853',
                            color: '#0F172A',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '0.82rem',
                            lineHeight: 1,
                        }}
                    >
                        {userInitials}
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
                            {activeUser.profile_name || activeUser.full_name}
                        </div>
                        <span
                            style={{
                                display: 'inline-block',
                                fontSize: '0.62rem',
                                fontWeight: 800,
                                background: '#DCFCE7',
                                color: '#15803D',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                lineHeight: 1.2,
                            }}
                        >
                            {(activeUser.role || 'User').toUpperCase()}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogout}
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
                        Dashboard
                    </h2>
                    <span
                        style={{
                            fontSize: '0.68rem',
                            fontWeight: 800,
                            background: '#DCFCE7',
                            color: '#15803D',
                            padding: '4px 8px',
                            borderRadius: '4px',
                        }}
                    >
                        {(activeUser.role || 'User').toUpperCase()}
                    </span>
                </header>

                <div style={{ padding: '28px 36px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                    <div style={{ marginBottom: '22px' }}>
                        <h1
                            style={{
                                fontSize: '1.65rem',
                                fontWeight: 800,
                                color: '#0F172A',
                                margin: '0 0 6px 0',
                                letterSpacing: '-0.4px',
                                lineHeight: 1.2,
                            }}
                        >
                            Welcome back, {firstName}
                        </h1>
                        <p style={{ color: '#64748B', fontSize: '0.84rem', margin: 0 }}>
                            You can access the modules and actions assigned to your account. Contact an Admin if you need additional permissions.
                        </p>
                    </div>

                    {/* 4 KPI CARDS */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                            gap: '16px',
                            marginBottom: '22px',
                        }}
                    >
                        {kpis.map((item) => (
                            <div key={item.label} style={kpiCardStyle}>
                                <div style={{ fontSize: '0.78rem', fontWeight: 600, color: '#475569', marginBottom: '12px' }}>
                                    {item.label}
                                </div>
                                <div style={{ fontSize: '1.75rem', fontWeight: 800, color: '#0F172A', lineHeight: 1.1, marginBottom: '12px' }}>
                                    {item.value}
                                </div>
                                <div style={{ fontSize: '0.74rem', fontWeight: 600, color: item.tone }}>
                                    {item.subtext}
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* QUICK ACTIONS */}
                    <div
                        style={{
                            background: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            borderRadius: '10px',
                            padding: '22px 24px',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                            boxSizing: 'border-box',
                        }}
                    >
                        <h3 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A', margin: 0, marginBottom: '4px' }}>
                            Quick Actions
                        </h3>
                        <p style={{ fontSize: '0.8rem', color: '#64748B', margin: 0, marginBottom: '18px' }}>
                            Your most-used workspace tasks, one click away.
                        </p>

                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap' }}>
                            <button type="button" onClick={() => onNavigate?.('customers')} style={quickActionButtonStyle}>
                                <span>View Customers</span>
                            </button>

                            <button type="button" onClick={() => onNavigate?.('products')} style={quickActionButtonStyle}>
                                <span>Manage Products</span>
                            </button>

                                <button type="button" onClick={() => onNavigate?.('hr')} style={quickActionButtonStyle}>
                                    <span>Human Resources</span>
                                </button>

                            <button type="button" onClick={() => onNavigate?.('sales')} style={quickActionButtonStyle}>
                                <span>Sales Management</span>
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default UserDashboard;
