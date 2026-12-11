import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { HumanResourcesFormModal } from './HumanResourcesFormModal';
import { ConfirmActionModal } from './ConfirmActionModal';
import { JobHistoryModal } from './JobHistoryModal';
import { EmployeeProfileModal } from './EmployeeProfileModal';

const API_BASE_ROOT = 'http://localhost:5000/api';
const FALLBACK_APP_USER_ID = 'f01f0ba6-c00d-43bc-ac53-018ec4cd9a95';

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

    const role = loggedInUser.role?.toLowerCase();
    const isSuperadmin = role === 'superadmin';
    const isAdmin = role === 'admin';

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

    const isRegularUser = role === 'user';
    const rawRights = loggedInUser?.rights || {};
    const jobHistoryRights = rawRights?.jobHistory || rawRights?.job_history || {};
    const canViewJobHistory = Boolean(
        isSuperadmin ||
        isAdmin ||
        jobHistoryRights.view ||
        rawRights?.['View Job History']
    );
    const canAccessJobHistory = canViewJobHistory;
    const sectionRights = rawRights?.[sectionConfig.key] || rawRights?.hr || {};
    const singularLabel = sectionConfig.singular || 'Record';
    const pluralLabel = sectionConfig.plural || (singularLabel + 's');
    const hasFlatPerm = (verb) => {
        const keys = [
            verb + ' ' + singularLabel,
            verb + ' ' + pluralLabel,
            verb + ' HR ' + singularLabel,
            verb + ' HR ' + pluralLabel,
            verb.toLowerCase() + '_' + singularLabel.toLowerCase(),
            verb.toLowerCase() + '_' + pluralLabel.toLowerCase()
        ];
        return keys.some((k) => Boolean(rawRights?.[k] || sectionRights?.[k]));
    };
    const canCreate = Boolean(isSuperadmin || isAdmin || sectionRights.create || hasFlatPerm('Add'));
    const canEdit = Boolean(isSuperadmin || isAdmin || sectionRights.edit || hasFlatPerm('Edit'));
    const canDelete = Boolean(isSuperadmin || isAdmin || sectionRights.delete || hasFlatPerm('Delete'));
    const canView = Boolean(isSuperadmin || isAdmin || sectionRights.view || hasFlatPerm('View') || canCreate || canEdit || canDelete);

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

    const handleOpenProfile = useCallback((emp) => {
        if (!emp) return;
        setHistoryEmployee(null);
        setProfileEmployee(emp);
    }, []);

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
                            ? 'Cannot delete record because active related records exist.'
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
    const showAuditAndStatusCols = !isRegularUser;
    const baseVisibleCols = isEmployeeSection ? (showAuditAndStatusCols ? 8 : 5) : (showAuditAndStatusCols ? 4 : 2);
    const emptyColSpan = baseVisibleCols + (hasActionsCol ? 1 : 0);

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
                                Access Denied
                            </h3>
                            <p style={{ color: '#64748B', margin: '0 0 18px 0', fontSize: '0.9rem' }}>
                                You do not have permission to view {sectionConfig.plural}.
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
                            {/* Top Header Toolbar */}
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '16px',
                                    flexWrap: 'wrap',
                                    marginBottom: '12px',
                                }}
                            >
                                <h1
                                    style={{
                                        fontSize: '1.65rem',
                                        fontWeight: 800,
                                        color: '#09090B',
                                        letterSpacing: '-0.5px',
                                        margin: 0,
                                    }}
                                >
                                    {sectionConfig.heading}
                                </h1>

                                <div
                                    style={{
                                        display: 'flex',
                                        alignItems: 'center',
                                        gap: '10px',
                                        flexWrap: 'wrap',
                                    }}
                                >
                                    {/* Segmented Status Pills: Active (n) | Inactive (n) | All (n) */}
                                    <div
                                        style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            background: '#F1F5F9',
                                            padding: '3px',
                                            borderRadius: '9px',
                                            border: '1px solid #E2E8F0',
                                            gap: '2px',
                                        }}
                                    >
                                        {[
                                            { label: 'Active', count: activeCount },
                                            { label: 'Inactive', count: inactiveCount },
                                            { label: 'All', count: allCount },
                                        ].map((tab) => {
                                            const isActive = activeTab === tab.label;
                                            return (
                                                <button
                                                    key={tab.label}
                                                    type="button"
                                                    onClick={() => setActiveTab(tab.label)}
                                                    style={{
                                                        padding: '6px 12px',
                                                        borderRadius: '7px',
                                                        border: isActive ? '1px solid #E2E8F0' : '1px solid transparent',
                                                        fontFamily: 'inherit',
                                                        fontSize: '0.78rem',
                                                        fontWeight: isActive ? 700 : 500,
                                                        color: isActive ? '#0F172A' : '#64748B',
                                                        background: isActive ? '#FFFFFF' : 'transparent',
                                                        boxShadow: isActive ? '0 1px 2px rgba(15, 23, 42, 0.06)' : 'none',
                                                        cursor: 'pointer',
                                                        whiteSpace: 'nowrap',
                                                    }}
                                                >
                                                    {tab.label} ({tab.count})
                                                </button>
                                            );
                                        })}
                                    </div>

                                    {/* Search Input */}
                                    <input
                                        type="text"
                                        placeholder={`Search ${sectionConfig.plural.toLowerCase()}...`}
                                        value={searchQuery}
                                        onChange={(e) => setSearchQuery(e.target.value)}
                                        style={{
                                            width: '210px',
                                            padding: '8px 13px',
                                            borderRadius: '9px',
                                            border: '1px solid #E2E8F0',
                                            fontFamily: 'inherit',
                                            fontSize: '0.8rem',
                                            color: '#0F172A',
                                            background: '#FFFFFF',
                                            boxSizing: 'border-box',
                                            outline: 'none',
                                        }}
                                    />

                                    {/* Primary Action Button */}
                                    {canCreate && (
                                        <button
                                            type="button"
                                            onClick={handleOpenCreate}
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
                                            + Add {sectionConfig.singular}
                                        </button>
                                    )}
                                </div>
                            </div>

                            {/* 3 Separated Section Tabs Below Heading */}
                            <div
                                role="tablist"
                                aria-label="HR Sections"
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    gap: '8px',
                                    marginBottom: '20px',
                                }}
                            >
                                {HR_SECTIONS.map((sec) => {
                                    const selected = activeSection === sec.id;
                                    return (
                                        <button
                                            key={sec.id}
                                            type="button"
                                            role="tab"
                                            aria-selected={selected}
                                            onClick={() => handleSectionSwitch(sec.id)}
                                            style={{
                                                padding: '7px 14px',
                                                borderRadius: '8px',
                                                border: selected ? '1px solid #312E81' : '1px solid #E2E8F0',
                                                background: selected ? '#312E81' : '#FFFFFF',
                                                color: selected ? '#FFFFFF' : '#334155',
                                                fontFamily: 'inherit',
                                                fontSize: '0.8rem',
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {sec.label}
                                        </button>
                                    );
                                })}
                            </div>

                            {apiError && (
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
                                    {apiError}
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
                                        {isEmployeeSection ? (
                                            <>
                                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Emp No.</th>
                                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Full Name</th>
                                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Gender</th>
                                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Birth Date</th>
                                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Hire Date</th>
                                                {showAuditAndStatusCols && (<>
<th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Sep Date</th>
                                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Status</th>
                                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>Stamp</th>
</>)} 
</>
                                        ) : (
                                            <>
                                                <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                                                    {sectionConfig.singular} Code
                                                </th>
                                                <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                                                    {sectionConfig.singular} Name
                                                </th>
                                                {showAuditAndStatusCols && (<>
<th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                                                    Status
                                                </th>
                                                <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                                                    Stamp
                                                </th>
</>)} 
                                            </>
                                        )}
                                        {hasActionsCol && (
                                            <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                                                Actions
                                            </th>
                                        )}
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={emptyColSpan} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
                                                Loading {sectionConfig.plural.toLowerCase()}...
                                            </td>
                                        </tr>
                                    ) : filteredRecords.length === 0 ? (
                                        <tr>
                                            <td colSpan={emptyColSpan} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
                                                No {sectionConfig.plural.toLowerCase()} found.
                                            </td>
</tr>
                                    ) : (
                                        filteredRecords.map((item, idx) => {
                                            const isInactive = item.status?.toLowerCase() === 'inactive';
                                            const codeVal =
                                                item[sectionConfig.codeField] ||
                                                item.empno ||
                                                item.code ||
                                                item.id ||
                                                '—';
                                            const nameVal =
                                                item[sectionConfig.nameField] ||
                                                item.full_name ||
                                                item.name ||
                                                item.description ||
                                                `${item.firstname || ''} ${item.lastname || ''}`.trim() ||
                                                '—';
                                            const rowKey = item.empno ?? item.id ?? `${codeVal}-${idx}`;

                                            return (
                                                <tr
                                                    key={rowKey}
                                                    style={{
                                                        borderBottom: '1px solid #F1F5F9',
                                                        background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
                                                    }}
                                                >
                                                    {isEmployeeSection ? (
                                                        <>
                                                            <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0F172A' }}>
                                                                {codeVal}
                                                            </td>
                                                            <td style={{ padding: '12px 16px', color: '#0F172A', fontWeight: 600 }}>
                                                                <button
                                                                    type="button"
                                                                    onClick={() => handleOpenProfile(item)}
                                                                    style={{
                                                                        background: 'none',
                                                                        border: 'none',
                                                                        padding: 0,
                                                                        color: '#312E81',
                                                                        fontWeight: 700,
                                                                        fontFamily: 'inherit',
                                                                        fontSize: '0.84rem',
                                                                        cursor: 'pointer',
                                                                        textDecoration: 'underline',
                                                                    }}
                                                                >
                                                                    {nameVal}
                                                                </button>
                                                            </td>
                                                            <td style={{ padding: '12px 16px', color: '#334155' }}>
                                                                {item.gender || '—'}
                                                            </td>
                                                            <td style={{ padding: '12px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                                {formatDateDisplay(item.birthdate)}
                                                            </td>
                                                            <td style={{ padding: '12px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                                {formatDateDisplay(item.hiredate)}
                                                            </td>
                                                            {showAuditAndStatusCols && (<>
<td style={{ padding: '12px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                                                                {formatDateDisplay(item.sepdate)}
                                                            </td>
                                                            <td style={{ padding: '12px 16px' }}>
                                                                <span
                                                                    style={{
                                                                        display: 'inline-block',
                                                                        padding: '3px 9px',
                                                                        borderRadius: '999px',
                                                                        fontSize: '0.72rem',
                                                                        fontWeight: 700,
                                                                        background: isInactive ? '#FEE2E2' : '#DCFCE7',
                                                                        color: isInactive ? '#991B1B' : '#166534',
                                                                    }}
                                                                >
                                                                    {item.status || (isInactive ? 'Inactive' : 'Active')}
                                                                </span>
                                                            </td>
                                                            <td style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.78rem' }}>
                                                                {item.stamp || '—'}
                                                            </td>
</>)} 
</>
                                                    ) : (
                                                        <>
                                                            <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>
                                                                {codeVal}
                                                            </td>
                                                            <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>
                                                                {nameVal}
                                                            </td>
                                                            {showAuditAndStatusCols && (<>
<td style={{ padding: '13px 18px' }}>
                                                                <span
                                                                    style={{
                                                                        display: 'inline-block',
                                                                        padding: '3px 9px',
                                                                        borderRadius: '999px',
                                                                        fontSize: '0.72rem',
                                                                        fontWeight: 700,
                                                                        background: isInactive ? '#FEE2E2' : '#DCFCE7',
                                                                        color: isInactive ? '#991B1B' : '#166534',
                                                                    }}
                                                                >
                                                                    {item.status || (isInactive ? 'Inactive' : 'Active')}
                                                                </span>
                                                            </td>
                                                            <td style={{ padding: '13px 18px', color: '#64748B', fontSize: '0.78rem' }}>
                                                                {item.stamp || '—'}
                                                            </td>
</>)} 
</>
                                                    )}

                                                    {hasActionsCol && (
                                                        <td style={{ padding: '12px 18px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                                            <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                                                                {isEmployeeSection && canAccessJobHistory && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleOpenJobHistory(item)}
                                                                        style={rowActionBtnStyle}
                                                                    >
                                                                        Job History
                                                                    </button>
                                                                )}

                                                                {isEmployeeSection && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleOpenProfile(item)}
                                                                        style={rowActionBtnStyle}
                                                                    >
                                                                        Profile
                                                                    </button>
                                                                )}

                                                                {canEdit && !isInactive && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => handleOpenEdit(item)}
                                                                        style={rowActionBtnStyle}
                                                                    >
                                                                        Edit
                                                                    </button>
                                                                )}

                                                                {!isInactive && canDelete && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openSoftDeleteModal(item)}
                                                                        style={rowActionBtnStyle}
                                                                    >
                                                                        Delete
                                                                    </button>
                                                                )}

                                                                {isInactive && (canDelete || canEdit) && (
                                                                    <button
                                                                        type="button"
                                                                        onClick={() => openRestoreModal(item)}
                                                                        style={{
                                                                            ...rowActionBtnStyle,
                                                                            color: '#166534',
                                                                            borderColor: '#BBF7D0',
                                                                            background: '#F0FDF4',
                                                                        }}
                                                                    >
                                                                        Restore
                                                                    </button>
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

            <ConfirmActionModal
                isOpen={confirmModal.isOpen}
                title={isDeleteAction ? `Delete ${sectionConfig.singular}` : `Restore ${sectionConfig.singular}`}
                message={
                    isDeleteAction
                        ? `Are you sure you want to mark ${recordLabel} as Inactive?`
                        : `Are you sure you want to restore ${recordLabel} to Active?`
                }
                confirmLabel={isDeleteAction ? 'Delete' : 'Restore'}
                variant={isDeleteAction ? 'danger' : 'primary'}
                errorMessage={confirmModal.errorMessage}
                isLoading={isActionLoading}
                onConfirm={handleConfirmStatusAction}
                onCancel={() =>
                    setConfirmModal({
                        isOpen: false,
                        actionType: 'delete',
                        record: null,
                        errorMessage: '',
                    })
                }
            />

            {canAccessJobHistory && (
                <JobHistoryModal
                    isOpen={Boolean(historyEmployee)}
                    employee={historyEmployee}
                    authHeaders={getAuthHeaders()}
                    currentUserName={loggedInUser.full_name}
                    onClose={() => setHistoryEmployee(null)}
                />
            )}

            <EmployeeProfileModal
                isOpen={Boolean(profileEmployee)}
                employee={profileEmployee}
                canAccessJobHistory={canAccessJobHistory}
                onOpenJobHistory={handleOpenJobHistory}
                onClose={() => setProfileEmployee(null)}
            />
        </div>
    );
}
