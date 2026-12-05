import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { HumanResourcesFormModal } from './HumanResourcesFormModal';
import { ConfirmActionModal } from './ConfirmActionModal';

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
            jobs: { view: true, create: true, edit: true, delete: true },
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
            full_name:
                currentUser?.full_name ||
                stored?.full_name ||
                'Jose Marie',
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
                    hr: { view: true, create: true, edit: true, delete: true },
                    departments: { view: true, create: true, edit: true, delete: true },
                    jobs: { view: true, create: true, edit: true, delete: true },
                    employees: { view: true, create: true, edit: true, delete: true },
                },
        };
    }, [currentUser]);

    const role = loggedInUser.role?.toLowerCase();
    const isSuperadmin = role === 'superadmin';
    const isAdmin = role === 'admin';

    const [activeSection, setActiveSection] = useState('departments');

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

    // State para sa Employees tab (GET /api/employees)
    const [employees, setEmployees] = useState([]);
    const [isEmployeesLoading, setIsEmployeesLoading] = useState(false);
    const [employeesError, setEmployeesError] = useState('');
    const [employeeSearch, setEmployeeSearch] = useState('');
    const [genderFilter, setGenderFilter] = useState('All');
    const [employeeStatusFilter, setEmployeeStatusFilter] = useState('All');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState('create');
    const [editingRecord, setEditingRecord] = useState(null);

    const [confirmModal, setConfirmModal] = useState({
        isOpen: false,
        actionType: 'delete',
        record: null,
        errorMessage: '',
    });
    const [isActionLoading, setIsActionLoading] = useState(false);

    const handleSectionSwitch = useCallback((nextSection) => {
        setActiveSection(nextSection);
        setActiveTab('Active');
        setSearchQuery('');
        setEmployeeSearch('');
        setGenderFilter('All');
        setEmployeeStatusFilter('All');
        setApiError('');
        setEmployeesError('');
    }, []);

    const getAuthHeaders = useCallback(() => {
        const headers = { 'Content-Type': 'application/json' };
        if (loggedInUser?.id) {
            headers['x-user-id'] = loggedInUser.id;
        }
        return headers;
    }, [loggedInUser?.id]);

    const fetchRecords = useCallback(async () => {
        if (!canView || activeSection === 'employees') return;
        setIsLoading(true);
        setApiError('');

        try {
            const res = await fetch(`${sectionConfig.apiUrl}?status=All`, {
                headers: getAuthHeaders(),
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setApiError(
                    data?.error || `Failed to load ${sectionConfig.plural} records from server.`
                );
                setRecords([]);
                return;
            }

            if (Array.isArray(data)) {
                setRecords(data);
            }
        } catch {
            setApiError(
                `Unable to reach the server while loading ${sectionConfig.plural} records.`
            );
            setRecords([]);
        } finally {
            setIsLoading(false);
        }
    }, [activeSection, canView, sectionConfig.apiUrl, sectionConfig.plural, getAuthHeaders]);

    const fetchEmployees = useCallback(async () => {
        if (activeSection !== 'employees' || !canView) return;
        setIsEmployeesLoading(true);
        setEmployeesError('');

        try {
            const res = await fetch(`${API_BASE_ROOT}/employees`, {
                headers: getAuthHeaders(),
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setEmployeesError(
                    data?.error || 'Failed to load employees from server.'
                );
                setEmployees([]);
                return;
            }

            setEmployees(Array.isArray(data) ? data : []);
        } catch {
            setEmployeesError('Unable to reach the server while loading employees.');
            setEmployees([]);
        } finally {
            setIsEmployeesLoading(false);
        }
    }, [activeSection, canView, getAuthHeaders]);

    useEffect(() => {
        fetchRecords();
    }, [fetchRecords]);

    useEffect(() => {
        fetchEmployees();
    }, [fetchEmployees]);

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

    const handleSaveRecord = (savedItem, mode) => {
        if (mode === 'edit' && !canEdit) return;
        if (mode !== 'edit' && !canCreate) return;

        setApiError('');
        if (mode === 'edit') {
            setRecords((prev) =>
                prev.map((r) => (r.id === savedItem.id ? savedItem : r))
            );
        } else {
            setRecords((prev) => [...prev, savedItem]);
        }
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
        if (!record || isActionLoading) return;

        setIsActionLoading(true);
        const isDelete = actionType === 'delete';
        const endpoint = isDelete ? 'deactivate' : 'restore';

        try {
            const res = await fetch(
                `${sectionConfig.apiUrl}/${encodeURIComponent(record.id)}/${endpoint}`,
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
                            ? `Cannot deactivate ${sectionConfig.singular.toLowerCase()} because active related records exist.`
                            : 'Failed to update status.'),
                }));
                return;
            }

            setRecords((prev) =>
                prev.map((r) => (r.id === record.id ? (data?.id ? data : r) : r))
            );
            setConfirmModal({
                isOpen: false,
                actionType: 'delete',
                record: null,
                errorMessage: '',
            });
        } catch {
            setConfirmModal((prev) => ({
                ...prev,
                errorMessage: 'Network error while updating status.',
            }));
        } finally {
            setIsActionLoading(false);
        }
    };

    const genderOptions = useMemo(() => {
        const uniqueGenders = Array.from(
            new Set(
                employees
                    .map((emp) => String(emp.gender || '').trim().toUpperCase())
                    .filter(Boolean)
            )
        );
        return ['All', ...uniqueGenders];
    }, [employees]);

    const filteredEmployees = useMemo(() => {
        const q = employeeSearch.trim().toLowerCase();

        return employees.filter((emp) => {
            const empGender = String(emp.gender || '').trim().toUpperCase();
            const resolvedFullName =
                emp.full_name ||
                `${emp.firstname || ''} ${emp.lastname || ''}`.trim();
            const resolvedStatus = emp.sepdate ? 'Inactive' : (emp.status || 'Active');

            const matchesGender =
                genderFilter === 'All' || empGender === genderFilter;
            const matchesStatus =
                employeeStatusFilter === 'All' ||
                resolvedStatus.toLowerCase() === employeeStatusFilter.toLowerCase();

            const matchesQuery =
                !q ||
                String(emp.empno || emp.employee_code || '').toLowerCase().includes(q) ||
                String(resolvedFullName).toLowerCase().includes(q) ||
                String(emp.gender || '').toLowerCase().includes(q) ||
                String(emp.hiredate || '').toLowerCase().includes(q) ||
                String(emp.sepdate || '').toLowerCase().includes(q) ||
                String(resolvedStatus).toLowerCase().includes(q);

            return matchesGender && matchesStatus && matchesQuery;
        });
    }, [employees, employeeSearch, genderFilter, employeeStatusFilter]);

    const hasActiveEmployeeFilters =
        employeeSearch.trim() !== '' ||
        genderFilter !== 'All' ||
        employeeStatusFilter !== 'All';

    const handleResetEmployeeFilters = () => {
        setEmployeeSearch('');
        setGenderFilter('All');
        setEmployeeStatusFilter('All');
    };

    const activeCount = records.filter((r) => r.status?.toLowerCase() === 'active').length;
    const inactiveCount = records.filter((r) => r.status?.toLowerCase() === 'inactive').length;
    const allCount = records.length;

    const filteredRecords = records.filter((r) => {
        const matchesTab =
            activeTab === 'All' ||
            r.status?.toLowerCase() === activeTab.toLowerCase();

        const q = searchQuery.toLowerCase();
        const codeValue = String(r[sectionConfig.codeField] || r.code || r.id || '');
        const nameValue = String(r[sectionConfig.nameField] || r.name || r.description || '');
        const matchesSearch =
            codeValue.toLowerCase().includes(q) ||
            nameValue.toLowerCase().includes(q) ||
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
                                You do not have permission to view {sectionConfig.plural}. Please contact an Admin to request access.
                            </p>
                        </div>
                    ) : activeSection === 'employees' ? (
                        <>
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    marginBottom: '18px',
                                    gap: '16px',
                                    flexWrap: 'wrap',
                                }}
                            >
                                <div>
                                    <h1
                                        style={{
                                            fontSize: '1.35rem',
                                            fontWeight: 800,
                                            color: '#0F172A',
                                            margin: 0,
                                            letterSpacing: '-0.3px',
                                        }}
                                    >
                                        Employees
                                    </h1>
                                    <p style={{ margin: '4px 0 0 0', fontSize: '0.8rem', color: '#64748B' }}>
                                        Showing {filteredEmployees.length} of {employees.length} employees
                                    </p>
                                </div>

                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                    <input
                                        type="text"
                                        placeholder="Search empno, name, gender, hire date..."
                                        value={employeeSearch}
                                        onChange={(e) => setEmployeeSearch(e.target.value)}
                                        style={{
                                            padding: '8px 14px',
                                            borderRadius: '8px',
                                            border: '1px solid #E2E8F0',
                                            background: '#FFFFFF',
                                            fontFamily: 'inherit',
                                            fontSize: '0.82rem',
                                            color: '#0F172A',
                                            width: '240px',
                                            outline: 'none',
                                            boxSizing: 'border-box',
                                        }}
                                    />

                                    <select
                                        aria-label="Filter by Gender"
                                        value={genderFilter}
                                        onChange={(e) => setGenderFilter(e.target.value)}
                                        style={{
                                            padding: '8px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #E2E8F0',
                                            background: '#FFFFFF',
                                            fontFamily: 'inherit',
                                            fontSize: '0.82rem',
                                            color: '#0F172A',
                                            cursor: 'pointer',
                                            outline: 'none',
                                        }}
                                    >
                                        {genderOptions.map((g) => (
                                            <option key={g} value={g}>
                                                {g === 'All' ? 'All Genders' : g}
                                            </option>
                                        ))}
                                    </select>

                                    <select
                                        aria-label="Filter by Status"
                                        value={employeeStatusFilter}
                                        onChange={(e) => setEmployeeStatusFilter(e.target.value)}
                                        style={{
                                            padding: '8px 12px',
                                            borderRadius: '8px',
                                            border: '1px solid #E2E8F0',
                                            background: '#FFFFFF',
                                            fontFamily: 'inherit',
                                            fontSize: '0.82rem',
                                            color: '#0F172A',
                                            cursor: 'pointer',
                                            outline: 'none',
                                        }}
                                    >
                                        <option value="All">All Status</option>
                                        <option value="Active">Active</option>
                                        <option value="Inactive">Inactive</option>
                                    </select>

                                    {hasActiveEmployeeFilters && (
                                        <button
                                            type="button"
                                            onClick={handleResetEmployeeFilters}
                                            style={rowActionBtnStyle}
                                        >
                                            Clear Filters
                                        </button>
                                    )}
                                </div>
                            </div>

                            {employeesError && (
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
                                    {employeesError}
                                </div>
                            )}

                            <div
                                style={{
                                    background: '#FFFFFF',
                                    border: '1px solid #E2E8F0',
                                    overflowX: 'auto',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                    <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            EMP NO
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            EMPLOYEE NAME
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            GENDER
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            HIRE DATE
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            SEP DATE
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            STATUS
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            STAMP
                                        </th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {isEmployeesLoading ? (
                                        <tr>
                                            <td colSpan={7} style={{ padding: '28px 20px', textAlign: 'center', color: '#64748B', fontSize: '0.84rem' }}>
                                                Loading employees...
                                            </td>
                                        </tr>
                                    ) : filteredEmployees.length === 0 ? (
                                        <tr>
                                            <td colSpan={7} style={{ padding: '28px 20px', textAlign: 'center', color: '#64748B', fontSize: '0.84rem' }}>
                                                No matching employees found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredEmployees.map((emp) => {
                                            const resolvedFullName =
                                                emp.full_name ||
                                                `${emp.firstname || ''} ${emp.lastname || ''}`.trim();
                                            const resolvedStatus = emp.sepdate
                                                ? 'Inactive'
                                                : (emp.status || 'Active');
                                            const isEmpInactive = resolvedStatus.toLowerCase() === 'inactive';

                                            return (
                                                <tr key={emp.id || emp.empno} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.82rem', fontWeight: 700, color: '#0F172A' }}>
                                                        {emp.empno || emp.employee_code}
                                                    </td>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.82rem', fontWeight: 600, color: '#0F172A' }}>
                                                        {resolvedFullName}
                                                    </td>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.82rem', color: '#334155' }}>
                                                        {emp.gender || '-'}
                                                    </td>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.82rem', color: '#334155' }}>
                                                        {emp.hiredate || '-'}
                                                    </td>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.82rem', color: '#334155' }}>
                                                        {emp.sepdate || '—'}
                                                    </td>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.82rem' }}>
                                                        <span
                                                            style={{
                                                                display: 'inline-block',
                                                                padding: '3px 10px',
                                                                borderRadius: '999px',
                                                                fontSize: '0.7rem',
                                                                fontWeight: 700,
                                                                background: isEmpInactive ? '#F1F5F9' : '#DCFCE7',
                                                                color: isEmpInactive ? '#64748B' : '#15803D',
                                                            }}
                                                        >
                                                            {isEmpInactive ? 'Inactive' : 'Active'}
                                                        </span>
                                                    </td>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.75rem', color: '#64748B' }}>
                                                        {emp.stamp}
                                                    </td>
                                                </tr>
                                            );
                                        })
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </>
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
                                <h1
                                    style={{
                                        fontSize: '1.35rem',
                                        fontWeight: 800,
                                        color: '#0F172A',
                                        margin: 0,
                                        letterSpacing: '-0.3px',
                                    }}
                                >
                                    {sectionConfig.heading}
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
                                        placeholder={`Search ${sectionConfig.plural.toLowerCase()}...`}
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
                                    border: '1px solid #E2E8F0',
                                    overflowX: 'auto',
                                    boxSizing: 'border-box',
                                }}
                            >
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left' }}>
                                    <thead>
                                    <tr style={{ borderBottom: '1px solid #E2E8F0', background: '#F8FAFC' }}>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            CODE
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            {activeSection === 'jobs' ? 'JOB DESCRIPTION' : 'NAME'}
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            STATUS
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px' }}>
                                            STAMP
                                        </th>
                                        <th style={{ padding: '14px 20px', fontSize: '0.68rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase', letterSpacing: '0.5px', textAlign: 'right' }}>
                                            ACTIONS
                                        </th>
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {isLoading ? (
                                        <tr>
                                            <td colSpan={5} style={{ padding: '28px 20px', textAlign: 'center', color: '#64748B', fontSize: '0.84rem' }}>
                                                Loading {sectionConfig.plural.toLowerCase()}...
                                            </td>
                                        </tr>
                                    ) : filteredRecords.length === 0 ? (
                                        <tr>
                                            <td colSpan={5} style={{ padding: '28px 20px', textAlign: 'center', color: '#64748B', fontSize: '0.84rem' }}>
                                                No {sectionConfig.plural.toLowerCase()} records found.
                                            </td>
                                        </tr>
                                    ) : (
                                        filteredRecords.map((item) => {
                                            const isInactive = item.status?.toLowerCase() === 'inactive';
                                            const codeDisplay =
                                                item[sectionConfig.codeField] ||
                                                item.code ||
                                                item.id ||
                                                '';
                                            const nameDisplay =
                                                item[sectionConfig.nameField] ||
                                                item.name ||
                                                item.description ||
                                                '';

                                            return (
                                                <tr key={item.id || codeDisplay} style={{ borderBottom: '1px solid #F1F5F9' }}>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.82rem', fontWeight: 700, color: '#0F172A' }}>
                                                        {codeDisplay}
                                                    </td>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.82rem', color: '#334155' }}>
                                                        {nameDisplay}
                                                    </td>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.82rem' }}>
                                                            <span
                                                                style={{
                                                                    display: 'inline-block',
                                                                    padding: '3px 10px',
                                                                    borderRadius: '999px',
                                                                    fontSize: '0.7rem',
                                                                    fontWeight: 700,
                                                                    background: isInactive ? '#F1F5F9' : '#DCFCE7',
                                                                    color: isInactive ? '#64748B' : '#15803D',
                                                                }}
                                                            >
                                                                {isInactive ? 'Inactive' : 'Active'}
                                                            </span>
                                                    </td>
                                                    <td style={{ padding: '14px 20px', fontSize: '0.75rem', color: '#64748B' }}>
                                                        {item.stamp}
                                                    </td>
                                                    <td style={{ padding: '14px 20px', textAlign: 'right', whiteSpace: 'nowrap' }}>
                                                        <div style={{ display: 'inline-flex', gap: '8px' }}>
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
                                                                    style={rowActionBtnStyle}
                                                                >
                                                                    Restore
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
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
                onClose={() => setIsFormOpen(false)}
                onSave={handleSaveRecord}
            />

            <ConfirmActionModal
                isOpen={confirmModal.isOpen}
                actionType={confirmModal.actionType}
                section={sectionConfig}
                record={confirmModal.record}
                errorMessage={confirmModal.errorMessage}
                isLoading={isActionLoading}
                onClose={() =>
                    setConfirmModal({
                        isOpen: false,
                        actionType: 'delete',
                        record: null,
                        errorMessage: '',
                    })
                }
                onConfirm={handleConfirmStatusAction}
            />
        </div>
    );
}