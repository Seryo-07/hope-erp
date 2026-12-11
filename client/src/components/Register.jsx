import React, { useState } from 'react';

const UserPlusBadgeIcon = () => (
    <svg
        width="17"
        height="17"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#4338CA"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
        <circle cx="8.5" cy="7" r="4" />
        <line x1="20" y1="8" x2="20" y2="14" />
        <line x1="23" y1="11" x2="17" y2="11" />
    </svg>
);

const InfoCircleIcon = () => (
    <svg
        width="16"
        height="16"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#64748B"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0, marginTop: '1px' }}
    >
        <circle cx="12" cy="12" r="10" />
        <line x1="12" y1="16" x2="12" y2="12" />
        <line x1="12" y1="8" x2="12.01" y2="8" />
    </svg>
);

const EyeIcon = ({ visible }) => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#64748B"
        strokeWidth="1.9"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        {visible ? (
            <>
                <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                <circle cx="12" cy="12" r="3" />
            </>
        ) : (
            <>
                <path d="M17.94 17.94A10.94 10.94 0 0 1 12 20c-7 0-11-8-11-8a21.77 21.77 0 0 1 5.06-5.94" />
                <path d="M9.9 4.24A9.12 9.12 0 0 1 12 4c7 0 11 8 11 8a21.85 21.85 0 0 1-2.16 3.19" />
                <line x1="1" y1="1" x2="23" y2="23" />
            </>
        )}
    </svg>
);

export function Register({ onNavigate, onRegister }) {
    const [firstName, setFirstName] = useState('');
    const [lastName, setLastName] = useState('');
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [loading, setLoading] = useState(false);
    const [errorMessage, setErrorMessage] = useState('');
    const [submittedMessage, setSubmittedMessage] = useState('');

    const handleSubmit = async (e) => {
        e.preventDefault();
        setErrorMessage('');
        setSubmittedMessage('');

        const trimmedFirstName = firstName.trim();
        const trimmedLastName = lastName.trim();
        const trimmedName = [trimmedFirstName, trimmedLastName].filter(Boolean).join(' ').trim();
        const trimmedEmail = email.trim();

        if (!trimmedFirstName || !trimmedLastName) {
            setErrorMessage('First name and last name are required.');
            return;
        }

        if (!trimmedEmail || !password) {
            setErrorMessage('Email and password are required.');
            return;
        }

        if (password !== confirmPassword) {
            setErrorMessage('Passwords do not match.');
            return;
        }

        try {
            setLoading(true);

            if (onRegister) {
                await onRegister({
                    fullName: trimmedName,
                    full_name: trimmedName,
                    email: trimmedEmail,
                    password,
                });
                const regResult = typeof arguments !== "undefined" ? null : null;
                const registeredUser = {
                    full_name: trimmedName || trimmedEmail.split('@')[0],
                    name: trimmedName || trimmedEmail.split('@')[0],
                    email: trimmedEmail,
                    role: 'User',
                };
            try {
                localStorage.setItem('hope_user', JSON.stringify(registeredUser));
            } catch {
                // Ignore storage write error
            }
            setSubmittedMessage('Registration submitted. Pending Administrator approval before sign-in.');
                return;
            }

            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: trimmedName,
                    email: trimmedEmail,
                    password,
                }),
            });

            const rawText = await response.text();
            let data = {};

            if (rawText) {
                try {
                    data = JSON.parse(rawText);
                } catch {
                    throw new Error('Server returned an invalid response format.');
                }
            }

            if (!response.ok) {
                throw new Error(
                    data.error ||
                    data.message ||
                    `Registration failed with status ${response.status}.`
                );
            }

            setSubmittedMessage(
                data.message ||
                'Registration submitted. Pending Administrator approval before sign-in.'
            );
        } catch (err) {
            if (err instanceof TypeError) {
                setErrorMessage('Unable to reach the server. Please check your connection and try again.');
            } else {
                setErrorMessage(err?.message || 'An unexpected error occurred during registration.');
            }
        } finally {
            setLoading(false);
        }
    };

    return (
        <div
            style={{
                width: '100%',
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '36px 20px 32px',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                boxSizing: 'border-box',
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '460px',
                    background: '#FFFFFF',
                    borderRadius: '14px',
                    padding: '36px 36px 32px',
                    boxShadow: '0 6px 24px rgba(15, 23, 42, 0.04)',
                    border: '1px solid #F1F5F9',
                    boxSizing: 'border-box',
                }}
            >
                <div
                    style={{
                        width: '32px',
                        height: '32px',
                        borderRadius: '7px',
                        background: '#EEF2FF',
                        border: '1px solid #E0E7FF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '16px',
                    }}
                >
                    <UserPlusBadgeIcon />
                </div>

                <h1
                    style={{
                        fontSize: '1.65rem',
                        fontWeight: 800,
                        color: '#0F172A',
                        margin: '0 0 6px 0',
                        letterSpacing: '-0.4px',
                        lineHeight: 1.25,
                    }}
                >
                    Create your account
                </h1>

                <p
                    style={{
                        fontSize: '0.86rem',
                        color: '#64748B',
                        margin: '0 0 20px 0',
                        lineHeight: 1.5,
                    }}
                >
                    Register for access to your HOPE ERP workspace.
                </p>

                <div
                    style={{
                        width: '100%',
                        background: '#F1F5F9',
                        borderRadius: '8px',
                        padding: '12px 14px',
                        marginBottom: '20px',
                        fontSize: '0.8rem',
                        lineHeight: 1.5,
                        color: '#475569',
                        display: 'flex',
                        flexDirection: 'row',
                        alignItems: 'flex-start',
                        gap: '10px',
                        boxSizing: 'border-box',
                    }}
                >
                    <InfoCircleIcon />
                    <span style={{ display: 'block', flex: 1 }}>
                        New registrations require Administrator approval before sign-in.
                    </span>
                </div>

                <form onSubmit={handleSubmit} style={{ width: '100%', display: 'block' }}>
                    <div
                        style={{
                            width: '100%',
                            marginBottom: '16px',
                            display: 'grid',
                            gridTemplateColumns: '1fr 1fr',
                            gap: '12px',
                        }}
                    >
                        <div style={{ width: '100%' }}>
                            <label
                                htmlFor="register-firstname"
                                style={{
                                    display: 'block',
                                    fontSize: '0.84rem',
                                    fontWeight: 600,
                                    color: '#334155',
                                    marginBottom: '7px',
                                }}
                            >
                                First Name
                            </label>
                            <input
                                id="register-firstname"
                                type="text"
                                value={firstName}
                                onChange={(e) => {
                                    setFirstName(e.target.value);
                                    if (errorMessage) setErrorMessage('');
                                }}
                                placeholder="Enter your first name"
                                required
                                style={{
                                    width: '100%',
                                    height: '44px',
                                    padding: '0 14px',
                                    borderRadius: '8px',
                                    border: '1px solid #CBD5E1',
                                    fontSize: '0.9rem',
                                    color: '#0F172A',
                                    background: '#FFFFFF',
                                    boxSizing: 'border-box',
                                    outline: 'none',
                                }}
                            />
                        </div>
                        <div style={{ width: '100%' }}>
                            <label
                                htmlFor="register-lastname"
                                style={{
                                    display: 'block',
                                    fontSize: '0.84rem',
                                    fontWeight: 600,
                                    color: '#334155',
                                    marginBottom: '7px',
                                }}
                            >
                                Last Name
                            </label>
                            <input
                                id="register-lastname"
                                type="text"
                                value={lastName}
                                onChange={(e) => {
                                    setLastName(e.target.value);
                                    if (errorMessage) setErrorMessage('');
                                }}
                                placeholder="Enter your last name"
                                required
                                style={{
                                    width: '100%',
                                    height: '44px',
                                    padding: '0 14px',
                                    borderRadius: '8px',
                                    border: '1px solid #CBD5E1',
                                    fontSize: '0.9rem',
                                    color: '#0F172A',
                                    background: '#FFFFFF',
                                    boxSizing: 'border-box',
                                    outline: 'none',
                                }}
                            />
                        </div>
                    </div>

                    <div style={{ width: '100%', marginBottom: '16px' }}>
                        <label
                            htmlFor="register-email"
                            style={{
                                display: 'block',
                                fontSize: '0.84rem',
                                fontWeight: 600,
                                color: '#334155',
                                marginBottom: '7px',
                            }}
                        >
                            Email
                        </label>
                        <input
                            id="register-email"
                            type="email"
                            value={email}
                            onChange={(e) => {
                                setEmail(e.target.value);
                                if (errorMessage) setErrorMessage('');
                            }}
                            placeholder="your@email.com"
                            required
                            style={{
                                width: '100%',
                                height: '44px',
                                padding: '0 14px',
                                borderRadius: '8px',
                                border: '1px solid #CBD5E1',
                                fontSize: '0.9rem',
                                color: '#0F172A',
                                background: '#FFFFFF',
                                boxSizing: 'border-box',
                                outline: 'none',
                            }}
                        />
                    </div>

                    <div style={{ width: '100%', marginBottom: '16px' }}>
                        <label
                            htmlFor="register-password"
                            style={{
                                display: 'block',
                                fontSize: '0.84rem',
                                fontWeight: 600,
                                color: '#334155',
                                marginBottom: '7px',
                            }}
                        >
                            Password
                        </label>
                        <div
                            style={{
                                position: 'relative',
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <input
                                id="register-password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => {
                                    setPassword(e.target.value);
                                    if (errorMessage) setErrorMessage('');
                                }}
                                placeholder="Create a password"
                                required
                                style={{
                                    width: '100%',
                                    height: '44px',
                                    padding: '0 42px 0 14px',
                                    borderRadius: '8px',
                                    border: '1px solid #CBD5E1',
                                    fontSize: '0.9rem',
                                    color: '#0F172A',
                                    background: '#FFFFFF',
                                    boxSizing: 'border-box',
                                    outline: 'none',
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                style={{
                                    position: 'absolute',
                                    right: '12px',
                                    background: 'none',
                                    border: 'none',
                                    padding: '4px',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <EyeIcon visible={showPassword} />
                            </button>
                        </div>
                        <div
                            style={{
                                fontSize: '0.74rem',
                                color: '#94A3B8',
                                marginTop: '6px',
                            }}
                        >
                            Use at least 8 characters, including a letter and a number.
                        </div>
                    </div>

                    <div style={{ width: '100%', marginBottom: '22px' }}>
                        <label
                            htmlFor="register-confirm-password"
                            style={{
                                display: 'block',
                                fontSize: '0.84rem',
                                fontWeight: 600,
                                color: '#334155',
                                marginBottom: '7px',
                            }}
                        >
                            Confirm Password
                        </label>
                        <div
                            style={{
                                position: 'relative',
                                width: '100%',
                                display: 'flex',
                                alignItems: 'center',
                            }}
                        >
                            <input
                                id="register-confirm-password"
                                type={showPassword ? 'text' : 'password'}
                                value={confirmPassword}
                                onChange={(e) => {
                                    setConfirmPassword(e.target.value);
                                    if (errorMessage) setErrorMessage('');
                                }}
                                placeholder="Re-enter password"
                                required
                                style={{
                                    width: '100%',
                                    height: '44px',
                                    padding: '0 42px 0 14px',
                                    borderRadius: '8px',
                                    border: '1px solid #CBD5E1',
                                    fontSize: '0.9rem',
                                    color: '#0F172A',
                                    background: '#FFFFFF',
                                    boxSizing: 'border-box',
                                    outline: 'none',
                                }}
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword((prev) => !prev)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                style={{
                                    position: 'absolute',
                                    right: '12px',
                                    background: 'none',
                                    border: 'none',
                                    padding: '4px',
                                    cursor: 'pointer',
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                }}
                            >
                                <EyeIcon visible={showPassword} />
                            </button>
                        </div>
                    </div>

                    {errorMessage && (
                        <div
                            style={{
                                marginBottom: '14px',
                                fontSize: '0.82rem',
                                color: '#DC2626',
                                fontWeight: 600,
                            }}
                        >
                            {errorMessage}
                        </div>
                    )}

                    {submittedMessage && (
                        <div
                            style={{
                                marginBottom: '14px',
                                fontSize: '0.82rem',
                                color: '#1E40AF',
                                background: '#EFF6FF',
                                padding: '10px 12px',
                                borderRadius: '7px',
                            }}
                        >
                            {submittedMessage}
                        </div>
                    )}

                    <button
                        type="submit"
                        disabled={loading}
                        style={{
                            width: '100%',
                            height: '46px',
                            borderRadius: '8px',
                            border: 'none',
                            background: loading ? '#4338CA' : '#312E81',
                            color: '#FFFFFF',
                            fontWeight: 700,
                            fontSize: '0.92rem',
                            cursor: loading ? 'not-allowed' : 'pointer',
                            opacity: loading ? 0.85 : 1,
                            boxSizing: 'border-box',
                            display: 'block',
                        }}
                    >
                        {loading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>
            </div>

            <div
                style={{
                    marginTop: '22px',
                    fontSize: '0.85rem',
                    color: '#64748B',
                    textAlign: 'center',
                }}
            >
                <span>Already have an account? </span>
                <button
                    type="button"
                    onClick={() => onNavigate?.('login')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: '#3730A3',
                        fontWeight: 700,
                        fontSize: '0.85rem',
                        cursor: 'pointer',
                    }}
                >
                    Sign in
                </button>
            </div>
        </div>
    );
}

export default Register;