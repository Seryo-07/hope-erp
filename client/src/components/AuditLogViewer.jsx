import React, { useCallback, useEffect, useMemo, useState } from 'react';

const RAW_API_BASE =
    (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) ||
    'http://localhost:5000';
const API_BASE_URL = String(RAW_API_BASE).replace(/\/+$/, '');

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

const sectionLabelStyle = {
    padding: '4px 12px 10px',
    fontSize: '0.68rem',
    fontWeight: 700,
    textTransform: 'uppercase',
    color: '#64748B',
    letterSpacing: '0.6px',
};

const thStyle = {
    padding: '12px 16px',
    fontWeight: 700,
    color: '#475569',
    fontSize: '0.74rem',
    textTransform: 'uppercase',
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

const toolbarInputStyle = {
    padding: '8px 13px',
    borderRadius: '9px',
    border: '1px solid #E2E8F0',
    fontFamily: 'inherit',
    fontSize: '0.8rem',
    color: '#0F172A',
    background: '#FFFFFF',
    boxSizing: 'border-box',
    outline: 'none',
};

const iconProps = {
    width: 17,
    height: 17,
    viewBox: '0 0 24 24',
    fill: 'none',
    stroke: 'currentColor',
    strokeWidth: 1.9,
    strokeLinecap: 'round',
    strokeLinejoin: 'round',
    style: { flexShrink: 0 },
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

const formatTimestamp = (value) => {
    if (!value) return '—';
    const dt = new Date(value);
    if (Number.isNaN(dt.getTime())) return String(value);
    return dt.toLocaleString('en-US', {
        year: 'numeric',
        month: 'short',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
    });
};

const summarizeDetails = (details) => {
    if (details === null || details === undefined) return '—';
    if (typeof details === 'string') return details || '—';
    if (Array.isArray(details?.updated_permissions)) {
        const count = details.updated_permissions.length;
        const modules = details.updated_permissions
            .map((p) => p?.module)
            .filter(Boolean)
            .slice(0, 3)
            .join(', ');
        return `Updated ${count} module right(s)${modules ? `: ${modules}` : ''}`;
    }
    try {
        const text = JSON.stringify(details);
        return text.length > 90 ? `${text.slice(0, 90)}...` : text;
    } catch {
        return '—';
    }
};

const getInitials = (name) => {
    if (!name) return 'JM';
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
};

export default function AuditLogViewer({ onNavigate, currentUser }) {
    const roleText = String(currentUser?.role || 'Superadmin').trim();
    const roleLower = roleText.toLowerCase().replace(/[\s_-]/g, '');
    const isSuperadmin = roleLower === 'superadmin';
    const isAdmin = roleLower === 'admin';
    const fullName = currentUser?.full_name || 'Jose Marie';

    const [logs, setLogs] = useState([]);
    const [loading, setLoading] = useState(true);
    const [errorMsg, setErrorMsg] = useState('');
    const [searchQuery, setSearchQuery] = useState('');
    const [debouncedSearch, setDebouncedSearch] = useState('');
    const [actionFilter, setActionFilter] = useState('ALL');
    const [selectedLog, setSelectedLog] = useState(null);

    // Wait until the user stops typing before hitting the server
    useEffect(() => {
        const t = setTimeout(() => setDebouncedSearch(searchQuery.trim()), 350);
        return () => clearTimeout(t);
    }, [searchQuery]);

    const fetchLogs = useCallback(async () => {
        if (!isSuperadmin) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setErrorMsg('');
        try {
            const userId = currentUser?.id || currentUser?.user_id || '';
            const token = currentUser?.token || currentUser?.access_token || '';
            const headers = {
                'Content-Type': 'application/json',
                'x-user-role': 'SUPERADMIN',
            };
            if (userId) headers['x-user-id'] = String(userId);
            if (fullName) headers['x-user-name'] = fullName;
            if (token) headers['Authorization'] = `Bearer ${token}`;

            const params = new URLSearchParams();
            if (actionFilter && actionFilter !== 'ALL') params.set('action', actionFilter);
            if (debouncedSearch) params.set('search', debouncedSearch);
            params.set('limit', '250');

            const res = await fetch(`${API_BASE_URL}/api/audit-logs?${params.toString()}`, { headers });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.error || 'Failed to load audit logs from server.');
            }
            setLogs(Array.isArray(data?.logs) ? data.logs : Array.isArray(data) ? data : []);
        } catch (err) {
            const msg = err?.message || '';
            setErrorMsg(
                msg === 'Failed to fetch'
                    ? 'Unable to reach the server while loading audit logs.'
                    : msg || 'Unable to load audit logs.'
            );
            setLogs([]);
        } finally {
            setLoading(false);
        }
    }, [isSuperadmin, currentUser, fullName, actionFilter, debouncedSearch]);

    useEffect(() => {
        fetchLogs();
    }, [fetchLogs]);

    const actionOptions = useMemo(() => {
        const set = new Set(['ALL']);
        logs.forEach((l) => {
            if (l?.action) set.add(String(l.action).toUpperCase());
        });
        if (actionFilter !== 'ALL') set.add(actionFilter);
        return Array.from(set);
    }, [logs, actionFilter]);

    const avatarColors = isSuperadmin
        ? { bg: '#FACC15', text: '#0F172A', badgeBg: '#FEF08A', badgeText: '#854D0E' }
        : isAdmin
            ? { bg: '#9333EA', text: '#FFFFFF', badgeBg: '#F3E8FF', badgeText: '#7E22CE' }
            : { bg: '#00C853', text: '#0F172A', badgeBg: '#DCFCE7', badgeText: '#15803D' };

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
                        <svg {...iconProps} width="16" height="16" stroke="#64748B" style={{ cursor: 'pointer', flexShrink: 0 }}>
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <line x1="9" y1="3" x2="9" y2="21" />
                        </svg>
                    </div>

                    <nav style={{ padding: '16px 12px', fontSize: '0.86rem', boxSizing: 'border-box' }}>
                        <div style={sectionLabelStyle}>WORKSPACE</div>

                        <button type="button" onClick={() => onNavigate?.('dashboard')} style={navItemStyle}>
                            <svg {...iconProps}>
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="14" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                            </svg>
                            <span>Dashboard</span>
                        </button>

                        <button type="button" onClick={() => onNavigate?.('customers')} style={navItemStyle}>
                            <svg {...iconProps}>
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
                            <svg {...iconProps}>
                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                            </svg>
                            <span>Human Resources</span>
                        </button>

                        <button type="button" onClick={() => onNavigate?.('sales')} style={navItemStyle}>
                            <svg {...iconProps}>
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
                            <svg {...iconProps}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <span>Reports</span>
                        </button>

                        <div style={sectionLabelStyle}>ADMINISTRATION</div>

                        <button type="button" onClick={() => onNavigate?.('user-management')} style={navItemStyle}>
                            <svg {...iconProps}>
                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            <span>User Management</span>
                        </button>

                        <button type="button" onClick={() => onNavigate?.('audit-logs')} style={activeNavItemStyle}>
                            <svg {...iconProps}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <path d="M9 15l2 2 4-4" />
                            </svg>
                            <span>Audit Logs</span>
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
                        {getInitials(fullName)}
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
                            {fullName}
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
                        Audit Logs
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
                    {!isSuperadmin ? (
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
                                Access Denied
                            </h3>
                            <p style={{ color: '#64748B', margin: '0 0 18px 0', fontSize: '0.9rem' }}>
                                Only Superadmin accounts can view system audit logs.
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
                            {/* Top Toolbar */}
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '16px',
                                    flexWrap: 'wrap',
                                    marginBottom: '20px',
                                }}
                            >
                                <div>
                                    <h1
                                        style={{
                                            fontSize: '1.65rem',
                                            fontWeight: 800,
                                            color: '#09090B',
                                            letterSpacing: '-0.5px',
                                            margin: 0,
                                        }}
                                    >
                                        Audit Logs
                                    </h1>
                                    <p style={{ margin: '4px 0 0', color: '#64748B', fontSize: '0.82rem' }}>
                                        Track permission updates and administrative events across the system.
                                    </p>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                    <span
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            background: '#F1F5F9',
                                            border: '1px solid #E2E8F0',
                                            borderRadius: '9px',
                                            padding: '6px 12px',
                                            fontSize: '0.78rem',
                                            fontWeight: 700,
                                            color: '#0F172A',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        {logs.length} log{logs.length === 1 ? '' : 's'}
                                    </span>

                                    <select
                                        value={actionFilter}
                                        onChange={(e) => setActionFilter(e.target.value)}
                                        style={{ ...toolbarInputStyle, cursor: 'pointer' }}
                                    >
                                        {actionOptions.map((act) => (
                                            <option key={act} value={act}>
                                                {act === 'ALL' ? 'All Actions' : act}
                                            </option>
                                        ))}
                                    </select>

                                    <input
                                        type="text"
                                        placeholder="Search audit logs..."
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        style={{ ...toolbarInputStyle, width: '210px' }}
                                    />

                                    <button
                                        type="button"
                                        onClick={fetchLogs}
                                        style={{
                                            background: '#312E81',
                                            color: '#FFFFFF',
                                            border: 'none',
                                            padding: '8px 16px',
                                            borderRadius: '9px',
                                            fontFamily: 'inherit',
                                            fontSize: '0.8rem',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            whiteSpace: 'nowrap',
                                        }}
                                    >
                                        Refresh
                                    </button>
                                </div>
                            </div>

                            {errorMsg && (
                                <div
                                    style={{
                                        background: '#FEE2E2',
                                        border: '1px solid #FCA5A5',
                                        color: '#991B1B',
                                        padding: '12px 16px',
                                        borderRadius: '8px',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        marginBottom: '16px',
                                    }}
                                >
                                    {errorMsg}
                                </div>
                            )}

                            {/* Data Table */}
                            <div
                                style={{
                                    background: '#FFFFFF',
                                    borderRadius: '12px',
                                    border: '1px solid #E2E8F0',
                                    overflowX: 'auto',
                                }}
                            >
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
                                        <th style={thStyle}>Timestamp</th>
                                        <th style={thStyle}>Actor</th>
                                        <th style={thStyle}>Action</th>
                                        <th style={thStyle}>Target User</th>
                                        <th style={thStyle}>Details</th>
                                        <th style={{ ...thStyle, textAlign: 'right' }}>Actions</th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {loading ? (
                                        <tr>
                                            <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
                                                Loading audit logs...
                                            </td>
                                        </tr>
                                    ) : logs.length === 0 ? (
                                        <tr>
                                            <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
                                                No audit logs found.
                                            </td>
                                        </tr>
                                    ) : (
                                        logs.map((item, idx) => (
                                            <tr
                                                key={item.id ?? `${item.created_at}-${idx}`}
                                                style={{
                                                    borderBottom: '1px solid #F1F5F9',
                                                    background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
                                                }}
                                            >
                                                <td style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.78rem', whiteSpace: 'nowrap' }}>
                                                    {formatTimestamp(item.created_at)}
                                                </td>
                                                <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0F172A' }}>
                                                    {item.actor_name || '—'}
                                                </td>
                                                <td style={{ padding: '12px 16px', whiteSpace: 'nowrap' }}>
                                                        <span
                                                            style={{
                                                                display: 'inline-block',
                                                                padding: '3px 9px',
                                                                borderRadius: '999px',
                                                                fontSize: '0.72rem',
                                                                fontWeight: 700,
                                                                background: '#E0E7FF',
                                                                color: '#3730A3',
                                                            }}
                                                        >
                                                            {item.action || '—'}
                                                        </span>
                                                </td>
                                                <td style={{ padding: '12px 16px', color: '#334155', fontWeight: 500 }}>
                                                    {item.target_user_name || '—'}
                                                </td>
                                                <td style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.78rem', maxWidth: '340px' }}>
                                                    {summarizeDetails(item.details)}
                                                </td>
                                                <td style={{ padding: '12px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                                    <button
                                                        type="button"
                                                        onClick={() => setSelectedLog(item)}
                                                        style={rowActionBtnStyle}
                                                    >
                                                        View Details
                                                    </button>
                                                </td>
                                            </tr>
                                        ))
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>
            </main>

            {/* Details Modal */}
            {selectedLog && (
                <div
                    onClick={() => setSelectedLog(null)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '20px',
                        zIndex: 999,
                        fontFamily: "'Plus Jakarta Sans', sans-serif",
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: '640px',
                            background: '#FFFFFF',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            boxShadow: '0 20px 40px rgba(15, 23, 42, 0.18)',
                            overflow: 'hidden',
                        }}
                    >
                        <div
                            style={{
                                padding: '16px 20px',
                                borderBottom: '1px solid #E2E8F0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}
                        >
                            <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0F172A' }}>
                                Audit Log Details
                            </h3>
                            <button
                                type="button"
                                onClick={() => setSelectedLog(null)}
                                style={rowActionBtnStyle}
                            >
                                Close
                            </button>
                        </div>
                        <div style={{ padding: '16px 20px' }}>
                            <div
                                style={{
                                    display: 'grid',
                                    gridTemplateColumns: '120px 1fr',
                                    rowGap: '8px',
                                    fontSize: '0.82rem',
                                    marginBottom: '14px',
                                }}
                            >
                                <span style={{ color: '#64748B', fontWeight: 600 }}>Action</span>
                                <span style={{ color: '#0F172A', fontWeight: 700 }}>{selectedLog.action || '—'}</span>
                                <span style={{ color: '#64748B', fontWeight: 600 }}>Timestamp</span>
                                <span style={{ color: '#0F172A' }}>{formatTimestamp(selectedLog.created_at)}</span>
                                <span style={{ color: '#64748B', fontWeight: 600 }}>Actor</span>
                                <span style={{ color: '#0F172A' }}>{selectedLog.actor_name || '—'}</span>
                                <span style={{ color: '#64748B', fontWeight: 600 }}>Target User</span>
                                <span style={{ color: '#0F172A' }}>{selectedLog.target_user_name || '—'}</span>
                            </div>
                            <pre
                                style={{
                                    background: '#0F172A',
                                    color: '#E2E8F0',
                                    padding: '14px',
                                    borderRadius: '8px',
                                    fontSize: '0.78rem',
                                    overflowX: 'auto',
                                    maxHeight: '320px',
                                    margin: 0,
                                }}
                            >
                                {JSON.stringify(selectedLog.details, null, 2)}
                            </pre>
                        </div>
                    </div>
                </div>
            )}
        </div>
    );
}
