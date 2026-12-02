import React, { useState } from 'react';

export default function SignInPage({ onNavigate, setCurrentUser }) {
    const [loginEmail, setLoginEmail] = useState('');
    const [loginPassword, setLoginPassword] = useState('');
    const [loginError, setLoginError] = useState('');
    const [loginLoading, setLoginLoading] = useState(false);
    const [showPassword, setShowPassword] = useState(false);
    const [rememberMe, setRememberMe] = useState(false);

    const fillDemoAccount = (email) => {
        setLoginEmail(email);
        setLoginPassword('password123');
        setLoginError('');
    };

    const handleLoginSubmit = async (e) => {
        e.preventDefault();
        setLoginError('');

        if (!loginEmail || !loginPassword) {
            return setLoginError('Please enter both email and password.');
        }

        const emailLower = loginEmail.toLowerCase().trim();
        const demoAccounts = ['superadmin@hope.com', 'ceo@hope.com', 'admin@hope.com', 'manager@hope.com'];

        // 1. DEMO LOGIN BYPASS LOGIC
        if (demoAccounts.includes(emailLower)) {
            const isSuperadmin = emailLower.includes('superadmin') || emailLower.includes('ceo');

            if (setCurrentUser) {
                setCurrentUser({
                    full_name: isSuperadmin ? 'Jose Marie' : 'Maria Clara',
                    role: isSuperadmin ? 'Superadmin' : 'Admin',
                    email: loginEmail
                });
            }

            onNavigate('dashboard');
            return;
        }

        // 2. BACKEND API LOGIN
        try {
            setLoginLoading(true);
            const response = await fetch('http://localhost:5000/api/auth/login', {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: loginEmail, password: loginPassword }),
            });

            const text = await response.text();
            let data = {};
            try {
                data = text ? JSON.parse(text) : {};
            } catch (err) {
                throw new Error('Server returned an invalid response format.');
            }

            if (!response.ok || !data.session) {
                throw new Error(data.error || data.message || 'Invalid email or password.');
            }

            if (setCurrentUser) {
                const userRole = data.user?.role || 'Admin';
                setCurrentUser({
                    full_name: data.user?.full_name || (userRole === 'Superadmin' ? 'Jose Marie' : 'Maria Clara'),
                    role: userRole,
                    email: data.user?.email || loginEmail
                });
            }

            onNavigate('dashboard');
        } catch (err) {
            setLoginError(err.message || 'Login failed.');
        } finally {
            setLoginLoading(false);
        }
    };

    return (
        <main
            style={{
                flex: 1,
                minHeight: '100vh',
                display: 'flex',
                flexDirection: 'column',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '44px 24px',
                backgroundColor: '#F8FAFC',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                boxSizing: 'border-box'
            }}
        >
            <div
                style={{
                    background: '#FFFFFF',
                    borderRadius: '16px',
                    padding: '38px 42px',
                    maxWidth: '480px',
                    width: '100%',
                    boxShadow: '0 10px 28px -6px rgba(15, 23, 42, 0.05)',
                    border: '1px solid #E2E8F0',
                    boxSizing: 'border-box'
                }}
            >
                {/* Header Icon Badge (Click to return to Landing Page) */}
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
                        width: '38px',
                        height: '38px',
                        background: '#EEF2FF',
                        borderRadius: '8px',
                        display: 'inline-flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        marginBottom: '18px',
                        cursor: 'pointer',
                        transition: 'background-color 0.15s ease'
                    }}
                >
                    <svg
                        width="18"
                        height="18"
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="#4338CA"
                        strokeWidth="2.2"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    >
                        <path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4" />
                        <polyline points="10 17 15 12 10 7" />
                        <line x1="15" y1="12" x2="3" y2="12" />
                    </svg>
                </div>

                {/* Page Heading */}
                <h2
                    style={{
                        fontSize: '1.75rem',
                        fontWeight: 800,
                        color: '#0F172A',
                        margin: '0 0 20px 0',
                        letterSpacing: '-0.025em',
                        lineHeight: 1.2
                    }}
                >
                    Sign in to HOPE ERP
                </h2>

                {/* Demo Accounts Box */}
                <div
                    style={{
                        background: '#F4F7FA',
                        borderRadius: '10px',
                        padding: '14px 16px',
                        marginBottom: '22px',
                        fontSize: '0.82rem',
                        lineHeight: 1.6,
                        color: '#EAB308'
                    }}
                >
                    <div style={{ fontWeight: 700, marginBottom: '3px' }}>
                        Demo accounts (any password works):
                    </div>
                    <div
                        style={{ cursor: 'pointer' }}
                        onClick={() => fillDemoAccount('superadmin@hope.com')}
                        title="Click to fill Superadmin demo credentials"
                    >
                        superadmin@hope.com/ceo@hope.com &rarr; Superadmin
                    </div>
                    <div
                        style={{ cursor: 'pointer' }}
                        onClick={() => fillDemoAccount('admin@hope.com')}
                        title="Click to fill Admin demo credentials"
                    >
                        admin@hope.com/manager@hope.com &rarr; Admin
                    </div>
                    <div>
                        Or register a new account (starts as User)
                    </div>
                </div>

                {/* Error Message */}
                {loginError && (
                    <div
                        role="alert"
                        style={{
                            color: '#DC2626',
                            backgroundColor: '#FEF2F2',
                            border: '1px solid #FECACA',
                            padding: '11px 14px',
                            borderRadius: '8px',
                            fontSize: '0.85rem',
                            marginBottom: '18px'
                        }}
                    >
                        {loginError}
                    </div>
                )}

                {/* Login Form */}
                <form
                    onSubmit={handleLoginSubmit}
                    style={{ display: 'flex', flexDirection: 'column', gap: '18px' }}
                >
                    <div>
                        <label
                            htmlFor="login-email"
                            style={{
                                display: 'block',
                                color: '#334155',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                marginBottom: '7px'
                            }}
                        >
                            Email
                        </label>
                        <input
                            id="login-email"
                            type="email"
                            value={loginEmail}
                            onChange={(e) => setLoginEmail(e.target.value)}
                            style={{
                                width: '100%',
                                height: '42px',
                                padding: '0 14px',
                                borderRadius: '8px',
                                border: '1px solid #CBD5E1',
                                outline: 'none',
                                fontSize: '0.92rem',
                                color: '#0F172A',
                                backgroundColor: '#FFFFFF',
                                boxSizing: 'border-box'
                            }}
                            required
                        />
                    </div>

                    <div>
                        <label
                            htmlFor="login-password"
                            style={{
                                display: 'block',
                                color: '#334155',
                                fontSize: '0.85rem',
                                fontWeight: 600,
                                marginBottom: '7px'
                            }}
                        >
                            Password
                        </label>
                        <div style={{ position: 'relative' }}>
                            <input
                                id="login-password"
                                type={showPassword ? 'text' : 'password'}
                                value={loginPassword}
                                onChange={(e) => setLoginPassword(e.target.value)}
                                placeholder="Create a password"
                                style={{
                                    width: '100%',
                                    height: '42px',
                                    padding: '0 42px 0 14px',
                                    borderRadius: '8px',
                                    border: '1px solid #CBD5E1',
                                    outline: 'none',
                                    fontSize: '0.92rem',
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
                                    right: '12px',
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
                                    width="18"
                                    height="18"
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
                    </div>

                    {/* Remember Me & Forgot Password */}
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            fontSize: '0.84rem',
                            marginTop: '2px'
                        }}
                    >
                        <label
                            style={{
                                color: '#475569',
                                display: 'inline-flex',
                                alignItems: 'center',
                                gap: '7px',
                                cursor: 'pointer',
                                userSelect: 'none'
                            }}
                        >
                            <span>Remember Me</span>
                            <input
                                type="checkbox"
                                checked={rememberMe}
                                onChange={(e) => setRememberMe(e.target.checked)}
                                style={{
                                    width: '15px',
                                    height: '15px',
                                    margin: 0,
                                    borderRadius: '3px',
                                    border: '1px solid #CBD5E1',
                                    accentColor: '#312E81',
                                    cursor: 'pointer'
                                }}
                            />
                        </label>

                        <button
                            type="button"
                            onClick={() => onNavigate && onNavigate('forgot-password')}
                            style={{
                                background: 'none',
                                border: 'none',
                                padding: 0,
                                color: '#4F46E5',
                                fontWeight: 600,
                                fontSize: '0.84rem',
                                cursor: 'pointer'
                            }}
                        >
                            Forgot Password?
                        </button>
                    </div>

                    {/* Primary Submit Button */}
                    <button
                        type="submit"
                        disabled={loginLoading}
                        style={{
                            width: '100%',
                            height: '42px',
                            borderRadius: '8px',
                            background: '#2E2A72',
                            color: '#FFFFFF',
                            border: 'none',
                            fontWeight: 600,
                            fontSize: '0.9rem',
                            cursor: loginLoading ? 'not-allowed' : 'pointer',
                            opacity: loginLoading ? 0.75 : 1,
                            marginTop: '4px'
                        }}
                    >
                        {loginLoading ? 'Signing in...' : 'Sign in'}
                    </button>
                </form>

                {/* Divider */}
                <div
                    style={{
                        margin: '22px 0',
                        textAlign: 'center',
                        position: 'relative',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center'
                    }}
                >
                    <hr
                        style={{
                            width: '100%',
                            border: 'none',
                            borderTop: '1px solid #E2E8F0',
                            margin: 0
                        }}
                    />
                    <span
                        style={{
                            position: 'absolute',
                            background: '#FFFFFF',
                            padding: '0 12px',
                            color: '#64748B',
                            fontSize: '0.8rem'
                        }}
                    >
                        or continue with
                    </span>
                </div>

                {/* Google Sign-In Button */}
                <button
                    type="button"
                    style={{
                        width: '100%',
                        height: '42px',
                        borderRadius: '8px',
                        background: '#FFFFFF',
                        border: '1px solid #CBD5E1',
                        color: '#1E293B',
                        fontWeight: 600,
                        fontSize: '0.88rem',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        gap: '10px',
                        cursor: 'pointer'
                    }}
                >
                    <svg width="17" height="17" viewBox="0 0 24 24">
                        <path
                            fill="#4285F4"
                            d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                        />
                        <path
                            fill="#34A853"
                            d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                        />
                        <path
                            fill="#FBBC05"
                            d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                        />
                        <path
                            fill="#EA4335"
                            d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                        />
                    </svg>
                    <span>Sign in Google</span>
                </button>
            </div>

            {/* Bottom Registration Link */}
            <div
                style={{
                    marginTop: '20px',
                    fontSize: '0.86rem',
                    color: '#64748B',
                    textAlign: 'center'
                }}
            >
                New to HOPE ERP?{' '}
                <button
                    type="button"
                    onClick={() => onNavigate && onNavigate('register')}
                    style={{
                        background: 'none',
                        border: 'none',
                        color: '#4F46E5',
                        fontWeight: 600,
                        fontSize: '0.86rem',
                        cursor: 'pointer',
                        padding: 0
                    }}
                >
                    Register
                </button>
            </div>
        </main>
    );
}