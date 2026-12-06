import React, { useState, useEffect } from 'react';

const DEFAULT_API_URL = 'http://localhost:5000/api/departments';
const FALLBACK_APP_USER_ID = 'f01f0ba6-c00d-43bc-ac53-018ec4cd9a95';

const labelStyle = {
    display: 'block',
    fontSize: '0.76rem',
    fontWeight: 700,
    color: '#334155',
    marginBottom: '6px',
    textTransform: 'uppercase',
    letterSpacing: '0.3px',
};

const inputStyle = {
    width: '100%',
    padding: '9px 12px',
    borderRadius: '8px',
    border: '1px solid #CBD5E1',
    fontFamily: 'inherit',
    fontSize: '0.84rem',
    color: '#0F172A',
    background: '#FFFFFF',
    boxSizing: 'border-box',
    outline: 'none',
};

const toDateInputValue = (val) => {
    if (!val) return '';
    const str = String(val).trim();
    if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
        return str.slice(0, 10);
    }
    const parsed = new Date(str);
    if (!Number.isNaN(parsed.getTime())) {
        return parsed.toISOString().slice(0, 10);
    }
    return '';
};

const normalizeGenderCode = (val) => {
    const clean = String(val || '').trim().toUpperCase();
    if (clean === 'M' || clean === 'MALE') return 'M';
    if (clean === 'F' || clean === 'FEMALE') return 'F';
    return clean ? clean.slice(0, 1) : '';
};

export function HumanResourcesFormModal({
                                            isOpen,
                                            mode = 'create',
                                            section = null,
                                            initialData = null,
                                            authHeaders = {},
                                            currentUserName = '',
                                            onClose,
                                            onSave,
                                        }) {
    const isEdit = mode === 'edit' && Boolean(initialData);

    const entityType =
        section?.key ||
        (String(section?.apiUrl || '').includes('/employees')
            ? 'employees'
            : String(section?.apiUrl || '').includes('/jobs')
                ? 'jobs'
                : 'departments');

    const isEmployee = entityType === 'employees';
    const isJob = entityType === 'jobs' || section?.codeField === 'job_code';

    const codeField =
        section?.codeField || (isEmployee ? 'empno' : isJob ? 'job_code' : 'department_code');
    const nameField =
        section?.nameField || (isEmployee ? 'full_name' : isJob ? 'job_description' : 'department_name');
    const apiUrl =
        section?.apiUrl ||
        (isEmployee
            ? 'http://localhost:5000/api/employees'
            : isJob
                ? 'http://localhost:5000/api/jobs'
                : DEFAULT_API_URL);

    // Code / Name state for Departments & Jobs
    const [code, setCode] = useState('');
    const [name, setName] = useState('');

    // Employee state for S3-DEV-04
    const [empno, setEmpno] = useState('');
    const [firstname, setFirstname] = useState('');
    const [lastname, setLastname] = useState('');
    const [gender, setGender] = useState('');
    const [birthdate, setBirthdate] = useState('');
    const [hiredate, setHiredate] = useState('');
    const [sepdate, setSepdate] = useState('');

    const [errorMessage, setErrorMessage] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setErrorMessage('');
        setIsSubmitting(false);

        if (isEmployee) {
            if (isEdit && initialData) {
                setEmpno(String(initialData.empno || initialData.id || '').toUpperCase());
                setFirstname(String(initialData.firstname || ''));
                setLastname(String(initialData.lastname || ''));
                setGender(normalizeGenderCode(initialData.gender));
                setBirthdate(toDateInputValue(initialData.birthdate));
                setHiredate(toDateInputValue(initialData.hiredate));
                setSepdate(toDateInputValue(initialData.sepdate));
            } else {
                setEmpno('');
                setFirstname('');
                setLastname('');
                setGender('');
                setBirthdate('');
                setHiredate('');
                setSepdate('');
            }
            return;
        }

        if (isEdit && initialData) {
            const existingCode =
                initialData[codeField] ||
                initialData.job_code ||
                initialData.department_code ||
                initialData.jobcode ||
                initialData.deptcode ||
                initialData.id ||
                '';
            const existingName =
                initialData[nameField] ||
                initialData.job_description ||
                initialData.department_name ||
                initialData.jobdesc ||
                initialData.deptname ||
                initialData.name ||
                '';

            setCode(String(existingCode).toUpperCase());
            setName(String(existingName));
        } else {
            setCode('');
            setName('');
        }
    }, [isOpen, isEdit, initialData, isEmployee, codeField, nameField]);

    if (!isOpen) return null;

    const buildHeaders = () => ({
        'Content-Type': 'application/json',
        'x-user-id': FALLBACK_APP_USER_ID,
        ...authHeaders,
    });

    const handleEmployeeSubmit = async () => {
        const normalizedEmpno = String(empno || '')
            .trim()
            .replace(/[^A-Za-z0-9_-]/g, '')
            .toUpperCase();
        const trimmedFirst = String(firstname || '').trim();
        const trimmedLast = String(lastname || '').trim();
        const normalizedGender = normalizeGenderCode(gender);

        if (!normalizedEmpno || normalizedEmpno.length > 20) {
            setErrorMessage('Employee No. is required and must be at most 20 characters.');
            return;
        }
        if (!trimmedFirst) {
            setErrorMessage('First name is required.');
            return;
        }
        if (!trimmedLast) {
            setErrorMessage('Last name is required.');
            return;
        }
        if (sepdate && hiredate && sepdate < hiredate) {
            setErrorMessage('Separation date cannot be earlier than hire date.');
            return;
        }

        setIsSubmitting(true);
        try {
            const targetId = isEdit
                ? String(initialData?.empno || initialData?.id || normalizedEmpno).trim()
                : normalizedEmpno;
            const url = isEdit
                ? `${apiUrl}/${encodeURIComponent(targetId)}`
                : apiUrl;
            const method = isEdit ? 'PUT' : 'POST';

            const payload = {
                ...(isEdit ? {} : { empno: normalizedEmpno }),
                firstname: trimmedFirst,
                lastname: trimmedLast,
                gender: normalizedGender || null,
                birthdate: birthdate || null,
                hiredate: hiredate || null,
                sepdate: sepdate || null,
                ...(currentUserName ? { actor_name: currentUserName } : {}),
            };

            const res = await fetch(url, {
                method,
                headers: buildHeaders(),
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setErrorMessage(
                    data?.error ||
                    (isEdit ? 'Failed to update employee.' : 'Failed to create employee.')
                );
                return;
            }

            onSave?.(data, mode);
            onClose?.();
        } catch {
            setErrorMessage('Unable to reach the server while saving employee.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleDeptOrJobSubmit = async () => {
        const normalizedCode = String(code || '')
            .trim()
            .replace(/[^A-Za-z0-9_-]/g, '')
            .toUpperCase();
        const trimmedName = String(name || '').trim();

        if (!normalizedCode || normalizedCode.length > 10) {
            setErrorMessage('Code is required and must be at most 10 characters.');
            return;
        }
        if (!trimmedName || trimmedName.length > 50) {
            setErrorMessage('Name is required and must be at most 50 characters.');
            return;
        }

        setIsSubmitting(true);
        try {
            const targetCode = isEdit
                ? String(
                    initialData?.[codeField] ||
                    initialData?.job_code ||
                    initialData?.department_code ||
                    initialData?.id ||
                    normalizedCode
                ).trim()
                : normalizedCode;
            const url = isEdit
                ? `${apiUrl}/${encodeURIComponent(targetCode)}`
                : apiUrl;
            const method = isEdit ? 'PUT' : 'POST';

            const payload = isJob
                ? {
                    ...(isEdit
                        ? {}
                        : {
                            jobcode: normalizedCode,
                            job_code: normalizedCode,
                        }),
                    jobdesc: trimmedName,
                    job_description: trimmedName,
                    ...(currentUserName ? { actor_name: currentUserName } : {}),
                }
                : {
                    ...(isEdit ? {} : { deptcode: normalizedCode }),
                    deptname: trimmedName,
                    department_name: trimmedName,
                    ...(currentUserName ? { actor_name: currentUserName } : {}),
                };

            const res = await fetch(url, {
                method,
                headers: buildHeaders(),
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setErrorMessage(
                    data?.error ||
                    (isEdit ? 'Failed to update record.' : 'Failed to create record.')
                );
                return;
            }

            onSave?.(data, mode);
            onClose?.();
        } catch {
            setErrorMessage('Unable to reach the server while saving.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        if (isEmployee) {
            await handleEmployeeSubmit();
        } else {
            await handleDeptOrJobSubmit();
        }
    };

    const modalTitle = isEmployee
        ? isEdit
            ? `Edit Employee (${empno})`
            : 'Add Employee'
        : isEdit
            ? `Edit ${section?.singular || 'Record'} (${code})`
            : `Add ${section?.singular || 'Record'}`;

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.5)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                zIndex: 1000,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: isEmployee ? '520px' : '440px',
                    background: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1)',
                    overflow: 'hidden',
                }}
            >
                <div
                    style={{
                        padding: '18px 24px',
                        borderBottom: '1px solid #E2E8F0',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                    }}
                >
                    <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0F172A' }}>
                        {modalTitle}
                    </h3>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={isSubmitting}
                        style={{
                            background: 'none',
                            border: 'none',
                            fontSize: '1.2rem',
                            lineHeight: 1,
                            color: '#64748B',
                            cursor: 'pointer',
                        }}
                    >
                        ×
                    </button>
                </div>

                <form onSubmit={handleSubmit} style={{ padding: '20px 24px' }}>
                    {errorMessage && (
                        <div
                            style={{
                                background: '#FEE2E2',
                                border: '1px solid #FCA5A5',
                                color: '#991B1B',
                                padding: '10px 12px',
                                borderRadius: '8px',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                marginBottom: '16px',
                            }}
                        >
                            {errorMessage}
                        </div>
                    )}

                    {isEmployee ? (
                        <>
                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                                <div>
                                    <label htmlFor="hr-empno" style={labelStyle}>
                                        Employee No. *
                                    </label>
                                    <input
                                        id="hr-empno"
                                        type="text"
                                        maxLength={20}
                                        disabled={isEdit || isSubmitting}
                                        placeholder="e.g. EMP-001"
                                        value={empno}
                                        onChange={(e) => setEmpno(e.target.value.toUpperCase())}
                                        style={{
                                            ...inputStyle,
                                            background: isEdit ? '#F1F5F9' : '#FFFFFF',
                                            color: isEdit ? '#64748B' : '#0F172A',
                                        }}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="hr-emp-gender" style={labelStyle}>
                                        Gender
                                    </label>
                                    <select
                                        id="hr-emp-gender"
                                        disabled={isSubmitting}
                                        value={gender}
                                        onChange={(e) => setGender(normalizeGenderCode(e.target.value))}
                                        style={inputStyle}
                                    >
                                        <option value="">Select gender</option>
                                        <option value="M">M (Male)</option>
                                        <option value="F">F (Female)</option>
                                    </select>
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '12px', marginBottom: '14px' }}>
                                <div>
                                    <label htmlFor="hr-emp-firstname" style={labelStyle}>
                                        First Name *
                                    </label>
                                    <input
                                        id="hr-emp-firstname"
                                        type="text"
                                        maxLength={80}
                                        disabled={isSubmitting}
                                        placeholder="e.g. Juan"
                                        value={firstname}
                                        onChange={(e) => setFirstname(e.target.value)}
                                        style={inputStyle}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="hr-emp-lastname" style={labelStyle}>
                                        Last Name *
                                    </label>
                                    <input
                                        id="hr-emp-lastname"
                                        type="text"
                                        maxLength={80}
                                        disabled={isSubmitting}
                                        placeholder="e.g. Dela Cruz"
                                        value={lastname}
                                        onChange={(e) => setLastname(e.target.value)}
                                        style={inputStyle}
                                    />
                                </div>
                            </div>

                            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '12px', marginBottom: '10px' }}>
                                <div>
                                    <label htmlFor="hr-emp-birthdate" style={labelStyle}>
                                        Birth Date
                                    </label>
                                    <input
                                        id="hr-emp-birthdate"
                                        type="date"
                                        disabled={isSubmitting}
                                        value={birthdate}
                                        onChange={(e) => setBirthdate(e.target.value)}
                                        style={inputStyle}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="hr-emp-hiredate" style={labelStyle}>
                                        Hire Date
                                    </label>
                                    <input
                                        id="hr-emp-hiredate"
                                        type="date"
                                        disabled={isSubmitting}
                                        value={hiredate}
                                        onChange={(e) => setHiredate(e.target.value)}
                                        style={inputStyle}
                                    />
                                </div>

                                <div>
                                    <label htmlFor="hr-emp-sepdate" style={labelStyle}>
                                        Sep Date
                                    </label>
                                    <input
                                        id="hr-emp-sepdate"
                                        type="date"
                                        disabled={isSubmitting}
                                        value={sepdate}
                                        onChange={(e) => setSepdate(e.target.value)}
                                        style={inputStyle}
                                    />
                                </div>
                            </div>

                            <p style={{ margin: '0 0 18px', fontSize: '0.75rem', color: '#64748B' }}>
                                Status is automatically derived from Sep Date: populated means <strong>Inactive</strong>, blank means <strong>Active</strong>.
                            </p>
                        </>
                    ) : (
                        <>
                            <div style={{ marginBottom: '14px' }}>
                                <label htmlFor="hr-code" style={labelStyle}>
                                    {section?.codeLabel || 'Code'}
                                </label>
                                <input
                                    id="hr-code"
                                    type="text"
                                    maxLength={10}
                                    disabled={isEdit || isSubmitting}
                                    placeholder="e.g. HRD, OPS, ITD"
                                    value={code}
                                    onChange={(e) => setCode(e.target.value.toUpperCase())}
                                    style={{
                                        ...inputStyle,
                                        background: isEdit ? '#F1F5F9' : '#FFFFFF',
                                        color: isEdit ? '#64748B' : '#0F172A',
                                    }}
                                />
                            </div>

                            <div style={{ marginBottom: '20px' }}>
                                <label htmlFor="hr-name" style={labelStyle}>
                                    {section?.nameLabel || 'Name'}
                                </label>
                                <input
                                    id="hr-name"
                                    type="text"
                                    maxLength={50}
                                    disabled={isSubmitting}
                                    placeholder="e.g. Human Resources"
                                    value={name}
                                    onChange={(e) => setName(e.target.value)}
                                    style={inputStyle}
                                />
                            </div>
                        </>
                    )}

                    <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            style={{
                                padding: '8px 16px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                background: '#FFFFFF',
                                color: '#334155',
                                fontFamily: 'inherit',
                                fontSize: '0.82rem',
                                fontWeight: 600,
                                cursor: 'pointer',
                            }}
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            style={{
                                padding: '8px 18px',
                                borderRadius: '8px',
                                border: 'none',
                                background: '#312E81',
                                color: '#FFFFFF',
                                fontFamily: 'inherit',
                                fontSize: '0.82rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                opacity: isSubmitting ? 0.7 : 1,
                            }}
                        >
                            {isSubmitting ? 'Saving...' : isEdit ? 'Save Changes' : 'Create'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
