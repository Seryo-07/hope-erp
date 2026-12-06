import React, { useState, useEffect } from 'react';

const API_BASE_URL = 'http://localhost:5000/api/departments';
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

export function HumanResourcesFormModal({
                                            isOpen,
                                            mode = 'create',
                                            section = null,
                                            initialData = null,
                                            authHeaders = {},
                                            onClose,
                                            onSave,
                                        }) {
    const isEdit = mode === 'edit' && Boolean(initialData);

    const entityType =
        section?.key ||
        (String(section?.apiUrl || '').includes('/jobs') ? 'jobs' : 'departments');
    const isJob = entityType === 'jobs' || section?.codeField === 'job_code';

    const codeField =
        section?.codeField || (isJob ? 'job_code' : 'department_code');
    const nameField =
        section?.nameField || (isJob ? 'job_description' : 'department_name');
    const apiUrl =
        section?.apiUrl ||
        (isJob ? 'http://localhost:5000/api/jobs' : DEFAULT_API_URL);

    const entityLabel =
        section?.singular || (isJob ? 'Job' : 'Department');
    const codeLabel = isJob ? 'Job Code' : 'Department Code';
    const nameLabel = isJob ? 'Job Description' : 'Department Name';

    const [code, setCode] = useState('');
    const [name, setName] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        if (!isOpen) return;
        setErrorMessage('');
        setIsSubmitting(false);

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
            setDeptcode('');
            setDeptname('');
        }
    }, [isOpen, isEdit, activeRecord]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');

        const normalizedCode = String(deptcode || '')
            .trim()
            .replace(/[^A-Za-z0-9_-]/g, '')
            .toUpperCase();
        const trimmedName = String(deptname || '').trim();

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
            const url = isEdit
                ? `${API_BASE_URL}/${encodeURIComponent(normalizedCode)}`
                : API_BASE_URL;
            const method = isEdit ? 'PUT' : 'POST';

            const headers = {
                'Content-Type': 'application/json',
                'x-user-id': userId || FALLBACK_APP_USER_ID,
            };

            const payload = isEdit
                ? {
                    deptname: trimmedName,
                    ...(currentUserName ? { actor_name: currentUserName } : {}),
                }
                : {
                    deptcode: normalizedCode,
                    deptname: trimmedName,
                    ...(currentUserName ? { actor_name: currentUserName } : {}),
                };

            const res = await fetch(url, {
                method,
                headers,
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
                    maxWidth: '440px',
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
                        {isEdit ? `Edit Human Resources (${deptcode})` : 'Add Human Resources'}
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

                    <div style={{ marginBottom: '14px' }}>
                        <label htmlFor="hr-deptcode" style={labelStyle}>
                            Code
                        </label>
                        <input
                            id="hr-deptcode"
                            type="text"
                            maxLength={10}
                            disabled={isEdit || isSubmitting}
                            placeholder="e.g. HRD, OPS, ITD"
                            value={deptcode}
                            onChange={(e) => setDeptcode(e.target.value.toUpperCase())}
                            style={{
                                ...inputStyle,
                                background: isEdit ? '#F1F5F9' : '#FFFFFF',
                                color: isEdit ? '#64748B' : '#0F172A',
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '20px' }}>
                        <label htmlFor="hr-deptname" style={labelStyle}>
                            Name
                        </label>
                        <input
                            id="hr-deptname"
                            type="text"
                            maxLength={50}
                            disabled={isSubmitting}
                            placeholder="e.g. Human Resources"
                            value={deptname}
                            onChange={(e) => setDeptname(e.target.value)}
                            style={inputStyle}
                        />
                    </div>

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