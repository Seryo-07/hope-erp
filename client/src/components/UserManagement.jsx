import React, { useState, useEffect } from 'react';
import { EditUserModal } from './EditUserModal';
import { ManageRightsModal } from './ManageRightsModal';

const navItemStyle = {
    padding: '9px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '11px',
    color: '#94A3B8',
    fontWeight: 500,
    marginBottom: '3px',
    boxSizing: 'border-box',
};

const actionBtnStyle = {
    background: '#FFFFFF',
    border: '1px solid #CBD5E1',
    borderRadius: '4px',
    padding: '4px 10px',
    fontSize: '0.66rem',
    fontWeight: 700,
    color: '#475569',
    cursor: 'pointer',
    textTransform: 'uppercase',
    letterSpacing: '0.03em',
    lineHeight: 1.25,
    whiteSpace: 'nowrap',
};

export default function UserManagement({ onNavigate, currentUser }) {
    const loggedInUser = currentUser || {
        full_name: 'Maria Clara',
        email: 'superadmin@hope.com',
        role: 'Admin',
    };

    const isSuperadmin = loggedInUser.role?.toLowerCase() === 'superadmin';

    const [users, setUsers] = useState([
        { id: '1', full_name: 'Juan Dela Cruz', email: 'admin@hope.com', role: 'Superadmin', status: 'Active' },
        { id: '2', full_name: 'Maria Clara', email: 'superadmin@hope.com', role: 'Admin', status: 'Active' },
        { id: '3', full_name: 'Jose Marie', email: 'josemarie@hope.com', role: 'User', status: 'Active' },
        { id: '4', full_name: 'Lisa Kim', email: 'lisakim@hope.com', role: 'User', status: 'Pending' },
    ]);

    const [selectedUser, setSelectedUser] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [rightsUser, setRightsUser] = useState(null);
    const [isRightsModalOpen, setIsRightsModalOpen] = useState(false);

    const fetchUsers = async () => {
        try {
            const res = await fetch('http://localhost:5000/api/auth/users');
            if (res.ok) {
                const data = await res.json();
                if (data && data.length > 0) setUsers(data);
            }
        } catch (err) {
            console.log('Using default UI state for demo.');
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleApprove = async (id) => {
        try {
            await fetch(`http://localhost:5000/api/auth/users/${id}/approve`, { method: 'PATCH' });
            setUsers(users.map((u) => (u.id === id ? { ...u, status: 'Active' } : u)));
        } catch (err) {
            setUsers(users.map((u) => (u.id === id ? { ...u, status: 'Active' } : u)));
        }
    };

    const handleBlockToggle = async (user) => {
        const newStatus = user.status === 'Active' ? 'Blocked' : 'Active';
        const endpoint = newStatus === 'Blocked' ? 'block' : 'approve';
        try {
            await fetch(`http://localhost:5000/api/auth/users/${user.id}/${endpoint}`, { method: 'PATCH' });
            setUsers(users.map((u) => (u.id === user.id ? { ...u, status: newStatus } : u)));
        } catch (err) {
            setUsers(users.map((u) => (u.id === user.id ? { ...u, status: newStatus } : u)));
        }
    };

    const handleEditClick = (user) => {
        setSelectedUser(user);
        setIsEditModalOpen(true);
    };

    const handleRightsClick = (user) => {
        setRightsUser(user);
        setIsRightsModalOpen(true);
    };

    const handleUserUpdated = (updatedUser) => {
        setUsers(users.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    };

    const handleRightsSaved = (userId, updatedRights) => {
        setUsers(users.map((u) => (u.id === userId ? { ...u, rights: updatedRights } : u)));
    };

    const getInitials = (name) => {
        if (!name) return isSuperadmin ? 'JM' : 'MC';
        const parts = name.trim().split(' ').filter(Boolean);
        if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    const getRoleBadge = (role) => {
        const isUser = role?.toLowerCase() === 'user';
        return (
            <span
                style={{
                    background: isUser ? '#DCFCE7' : '#FEF08A',
                    color: isUser ? '#15803D' : '#854D0E',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                }}
            >
                {role}
            </span>
        );
    };

    const getStatusBadge = (status) => {
        const isPending = status?.toUpperCase() === 'PENDING';
        const isBlocked = status?.toUpperCase() === 'BLOCKED';
        return (
            <span
                style={{
                    background: isBlocked ? '#FEE2E2' : isPending ? '#FEF08A' : '#DCFCE7',
                    color: isBlocked ? '#B91C1C' : isPending ? '#854D0E' : '#15803D',
                    padding: '3px 8px',
                    borderRadius: '4px',
                    fontSize: '0.65rem',
                    fontWeight: 800,
                    textTransform: 'uppercase',
                    letterSpacing: '0.03em',
                }}
            >
                {status}
            </span>
        );
    };

    const renderRowActions = (targetUser) => {
        if (!isSuperadmin && (targetUser.role === 'Superadmin' || targetUser.role === 'Admin')) {
            return <span style={{ color: '#CBD5E1', fontWeight: 600, letterSpacing: '2px' }}>──────</span>;
        }

        if (targetUser.status?.toUpperCase() === 'PENDING') {
            return (
                <>
                    <button type="button" onClick={() => handleApprove(targetUser.id)} style={actionBtnStyle}>
                        APPROVE
                    </button>
                    <button type="button" style={actionBtnStyle}>
                        DISAPPROVE
                    </button>
                    <button type="button" onClick={() => handleRightsClick(targetUser)} style={actionBtnStyle}>
                        RIGHTS
                    </button>
                    <button type="button" onClick={() => handleEditClick(targetUser)} style={actionBtnStyle}>
                        EDIT
                    </button>
                </>
            );
        }

        return (
            <>
                {targetUser.role !== 'Admin' && (
                    <button type="button" onClick={() => handleBlockToggle(targetUser)} style={actionBtnStyle}>
                        {targetUser.status === 'Blocked' ? 'UNBLOCK' : 'BLOCK'}
                    </button>
                )}
                <button type="button" onClick={() => handleEditClick(targetUser)} style={actionBtnStyle}>
                    EDIT
                </button>
                {targetUser.role === 'User' && (
                    <button type="button" onClick={() => handleRightsClick(targetUser)} style={actionBtnStyle}>
                        RIGHTS
                    </button>
                )}
            </>
        );
    };

    const BrandLayersIcon = ({ size = 15, stroke = '#FFFFFF' }) => (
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
                background: '#F8FAFC',
                fontFamily: "'Plus Jakarta Sans', -apple-system, BlinkMacSystemFont, sans-serif",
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
                    {/* Header Logo */}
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

                        <div onClick={() => onNavigate && onNavigate('dashboard')} style={navItemStyle}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="14" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                            </svg>
                            <span>Dashboard</span>
                        </div>

                        <div onClick={() => onNavigate && onNavigate('customers')} style={navItemStyle}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                <circle cx="9" cy="7" r="4" />
                                <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                            </svg>
                            <span>Customers</span>
                        </div>

                        <div onClick={() => onNavigate && onNavigate('products')} style={navItemStyle}>
                            <BrandLayersIcon size={16} stroke="currentColor" />
                            <span>Products</span>
                        </div>

                        <div onClick={() => onNavigate && onNavigate('hr')} style={navItemStyle}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                            </svg>
                            <span>Human Resources</span>
                        </div>

                        <div onClick={() => onNavigate && onNavigate('sales')} style={navItemStyle}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <line x1="18" y1="20" x2="18" y2="10" />
                                <line x1="12" y1="20" x2="12" y2="4" />
                                <line x1="6" y1="20" x2="6" y2="14" />
                            </svg>
                            <span>Sales</span>
                        </div>

                        <div onClick={() => onNavigate && onNavigate('reports')} style={{ ...navItemStyle, marginBottom: '18px' }}>
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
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
                            }}
                        >
                            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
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
                                background: isSuperadmin ? '#FACC15' : '#A855F7',
                                color: isSuperadmin ? '#0F172A' : '#FFFFFF',
                                fontWeight: 800,
                                borderRadius: '50%',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                fontSize: '0.78rem',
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
                                    fontSize: '0.8rem',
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
                                    background: isSuperadmin ? '#FEF08A' : '#E9D5FF',
                                    color: isSuperadmin ? '#854D0E' : '#6B21A8',
                                    padding: '2px 5px',
                                    borderRadius: '3px',
                                    fontSize: '0.58rem',
                                    fontWeight: 800,
                                    lineHeight: 1.15,
                                    marginTop: '2px',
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
                        User Management
                    </h2>
                    <span
                        style={{
                            background: isSuperadmin ? '#FEF9C3' : '#E9D5FF',
                            color: isSuperadmin ? '#A16207' : '#6B21A8',
                            padding: '3px 7px',
                            borderRadius: '4px',
                            fontSize: '0.62rem',
                            fontWeight: 800,
                            letterSpacing: '0.03em',
                        }}
                    >
                        {loggedInUser.role.toUpperCase()}
                    </span>
                </header>

                <div style={{ padding: '32px 36px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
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
                        User Management
                    </h1>
                    <p style={{ color: '#64748B', fontSize: '0.82rem', margin: '0 0 24px 0' }}>
                        Superadmin: manage all accounts, assign Admin role, and set rights for Users.
                    </p>

                    <div
                        style={{
                            background: '#FFFFFF',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            overflow: 'hidden',
                            boxShadow: '0 1px 2px rgba(15, 23, 42, 0.03)',
                            width: '100%',
                            boxSizing: 'border-box',
                        }}
                    >
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.82rem' }}>
                            <thead>
                            <tr
                                style={{
                                    background: '#F3E8FF',
                                    color: '#6B21A8',
                                    textTransform: 'uppercase',
                                    fontSize: '0.68rem',
                                    fontWeight: 700,
                                    letterSpacing: '0.04em',
                                    borderBottom: '1px solid #E9D5FF',
                                }}
                            >
                                <th style={{ padding: '14px 20px' }}>NAME</th>
                                <th style={{ padding: '14px 20px' }}>EMAIL</th>
                                <th style={{ padding: '14px 20px' }}>ROLE</th>
                                <th style={{ padding: '14px 20px' }}>STATUS</th>
                                <th style={{ padding: '14px 20px' }}>ACTIONS</th>
                            </tr>
                            </thead>
                            <tbody>
                            {users.map((u) => (
                                <tr key={u.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                    <td style={{ padding: '16px 20px', fontWeight: 700, color: '#0F172A' }}>
                                        {u.full_name}
                                    </td>
                                    <td style={{ padding: '16px 20px', color: '#334155' }}>
                                        {u.email}
                                    </td>
                                    <td style={{ padding: '16px 20px' }}>{getRoleBadge(u.role)}</td>
                                    <td style={{ padding: '16px 20px' }}>{getStatusBadge(u.status)}</td>
                                    <td style={{ padding: '16px 20px' }}>
                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                            {renderRowActions(u)}
                                        </div>
                                    </td>
                                </tr>
                            ))}
                            </tbody>
                        </table>
                    </div>
                </div>

                <EditUserModal
                    user={selectedUser}
                    isOpen={isEditModalOpen}
                    onClose={() => setIsEditModalOpen(false)}
                    onUserUpdated={handleUserUpdated}
                />
                <ManageRightsModal
                    user={rightsUser}
                    isOpen={isRightsModalOpen}
                    onClose={() => setIsRightsModalOpen(false)}
                    onSaveRights={handleRightsSaved}
                />
            </main>
        </div>
    );
}