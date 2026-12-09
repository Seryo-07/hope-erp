import React, { useEffect, useState } from 'react';
import { DEFAULT_DASHBOARD_STATS, fetchDashboardAnalytics } from '../utils/dashboardAnalytics';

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

const quickActionButtonStyle = {
    display: 'inline-flex',
    alignItems: 'center',
    gap: '10px',
    background: '#F8FAFC',
    border: '1px solid #E2E8F0',
    borderRadius: '8px',
    padding: '12px 18px',
    fontWeight: 700,
    fontSize: '0.85rem',
    color: '#334155',
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    boxSizing: 'border-box',
};

const TrendArrowIcon = () => (
    <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#059669"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
    >
        <polyline points="22 7 13.5 15.5 8.5 10.5 2 17" />
        <polyline points="16 7 22 7 22 13" />
    </svg>
);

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

export function SuperAdminDashboard({ onNavigate, user }) {
    const userName = user?.full_name || 'Juan Dela Cruz';

    const getInitials = (name) => {
        const parts = name.trim().split(' ').filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    const userInitials = getInitials(userName);

    const [stats, setStats] = useState(DEFAULT_DASHBOARD_STATS);

    useEffect(() => {
        let active = true;
        fetchDashboardAnalytics(user)
            .then((nextStats) => {
                if (active && nextStats) setStats(nextStats);
            })
            .catch(() => {});
        return () => {
            active = false;
        };
    }, [user]);

    const statCards = [
        {
            title: 'Total Customers',
            value: String(stats.totalCustomers),
            trend: stats.customersSubtext,
            icon: <TrendArrowIcon />,
        },
        {
            title: 'Products',
            value: String(stats.productsCount),
            trend: stats.productsSubtext,
            icon: <TrendArrowIcon />,
        },
        {
            title: 'Open Orders',
            value: String(stats.openOrders),
            trend: stats.ordersSubtext,
            icon: <TrendArrowIcon />,
        },
        {
            title: 'Revenue (MTD)',
            value: stats.revenueMtd,
            trend: stats.revenueSubtext,
            icon: <TrendArrowIcon />,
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
                    {/* Logo Header (LOCKED 64px height to match UserManagement) */}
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

                    {/* Nav Links (Matched exact sizing & spacing with Customers) */}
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

                        {/* ACTIVE NAV BOX */}
                        <div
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
                            }}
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
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="14" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                            </svg>
                            <span>Dashboard</span>
                        </div>

                        <div onClick={() => onNavigate('customers')} style={navItemStyle}>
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
                        </div>

                        <div onClick={() => onNavigate('products')} style={navItemStyle}>
                            <BrandLayersIcon size={17} stroke="currentColor" />
                            <span>Products</span>
                        </div>

                        <div onClick={() => onNavigate?.('hr')} style={navItemStyle}>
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
                        </div>

                        <div onClick={() => onNavigate?.('sales')} style={{ ...navItemStyle, cursor: 'pointer' }}>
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
                        </div>

                        <div type="button" onClick={() => onNavigate?.('reports')} style={{ ...navItemStyle, marginBottom: '18px' }}>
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
                        </div>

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

                        <div onClick={() => onNavigate('user-management')} style={navItemStyle}>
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
                        </div>
                        <div onClick={() => onNavigate('audit-logs')} style={navItemStyle}>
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
                                <path d="M9 15l2 2 4-4" />
                            </svg>
                            <span>Audit Logs</span>
                        </div>
                    </nav>
                </div>

                {/* Footer Profile (Fixed Avatar Circle matching UserManagement) */}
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
                            background: '#FACC15',
                            color: '#0F172A',
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontWeight: 800,
                            fontSize: '0.82rem',
                            lineHeight: 1,
                            letterSpacing: '0px',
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
                            {userName}
                        </div>
                        <span
                            style={{
                                display: 'inline-block',
                                fontSize: '0.62rem',
                                fontWeight: 800,
                                background: '#FEF08A',
                                color: '#854D0E',
                                padding: '2px 6px',
                                borderRadius: '4px',
                                lineHeight: 1.2,
                            }}
                        >
                            SUPERADMIN
                        </span>
                    </div>
                    <button
                        onClick={() => onNavigate('landing')}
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
                {/* Top Header (LOCKED 64px height) */}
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
                            background: '#FEF08A',
                            color: '#854D0E',
                            padding: '4px 8px',
                            borderRadius: '4px',
                        }}
                    >
                        SUPERADMIN
                    </span>
                </header>

                {/* Body Content */}
                <div style={{ padding: '32px 40px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                    {/* Welcome Text */}
                    <div style={{ marginBottom: '24px' }}>
                        <h1
                            style={{
                                fontSize: '1.65rem',
                                fontWeight: 800,
                                color: '#0F172A',
                                margin: '0 0 6px 0',
                                letterSpacing: '-0.5px',
                                lineHeight: 1.2,
                            }}
                        >
                            Welcome back, {userName}!
                        </h1>
                        <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>
                            You have full system access. You can manage all modules and assign roles to any user.
                        </p>
                    </div>

                    {/* Stat Cards Row */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, 1fr)',
                            gap: '20px',
                            marginBottom: '32px',
                        }}
                    >
                        {statCards.map((card) => (
                            <div
                                key={card.title}
                                style={{
                                    background: '#FFFFFF',
                                    border: '1px solid #E2E8F0',
                                    borderRadius: '12px',
                                    padding: '20px',
                                    boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: '0.8rem',
                                        fontWeight: 600,
                                        color: '#64748B',
                                        marginBottom: '8px',
                                    }}
                                >
                                    {card.title}
                                </div>
                                <div
                                    style={{
                                        fontSize: '1.5rem',
                                        fontWeight: 800,
                                        color: '#0F172A',
                                        marginBottom: '8px',
                                    }}
                                >
                                    {card.value}
                                </div>
                                <div
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '0.78rem',
                                        fontWeight: 600,
                                        color: '#059669',
                                    }}
                                >
                                    {card.icon}
                                    <span>{card.trend}</span>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Quick Actions Container */}
                    <div
                        style={{
                            background: '#FFFFFF',
                            border: '1px solid #E2E8F0',
                            borderRadius: '12px',
                            padding: '24px',
                            boxShadow: '0 1px 2px rgba(0,0,0,0.03)',
                            boxSizing: 'border-box',
                        }}
                    >
                        <h3 style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A', margin: 0, marginBottom: '4px' }}>
                            Quick Actions
                        </h3>
                        <p style={{ fontSize: '0.85rem', color: '#64748B', margin: 0, marginBottom: '20px' }}>
                            Your most-used workspace tasks, one click away.
                        </p>

                        <div style={{ display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
                            <button onClick={() => onNavigate('customers')} style={quickActionButtonStyle}>
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#475569"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                                    <circle cx="8.5" cy="7" r="4" />
                                    <line x1="20" y1="8" x2="20" y2="14" />
                                    <line x1="23" y1="11" x2="17" y2="11" />
                                </svg>
                                <span>View Customers</span>
                            </button>

                            <button onClick={() => onNavigate('products')} style={quickActionButtonStyle}>
                                <TrendArrowIcon />
                                <span>Manage Product</span>
                            </button>

                            <button type="button" onClick={() => onNavigate?.('hr')} style={quickActionButtonStyle}>
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#475569"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                                </svg>
                                <span>Human Resources</span>
                            </button>

                            <button style={quickActionButtonStyle}>
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#475569"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                                <span>Sales Pipeline</span>
                            </button>

                            <button style={quickActionButtonStyle}>
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#475569"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                    <polyline points="14 2 14 8 20 8" />
                                    <line x1="16" y1="13" x2="8" y2="13" />
                                    <line x1="16" y1="17" x2="8" y2="17" />
                                </svg>
                                <span>Report</span>
                            </button>

                            <button onClick={() => onNavigate('audit-logs')} style={quickActionButtonStyle}>
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#475569"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
                                    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
                                </svg>
                                <span>Manage Users</span>
                            </button>
                        </div>
                    </div>
                </div>
            </main>
        </div>
    );
}

export default SuperAdminDashboard;