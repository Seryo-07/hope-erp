import React, { useState, useEffect } from 'react';
import { EditUserModal } from './EditUserModal';
import { ManageRightsModal } from './ManageRightsModal';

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

const actionBtnStyle = {
    background: '#FFFFFF',
    border: '1px solid #CBD5E1',
    borderRadius: '4px',
    padding: '4px 10px',
    fontFamily: 'inherit',
    fontSize: '0.68rem',
    fontWeight: 700,
    color: '#475569',
    cursor: 'pointer',
    textTransform: 'uppercase',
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

export default function UserManagement({ onNavigate, currentUser }) {
    const rawRole = currentUser?.role?.toLowerCase();
    const fallbackName = rawRole === 'superadmin' ? 'Jose Marie' : 'Maria Clara';
    const rawUserName = currentUser?.full_name?.trim();
    const resolvedName =
        rawUserName && rawUserName !== 'Admin User' ? rawUserName : fallbackName;

    const loggedInUser = {
        full_name: resolvedName,
        email: currentUser?.email || (rawRole === 'superadmin' ? 'superadmin@hope.com' : 'admin@hope.com'),
        role: currentUser?.role || 'Admin',
    };

    const isSuperadmin = loggedInUser.role?.toLowerCase() === 'superadmin';

    const [users, setUsers] = useState([]);
    const [isLoading, setIsLoading] = useState(true);
    const [selectedUser, setSelectedUser] = useState(null);
    const [isEditModalOpen, setIsEditModalOpen] = useState(false);
    const [isAddModalOpen, setIsAddModalOpen] = useState(false);
    const [newFirstName, setNewFirstName] = useState('');
    const [newLastName, setNewLastName] = useState('');
    const [newEmail, setNewEmail] = useState('');
    const [newRole, setNewRole] = useState('User');
    const [newStatus, setNewStatus] = useState('Active');
    const [isCreatingUser, setIsCreatingUser] = useState(false);
    const [addUserError, setAddUserError] = useState('');
    const [rightsUser, setRightsUser] = useState(null);
    const [isRightsModalOpen, setIsRightsModalOpen] = useState(false);

    const fetchUsers = async () => {
        setIsLoading(true);
        try {
            const res = await fetch('http://localhost:5000/api/auth/users');
            if (res.ok) {
                const data = await res.json();
                setUsers(Array.isArray(data) ? data : []);
            } else {
                setUsers([]);
            }
        } catch (err) {
            console.error('Failed to fetch users:', err);
            setUsers([]);
        } finally {
            setIsLoading(false);
        }
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleApprove = async (id) => {
        try {
            const res = await fetch(`http://localhost:5000/api/auth/users/${id}/approve`, { method: 'PATCH' });
            if (res.ok) {
                setUsers((prev) => prev.map((u) => (u.id === id ? { ...u, status: 'active' } : u)));
            }
        } catch (err) {
            console.error('Failed to approve user:', err);
        }
    };

    const handleBlockToggle = async (user) => {
        const isCurrentlyBlocked = user.status?.toLowerCase() === 'blocked';
        const nextStatus = isCurrentlyBlocked ? 'active' : 'blocked';
        const endpoint = isCurrentlyBlocked ? 'approve' : 'block';
        try {
            const res = await fetch(`http://localhost:5000/api/auth/users/${user.id}/${endpoint}`, { method: 'PATCH' });
            if (res.ok) {
                setUsers((prev) => prev.map((u) => (u.id === user.id ? { ...u, status: nextStatus } : u)));
            }
        } catch (err) {
            console.error('Failed to toggle block status:', err);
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

    const openAddUserModal = () => {
        setNewFirstName('');
        setNewLastName('');
        setNewEmail('');
        setNewRole('User');
        setNewStatus('Active');
        setAddUserError('');
        setIsAddModalOpen(true);
    };

    const handleCreateUser = async (e) => {
        e.preventDefault();
        setIsCreatingUser(true);
        setAddUserError('');
        try {
            const res = await fetch('http://localhost:5000/api/auth/users', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    first_name: newFirstName,
                    last_name: newLastName,
                    email: newEmail,
                    role: newRole,
                    status: newStatus,
                }),
            });
            const data = await res.json();
            if (!res.ok) {
                throw new Error(data.error || 'Failed to create user');
            }
            if (data.user) {
                setUsers((prev) => [data.user, ...prev]);
            } else {
                await fetchUsers();
            }
            setIsAddModalOpen(false);
        } catch (err) {
            setAddUserError(err.message || 'Failed to create user');
        } finally {
            setIsCreatingUser(false);
        }
    };

    const handleUserUpdated = (updatedUser) => {
        setUsers((prev) => prev.map((u) => (u.id === updatedUser.id ? updatedUser : u)));
    };

    const handleRightsSaved = (userId, updatedRights) => {
        setUsers((prev) => prev.map((u) => (u.id === userId ? { ...u, rights: updatedRights } : u)));
    };

    const getInitials = (name) => {
        if (!name) return isSuperadmin ? 'JM' : 'MC';
        const parts = name.trim().split(' ').filter(Boolean);
        if (parts.length === 1) return parts[0].substring(0, 2).toUpperCase();
        return (parts[0][0] + parts[parts.length - 1][0]).toUpperCase();
    };

    const getRoleBadge = (role) => {
        const normalizedRole = role?.toLowerCase();
        const isUser = normalizedRole === 'user';
        return (
            <span style={{
                background: isUser ? '#BBF7D0' : '#FEF08A',
                color: isUser ? '#166534' : '#854D0E',
                padding: '3px 8px',
                borderRadius: '4px',
                fontSize: '0.7rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'inline-block',
            }}>
                {role}
            </span>
        );
    };

    const getStatusBadge = (status) => {
        const normalizedStatus = status?.toUpperCase();
        const isPending = normalizedStatus === 'PENDING';
        const isBlocked = normalizedStatus === 'BLOCKED';
        return (
            <span style={{
                background: isBlocked ? '#FEE2E2' : isPending ? '#FEF08A' : '#BBF7D0',
                color: isBlocked ? '#B91C1C' : isPending ? '#854D0E' : '#15803D',
                padding: '3px 8px',
                borderRadius: '4px',
                fontSize: '0.7rem',
                fontWeight: 700,
                textTransform: 'uppercase',
                display: 'inline-block',
            }}>
                {status}
            </span>
        );
    };

    const isSelfAccount = (targetUser) => {
        if (currentUser?.id && targetUser?.id) {
            return String(currentUser.id) === String(targetUser.id);
        }
        return Boolean(
            loggedInUser.email &&
            targetUser?.email &&
            loggedInUser.email.toLowerCase() === targetUser.email.toLowerCase()
        );
    };

    const renderRowActions = (targetUser) => {
        const targetRole = targetUser.role?.toLowerCase();
        const targetStatus = targetUser.status?.toUpperCase();
        const isSelf = isSelfAccount(targetUser);

        if (!isSuperadmin && targetRole === 'superadmin') {
            return <span style={{ color: '#CBD5E1', fontWeight: 600, letterSpacing: '2px' }}>──────</span>;
        }

        if (targetStatus === 'PENDING') {
            return (
                <>
                    <button type="button" onClick={() => handleApprove(targetUser.id)} style={actionBtnStyle}>APPROVE</button>
                    <button type="button" style={actionBtnStyle}>DISAPPROVE</button>
                    <button type="button" onClick={() => handleRightsClick(targetUser)} style={actionBtnStyle}>RIGHTS</button>
                    <button type="button" onClick={() => handleEditClick(targetUser)} style={actionBtnStyle}>EDIT</button>
                </>
            );
        }

        const canBlockTarget =
            !isSelf &&
            (targetRole === 'user' || (isSuperadmin && targetRole === 'admin'));

        const canEditRightsTarget =
            targetRole === 'user' || (isSuperadmin && targetRole === 'admin');

        return (
            <>
                {canBlockTarget && (
                    <button type="button" onClick={() => handleBlockToggle(targetUser)} style={actionBtnStyle}>
                        {targetStatus === 'BLOCKED' ? 'UNBLOCK' : 'BLOCK'}
                    </button>
                )}
                <button type="button" onClick={() => handleEditClick(targetUser)} style={actionBtnStyle}>EDIT</button>
                {canEditRightsTarget && (
                    <button type="button" onClick={() => handleRightsClick(targetUser)} style={actionBtnStyle}>RIGHTS</button>
                )}
            </>
        );
    };

    return (
        <div style={{ display: 'flex', minHeight: '100vh', width: '100%', background: '#F8FAFC', fontFamily: "'Plus Jakarta Sans', sans-serif", boxSizing: 'border-box', scrollbarGutter: 'stable' }}>
            {/* ----------------- SIDEBAR (LOCKED 256px) ----------------- */}
            <aside style={{ width: '256px', minWidth: '256px', maxWidth: '256px', background: '#0B1120', color: '#94A3B8', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexShrink: 0, boxSizing: 'border-box' }}>
                <div>
                    {/* Header Logo */}
                    <div style={{ height: '64px', minHeight: '64px', padding: '0 20px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <div style={{ width: '32px', height: '32px', background: '#4F46E5', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <BrandLayersIcon size={16} stroke="#FFFFFF" />
                            </div>
                            <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#FFFFFF', whiteSpace: 'nowrap', letterSpacing: '-0.2px' }}>HOPE, Inc. ERP</span>
                        </div>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ cursor: 'pointer', flexShrink: 0 }}>
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <line x1="9" y1="3" x2="9" y2="21" />
                        </svg>
                    </div>

                    <nav style={{ padding: '16px 12px', fontSize: '0.86rem', boxSizing: 'border-box' }}>
                        <div style={{ padding: '4px 12px 10px', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.6px' }}>WORKSPACE</div>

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

                        <button type="button" onClick={() => onNavigate?.('reports')} style={{ ...navItemStyle, marginBottom: '18px' }}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <span>Reports</span>
                        </button>

                        <div style={{ padding: '4px 12px 10px', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.6px' }}>ADMINISTRATION</div>

                        {/* ACTIVE NAV BOX */}
                        <button type="button" style={activeNavItemStyle}>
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
                    </nav>
                </div>

                {/* Footer Profile (Fixed Avatar Circle) */}
                <div style={{ padding: '16px 20px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}>
                    <div style={{
                        width: '36px',
                        height: '36px',
                        minWidth: '36px',
                        minHeight: '36px',
                        flexShrink: 0,
                        background: isSuperadmin ? '#FACC15' : '#A855F7',
                        color: isSuperadmin ? '#0F172A' : '#FFFFFF',
                        fontWeight: 800,
                        borderRadius: '50%',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontSize: '0.82rem',
                        lineHeight: 1,
                        letterSpacing: '0px'
                    }}>
                        {getInitials(loggedInUser.full_name)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div style={{ color: '#FFFFFF', fontWeight: 600, fontSize: '0.82rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                            {loggedInUser.full_name}
                        </div>
                        <span style={{
                            display: 'inline-block',
                            background: isSuperadmin ? '#FEF08A' : '#E9D5FF',
                            color: isSuperadmin ? '#854D0E' : '#6B21A8',
                            padding: '2px 6px',
                            borderRadius: '4px',
                            fontSize: '0.62rem',
                            fontWeight: 800,
                            lineHeight: 1.2
                        }}>
                            {loggedInUser.role.toUpperCase()}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={() => onNavigate?.('landing')}
                        style={{ background: 'none', border: 'none', color: '#64748B', fontFamily: 'inherit', fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer', flexShrink: 0, padding: '4px' }}
                    >
                        Logout
                    </button>
                </div>
            </aside>

            <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
                <header style={{ height: '64px', minHeight: '64px', background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>User Management</h2>
                    <span style={{
                        background: isSuperadmin ? '#FEF08A' : '#E9D5FF',
                        color: isSuperadmin ? '#854D0E' : '#6B21A8',
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.68rem',
                        fontWeight: 800
                    }}>
                        {loggedInUser.role.toUpperCase()}
                    </span>
                </header>

                <div style={{ padding: '32px 40px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '24px', flexWrap: 'wrap' }}>
                        <div>
                            <h1 style={{ fontSize: '1.6rem', fontWeight: 800, color: '#0F172A', margin: '0 0 4px 0', letterSpacing: '-0.5px' }}>User Management</h1>
                            <p style={{ color: '#64748B', fontSize: '0.85rem', margin: 0 }}>
                                {isSuperadmin
                                    ? 'Superadmin: manage all accounts, assign Admin role, and set rights for Users.'
                                    : 'Admin: add users, edit roles, and manage user accounts.'}
                            </p>
                        </div>
                        <button
                            type="button"
                            onClick={openAddUserModal}
                            style={{
                                background: '#4F46E5',
                                color: '#FFFFFF',
                                border: 'none',
                                borderRadius: '8px',
                                padding: '10px 16px',
                                fontFamily: 'inherit',
                                fontSize: '0.84rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                whiteSpace: 'nowrap',
                            }}
                        >
                            + Add User
                        </button>
                    </div>

                    <div style={{ background: '#FFFFFF', borderRadius: '12px', border: '1px solid #E2E8F0', overflowX: 'auto', boxShadow: '0 1px 3px rgba(0,0,0,0.02)', width: '100%', boxSizing: 'border-box' }}>
                        <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                            <thead>
                            <tr style={{ background: '#F3E8FF', color: '#6B21A8', textTransform: 'uppercase', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.5px', borderBottom: '1px solid #E9D5FF' }}>
                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>NAME</th>
                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>EMAIL</th>
                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>ROLE</th>
                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>STATUS</th>
                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>ACTIONS</th>
                            </tr>
                            </thead>
                            <tbody>
                            {isLoading ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '24px 20px', color: '#64748B', textAlign: 'center' }}>
                                        Loading users...
                                    </td>
                                </tr>
                            ) : users.length === 0 ? (
                                <tr>
                                    <td colSpan={5} style={{ padding: '24px 20px', color: '#64748B', textAlign: 'center' }}>
                                        No users found in database.
                                    </td>
                                </tr>
                            ) : (
                                users.map((u) => (
                                    <tr key={u.id} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                        <td style={{ padding: '16px 20px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>{u.full_name}</td>
                                        <td style={{ padding: '16px 20px', color: '#475569', whiteSpace: 'nowrap' }}>{u.email}</td>
                                        <td style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>{getRoleBadge(u.role)}</td>
                                        <td style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>{getStatusBadge(u.status)}</td>
                                        <td style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>
                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                {renderRowActions(u)}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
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
                {isAddModalOpen && (
                    <div style={{
                        position: 'fixed',
                        top: 0,
                        left: 0,
                        right: 0,
                        bottom: 0,
                        backgroundColor: 'rgba(15, 23, 42, 0.45)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        zIndex: 1000,
                        padding: '16px',
                    }}>
                        <div style={{
                            background: '#FFFFFF',
                            borderRadius: '16px',
                            padding: '28px 32px',
                            width: '100%',
                            maxWidth: '480px',
                            boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.12)',
                        }}>
                            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '20px' }}>
                                <div>
                                    <h3 style={{ fontSize: '1.35rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>Add User</h3>
                                    <p style={{ fontSize: '0.86rem', color: '#64748B', margin: '4px 0 0 0' }}>Create a new account and assign role</p>
                                </div>
                                <button
                                    type="button"
                                    onClick={() => setIsAddModalOpen(false)}
                                    style={{ background: 'none', border: 'none', fontSize: '1.2rem', color: '#64748B', cursor: 'pointer' }}
                                >
                                    ✕
                                </button>
                            </div>
                            {addUserError && (
                                <div style={{ background: '#FEF2F2', border: '1px solid #FECACA', color: '#DC2626', padding: '10px 12px', borderRadius: '8px', fontSize: '0.84rem', marginBottom: '16px' }}>
                                    {addUserError}
                                </div>
                            )}
                            <form onSubmit={handleCreateUser}>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>First Name</label>
                                        <input
                                            type="text"
                                            value={newFirstName}
                                            onChange={(e) => setNewFirstName(e.target.value)}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.92rem', color: '#0F172A', boxSizing: 'border-box' }}
                                            required
                                        />
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Last Name</label>
                                        <input
                                            type="text"
                                            value={newLastName}
                                            onChange={(e) => setNewLastName(e.target.value)}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.92rem', color: '#0F172A', boxSizing: 'border-box' }}
                                            required
                                        />
                                    </div>
                                </div>
                                <div style={{ marginBottom: '16px' }}>
                                    <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Email</label>
                                    <input
                                        type="email"
                                        value={newEmail}
                                        onChange={(e) => setNewEmail(e.target.value)}
                                        style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.92rem', color: '#0F172A', boxSizing: 'border-box' }}
                                        required
                                    />
                                </div>
                                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '24px' }}>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Role</label>
                                        <select
                                            value={newRole}
                                            onChange={(e) => setNewRole(e.target.value)}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.92rem', background: '#FFF', color: '#0F172A', boxSizing: 'border-box' }}
                                        >
                                            <option value="User">User</option>
                                            <option value="Admin">Admin</option>
                                            {isSuperadmin && (<option value="Superadmin">Superadmin</option>)}
                                        </select>
                                    </div>
                                    <div>
                                        <label style={{ display: 'block', fontSize: '0.86rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>Status</label>
                                        <select
                                            value={newStatus}
                                            onChange={(e) => setNewStatus(e.target.value)}
                                            style={{ width: '100%', padding: '10px 12px', borderRadius: '8px', border: '1px solid #E2E8F0', fontSize: '0.92rem', background: '#FFF', color: '#0F172A', boxSizing: 'border-box' }}
                                        >
                                            <option value="Active">Active</option>
                                            <option value="Pending">Pending</option>
                                            <option value="Blocked">Blocked</option>
                                        </select>
                                    </div>
                                </div>
                                <div style={{ display: 'flex', gap: '12px' }}>
                                    <button
                                        type="submit"
                                        disabled={isCreatingUser}
                                        style={{ flex: 1, padding: '11px', background: '#4F46E5', color: '#FFF', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.92rem', cursor: 'pointer' }}
                                    >
                                        {isCreatingUser ? 'Adding...' : 'Create User'}
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => setIsAddModalOpen(false)}
                                        style={{ padding: '11px 20px', background: '#F1F5F9', color: '#0F172A', border: 'none', borderRadius: '8px', fontWeight: 600, fontSize: '0.92rem', cursor: 'pointer' }}
                                    >
                                        Cancel
                                    </button>
                                </div>
                            </form>
                        </div>
                    </div>
                )}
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
