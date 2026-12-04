export function ConfirmActionModal({
                                       isOpen,
                                       title,
                                       message,
                                       confirmLabel = 'Confirm',
                                       cancelLabel = 'Cancel',
                                       variant = 'danger',
                                       isSubmitting = false,
                                       isProcessing = false,
                                       errorMessage = '',
                                       onConfirm,
                                       onClose,
                                   }) {
    if (!isOpen) return null;

    const isDanger = variant === 'danger';
    const busy = Boolean(isSubmitting || isProcessing);

    return (
        <div
            onClick={onClose}
            style={{
                position: 'fixed',
                inset: 0,
                background: 'rgba(15, 23, 42, 0.55)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '16px',
                zIndex: 1000,
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <div
                onClick={(e) => e.stopPropagation()}
                style={{
                    width: '100%',
                    maxWidth: '420px',
                    background: '#FFFFFF',
                    borderRadius: '14px',
                    padding: '24px',
                    boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.15)',
                    border: '1px solid #E2E8F0',
                    boxSizing: 'border-box',
                }}
            >
                <div
                    style={{
                        width: '40px',
                        height: '40px',
                        borderRadius: '10px',
                        background: isDanger ? '#FEF2F2' : '#F0FDF4',
                        color: isDanger ? '#B91C1C' : '#15803D',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '14px',
                    }}
                >
                    {isDanger ? (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="3 6 5 6 21 6" />
                            <path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6" />
                            <path d="M10 11v6" />
                            <path d="M14 11v6" />
                            <path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2" />
                        </svg>
                    ) : (
                        <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
                            <polyline points="1 4 1 10 7 10" />
                            <path d="M3.51 15a9 9 0 1 0 2.13-9.36L1 10" />
                        </svg>
                    )}
                </div>

                <h3 style={{ margin: '0 0 8px 0', fontSize: '1.1rem', fontWeight: 800, color: '#0F172A' }}>
                    {title}
                </h3>
                <p style={{ margin: '0 0 16px 0', fontSize: '0.86rem', color: '#64748B', lineHeight: 1.5 }}>
                    {message}
                </p>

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
                            marginBottom: '18px',
                            lineHeight: 1.4,
                        }}
                    >
                        {errorMessage}
                    </div>
                )}

                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                    <button
                        type="button"
                        onClick={onClose}
                        disabled={busy}
                        style={{
                            padding: '9px 16px',
                            borderRadius: '8px',
                            border: '1px solid #E2E8F0',
                            background: '#FFFFFF',
                            color: '#334155',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                        }}
                    >
                        {cancelLabel}
                    </button>
                    <button
                        type="button"
                        onClick={onConfirm}
                        disabled={busy}
                        style={{
                            padding: '9px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: isDanger ? '#DC2626' : '#16A34A',
                            color: '#FFFFFF',
                            fontSize: '0.82rem',
                            fontWeight: 700,
                            cursor: 'pointer',
                        }}
                    >
                        {busy ? 'Processing...' : confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
}