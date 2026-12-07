import React, { useState, useEffect, useCallback, useMemo } from 'react';

const API_JOB_HISTORY_URL = 'http://localhost:5000/api/job-history';
const API_JOBS_URL = 'http://localhost:5000/api/jobs';
const API_DEPARTMENTS_URL = 'http://localhost:5000/api/departments';

const formatDateValue = (val) => {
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

const formatSalaryValue = (val) => {
    const num = Number(val);
    if (!Number.isFinite(num)) return '₱0.00';
    return `₱${num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

const formatGenderValue = (val) => {
    const code = String(val || '').trim().toUpperCase();
    if (code === 'M') return 'Male (M)';
    if (code === 'F') return 'Female (F)';
    return code || '—';
};

const getInitials = (name) => {
    if (!name) return 'EMP';
    const parts = String(name).trim().split(/\s+/).filter(Boolean);
    if (parts.length >= 2) {
        return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return String(name).slice(0, 2).toUpperCase();
};

export function EmployeeProfileModal({
                                         isOpen,
                                         employee = null,
                                         authHeaders = {},
                                         currentUserRole = '',
                                         canViewHistory = false,
                                         canEditHistory = false,
                                         onClose,
                                         onOpenJobHistory,
                                     }) {
    const empno = String(employee?.empno || employee?.id || '').trim().toUpperCase();
    const fullName =
        employee?.full_name ||
        `${employee?.firstname || ''} ${employee?.lastname || ''}`.trim() ||
        empno;
    const isInactive = String(employee?.status || '').toLowerCase() === 'inactive';

    const normalizedRole = String(
        currentUserRole || authHeaders?.['x-user-role'] || authHeaders?.['X-User-Role'] || ''
    )
        .trim()
        .toUpperCase();
    const isAdmin = normalizedRole === 'ADMIN';
    const canViewJobHistory = Boolean(canViewHistory) && !isAdmin;
    const effectiveCanEditHistory = Boolean(canEditHistory) && !isAdmin;

    const [historyRows, setHistoryRows] = useState([]);
    const [jobs, setJobs] = useState([]);
    const [departments, setDepartments] = useState([]);
    const [statusFilter, setStatusFilter] = useState('Active');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const jobMap = useMemo(() => {
        const map = new Map();
        jobs.forEach((j) => {
            const code = String(j.jobcode || j.job_code || j.id || '').trim().toUpperCase();
            const desc = String(j.jobdesc || j.job_description || j.name || '').trim();
            if (code) map.set(code, desc);
        });
        return map;
    }, [jobs]);

    const deptMap = useMemo(() => {
        const map = new Map();
        departments.forEach((d) => {
            const code = String(d.deptcode || d.department_code || d.id || '').trim().toUpperCase();
            const desc = String(d.deptname || d.department_name || d.name || '').trim();
            if (code) map.set(code, desc);
        });
        return map;
    }, [departments]);

    const loadProfileData = useCallback(async () => {
        if (!isOpen || !empno) return;
        setIsLoading(true);
        setErrorMsg('');

        try {
            const requests = [
                fetch(`${API_JOBS_URL}?status=All`, { headers: authHeaders }),
                fetch(`${API_DEPARTMENTS_URL}?status=All`, { headers: authHeaders }),
            ];

            if (canViewJobHistory) {
                const params = new URLSearchParams({
                    empno,
                    status: 'All',
                });
                requests.unshift(
                    fetch(`${API_JOB_HISTORY_URL}?${params.toString()}`, { headers: authHeaders })
                );
            } else {
                setHistoryRows([]);
            }

            const responses = await Promise.all(requests);
            const [histRes, jobsRes, deptsRes] = canViewJobHistory
                ? responses
                : [null, responses[0], responses[1]];

            if (histRes) {
                const histData = await histRes.json().catch(() => null);
                if (!histRes.ok) {
                    setErrorMsg(histData?.error || 'Failed to load employee job timeline.');
                    setHistoryRows([]);
                } else {
                    const list = Array.isArray(histData) ? [...histData] : [];
                    list.sort((a, b) => {
                        const dateA = formatDateValue(a.effdate);
                        const dateB = formatDateValue(b.effdate);
                        if (dateA !== dateB) return dateB.localeCompare(dateA);
                        return String(a.jobcode || '').localeCompare(String(b.jobcode || ''));
                    });
                    setHistoryRows(list);
                }
            }

            if (jobsRes?.ok) {
                const jobsData = await jobsRes.json().catch(() => []);
                setJobs(Array.isArray(jobsData) ? jobsData : []);
            }
            if (deptsRes?.ok) {
                const deptsData = await deptsRes.json().catch(() => []);
                setDepartments(Array.isArray(deptsData) ? deptsData : []);
            }
        } catch {
            if (canViewJobHistory) {
                setErrorMsg('Unable to reach server while loading employee profile.');
                setHistoryRows([]);
            }
        } finally {
            setIsLoading(false);
        }
    }, [isOpen, empno, authHeaders, canViewJobHistory]);

    useEffect(() => {
        if (!isOpen) return;
        setStatusFilter('Active');
        loadProfileData();
    }, [isOpen, loadProfileData]);

    if (!isOpen || !employee) return null;

    const activeTimeline = historyRows.filter((item) => !item.is_deleted);
    const latestActive = activeTimeline[0] || null;

    const visibleTimeline = historyRows.filter((item) => {
        if (statusFilter === 'Active') return !item.is_deleted;
        if (statusFilter === 'Inactive') return Boolean(item.is_deleted);
        return true;
    });

    const latestJobLabel = latestActive
        ? jobMap.get(String(latestActive.jobcode || '').toUpperCase())
            ? `${latestActive.jobcode} — ${jobMap.get(String(latestActive.jobcode || '').toUpperCase())}`
            : latestActive.jobcode
        : '—';

    const latestDeptLabel = latestActive
        ? deptMap.get(String(latestActive.deptcode || '').toUpperCase())
            ? `${latestActive.deptcode} — ${deptMap.get(String(latestActive.deptcode || '').toUpperCase())}`
            : latestActive.deptcode
        : '—';

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.5)',
                backdropFilter: 'blur(2px)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '20px',
                zIndex: 1100,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '920px',
                    maxHeight: '88vh',
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.25)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
            >
                {/* Header */}
                <div
                    style={{
                        padding: '22px 28px',
                        background: 'linear-gradient(180deg, #F8FAFF 0%, #FFFFFF 100%)',
                        borderBottom: '1px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '16px',
                    }}
                >
                    <div style={{ display: 'flex', alignItems: 'center', gap: '14px', minWidth: 0 }}>
                        <div
                            style={{
                                width: '46px',
                                height: '46px',
                                borderRadius: '12px',
                                background: '#312E81',
                                color: '#FFFFFF',
                                fontWeight: 800,
                                fontSize: '0.95rem',
                                display: 'flex',
                                alignItems: 'center',
                                justifyContent: 'center',
                                flexShrink: 0,
                            }}
                        >
                            {getInitials(fullName)}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
                                <h3
                                    style={{
                                        margin: 0,
                                        fontSize: '1.2rem',
                                        fontWeight: 800,
                                        color: '#0F172A',
                                        letterSpacing: '-0.02em',
                                    }}
                                >
                                    {fullName}
                                </h3>
                                <span
                                    style={{
                                        background: '#EEF2FF',
                                        color: '#3730A3',
                                        border: '1px solid #C7D2FE',
                                        padding: '2px 8px',
                                        borderRadius: '6px',
                                        fontSize: '0.72rem',
                                        fontWeight: 700,
                                    }}
                                >
                                    {empno}
                                </span>
                                <span
                                    style={{
                                        background: isInactive ? '#FEF2F2' : '#ECFDF5',
                                        color: isInactive ? '#B91C1C' : '#059669',
                                        border: `1px solid ${isInactive ? '#FECACA' : '#A7F3D0'}`,
                                        padding: '2px 9px',
                                        borderRadius: '999px',
                                        fontSize: '0.72rem',
                                        fontWeight: 700,
                                    }}
                                >
                                    {employee?.status || (isInactive ? 'Inactive' : 'Active')}
                                </span>
                            </div>
                            <p style={{ margin: '4px 0 0', fontSize: '0.82rem', color: '#64748B' }}>
                                {canViewJobHistory
                                    ? 'Employee Profile & Career Job Timeline'
                                    : 'Employee Profile'}
                            </p>
                        </div>
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexShrink: 0 }}>
                        {canViewJobHistory && effectiveCanEditHistory && typeof onOpenJobHistory === 'function' && (
                            <button
                                type="button"
                                onClick={() => onOpenJobHistory(employee)}
                                style={{
                                    padding: '7px 14px',
                                    borderRadius: '8px',
                                    border: 'none',
                                    background: '#312E81',
                                    color: '#FFFFFF',
                                    fontFamily: 'inherit',
                                    fontSize: '0.78rem',
                                    fontWeight: 700,
                                    cursor: 'pointer',
                                }}
                            >
                                Manage Job History
                            </button>
                        )}
                        <button
                            type="button"
                            onClick={onClose}
                            aria-label="Close profile modal"
                            style={{
                                width: '32px',
                                height: '32px',
                                borderRadius: '8px',
                                border: '1px solid transparent',
                                background: 'transparent',
                                color: '#64748B',
                                fontSize: '1.25rem',
                                lineHeight: 1,
                                cursor: 'pointer',
                            }}
                        >
                            ×
                        </button>
                    </div>
                </div>

                {/* Body */}
                <div style={{ padding: '22px 28px', overflowY: 'auto', flex: 1 }}>
                    {/* Employee Profile Summary Card */}
                    <div
                        style={{
                            background: '#F8FAFC',
                            border: '1px solid #E2E8F0',
                            borderRadius: '14px',
                            padding: '16px 20px',
                            marginBottom: canViewJobHistory ? '22px' : '0',
                        }}
                    >
                        <div
                            style={{
                                fontSize: '0.7rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                letterSpacing: '0.45px',
                                color: '#64748B',
                                marginBottom: '12px',
                            }}
                        >
                            Employee Information
                        </div>

                        <div
                            style={{
                                display: 'grid',
                                gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
                                gap: '14px',
                            }}
                        >
                            <div>
                                <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Employee No.</div>
                                <div style={{ fontSize: '0.86rem', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>
                                    {empno || '—'}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Gender</div>
                                <div style={{ fontSize: '0.86rem', color: '#0F172A', fontWeight: 600, marginTop: '2px' }}>
                                    {formatGenderValue(employee?.gender)}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Birth Date</div>
                                <div style={{ fontSize: '0.86rem', color: '#0F172A', fontWeight: 600, marginTop: '2px' }}>
                                    {formatDateValue(employee?.birthdate)}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Hire Date</div>
                                <div style={{ fontSize: '0.86rem', color: '#0F172A', fontWeight: 600, marginTop: '2px' }}>
                                    {formatDateValue(employee?.hiredate)}
                                </div>
                            </div>

                            <div>
                                <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Separation Date</div>
                                <div style={{ fontSize: '0.86rem', color: '#0F172A', fontWeight: 600, marginTop: '2px' }}>
                                    {formatDateValue(employee?.sepdate)}
                                </div>
                            </div>

                            {canViewJobHistory && (
                                <div>
                                    <div style={{ fontSize: '0.7rem', color: '#64748B', fontWeight: 600 }}>Latest Active Role</div>
                                    <div style={{ fontSize: '0.84rem', color: '#0F172A', fontWeight: 700, marginTop: '2px' }}>
                                        {latestJobLabel}
                                    </div>
                                    <div style={{ fontSize: '0.74rem', color: '#64748B', marginTop: '1px' }}>
                                        {latestActive
                                            ? `${latestDeptLabel} • ${formatSalaryValue(latestActive.salary)}`
                                            : 'No active history'}
                                    </div>
                                </div>
                            )}
                        </div>
                    </div>

                    {canViewJobHistory && (
                        <>
                            {/* Timeline Header & Filter */}
                            <div
                                style={{
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'space-between',
                                    gap: '12px',
                                    flexWrap: 'wrap',
                                    marginBottom: '14px',
                                }}
                            >
                                <div>
                                    <h4 style={{ margin: 0, fontSize: '0.96rem', fontWeight: 800, color: '#0F172A' }}>
                                        Job Timeline
                                    </h4>
                                    <p style={{ margin: '2px 0 0', fontSize: '0.76rem', color: '#64748B' }}>
                                        Ordered from most recent effective date to earliest.
                                    </p>
                                </div>

                                <div
                                    style={{
                                        display: 'inline-flex',
                                        background: '#F1F5F9',
                                        padding: '3px',
                                        borderRadius: '9px',
                                        border: '1px solid #E2E8F0',
                                        gap: '2px',
                                    }}
                                >
                                    {[
                                        { key: 'Active', label: `Active (${activeTimeline.length})` },
                                        { key: 'Inactive', label: `Inactive (${historyRows.length - activeTimeline.length})` },
                                        { key: 'All', label: `All (${historyRows.length})` },
                                    ].map((tab) => {
                                        const selected = statusFilter === tab.key;
                                        return (
                                            <button
                                                key={tab.key}
                                                type="button"
                                                onClick={() => setStatusFilter(tab.key)}
                                                style={{
                                                    padding: '5px 12px',
                                                    borderRadius: '7px',
                                                    border: selected ? '1px solid #E2E8F0' : '1px solid transparent',
                                                    fontFamily: 'inherit',
                                                    fontSize: '0.75rem',
                                                    fontWeight: selected ? 700 : 600,
                                                    background: selected ? '#FFFFFF' : 'transparent',
                                                    color: selected ? '#0F172A' : '#64748B',
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                {tab.label}
                                            </button>
                                        );
                                    })}
                                </div>
                            </div>

                            {errorMsg && (
                                <div
                                    style={{
                                        background: '#FEF2F2',
                                        border: '1px solid #FECACA',
                                        color: '#991B1B',
                                        padding: '10px 14px',
                                        borderRadius: '10px',
                                        fontSize: '0.78rem',
                                        fontWeight: 600,
                                        marginBottom: '14px',
                                    }}
                                >
                                    {errorMsg}
                                </div>
                            )}

                            {/* Timeline List */}
                            {isLoading ? (
                                <div
                                    style={{
                                        padding: '28px',
                                        textAlign: 'center',
                                        color: '#64748B',
                                        border: '1px solid #E2E8F0',
                                        borderRadius: '12px',
                                        fontSize: '0.82rem',
                                    }}
                                >
                                    Loading job timeline...
                                </div>
                            ) : visibleTimeline.length === 0 ? (
                                <div
                                    style={{
                                        padding: '28px',
                                        textAlign: 'center',
                                        color: '#64748B',
                                        border: '1px solid #E2E8F0',
                                        borderRadius: '12px',
                                        fontSize: '0.82rem',
                                    }}
                                >
                                    No job history records in this view.
                                </div>
                            ) : (
                                <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                                    {visibleTimeline.map((item, idx) => {
                                        const codeJob = String(item.jobcode || '').toUpperCase();
                                        const codeDept = String(item.deptcode || '').toUpperCase();
                                        const jobText = jobMap.get(codeJob) ? `${codeJob} — ${jobMap.get(codeJob)}` : codeJob;
                                        const deptText = deptMap.get(codeDept) ? `${codeDept} — ${deptMap.get(codeDept)}` : codeDept;
                                        const itemDeleted = Boolean(item.is_deleted);

                                        return (
                                            <div
                                                key={item.id || `${codeJob}-${item.effdate}-${idx}`}
                                                style={{
                                                    display: 'grid',
                                                    gridTemplateColumns: '128px 1fr',
                                                    gap: '16px',
                                                    padding: '14px 16px',
                                                    borderRadius: '12px',
                                                    border: '1px solid #E2E8F0',
                                                    background: itemDeleted ? '#F8FAFC' : '#FFFFFF',
                                                    alignItems: 'start',
                                                }}
                                            >
                                                <div>
                                                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#0F172A' }}>
                                                        {formatDateValue(item.effdate)}
                                                    </div>
                                                    <div style={{ marginTop: '6px' }}>
                                                        <span
                                                            style={{
                                                                background: itemDeleted ? '#FEF2F2' : '#ECFDF5',
                                                                color: itemDeleted ? '#B91C1C' : '#059669',
                                                                border: `1px solid ${itemDeleted ? '#FECACA' : '#A7F3D0'}`,
                                                                padding: '2px 8px',
                                                                borderRadius: '999px',
                                                                fontSize: '0.68rem',
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            {itemDeleted ? 'Inactive' : 'Active'}
                                                        </span>
                                                    </div>
                                                </div>

                                                <div style={{ minWidth: 0 }}>
                                                    <div
                                                        style={{
                                                            display: 'flex',
                                                            justifyContent: 'space-between',
                                                            alignItems: 'baseline',
                                                            gap: '12px',
                                                            flexWrap: 'wrap',
                                                        }}
                                                    >
                                                        <div style={{ fontSize: '0.9rem', fontWeight: 700, color: '#0F172A' }}>
                                                            {jobText}
                                                        </div>
                                                        <div style={{ fontSize: '0.88rem', fontWeight: 800, color: '#1E3A8A' }}>
                                                            {formatSalaryValue(item.salary)}
                                                        </div>
                                                    </div>

                                                    <div style={{ fontSize: '0.8rem', color: '#334155', marginTop: '4px' }}>
                                                        Department: <strong>{deptText}</strong>
                                                    </div>

                                                    <div style={{ fontSize: '0.72rem', color: '#64748B', marginTop: '6px' }}>
                                                        Stamp: {item.stamp || '—'}
                                                    </div>
                                                </div>
                                            </div>
                                        );
                                    })}
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>
        </div>
    );
}

export default EmployeeProfileModal;