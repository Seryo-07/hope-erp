import React, { useEffect, useState } from 'react';

const DEFAULT_API_URL = 'http://localhost:5000/api/departments';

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

        setErrorMsg('');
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
            setCode('');
            setName('');
        }
    }, [isOpen, isEdit, initialData, codeField, nameField]);

    if (!isOpen) return null;

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMsg('');

        const normalizedCode = String(code || '')
            .trim()
            .replace(/[^A-Za-z0-9_-]/g, '')
            .toUpperCase();
        const trimmedName = String(name || '').trim();

        if (!normalizedCode || normalizedCode.length > 10) {
            setErrorMsg(`${codeLabel} is required and must be at most 10 characters.`);
            return;
        }
        if (!trimmedName || trimmedName.length > 50) {
            setErrorMsg(`${nameLabel} is required and must be at most 50 characters.`);
            return;
        }

        setIsSubmitting(true);

        const targetId = isEdit
            ? initialData.id || initialData[codeField] || normalizedCode
            : normalizedCode;

        const endpoint = isEdit
            ? `${apiUrl}/${encodeURIComponent(targetId)}`
            : apiUrl;
        const method = isEdit ? 'PUT' : 'POST';

        const payload = {
            [codeField]: normalizedCode,
            [nameField]: trimmedName,
            ...(isEdit && initialData?.status ? { status: initialData.status } : {}),
        };

        try {
            const res = await fetch(endpoint, {
                method,
                headers: {
                    'Content-Type': 'application/json',
                    ...authHeaders,
                },
                body: JSON.stringify(payload),
            });
            const data = await res.json().catch(() => null);

            if (!res.ok) {
                setErrorMsg(
                    data?.error ||
                    `Failed to ${isEdit ? 'update' : 'create'} ${entityLabel.toLowerCase()}.`
                );
                return;
            }

            onSave?.(data, isEdit ? 'edit' : 'create');
            onClose?.();
        } catch {
            setErrorMsg(`Network error while saving ${entityLabel.toLowerCase()}.`);
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            style={{
                position: 'fixed',
                inset: 0,
                zIndex: 50,
                background: 'rgba(15, 23, 42, 0.45)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                boxSizing: 'border-box',
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '440px',
                    background: '#FFFFFF',
                    borderRadius: '12px',
                    border: '1px solid #E2E8F0',
                    boxShadow: '0 20px 25px -5px rgba(15, 23, 42, 0.15)',
                    padding: '24px',
                    boxSizing: 'border-box',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
            >
                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        marginBottom: '16px',
                    }}
                >
                    <h3
                        style={{
                            margin: 0,
                            fontSize: '1.05rem',
                            fontWeight: 800,
                            color: '#0F172A',
                        }}
                    >
                        {isEdit ? `Edit ${entityLabel}` : `Add ${entityLabel}`}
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
                            cursor: 'pointer',
                        }}
                    >
                        ×
                    </button>
                </div>

                {errorMsg && (
                    <div
                        style={{
                            background: '#FEE2E2',
                            border: '1px solid #FCA5A5',
                            color: '#991B1B',
                            padding: '10px 12px',
                            borderRadius: '8px',
                            fontSize: '0.8rem',
                            fontWeight: 600,
                            marginBottom: '14px',
                        }}
                    >
                        {errorMsg}
                    </div>
                )}

                <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                    <div>
                        <label
                            style={{
                                display: 'block',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                color: '#334155',
                                marginBottom: '6px',
                            }}
                        >
                            {codeLabel}
                        </label>
                        <input
                            type="text"
                            maxLength={10}
                            disabled={isEdit || isSubmitting}
                            value={code}
                            onChange={(e) => setCode(e.target.value.toUpperCase())}
                            placeholder={isJob ? 'e.g. HRS' : 'e.g. HRD'}
                            style={{
                                width: '100%',
                                padding: '9px 12px',
                                borderRadius: '8px',
                                border: '1px solid #CBD5E1',
                                background: isEdit ? '#F1F5F9' : '#FFFFFF',
                                color: '#0F172A',
                                fontFamily: 'inherit',
                                fontSize: '0.85rem',
                                boxSizing: 'border-box',
                            }}
                        />
                    </div>

                    <div>
                        <label
                            style={{
                                display: 'block',
                                fontSize: '0.78rem',
                                fontWeight: 700,
                                color: '#334155',
                                marginBottom: '6px',
                            }}
                        >
                            {nameLabel}
                        </label>
                        <input
                            type="text"
                            maxLength={50}
                            disabled={isSubmitting}
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            placeholder={isJob ? 'e.g. HR Specialist' : 'e.g. Human Resource'}
                            style={{
                                width: '100%',
                                padding: '9px 12px',
                                borderRadius: '8px',
                                border: '1px solid #CBD5E1',
                                background: '#FFFFFF',
                                color: '#0F172A',
                                fontFamily: 'inherit',
                                fontSize: '0.85rem',
                                boxSizing: 'border-box',
                            }}
                        />
                    </div>

                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'flex-end',
                            gap: '10px',
                            marginTop: '6px',
                        }}
                    >
                        <button
                            type="button"
                            onClick={onClose}
                            disabled={isSubmitting}
                            style={{
                                padding: '8px 14px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                background: '#FFFFFF',
                                color: '#475569',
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
                                padding: '8px 16px',
                                borderRadius: '8px',
                                border: 'none',
                                background: '#312E81',
                                color: '#FFFFFF',
                                fontFamily: 'inherit',
                                fontSize: '0.82rem',
                                fontWeight: 700,
                                cursor: 'pointer',
                                opacity: isSubmitting ? 0.65 : 1,
                            }}
                        >
                            {isSubmitting ? 'Saving...' : 'Save'}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
}
