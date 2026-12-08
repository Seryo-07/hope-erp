import React, { useState } from 'react';

const SignInBoxIcon = () => (
    <svg
        width="18"
        height="18"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#3730A3"
        strokeWidth="2.1"
        strokeLinecap="round"
        strokeLinejoin="round"
    >
        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
        <polyline points="10 17 15 12 10 7" />
        <line x1="15" y1="12" x2="3" y2="12" />
    </svg>
);

const EyeIcon = ({ visible }) => (
    <svg
        width="20"
        height="20"
        viewBox="0 0 24 24"
        fill="none"
        stroke="#64748B"
        strokeWidth="2"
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

const GoogleColorIcon = () => (
    <svg width="18" height="18" viewBox="0 0 24 24" style={{ flexShrink: 0 }}>
        <path
            fill="#4285F4"
            d="M23.49 12.27c0-.79-.07-1.54-.19-2.27H12v4.51h6.47c-.29 1.48-1.14 2.73-2.4 3.58v3h3.86c2.26-2.09 3.56-5.17 3.56-8.82z"
        />
        <path
            fill="#34A853"
            d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.86-3c-1.08.72-2.45 1.16-4.07 1.16-3.13 0-5.78-2.11-6.73-4.96H1.29v3.1C3.26 21.3 7.31 24 12 24z"
        />
        <path
            fill="#FBBC05"
            d="M5.27 14.29c-.24-.72-.38-1.49-.38-2.29s.14-1.57.38-2.29V6.61H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.39l3.98-3.1z"
        />
        <path
            fill="#EA4335"
            d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.61l3.98 3.1c.95-2.85 3.6-4.96 6.73-4.96z"
        />
    </svg>
);

export function SignIn({ onNavigate, onLogin }) {
    const [email, setEmail] = useState('');
    const [password, setPassword] = useState('');
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const handleSubmit = (e) => {
        e.preventDefault();
        if (onLogin) {
            onLogin({ email, password, rememberMe });
        } else if (onNavigate) {
            const normalized = email.trim().toLowerCase();
            if (normalized.includes('superadmin') || normalized.includes('ceo')) {
                onNavigate('superadmin-dashboard');
            } else if (normalized.includes('admin') || normalized.includes('manager')) {
                onNavigate('admin-dashboard');
            } else {
                onNavigate('user-dashboard');
            }
        }
    };

    return (
        <div
            style={{
                width: '100%',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '48px 20px 40px',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                boxSizing: 'border-box',
            }}
        >
            <div
                style={{
                    width: '100%',
                    maxWidth: '500px',
                    background: '#FFFFFF',
                    borderRadius: '14px',
                    padding: '40px 40px 36px',
                    boxShadow: '0 2px 12px rgba(15, 23, 42, 0.025)',
                    border: '1px solid #F8FAFC',
                    boxSizing: 'border-box',
                }}
            >
                <button
                    type="button"
                    onClick={() => onNavigate?.('landing')}
                    title="Back to landing page"
                    aria-label="Back to landing page"
                    style={{
                        width: '36px',
                        height: '36px',
                        borderRadius: '8px',
                        background: '#EEF2FF',
                        border: '1px solid #E0E7FF',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '18px',
                        padding: 0,
                        cursor: 'pointer',
                    }}
                >
                    <SignInBoxIcon />
                </button>

                <h1
                    style={{
                        fontSize: '1.85rem',
                        fontWeight: 800,
                        color: '#0F172A',
                        margin: '0 0 22px 0',
                        letterSpacing: '-0.4px',
                        lineHeight: 1.25,
                    }}
                >
                    Sign in to HOPE ERP
                </h1>

                <div
                    style={{
                        background: '#F8FAFC',
                        borderRadius: '9px',
                        padding: '16px 18px',
                        marginBottom: '24px',
                        fontSize: '0.86rem',
                        lineHeight: 1.65,
                        color: '#EAB308',
                    }}
                >
                    <div style={{ fontWeight: 700, marginBottom: '4px' }}>
                        Demo accounts (any password works):
                    </div>
                    <div style={{ whiteSpace: 'nowrap' }}>
                        superadmin@hope.com/ceo@hope.com &rarr; Superadmin
                    </div>
                    <div style={{ whiteSpace: 'nowrap' }}>
                        admin@hope.com/manager@hope.com &rarr; Admin
                    </div>
                    <div>
                        Or register a new account (starts as User)
                    </div>
                </div>

                <form onSubmit={handleSubmit}>
                    <div style={{ marginBottom: '18px' }}>
                        <label
                            htmlFor="signin-email"
                            style={{
                                display: 'block',
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                color: '#334155',
                                marginBottom: '8px',
                            }}
                        >
                            Email
                        </label>
                        <input
                            id="signin-email"
                            type="email"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            placeholder="you@company.com"
                            style={{
                                width: '100%',
                                height: '48px',
                                padding: '0 16px',
                                borderRadius: '8px',
                                border: '1px solid #E2E8F0',
                                fontSize: '0.95rem',
                                color: '#0F172A',
                                background: '#FFFFFF',
                                boxSizing: 'border-box',
                                outline: 'none',
                            }}
                        />
                    </div>

                    <div style={{ marginBottom: '18px' }}>
                        <label
                            htmlFor="signin-password"
                            style={{
                                display: 'block',
                                fontSize: '0.9rem',
                                fontWeight: 600,
                                color: '#334155',
                                marginBottom: '8px',
                            }}
                        >
                            Password
                        </label>
                        <div style={{ position: 'relative', display: 'flex', alignItems: 'center' }}>
                            <input
                                id="signin-password"
                                type={showPassword ? 'text' : 'password'}
                                value={password}
                                onChange={(e) => setPassword(e.target.value)}
                                placeholder="Enter a password"
                                style={{
                                    width: '100%',
                                    height: '48px',
                                    padding: '0 46px 0 16px',
                                    borderRadius: '8px',
                                    border: '1px solid #E2E8F0',
                                    fontSize: '0.95rem',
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
                                    right: '14px',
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

                    <div
                        style={{
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            marginBottom: '22px',
                            fontSize: '0.88rem',
                        }}
                    >
                        <label
                            style={{
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '8px',
                                color: '#64748B',
                                cursor: 'pointer',
                                userSelect: 'none',
                            }}
                        >
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                style={{
                                    width: '16px',
                                    height: '16px',
                                    borderRadius: '3px',
                                    border: '1px solid #CBD5E1',
                                    cursor: 'pointer',
                                    margin: 0,
                                }}
                            />
                            <span>Remember Me</span>
                        </label>

                        <button
                            type="button"
                            onClick={() => onNavigate?.('forgot-password')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                color: '#3730A3',
                                fontWeight: 600,
                                fontSize: '0.88rem',
                                cursor: 'pointer',
                            }}
                        >
                            Forgot Password?
                        </button>
                    </div>

                    <button
                        type="submit"
                        style={{
                            width: '100%',
                            height: '50px',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#312E81',
                            color: '#FFFFFF',
                            fontWeight: 700,
                            fontSize: '0.98rem',
                            cursor: 'pointer',
                            boxSizing: 'border-box',
                        }}
                    >
                        Sign in
                    </button>
                </form>

                <div
                    style={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        margin: '22px 0 18px',
                        color: '#64748B',
                        fontSize: '0.85rem',
                    }}
                >
                    <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
                    <span>or continue with</span>
                    <div style={{ flex: 1, height: '1px', background: '#E2E8F0' }} />
                </div>

                <button
                    type="button"
                    onClick={() => onNavigate?.('google-auth')}
                    style={{
                        width: '100%',
                        height: '48px',
                        borderRadius: '8px',
                        border: '1px solid #CBD5E1',
                        background: '#FFFFFF',
                        color: '#1E293B',
                        fontWeight: 700,
                        fontSize: '0.94rem',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        cursor: 'pointer',
                        boxSizing: 'border-box',
                    }}
                >
                    <GoogleColorIcon />
                    <span>Sign in Google</span>
                </button>
            </div>

            <div
                style={{
                    marginTop: '24px',
                    fontSize: '0.88rem',
                    color: '#64748B',
                    textAlign: 'center',
                }}
            >
                <span>New to HOPE ERP? </span>
                <button
                    type="button"
                    onClick={() => onNavigate?.('register')}
                    style={{
                        background: 'none',
                        border: 'none',
                        padding: 0,
                        color: '#3730A3',
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        cursor: 'pointer',
                    }}
                >
                    Register
                </button>
            </div>
        </div>
    );
}

export default SignIn;
