import React, { useState } from 'react';

export default function Register({ onNavigate }) {
    const [regData, setRegData] = useState({
        full_name: '',
        email: '',
        password: '',
        confirmPassword: '',
    });
    const [regMessage, setRegMessage] = useState('');
    const [regError, setRegError] = useState('');
    const [regLoading, setRegLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);

    const handleRegisterChange = (e) => {
        setRegData({ ...regData, [e.target.name]: e.target.value });
    };

    const handleRegisterSubmit = async (e) => {
        e.preventDefault();
        setRegError('');
        setRegMessage('');

        if (!regData.full_name || !regData.email || !regData.password) {
            return setRegError('All fields are required.');
        }
        if (regData.password !== regData.confirmPassword) {
            return setRegError('Passwords do not match.');
        }

        try {
            setRegLoading(true);
            const response = await fetch('http://localhost:5000/api/auth/register', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    full_name: regData.full_name,
                    email: regData.email,
                    password: regData.password,
                }),
            });

            const text = await response.text();
            let data = {};
            try {
                data = text ? JSON.parse(text) : {};
            } catch (err) {
                throw new Error(`Server returned non-JSON response (${response.status})`);
            }

            if (!response.ok) {
                throw new Error(data.error || data.message || 'Registration failed');
            }

            setRegMessage('Account registered successfully! Redirecting to sign in...');
            setTimeout(() => {
                onNavigate && onNavigate('login');
            }, 1500);
        } catch (err) {
            setRegError(err.message || 'An error occurred during registration.');
        } finally {
            setRegLoading(false);
        }
    };

    return (
        <main
            style={{
                flex: 1,
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '36px 20px',
                backgroundColor: '#F8FAFC',
                boxSizing: 'border-box'
            }}
        >
            <div
                style={{
                    background: '#FFFFFF',
                    borderRadius: '14px',
                    padding: '32px 36px',
                    maxWidth: '440px',
                    width: '100%',
                    boxShadow: '0 8px 24px -4px rgba(15, 23, 42, 0.04)',
                    border: '1px solid #F1F5F9',
                    boxSizing: 'border-box'
                }}
            >
                {/* User Add Header Icon (Clickable to go back to Landing Page) */}
                <div
                    onClick={() => onNavigate && onNavigate('landing')}
                    title="Go back to Home"
                    role="button"
                    tabIndex={0}
                    onKeyDown={(e) => {
                        if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            onNavigate && onNavigate('landing');
                        }
                    }}
                    style={{
                        width: '32px',
                        height: '32px',
                        background: '#EEF2FF',
                        borderRadius: '7px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '16px',
                        cursor: 'pointer'
                    }}
                >
                    <svg
                        width="16"
                        height="16"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#4338CA"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2" />
                        <circle cx="8.5" cy="7" r="4" />
                        <line x1="20" y1="8" x2="20" y2="14" />
                        <line x1="23" y1="11" x2="17" y2="11" />
                    </svg>
                </div>

                {/* Heading & Subtitle */}
                <h2
                    style={{
                        fontSize: '1.55rem',
                        fontWeight: 700,
                        color: '#0F172A',
                        margin: '0 0 6px 0',
                        letterSpacing: '-0.02em',
                        lineHeight: 1.25
                    }}
                >
                    Create your account
                </h2>
                <p
                    style={{
                        color: '#64748B',
                        fontSize: '0.8rem',
                        margin: '0 0 18px 0',
                        lineHeight: 1.4
                    }}
                >
                    Register for access to your HOPE ERP workspace.
                </p>

                {/* Info Box */}
                <div
                    style={{
                        background: '#F4F7FA',
                        borderRadius: '8px',
                        padding: '12px 14px',
                        marginBottom: '20px',
                        display: 'flex',
                        gap: '10px',
                        alignItems: 'flex-start',
                        boxSizing: 'border-box'
                    }}
                >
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
                    <span
                        style={{
                            fontSize: '0.76rem',
                            color: '#475569',
                            lineHeight: 1.45
                        }}
                    >
                        New registrations require Administrator approval before sign-in.
                    </span>
                </div>

                {/* Error & Success Alerts */}
                {regError && (
                    <div
                        role="alert"
                        style={{
                            color: '#DC2626',
                            backgroundColor: '#FEF2F2',
                            border: '1px solid #FECACA',
                            padding: '10px 12px',
                            borderRadius: '8px',
                            fontSize: '0.8rem',
                            marginBottom: '16px'
                        }}
                    >
                        {regError}
                    </div>
                )}
                {regMessage && (
                    <div
                        role="status"
                        style={{
                            color: '#059669',
                            backgroundColor: '#ECFDF5',
                            border: '1px solid #A7F3D0',
                            padding: '10px 12px',
                            borderRadius: '8px',
                            fontSize: '0.8rem',
                            marginBottom: '16px'
                        }}
                    >
                        {regMessage}
                    </div>
                )}

                {/* Registration Form */}
                <form
                    onSubmit={handleRegisterSubmit}
                    style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}
                >
                    <div>
                        <label
                            htmlFor="reg-full-name"
                            style={{
                                display: 'block',
                                color: '#334155',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                marginBottom: '6px'
                            }}
                        >
                            Full Name
                        </label>
                        <input
                            id="reg-full-name"
                            type="text"
                            name="full_name"
                            value={regData.full_name}
                            onChange={handleRegisterChange}
                            placeholder="Enter your full name"
                            style={{
                                width: '100%',
                                height: '38px',
                                padding: '0 12px',
                                borderRadius: '6px',
                                border: '1px solid #CBD5E1',
                                outline: 'none',
                                fontSize: '0.86rem',
                                color: '#0F172A',
                                backgroundColor: '#FFFFFF',
                                boxSizing: 'border-box'
                            }}
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="reg-email"
                            style={{
                                display: 'block',
                                color: '#334155',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                marginBottom: '6px'
                            }}
                        >
                            Email
                        </label>
                        <input
                            id="reg-email"
                            type="email"
                            name="email"
                            value={regData.email}
                            onChange={handleRegisterChange}
                            placeholder="your@email.com"
                            style={{
                                width: '100%',
                                height: '38px',
                                padding: '0 12px',
                                borderRadius: '6px',
                                border: '1px solid #CBD5E1',
                                outline: 'none',
                                fontSize: '0.86rem',
                                color: '#0F172A',
                                backgroundColor: '#FFFFFF',
                                boxSizing: 'border-box'
                            }}
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="reg-password"
                            style={{
                                display: 'block',
                                color: '#334155',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                marginBottom: '6px'
                            }}
                        >
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                id="reg-password"
                                type={showPassword ? 'text' : 'password'}
                                name="password"
                                value={regData.password}
                                onChange={handleRegisterChange}
                                placeholder="Create a password"
                                style={{
                                    width: '100%',
                                    height: '38px',
                                    padding: '0 38px 0 12px',
                                    borderRadius: '6px',
                                    border: '1px solid #CBD5E1',
                                    outline: 'none',
                                    fontSize: '0.86rem',
                                    color: '#0F172A',
                                    backgroundColor: '#FFFFFF',
                                    boxSizing: 'border-box'
                                }}
                                required
                            />
                            <button
                                type="button"
                                onClick={() => setShowPassword(!showPassword)}
                                aria-label={showPassword ? 'Hide password' : 'Show password'}
                                style={{
                                    position: 'absolute',
                                    right: '10px',
                                    top: '50%',
                                    transform: 'translateY(-50%)',
                                    background: 'none',
                                    border: 'none',
                                    padding: 0,
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    cursor: 'pointer'
                                }}
                            >
                                <svg
                                    width="16"
                                    height="16"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="#64748B"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                >
                                    <path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z" />
                                    <circle cx="12" cy="12" r="3" />
                                </svg>
                            </button>
                        </div>
                        <span
                            style={{
                                fontSize: '0.72rem',
                                color: '#94A3B8',
                                marginTop: '5px',
                                display: 'block',
                                lineHeight: 1.35
                            }}
                        >
                            Use at least 8 characters, including a letter and a number.
                        </span>
                    </div>

                    <div>
                        <label
                            htmlFor="reg-confirm-password"
                            style={{
                                display: 'block',
                                color: '#334155',
                                fontSize: '0.8rem',
                                fontWeight: 600,
                                marginBottom: '6px'
                            }}
                        >
                            Confirm Password
                        </label>
                        <input
                            id="reg-confirm-password"
                            type="password"
                            name="confirmPassword"
                            value={regData.confirmPassword}
                            onChange={handleRegisterChange}
                            placeholder="Re-enter password"
                            style={{
                                width: '100%',
                                height: '38px',
                                padding: '0 12px',
                                borderRadius: '6px',
                                border: '1px solid #CBD5E1',
                                outline: 'none',
                                fontSize: '0.86rem',
                                color: '#0F172A',
                                backgroundColor: '#FFFFFF',
                                boxSizing: 'border-box'
                            }}
                            required
                        />
                    </div>

                    <button
                        type="submit"
                        disabled={regLoading}
                        style={{
                            width: '100%',
                            height: '38px',
                            borderRadius: '6px',
                            background: '#2E2A72',
                            color: '#FFFFFF',
                            border: 'none',
                            fontWeight: 600,
                            fontSize: '0.84rem',
                            cursor: regLoading ? 'not-allowed' : 'pointer',
                            opacity: regLoading ? 0.75 : 1,
                            marginTop: '4px'
                        }}
                    >
                        {regLoading ? 'Creating account...' : 'Create account'}
                    </button>
                </form>
            </div>

            {/* Bottom Sign-In Link */}
            <div
                style={{
                    marginTop: '18px',
                    fontSize: '0.8rem',
                    color: '#64748B',
                    textAlign: 'center'
                }}
            >
                Already have an account?{' '}
                <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('login')}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: '#4F46E5',
                        fontWeight: 600,
                        fontSize: '0.8rem',
                        cursor: 'pointer',
                        padding: 0
                    }}
                >
                    Sign in
                </button>
            </div>
        </main>
    );
}