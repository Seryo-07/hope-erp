import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { HumanResourcesFormModal } from './HumanResourcesFormModal';
import { ConfirmActionModal } from './ConfirmActionModal';
import { JobHistoryModal } from './JobHistoryModal';
import { EmployeeProfileModal } from './EmployeeProfileModal';

const API_BASE_ROOT = 'http://localhost:5000/api';
const API_BASE_URL = `${API_BASE_ROOT}/departments`;
const FALLBACK_APP_USER_ID = '1792e987-43d8-4caf-9f60-17726bcc8f7b';

const HR_SECTIONS = [
    { id: 'departments', label: 'Departments' },
    { id: 'jobs', label: 'Jobs' },
    { id: 'employees', label: 'Employees' },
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

const formatDateDisplay = (val) => {
    if (!val) return '—';
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
        return str.slice(0, 10);
    }
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toISOString().slice(0, 10);
    }
    return str;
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
        full_name: 'Jose Marie',
        email: 'superadmin@hope.com',
        role: 'Superadmin',
        rights: {
            hr: { view: true, create: true, edit: true, delete: true },
            departments: { view: true, create: true, edit: true, delete: true },
            employees: { view: true, create: true, edit: true, delete: true },
        },
    };
};

export default function HumanResources({ onNavigate, currentUser }) {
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
            full_name: currentUser?.full_name || stored?.full_name || 'Jose Marie',
            email: currentUser?.email || stored?.email || 'superadmin@hope.com',
            role: currentUser?.role || stored?.role || 'Superadmin',
            rights: currentUser?.rights ||
                stored?.rights || {
                    hr: { view: true, create: true, edit: true, delete: true },
                    departments: { view: true, create: true, edit: true, delete: true },
                    employees: { view: true, create: true, edit: true, delete: true },
                },
        };
    }, [currentUser]);

    const role = String(loggedInUser.role || '').trim().toLowerCase();
    const isSuperadmin = role === 'superadmin';
    const isAdmin = role === 'admin';
<<<<<<< HEAD
    const canAccessJobHistory = isSuperadmin || !isAdmin;
=======
    const canAccessJobHistory = isSuperadmin;
>>>>>>> ab26322fef90376645254b6b92d64abe7c693187

    const [activeSection, setActiveSection] = useState('departments');
    const isEmployeeSection = activeSection === 'employees';

    const sectionConfig = useMemo(() => {
        if (activeSection === 'jobs') {
            return {
                key: 'jobs',
                singular: 'Job',
                plural: 'Jobs',
                heading: 'Jobs',
                apiUrl: `${API_BASE_ROOT}/jobs`,
                codeField: 'job_code',
                nameField: 'job_description',
            };
        }

        if (activeSection === 'employees') {
            return {
                key: 'employees',
                singular: 'Employee',
                plural: 'Employees',
                heading: 'Employees',
                apiUrl: `${API_BASE_ROOT}/employees`,
                codeField: 'empno',
                nameField: 'full_name',
            };
        }

        return {
            key: 'departments',
            singular: 'Department',
            plural: 'Departments',
            heading: 'Departments',
            apiUrl: `${API_BASE_ROOT}/departments`,
            codeField: 'department_code',
            nameField: 'department_name',
        };
    }, [activeSection]);

    const sectionRights =
        loggedInUser.rights?.[sectionConfig.key] ||
        loggedInUser.rights?.hr ||
        {};

    const canView = Boolean(isSuperadmin || isAdmin || sectionRights.view);
    const canCreate = Boolean(isSuperadmin || isAdmin || sectionRights.create);
    const canEdit = Boolean(isSuperadmin || isAdmin || sectionRights.edit);
    const canDelete = Boolean(isSuperadmin || isAdmin || sectionRights.delete);

    const [records, setRecords] = useState([]);
    const [activeTab, setActiveTab] = useState('Active');
    const [searchQuery, setSearchQuery] = useState('');
    const [apiError, setApiError] = useState('');
    const [isLoading, setIsLoading] = useState(false);

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState('create');
    const [editingRecord, setEditingRecord] = useState(null);

    const [historyEmployee, setHistoryEmployee] = useState(null);
    const [profileEmployee, setProfileEmployee] = useState(null);

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        actionType: 'delete',
        record: null,
        errorMessage: '',
    });
    const [isActionLoading, setIsActionLoading] = useState(false);

    const getAuthHeaders = useCallback(() => {
        const headers = { 'Content-Type': 'application/json' };
        if (loggedInUser?.id) {
            headers['x-user-id'] = loggedInUser.id;
        }
        if (loggedInUser?.full_name) {
            headers['x-user-name'] = loggedInUser.full_name;
        }
        if (loggedInUser?.role) {
            headers['x-user-role'] = loggedInUser.role;
        }
        return headers;
    }, [loggedInUser?.id, loggedInUser?.full_name, loggedInUser?.role]);
<<<<<<< HEAD

    const handleOpenJobHistory = useCallback(
        (emp) => {
            if (!canAccessJobHistory || !emp) return;
            setProfileEmployee(null);
            setHistoryEmployee(emp);
        },
        [canAccessJobHistory]
    );
=======
>>>>>>> ab26322fef90376645254b6b92d64abe7c693187

    const fetchRecords = useCallback(async () => {
        if (!canView) return;
        setIsLoading(true);
        setApiError('');

        try {
            const url = `${sectionConfig.apiUrl}?status=All`;
            const res = await fetch(url, {
                headers: getAuthHeaders(),
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setApiError(data?.error || `Failed to load ${sectionConfig.plural} from server.`);
                setRecords([]);
                return;
            }

            setRecords(Array.isArray(data) ? data : []);
        } catch {
            setApiError(`Unable to reach the server while loading ${sectionConfig.plural}.`);
            setRecords([]);
        } finally {
            setIsLoading(false);
        }
    }, [canView, sectionConfig.apiUrl, sectionConfig.plural, getAuthHeaders]);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    const handleSectionSwitch = (sectionId) => {
        setActiveSection(sectionId);
        setSearchQuery('');
        setActiveTab('Active');
        setApiError('');
        setHistoryEmployee(null);
        setProfileEmployee(null);
    };

    const handleOpenCreate = () => {
        if (!canCreate) return;
        setApiError('');
        setFormMode('create');
        setEditingRecord(null);
        setIsFormOpen(true);
    };

    const handleOpenEdit = (item) => {
        if (!canEdit || item.status?.toLowerCase() === 'inactive') return;
        setApiError('');
        setFormMode('edit');
        setEditingRecord(item);
        setIsFormOpen(true);
    };

    const handleOpenJobHistory = useCallback((emp) => {
        if (!emp || !canAccessJobHistory) return;
        setProfileEmployee(null);
        setHistoryEmployee(emp);
    }, [canAccessJobHistory]);

    const handleSaveRecord = async (savedItem, mode) => {
        if (mode === 'edit' && !canEdit) return;
        if (mode !== 'edit' && !canCreate) return;

        setApiError('');
        const itemKey = savedItem?.empno ?? savedItem?.id;

        if (mode === 'edit') {
            setRecords((prev) =>
                prev.map((r) => ((r.empno ?? r.id) === itemKey ? savedItem : r))
            );
        } else if (savedItem) {
            setRecords((prev) => [...prev, savedItem]);
        }

        await fetchRecords();
    };

    const openSoftDeleteModal = (item) => {
        if (!canDelete) return;
        setConfirmModal({
            isOpen: true,
            actionType: 'delete',
            record: item,
            errorMessage: '',
        });
    };

    const openRestoreModal = (item) => {
        if (!canDelete && !canEdit) return;
        setConfirmModal({
            isOpen: true,
            actionType: 'restore',
            record: item,
            errorMessage: '',
        });
    };

    const handleConfirmStatusAction = async () => {
        const { actionType, record } = confirmModal;
        if (!record) return;

        setIsActionLoading(true);
        const isDelete = actionType === 'delete';
        const endpoint = isDelete ? 'deactivate' : 'restore';
        const recordId = record.empno ?? record.id;

        try {
            const baseEndpoint = sectionConfig.apiUrl;
            const res = await fetch(
                `${baseEndpoint}/${encodeURIComponent(recordId)}/${endpoint}`,
                {
                    method: 'PATCH',
                    headers: getAuthHeaders(),
                    body: JSON.stringify({
                        ...(loggedInUser?.full_name ? { actor_name: loggedInUser.full_name } : {}),
                    }),
                }
            );
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setConfirmModal((prev) => ({
                    ...prev,
                    errorMessage:
                        data?.error ||
                        (res.status === 409
                            ? 'Cannot deactivate record because active related records exist.'
                            : 'Failed to update status.'),
                }));
                return;
            }

            setRecords((prev) =>
                prev.map((r) => ((r.empno ?? r.id) === recordId ? (data?.id || data?.empno ? data : r) : r))
            );
            setConfirmModal({
                isOpen: false,
                actionType: 'delete',
                record: null,
                errorMessage: '',
            });
            await fetchRecords();
        } catch {
            setConfirmModal((prev) => ({
                ...prev,
                errorMessage: 'Network error while updating status.',
            }));
        } finally {
            setIsActionLoading(false);
        }
    };

    const activeCount = records.filter((r) => r.status?.toLowerCase() === 'active').length;
    const inactiveCount = records.filter((r) => r.status?.toLowerCase() === 'inactive').length;
    const allCount = records.length;

    const filteredRecords = records.filter((r) => {
        const matchesTab =
            activeTab === 'All' ||
            r.status?.toLowerCase() === activeTab.toLowerCase();

        const q = searchQuery.toLowerCase();
        const codeValue = String(r[sectionConfig.codeField] || r.empno || r.code || r.id || '');
        const nameValue = String(
            r[sectionConfig.nameField] ||
            r.full_name ||
            r.name ||
            r.description ||
            `${r.firstname || ''} ${r.lastname || ''}`.trim()
        );
        const matchesSearch =
            codeValue.toLowerCase().includes(q) ||
            nameValue.toLowerCase().includes(q) ||
            String(r.lastname || '').toLowerCase().includes(q) ||
            String(r.firstname || '').toLowerCase().includes(q) ||
            String(r.gender || '').toLowerCase().includes(q) ||
            String(r.hiredate || '').toLowerCase().includes(q) ||
            String(r.sepdate || '').toLowerCase().includes(q) ||
            String(r.status || '').toLowerCase().includes(q);

        return matchesTab && matchesSearch;
    });

    const getInitials = (name) => {
        if (!name) return 'JM';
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
    const hasActionsCol = canEdit || canDelete || isEmployeeSection;
    const emptyColSpan = isEmployeeSection
        ? hasActionsCol ? 9 : 8
        : hasActionsCol ? 5 : 4;

    const isDeleteAction = confirmModal.actionType === 'delete';
    const targetRecord = confirmModal.record;
    const recordLabel = targetRecord
        ? isEmployeeSection
            ? `${targetRecord.empno || targetRecord.id} — ${targetRecord.full_name || `${targetRecord.firstname || ''} ${targetRecord.lastname || ''}`.trim()}`
            : `${targetRecord.id} — ${targetRecord.name || targetRecord.description || ''}`
        : sectionConfig.singular;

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
                                    background: '#FFFFFF',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <BrandLayersIcon size={16} stroke="#0B1120" />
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

                        <button type="button" onClick={() => onNavigate?.('hr')} style={activeNavItemStyle}>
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
                        Human Resources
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

                <div style={{ padding: '28px 40px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                    {/* HR Sub-navigation: Departments | Jobs | Employees */}
                    <div
                        style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            gap: '4px',
                            background: '#F1F5F9',
                            padding: '4px',
                            borderRadius: '10px',
                            border: '1px solid #E2E8F0',
                            marginBottom: '22px',
                        }}
                    >
                        {HR_SECTIONS.map((sec) => {
                            const isCurrent = activeSection === sec.id;
                            return (
                                <button
                                    key={sec.id}
                                    type="button"
                                    onClick={() => handleSectionSwitch(sec.id)}
                                    style={{
                                        padding: '7px 16px',
                                        borderRadius: '7px',
                                        border: 'none',
                                        fontFamily: 'inherit',
                                        fontSize: '0.82rem',
                                        fontWeight: isCurrent ? 700 : 600,
                                        background: isCurrent ? '#FFFFFF' : 'transparent',
                                        color: isCurrent ? '#0F172A' : '#64748B',
                                        boxShadow: isCurrent ? '0 1px 3px rgba(15, 23, 42, 0.08)' : 'none',
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {sec.label}
                                </button>
                            );
                        })}
                    </div>

                    {!canView ? (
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
                                Access Restricted
                            </h3>
                            <p style={{ color: '#64748B', fontSize: '0.9rem', margin: 0 }}>
                                You do not have permission to view Human Resources. Please contact an Admin to request access.
                            </p>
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
                                    Human Resources Management — {sectionConfig.heading}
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
                                        placeholder="Search..."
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
                                            width: '210px',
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
                                            + Add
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
                                        {isEmployeeSection ? (
                                            <>
                                                <th style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>EMP NO</th>
                                                <th style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>LAST NAME</th>
                                                <th style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>FIRST NAME</th>
                                                <th style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>GENDER</th>
                                                <th style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>BIRTHDATE</th>
                                                <th style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>HIREDATE</th>
                                                <th style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>SEPDATE</th>
                                                <th style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>STATUS</th>
                                            </>
                                        ) : (
                                            <>
                                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>CODE</th>
                                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>NAME</th>
                                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>STATUS</th>
                                                <th style={{ padding: '14px 20px', whiteSpace: 'nowrap' }}>STAMP</th>
                                            </>
                                        )}
                                        {hasActionsCol && <th style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>ACTIONS</th>}
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {isLoading ? (
                                        <tr>
                                            <td
                                                colSpan={emptyColSpan}
                                                style={{ padding: '24px 20px', color: '#64748B', textAlign: 'center' }}
                                            >
                                                Loading records...
                                            </td>
                                        </tr>
                                    ) : filteredRecords.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={emptyColSpan}
                                                style={{ padding: '24px 20px', color: '#64748B', textAlign: 'center' }}
                                            >
                                                No records found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredRecords.map((item, index) => {
                                            const isInactive = item.status?.toLowerCase() === 'inactive';
                                            const displayCode =
                                                item[sectionConfig.codeField] ||
                                                item.empno ||
                                                item.code ||
                                                item.id;
                                            const displayName =
                                                item[sectionConfig.nameField] ||
                                                item.full_name ||
                                                item.name ||
                                                item.description ||
                                                `${item.firstname || ''} ${item.lastname || ''}`.trim();
                                            const rowKey = item.empno ?? item.id ?? index;

                                            return (
                                                <tr
                                                    key={`${rowKey}-${index}`}
                                                    style={{
                                                        borderBottom: '1px solid #F1F5F9',
                                                        background: isInactive ? '#FAFAFA' : '#FFFFFF',
                                                    }}
                                                >
                                                    {isEmployeeSection ? (
                                                        <>
                                                            <td style={{ padding: '14px 16px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                                                                {item.empno || displayCode}
                                                            </td>
                                                            <td style={{ padding: '14px 16px', color: '#0F172A', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                                                {item.lastname || '—'}
                                                            </td>
                                                            <td style={{ padding: '14px 16px', color: '#0F172A', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                                                {item.firstname || '—'}
                                                            </td>
                                                            <td style={{ padding: '14px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                                {item.gender || '—'}
                                                            </td>
                                                            <td style={{ padding: '14px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                                {formatDateDisplay(item.birthdate)}
                                                            </td>
                                                            <td style={{ padding: '14px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                                {formatDateDisplay(item.hiredate)}
                                                            </td>
                                                            <td style={{ padding: '14px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                                {formatDateDisplay(item.sepdate)}
                                                            </td>
                                                            <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                                                                    <span
                                                                        style={{
                                                                            background: isInactive ? '#FEE2E2' : '#DCFCE7',
                                                                            color: isInactive ? '#B91C1C' : '#15803D',
                                                                            padding: '3px 10px',
                                                                            borderRadius: '999px',
                                                                            fontSize: '0.72rem',
                                                                            fontWeight: 700,
                                                                            display: 'inline-block',
                                                                        }}
                                                                    >
                                                                        {item.status}
                                                                    </span>
                                                            </td>
                                                        </>
                                                    ) : (
                                                        <>
                                                            <td style={{ padding: '16px 20px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                                                                {displayCode}
                                                            </td>
                                                            <td style={{ padding: '16px 20px', color: '#0F172A', fontWeight: 500, whiteSpace: 'nowrap' }}>
                                                                {displayName}
                                                            </td>
                                                            <td style={{ padding: '16px 20px', whiteSpace: 'nowrap' }}>
                                                                    <span
                                                                        style={{
                                                                            background: isInactive ? '#FEE2E2' : '#DCFCE7',
                                                                            color: isInactive ? '#B91C1C' : '#15803D',
                                                                            padding: '3px 10px',
                                                                            borderRadius: '999px',
                                                                            fontSize: '0.72rem',
                                                                            fontWeight: 700,
                                                                            display: 'inline-block',
                                                                        }}
                                                                    >
                                                                        {item.status}
                                                                    </span>
                                                            </td>
                                                            <td style={{ padding: '16px 20px', color: '#64748B', fontSize: '0.75rem', maxWidth: '240px', lineHeight: 1.4 }}>
                                                                {item.stamp}
                                                            </td>
                                                        </>
                                                    )}

                                                    {hasActionsCol && (
                                                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                                                            <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                                {isEmployeeSection && (
<<<<<<< HEAD
                                                                    <>
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => setProfileEmployee(item)}
                                                                            style={{
                                                                                ...rowActionBtnStyle,
                                                                                borderColor: '#BFDBFE',
                                                                                background: '#EFF6FF',
                                                                                color: '#1D4ED8',
                                                                            }}
                                                                        >
                                                                            Profile
                                                                        </button>
                                                                        {canAccessJobHistory && (
                                                                            <button
                                                                                type="button"
                                                                                onClick={() => handleOpenJobHistory(item)}
                                                                                style={{
                                                                                    ...rowActionBtnStyle,
                                                                                    borderColor: '#C7D2FE',
                                                                                    background: '#EEF2FF',
                                                                                    color: '#3730A3',
                                                                                }}
                                                                            >
                                                                                History
                                                                            </button>
                                                                        )}
                                                                    </>
=======
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => setProfileEmployee(item)}
                                                                        style={{
                                                                            ...rowActionBtnStyle,
                                                                            borderColor: '#BFDBFE',
                                                                            background: '#EFF6FF',
                                                                            color: '#1D4ED8',
                                                                        }}
                                                                    >
                                                                        Profile
                                                                    </button>
                                                                )}
                                                                {isEmployeeSection && canAccessJobHistory && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleOpenJobHistory(item)}
                                                                        style={{
                                                                            ...rowActionBtnStyle,
                                                                            borderColor: '#C7D2FE',
                                                                            background: '#EEF2FF',
                                                                            color: '#3730A3',
                                                                        }}
                                                                    >
                                                                        History
                                                                    </button>
>>>>>>> ab26322fef90376645254b6b92d64abe7c693187
                                                                )}
                                                                {canEdit && !isInactive && (
                                                                    <button type="button" onClick={() => handleOpenEdit(item)} style={rowActionBtnStyle}>
                                                                        Edit
                                                                    </button>
                                                                )}
                                                                {isInactive ? (
                                                                    (canDelete || canEdit) && (
                                                                        <button
                                                                            type="button"
                                                                            onClick={() => openRestoreModal(item)}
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
                                                                            onClick={() => openSoftDeleteModal(item)}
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

            <HumanResourcesFormModal
                isOpen={isFormOpen}
                mode={formMode}
                section={sectionConfig}
                initialData={editingRecord}
                authHeaders={getAuthHeaders()}
                currentUserName={loggedInUser.full_name}
                onClose={() => setIsFormOpen(false)}
                onSave={handleSaveRecord}
            />

            <EmployeeProfileModal
                isOpen={Boolean(profileEmployee)}
                employee={profileEmployee}
                authHeaders={getAuthHeaders()}
<<<<<<< HEAD
                currentUserRole={loggedInUser.role}
=======
                canViewHistory={canAccessJobHistory}
>>>>>>> ab26322fef90376645254b6b92d64abe7c693187
                canEditHistory={canAccessJobHistory && canEdit}
                onClose={() => setProfileEmployee(null)}
                onOpenJobHistory={canAccessJobHistory ? handleOpenJobHistory : undefined}
            />

            <JobHistoryModal
                isOpen={canAccessJobHistory && Boolean(historyEmployee)}
                employee={historyEmployee}
                authHeaders={getAuthHeaders()}
                currentUserRole={loggedInUser.role}
                currentUserName={loggedInUser.full_name}
<<<<<<< HEAD
=======
                currentUserRole={loggedInUser.role}
>>>>>>> ab26322fef90376645254b6b92d64abe7c693187
                canEdit={canAccessJobHistory && canEdit}
                onClose={() => setHistoryEmployee(null)}
            />

            <ConfirmActionModal
                isOpen={confirmModal.isOpen}
                title={
                    isDeleteAction
                        ? `Deactivate ${sectionConfig.singular}`
                        : `Restore ${sectionConfig.singular}`
                }
                message={
                    isDeleteAction
                        ? `Are you sure you want to mark ${recordLabel} as Inactive? This will set its separation date and mark it as inactive.`
                        : `Are you sure you want to restore ${recordLabel} back to Active status?`
                }
                confirmLabel={isDeleteAction ? 'Delete' : 'Restore'}
                cancelLabel="Cancel"
                variant={isDeleteAction ? 'danger' : 'success'}
                isSubmitting={isActionLoading}
                errorMessage={confirmModal.errorMessage}
                onClose={() => {
                    if (isActionLoading) return;
                    setConfirmModal({
                        isOpen: false,
                        actionType: 'delete',
                        record: null,
                        errorMessage: '',
                    });
                }}
                onConfirm={handleConfirmStatusAction}
            />
        </div>
    );
}