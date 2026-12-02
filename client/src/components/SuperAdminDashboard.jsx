import React from 'react';

export default function SuperadminDashboard({ onNavigate, user }) {
    const userName = user?.full_name || 'Juan Dela Cruz';

    const getInitials = (name) => {
        const parts = name.trim().split(' ').filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    const userInitials = getInitials(userName);

    const statCards = [
        {
            title: 'Total Customers',
            value: '0',
            trend: '+24 this month',
        },
        {
            title: 'Products',
            value: '0',
            trend: '5 new this month',
        },
        {
            title: 'Open Orders',
            value: '0',
            trend: '0% vs last week',
        },
        {
            title: 'Revenue (MTD)',
            value: '$00.00',
            trend: '0% vs last week',
        },
    ];

    const quickActionButtonStyle = {
        display: 'inline-flex',
        alignItems: 'center',
        gap: '10px',
        background: '#FFFFFF',
        border: '1px solid #E2E8F0',
        borderRadius: '10px',
        padding: '11px 18px',
        fontWeight: 600,
        fontSize: '0.82rem',
        color: '#1E293B',
        cursor: 'pointer',
        boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
        whiteSpace: 'nowrap',
    };

    const TrendArrowIcon = () => (
        <svg
            width="13"
            height="13"
            viewBox="0 0 24 24"
            fill="none"
            stroke="#059669"
            strokeWidth="2.4"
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

    return (
        <div
            style={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%',
                fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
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
                    {/* Logo Header (LOCKED 64px height) */}
                    <div
                        style={{
                            height: '64px',
                            minHeight: '64px',
                            padding: '0 20px',
                            borderBottom: '1px solid rgba(255,255,255,0.06)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            boxSizing: 'border-box',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <div
                                style={{
                                    width: '30px',
                                    height: '30px',
                                    background: '#4F46E5',
                                    borderRadius: '7px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <BrandLayersIcon size={15} stroke="#FFFFFF" />
                            </div>
                            <span
                                style={{
                                    fontWeight: 700,
                                    fontSize: '0.92rem',
                                    color: '#FFFFFF',
                                    whiteSpace: 'nowrap',
                                    letterSpacing: '-0.01em',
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

                    {/* Nav Links */}
                    <nav style={{ padding: '16px 12px', fontSize: '0.84rem', boxSizing: 'border-box' }}>
                        <div
                            style={{
                                padding: '4px 12px 10px',
                                fontSize: '0.66rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                color: '#64748B',
                                letterSpacing: '0.06em',
                            }}
                        >
                            WORKSPACE
                        </div>

                        {/* ACTIVE NAV BOX */}
                        <div
                            style={{
                                padding: '9px 12px',
                                background: '#1E293B',
                                borderRadius: '8px',
                                color: '#FFFFFF',
                                fontWeight: 600,
                                display: 'flex',
                                alignItems: 'center',
                                gap: '11px',
                                marginBottom: '3px',
                            }}
                        >
                            <svg
                                width="16"
                                height="16"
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

                        <div
                            onClick={() => onNavigate && onNavigate('customers')}
                            style={{
                                padding: '9px 12px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '11px',
                                color: '#94A3B8',
                                fontWeight: 500,
                                marginBottom: '3px',
                            }}
                        >
                            <svg
                                width="16"
                                height="16"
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
                            <span>Customers</span>
                        </div>

                        <div
                            onClick={() => onNavigate && onNavigate('products')}
                            style={{
                                padding: '9px 12px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '11px',
                                color: '#94A3B8',
                                fontWeight: 500,
                                marginBottom: '3px',
                            }}
                        >
                            <BrandLayersIcon size={16} stroke="currentColor" />
                            <span>Products</span>
                        </div>

                        <div
                            onClick={() => onNavigate && onNavigate('hr')}
                            style={{
                                padding: '9px 12px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '11px',
                                color: '#94A3B8',
                                fontWeight: 500,
                                marginBottom: '3px',
                            }}
                        >
                            <svg
                                width="16"
                                height="16"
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

                        <div
                            onClick={() => onNavigate && onNavigate('sales')}
                            style={{
                                padding: '9px 12px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '11px',
                                color: '#94A3B8',
                                fontWeight: 500,
                                marginBottom: '3px',
                            }}
                        >
                            <svg
                                width="16"
                                height="16"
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

                        <div
                            onClick={() => onNavigate && onNavigate('reports')}
                            style={{
                                padding: '9px 12px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '11px',
                                color: '#94A3B8',
                                fontWeight: 500,
                                marginBottom: '18px',
                            }}
                        >
                            <svg
                                width="16"
                                height="16"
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
                                fontSize: '0.66rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                color: '#64748B',
                                letterSpacing: '0.06em',
                            }}
                        >
                            ADMINISTRATION
                        </div>

                        <div
                            onClick={() => onNavigate && onNavigate('user-management')}
                            style={{
                                padding: '9px 12px',
                                borderRadius: '8px',
                                cursor: 'pointer',
                                display: 'flex',
                                alignItems: 'center',
                                gap: '11px',
                                color: '#94A3B8',
                                fontWeight: 500,
                            }}
                        >
                            <svg
                                width="16"
                                height="16"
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
                    </nav>
                </div>

                {/* Footer Profile */}
                <div
                    style={{
                        padding: '14px 16px',
                        borderTop: '1px solid rgba(255,255,255,0.06)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '10px',
                        boxSizing: 'border-box',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <div
                            style={{
                                width: '34px',
                                height: '34px',
                                minWidth: '34px',
                                minHeight: '34px',
                                flexShrink: 0,
                                background: '#FACC15',
                                color: '#0F172A',
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontWeight: 800,
                                fontSize: '0.78rem',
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
                                    fontSize: '0.8rem',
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
                                    fontSize: '0.58rem',
                                    fontWeight: 800,
                                    background: '#FEF08A',
                                    color: '#854D0E',
                                    padding: '2px 5px',
                                    borderRadius: '3px',
                                    lineHeight: 1.15,
                                    marginTop: '2px',
                                }}
                            >
                                SUPERADMIN
                            </span>
                        </div>
                    </div>

                    <button
                        type="button"
                        onClick={() => onNavigate && onNavigate('landing')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#94A3B8',
                            fontSize: '0.75rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            flexShrink: 0,
                            padding: '4px 6px',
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
                    <h2 style={{ fontSize: '0.95rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                        Dashboard
                    </h2>
                    <span
                        style={{
                            fontSize: '0.62rem',
                            fontWeight: 800,
                            background: '#FEF9C3',
                            color: '#A16207',
                            padding: '3px 7px',
                            borderRadius: '4px',
                            letterSpacing: '0.03em',
                        }}
                    >
                        SUPERADMIN
                    </span>
                </header>

                {/* Body Content */}
                <div style={{ padding: '32px 36px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                    {/* Welcome Text */}
                    <div style={{ marginBottom: '24px' }}>
                        <h1
                            style={{
                                fontSize: '1.65rem',
                                fontWeight: 800,
                                color: '#0F172A',
                                margin: '0 0 6px 0',
                                letterSpacing: '-0.025em',
                                lineHeight: 1.2,
                            }}
                        >
                            Welcome back, {userName}!
                        </h1>
                        <p style={{ color: '#64748B', fontSize: '0.82rem', margin: 0 }}>
                            You have full system access. You can manage all modules and assign roles to any user.
                        </p>
                    </div>

                    {/* Stat Cards Row (4 Cards) */}
                    <div
                        style={{
                            display: 'grid',
                            gridTemplateColumns: 'repeat(4, minmax(0, 1fr))',
                            gap: '18px',
                            marginBottom: '24px',
                        }}
                    >
                        {statCards.map((card) => (
                            <div
                                key={card.title}
                                style={{
                                    background: '#FFFFFF',
                                    border: '1px solid #E2E8F0',
                                    borderRadius: '12px',
                                    padding: '20px 22px',
                                    boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <div
                                    style={{
                                        fontSize: '0.78rem',
                                        fontWeight: 500,
                                        color: '#334155',
                                        marginBottom: '12px',
                                    }}
                                >
                                    {card.title}
                                </div>
                                <div
                                    style={{
                                        fontSize: '1.75rem',
                                        fontWeight: 800,
                                        color: '#0F172A',
                                        lineHeight: 1.15,
                                        letterSpacing: '-0.02em',
                                        marginBottom: '14px',
                                    }}
                                >
                                    {card.value}
                                </div>
                                <div
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        gap: '6px',
                                        fontSize: '0.74rem',
                                        fontWeight: 600,
                                        color: '#059669',
                                    }}
                                >
                                    <TrendArrowIcon />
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
                            padding: '22px 24px',
                            boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
                            boxSizing: 'border-box',
                        }}
                    >
                        <h3
                            style={{
                                fontSize: '0.92rem',
                                fontWeight: 700,
                                color: '#0F172A',
                                margin: '0 0 4px 0',
                            }}
                        >
                            Quick Actions
                        </h3>
                        <p style={{ fontSize: '0.78rem', color: '#64748B', margin: '0 0 18px 0' }}>
                            Your most-used workspace tasks, one click away.
                        </p>

                        <div style={{ display: 'flex', gap: '12px', flexWrap: 'wrap', alignItems: 'center' }}>
                            <button
                                type="button"
                                onClick={() => onNavigate && onNavigate('customers')}
                                style={quickActionButtonStyle}
                            >
                                <svg
                                    width="15"
                                    height="15"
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

                            <button
                                type="button"
                                onClick={() => onNavigate && onNavigate('products')}
                                style={quickActionButtonStyle}
                            >
                                <BrandLayersIcon size={15} stroke="#475569" />
                                <span>Manage Product</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => onNavigate && onNavigate('hr')}
                                style={quickActionButtonStyle}
                            >
                                <svg
                                    width="15"
                                    height="15"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#475569"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M16 4h2a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V6a2 2 0 0 1 2-2h2" />
                                    <rect x="8" y="2" width="8" height="4" rx="1" ry="1" />
                                    <polyline points="9 14 11 16 15 12" />
                                </svg>
                                <span>Human Resources</span>
                            </button>

                            <button
                                type="button"
                                onClick={() => onNavigate && onNavigate('sales')}
                                style={quickActionButtonStyle}
                            >
                                <svg
                                    width="15"
                                    height="15"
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

                            <button
                                type="button"
                                onClick={() => onNavigate && onNavigate('reports')}
                                style={quickActionButtonStyle}
                            >
                                <svg
                                    width="15"
                                    height="15"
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

                            <button
                                type="button"
                                onClick={() => onNavigate && onNavigate('user-management')}
                                style={quickActionButtonStyle}
                            >
                                <svg
                                    width="15"
                                    height="15"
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
