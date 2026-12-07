import React, { useState, useEffect, useCallback, useMemo } from 'react';

const API_JOB_HISTORY_URL = 'http://localhost:5000/api/job-history';
const API_JOBS_URL = 'http://localhost:5000/api/jobs';
const API_DEPARTMENTS_URL = 'http://localhost:5000/api/departments';

const labelStyle = {
    display: 'block',
    fontSize: '0.7rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '5px',
    textTransform: 'uppercase',
    letterSpacing: '0.35px',
};

const inputStyle = {
    width: '100%',
    padding: '8px 11px',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    fontFamily: 'inherit',
    fontSize: '0.82rem',
    color: '#0F172A',
    background: '#FFFFFF',
    boxSizing: 'border-box',
    outline: 'none',
};

const actionBtnStyle = {
    padding: '5px 10px',
    borderRadius: '6px',
    border: '1px solid #CBD5E1',
    background: '#FFFFFF',
    color: '#1E293B',
    fontFamily: 'inherit',
    fontSize: '0.72rem',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
};

const formatSalaryDisplay = (val) => {
    const num = Number(val);
    if (!Number.isFinite(num)) return '₱0.00';
    return `₱${num.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

const formatEffDateDisplay = (val) => {
    if (!val) return '—';
    const str = String(val).trim();
    return /^\d{4}-\d{2}-\d{2}/.test(str) ? str.slice(0, 10) : str;
};

const getMovementBadgeStyle = (movementType) => {
    const label = String(movementType || '').toLowerCase();
    if (label.includes('promotion') && label.includes('transfer')) {
        return { bg: '#EEF2FF', color: '#3730A3', border: '#C7D2FE' };
    }
    if (label.includes('promotion')) {
        return { bg: '#EFF6FF', color: '#1D4ED8', border: '#BFDBFE' };
    }
    if (label.includes('transfer')) {
        return { bg: '#F0FDFA', color: '#0F766E', border: '#99F6E4' };
    }
    return { bg: '#F1F5F9', color: '#475569', border: '#E2E8F0' };
};

export function JobHistoryModal({
                                    isOpen,
                                    employee = null,
                                    authHeaders = {},
                                    currentUserName = '',
                                    canView = false,
                                    canEdit = false,
                                    onClose,
                                }) {
    const empno = String(employee?.empno || employee?.id || '').trim().toUpperCase();
    const empName =
        employee?.full_name ||
        `${employee?.firstname || ''} ${employee?.lastname || ''}`.trim() ||
        empno;

    const canManage = Boolean(canView && canEdit);

    const [entries, setEntries] = useState([]);
    const [statusFilter, setStatusFilter] = useState('All');
    const [isLoading, setIsLoading] = useState(false);
    const [errorMsg, setErrorMsg] = useState('');

    const [jobs, setJobs] = useState([]);
    const [departments, setDepartments] = useState([]);

    const [isFormVisible, setIsFormVisible] = useState(false);
    const [editMode, setEditMode] = useState('create');
    const [originalEntry, setOriginalEntry] = useState(null);
    const [effdate, setEffdate] = useState('');
    const [jobcode, setJobcode] = useState('');
    const [deptcode, setDeptcode] = useState('');
    const [salary, setSalary] = useState('');
    const [formError, setFormError] = useState('');
    const [isSaving, setIsSaving] = useState(false);
    const [busyRowKey, setBusyRowKey] = useState('');

    const jobLabelMap = useMemo(() => {
        const map = new Map();
        jobs.forEach((j) => {
            const code = String(j.jobcode || j.job_code || j.id || '').trim().toUpperCase();
            const desc = String(j.jobdesc || j.job_description || j.name || '').trim();
            if (code) map.set(code, desc);
        });
        return map;
    }, [jobs]);

    const deptLabelMap = useMemo(() => {
        const map = new Map();
        departments.forEach((d) => {
            const code = String(d.deptcode || d.department_code || d.id || '').trim().toUpperCase();
            const desc = String(d.deptname || d.department_name || d.name || '').trim();
            if (code) map.set(code, desc);
        });
        return map;
    }, [departments]);

    const fetchLookups = useCallback(async () => {
        if (!canView) return;
        try {
            const [jobsRes, deptsRes] = await Promise.all([
                fetch(`${API_JOBS_URL}?status=All`, { headers: authHeaders }),
                fetch(`${API_DEPARTMENTS_URL}?status=All`, { headers: authHeaders }),
            ]);

            if (jobsRes.ok) {
                const jobsData = await jobsRes.json().catch(() => []);
                setJobs(Array.isArray(jobsData) ? jobsData : []);
            }
            if (deptsRes.ok) {
                const deptsData = await deptsRes.json().catch(() => []);
                setDepartments(Array.isArray(deptsData) ? deptsData : []);
            }
        } catch {
            // Manual code entry remains available
        }
    }, [authHeaders, canView]);

    const fetchHistory = useCallback(async () => {
        if (!isOpen || !empno || !canView) {
            setEntries([]);
            return;
        }
        setIsLoading(true);
        setErrorMsg('');

        try {
            const params = new URLSearchParams({
                empno,
                status: 'All',
            });
            const res = await fetch(`${API_JOB_HISTORY_URL}?${params.toString()}`, {
                headers: authHeaders,
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setErrorMsg(data?.error || 'Failed to load job history.');
                setEntries([]);
                return;
            }

            setEntries(Array.isArray(data) ? data : []);
        } catch {
            setErrorMsg('Unable to reach server while loading job history.');
            setEntries([]);
        } finally {
            setIsLoading(false);
        }
    }, [isOpen, empno, authHeaders, canView]);

    useEffect(() => {
        if (!isOpen) return;
        setStatusFilter('All');
        setIsFormVisible(false);
        setFormError('');
        fetchHistory();
        fetchLookups();
    }, [isOpen, fetchHistory, fetchLookups]);

    if (!isOpen || !employee) return null;

    const resetForm = () => {
        setIsFormVisible(false);
        setEditMode('create');
        setOriginalEntry(null);
        setEffdate('');
        setJobcode('');
        setDeptcode('');
        setSalary('');
        setFormError('');
    };

    const handleOpenAdd = () => {
        if (!canManage) return;
        const latestActive = entries.find((e) => !e.is_deleted) || null;
        setEditMode('create');
        setOriginalEntry(null);
        setEffdate(new Date().toISOString().slice(0, 10));
        setJobcode(latestActive?.jobcode || '');
        setDeptcode(latestActive?.deptcode || '');
        setSalary(latestActive ? String(latestActive.salary ?? '') : '');
        setFormError('');
        setIsFormVisible(true);
    };

    const handleOpenEdit = (row) => {
        if (!canManage || row.is_deleted) return;
        setEditMode('edit');
        setOriginalEntry(row);
        setEffdate(String(row.effdate || '').slice(0, 10));
        setJobcode(String(row.jobcode || '').toUpperCase());
        setDeptcode(String(row.deptcode || '').toUpperCase());
        setSalary(row.salary !== null && row.salary !== undefined ? String(row.salary) : '');
        setFormError('');
        setIsFormVisible(true);
    };

    const handleSaveForm = async (e) => {
        e.preventDefault();
        if (!canManage) return;
        setFormError('');

        const cleanJob = String(jobcode || '').trim().toUpperCase();
        const cleanDept = String(deptcode || '').trim().toUpperCase();
        const cleanDate = String(effdate || '').trim();
        const numericSalary = Number(String(salary || '').replace(/,/g, '').trim());

        if (!cleanDate) {
            setFormError('Effective Date is required.');
            return;
        }
        if (!cleanJob) {
            setFormError('Job Code is required.');
            return;
        }
        if (!cleanDept) {
            setFormError('Department Code is required.');
            return;
        }
        if (!Number.isFinite(numericSalary) || numericSalary < 0) {
            setFormError('Salary must be a valid non-negative number.');
            return;
        }

        setIsSaving(true);
        try {
            const isEdit = editMode === 'edit' && originalEntry;
            const payload = isEdit
                ? {
                    original_empno: originalEntry.empno || empno,
                    original_effdate: originalEntry.effdate,
                    original_jobcode: originalEntry.jobcode,
                    empno,
                    effdate: cleanDate,
                    jobcode: cleanJob,
                    deptcode: cleanDept,
                    salary: numericSalary,
                    ...(currentUserName ? { actor_name: currentUserName } : {}),
                }
                : {
                    empno,
                    effdate: cleanDate,
                    jobcode: cleanJob,
                    deptcode: cleanDept,
                    salary: numericSalary,
                    ...(currentUserName ? { actor_name: currentUserName } : {}),
                };

            const res = await fetch(API_JOB_HISTORY_URL, {
                method: isEdit ? 'PUT' : 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeaders,
                },
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setFormError(data?.error || 'Failed to save job history entry.');
                return;
            }

            resetForm();
            await fetchHistory();
        } catch {
            setFormError('Network error while saving job history entry.');
        } finally {
            setIsSaving(false);
        }
    };

    const handleSoftDeleteOrRestore = async (row, action) => {
        if (!canManage || !row) return;
        const rowKey = row.id || `${row.empno}__${row.effdate}__${row.jobcode}`;
        setBusyRowKey(rowKey);
        setErrorMsg('');

        try {
            const res = await fetch(`${API_JOB_HISTORY_URL}/${action}`, {
                method: 'PATCH',
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeaders,
                },
                body: JSON.stringify({
                    empno: row.empno || empno,
                    effdate: row.effdate,
                    jobcode: row.jobcode,
                    ...(currentUserName ? { actor_name: currentUserName } : {}),
                }),
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setErrorMsg(data?.error || `Failed to ${action} job history entry.`);
                return;
            }

            await fetchHistory();
        } catch {
            setErrorMsg(`Network error while trying to ${action} job history entry.`);
        } finally {
            setBusyRowKey('');
        }
    };

    const visibleEntries = entries.filter((item) => {
        if (statusFilter === 'Active') return !item.is_deleted;
        if (statusFilter === 'Inactive') return item.is_deleted;
        return true;
    });

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.48)',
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
                    maxWidth: '960px',
                    maxHeight: '88vh',
                    background: '#FFFFFF',
                    borderRadius: '18px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 25px 50px -12px rgba(15, 23, 42, 0.24)',
                    display: 'flex',
                    flexDirection: 'column',
                    overflow: 'hidden',
                }}
            >
                {/* Header */}
                <div
                    style={{
                        padding: '22px 28px 16px',
                        background: 'linear-gradient(180deg, #F8FAFF 0%, #FFFFFF 100%)',
                        display: 'flex',
                        alignItems: 'flex-start',
                        justifyContent: 'space-between',
                        gap: '16px',
                    }}
                >
                    <div>
                        <h3
                            style={{
                                margin: 0,
                                fontSize: '1.25rem',
                                fontWeight: 800,
                                color: '#0F172A',
                                letterSpacing: '-0.02em',
                            }}
                        >
                            Job History — {empno}
                        </h3>
                        <p
                            style={{
                                margin: '4px 0 0',
                                fontSize: '0.88rem',
                                fontWeight: 500,
                                color: '#64748B',
                            }}
                        >
                            {empName}
                        </p>
                    </div>

                    <button
                        type="button"
                        onClick={onClose}
                        aria-label="Close modal"
                        style={{
                            width: '32px',
                            height: '32px',
                            borderRadius: '8px',
                            border: '1px solid transparent',
                            background: 'transparent',
                            color: '#64748B',
                            fontSize: '1.25rem',
                            lineHeight: 1,
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            cursor: 'pointer',
                        }}
                    >
                        ×
                    </button>
                </div>

                {/* Body */}
                <div style={{ padding: '6px 28px 26px', overflowY: 'auto', flex: 1 }}>
                    {!canView ? (
                        <div
                            style={{
                                background: '#FEF2F2',
                                border: '1px solid #FECACA',
                                color: '#991B1B',
                                padding: '24px',
                                borderRadius: '12px',
                                fontSize: '0.84rem',
                                fontWeight: 600,
                                textAlign: 'center',
                            }}
                        >
                            You do not have permission to view job history or salary details.
                        </div>
                    ) : (
                        <>
                            {/* Filter Tabs + Add History CTA */}
                            <div
                                style={{
                                    display: 'flex',
                                    justifyContent: 'space-between',
                                    alignItems: 'center',
                                    gap: '12px',
                                    flexWrap: 'wrap',
                                    marginBottom: '18px',
                                }}
                            >
                                <div
                                    style={{
                                        display: 'inline-flex',
                                        alignItems: 'center',
                                        background: '#F1F5F9',
                                        padding: '3px',
                                        borderRadius: '10px',
                                        border: '1px solid #E2E8F0',
                                        gap: '2px',
                                    }}
                                >
                                    {['Active', 'Inactive', 'All'].map((tab) => {
                                        const selected = statusFilter === tab;
                                        return (
                                            <button
                                                key={tab}
                                                type="button"
                                                onClick={() => setStatusFilter(tab)}
                                                style={{
                                                    padding: '6px 14px',
                                                    borderRadius: '8px',
                                                    border: selected ? '1px solid #E2E8F0' : '1px solid transparent',
                                                    fontFamily: 'inherit',
                                                    fontSize: '0.78rem',
                                                    fontWeight: selected ? 700 : 600,
                                                    background: selected ? '#FFFFFF' : 'transparent',
                                                    color: selected ? '#0F172A' : '#64748B',
                                                    boxShadow: selected ? '0 1px 2px rgba(15, 23, 42, 0.06)' : 'none',
                                                    cursor: 'pointer',
                                                }}
                                            >
                                                {tab}
                                            </button>
                                        );
                                    })}
                                </div>

                                {canManage && !isFormVisible && (
                                    <button
                                        type="button"
                                        onClick={handleOpenAdd}
                                        style={{
                                            background: '#1E3A8A',
                                            color: '#FFFFFF',
                                            border: 'none',
                                            borderRadius: '9px',
                                            padding: '8px 15px',
                                            fontFamily: 'inherit',
                                            fontSize: '0.8rem',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            boxShadow: '0 2px 6px rgba(30, 58, 138, 0.22)',
                                        }}
                                    >
                                        + Add History
                                    </button>
                                )}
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

                            {/* Inline Add / Edit Form */}
                            {canManage && isFormVisible && (
                                <form
                                    onSubmit={handleSaveForm}
                                    style={{
                                        background: '#F8FAFC',
                                        border: '1px solid #DCE3F2',
                                        borderRadius: '12px',
                                        padding: '16px 18px',
                                        marginBottom: '18px',
                                    }}
                                >
                                    <div
                                        style={{
                                            fontSize: '0.82rem',
                                            fontWeight: 800,
                                            color: '#0F172A',
                                            marginBottom: '12px',
                                        }}
                                    >
                                        {editMode === 'edit' ? 'Edit Promotion / Transfer' : 'New Promotion / Transfer'}
                                    </div>

                                    {formError && (
                                        <div
                                            style={{
                                                background: '#FEF2F2',
                                                border: '1px solid #FECACA',
                                                color: '#991B1B',
                                                padding: '8px 12px',
                                                borderRadius: '8px',
                                                fontSize: '0.76rem',
                                                fontWeight: 600,
                                                marginBottom: '12px',
                                            }}
                                        >
                                            {formError}
                                        </div>
                                    )}

                                    <div
                                        style={{
                                            display: 'grid',
                                            gridTemplateColumns: 'repeat(4, minmax(130px, 1fr))',
                                            gap: '12px',
                                            marginBottom: '14px',
                                        }}
                                    >
                                        <div>
                                            <label htmlFor="jh-effdate" style={labelStyle}>
                                                Effective Date *
                                            </label>
                                            <input
                                                id="jh-effdate"
                                                type="date"
                                                value={effdate}
                                                onChange={(e) => setEffdate(e.target.value)}
                                                disabled={isSaving}
                                                style={inputStyle}
                                            />
                                        </div>

                                        <div>
                                            <label htmlFor="jh-jobcode" style={labelStyle}>
                                                Job Code *
                                            </label>
                                            <input
                                                id="jh-jobcode"
                                                type="text"
                                                list="jh-job-list"
                                                placeholder="e.g. MGR, SPVR"
                                                value={jobcode}
                                                onChange={(e) => setJobcode(e.target.value.toUpperCase())}
                                                disabled={isSaving}
                                                style={inputStyle}
                                            />
                                            <datalist id="jh-job-list">
                                                {jobs.map((j) => {
                                                    const code = j.jobcode || j.job_code || j.id;
                                                    const desc = j.jobdesc || j.job_description || j.name || '';
                                                    return (
                                                        <option key={code} value={code}>
                                                            {desc}
                                                        </option>
                                                    );
                                                })}
                                            </datalist>
                                        </div>

                                        <div>
                                            <label htmlFor="jh-deptcode" style={labelStyle}>
                                                Department *
                                            </label>
                                            <input
                                                id="jh-deptcode"
                                                type="text"
                                                list="jh-dept-list"
                                                placeholder="e.g. IT, HRD"
                                                value={deptcode}
                                                onChange={(e) => setDeptcode(e.target.value.toUpperCase())}
                                                disabled={isSaving}
                                                style={inputStyle}
                                            />
                                            <datalist id="jh-dept-list">
                                                {departments.map((d) => {
                                                    const code = d.deptcode || d.department_code || d.id;
                                                    const desc = d.deptname || d.department_name || d.name || '';
                                                    return (
                                                        <option key={code} value={code}>
                                                            {desc}
                                                        </option>
                                                    );
                                                })}
                                            </datalist>
                                        </div>

                                        <div>
                                            <label htmlFor="jh-salary" style={labelStyle}>
                                                Salary *
                                            </label>
                                            <input
                                                id="jh-salary"
                                                type="number"
                                                step="0.01"
                                                min="0"
                                                placeholder="e.g. 52000.00"
                                                value={salary}
                                                onChange={(e) => setSalary(e.target.value)}
                                                disabled={isSaving}
                                                style={inputStyle}
                                            />
                                        </div>
                                    </div>

                                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                                        <button
                                            type="button"
                                            onClick={resetForm}
                                            disabled={isSaving}
                                            style={actionBtnStyle}
                                        >
                                            Cancel
                                        </button>
                                        <button
                                            type="submit"
                                            disabled={isSaving}
                                            style={{
                                                padding: '6px 14px',
                                                borderRadius: '7px',
                                                border: 'none',
                                                background: '#1E3A8A',
                                                color: '#FFFFFF',
                                                fontFamily: 'inherit',
                                                fontSize: '0.76rem',
                                                fontWeight: 700,
                                                cursor: 'pointer',
                                            }}
                                        >
                                            {isSaving ? 'Saving...' : editMode === 'edit' ? 'Update' : 'Save'}
                                        </button>
                                    </div>
                                </form>
                            )}

                            {/* Rounded Card Table */}
                            <div
                                style={{
                                    border: '1px solid #DCE3F2',
                                    borderRadius: '14px',
                                    overflowX: 'auto',
                                    background: '#FFFFFF',
                                }}
                            >
                                <table
                                    style={{
                                        width: '100%',
                                        borderCollapse: 'collapse',
                                        textAlign: 'left',
                                        fontSize: '0.82rem',
                                    }}
                                >
                                    <thead>
                                    <tr
                                        style={{
                                            color: '#64748B',
                                            textTransform: 'uppercase',
                                            fontSize: '0.68rem',
                                            fontWeight: 700,
                                            letterSpacing: '0.45px',
                                            borderBottom: '1px solid #E2E8F0',
                                        }}
                                    >
                                        <th style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>EFF DATE</th>
                                        <th style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>JOB</th>
                                        <th style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>DEPARTMENT</th>
                                        <th style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>SALARY</th>
                                        <th style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>STATUS</th>
                                        <th style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>STAMP</th>
                                        {canManage && (
                                            <th style={{ padding: '13px 16px', whiteSpace: 'nowrap' }}>ACTIONS</th>
                                        )}
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {isLoading ? (
                                        <tr>
                                            <td
                                                colSpan={canManage ? 7 : 6}
                                                style={{ padding: '24px', textAlign: 'center', color: '#64748B' }}
                                            >
                                                Loading job history...
                                            </td>
                                        </tr>
                                    ) : visibleEntries.length === 0 ? (
                                        <tr>
                                            <td
                                                colSpan={canManage ? 7 : 6}
                                                style={{ padding: '24px', textAlign: 'center', color: '#64748B' }}
                                            >
                                                No job history records found.
                                            </td>
                                        </tr>
                                    ) : (
                                        visibleEntries.map((row) => {
                                            const rowKey = row.id || `${row.empno}__${row.effdate}__${row.jobcode}`;
                                            const isBusy = busyRowKey === rowKey;
                                            const jobDesc = jobLabelMap.get(row.jobcode);
                                            const deptDesc = deptLabelMap.get(row.deptcode);
                                            const badgeStyle = getMovementBadgeStyle(row.movement_type);

                                            return (
                                                <tr
                                                    key={rowKey}
                                                    style={{
                                                        borderBottom: '1px solid #EEF2F6',
                                                        background: row.is_deleted ? '#F8FAFC' : '#FFFFFF',
                                                        verticalAlign: 'middle',
                                                    }}
                                                >
                                                    <td
                                                        style={{
                                                            padding: '14px 16px',
                                                            color: '#1E293B',
                                                            fontWeight: 500,
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {formatEffDateDisplay(row.effdate)}
                                                    </td>

                                                    <td style={{ padding: '14px 16px', color: '#0F172A', minWidth: '150px' }}>
                                                        <div style={{ fontWeight: 600, lineHeight: 1.35 }}>
                                                            {jobDesc ? `${row.jobcode} — ${jobDesc}` : row.jobcode}
                                                        </div>
                                                        {row.movement_type && (
                                                            <span
                                                                style={{
                                                                    marginTop: '4px',
                                                                    display: 'inline-block',
                                                                    padding: '1px 7px',
                                                                    borderRadius: '999px',
                                                                    fontSize: '0.66rem',
                                                                    fontWeight: 600,
                                                                    background: badgeStyle.bg,
                                                                    color: badgeStyle.color,
                                                                    border: `1px solid ${badgeStyle.border}`,
                                                                }}
                                                            >
                                                                {row.movement_type}
                                                            </span>
                                                        )}
                                                    </td>

                                                    <td
                                                        style={{
                                                            padding: '14px 16px',
                                                            color: '#1E293B',
                                                            fontWeight: 500,
                                                            minWidth: '140px',
                                                        }}
                                                    >
                                                        {deptDesc ? `${row.deptcode} — ${deptDesc}` : row.deptcode}
                                                    </td>

                                                    <td
                                                        style={{
                                                            padding: '14px 16px',
                                                            color: '#0F172A',
                                                            fontWeight: 700,
                                                            whiteSpace: 'nowrap',
                                                        }}
                                                    >
                                                        {formatSalaryDisplay(row.salary)}
                                                    </td>

                                                    <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                                                        <span
                                                            style={{
                                                                background: row.is_deleted ? '#FEF2F2' : '#ECFDF5',
                                                                color: row.is_deleted ? '#B91C1C' : '#059669',
                                                                border: `1px solid ${row.is_deleted ? '#FECACA' : '#A7F3D0'}`,
                                                                padding: '3px 9px',
                                                                borderRadius: '999px',
                                                                fontSize: '0.72rem',
                                                                fontWeight: 700,
                                                            }}
                                                        >
                                                            {row.status}
                                                        </span>
                                                    </td>

                                                    <td
                                                        style={{
                                                            padding: '14px 16px',
                                                            color: '#64748B',
                                                            fontSize: '0.72rem',
                                                            lineHeight: 1.4,
                                                            maxWidth: '170px',
                                                        }}
                                                    >
                                                        {row.stamp || '—'}
                                                    </td>

                                                    {canManage && (
                                                        <td style={{ padding: '14px 16px', whiteSpace: 'nowrap' }}>
                                                            <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
                                                                {!row.is_deleted && (
                                                                    <button
                                                                        type="button"
                                                                        disabled={isBusy}
                                                                        onClick={() => handleOpenEdit(row)}
                                                                        style={actionBtnStyle}
                                                                    >
                                                                        Edit
                                                                    </button>
                                                                )}
                                                                {row.is_deleted ? (
                                                                    <button
                                                                        type="button"
                                                                        disabled={isBusy}
                                                                        onClick={() => handleSoftDeleteOrRestore(row, 'restore')}
                                                                        style={{
                                                                            ...actionBtnStyle,
                                                                            borderColor: '#86EFAC',
                                                                            background: '#F0FDF4',
                                                                            color: '#15803D',
                                                                        }}
                                                                    >
                                                                        Restore
                                                                    </button>
                                                                ) : (
                                                                    <button
                                                                        type="button"
                                                                        disabled={isBusy}
                                                                        onClick={() => handleSoftDeleteOrRestore(row, 'deactivate')}
                                                                        style={actionBtnStyle}
                                                                    >
                                                                        Delete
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
            </div>
        </div>
    );
}