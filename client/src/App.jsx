import React, { useState, useEffect } from 'react';
import UserManagement from './components/UserManagement';
import SuperadminDashboard from './components/SuperAdminDashboard';
import AuditLogViewer from './components/AuditLogViewer';
import AdminDashboard from './components/AdminDashboard';
import SignIn from './components/SignInPage';
import ForgotPassword from './components/ForgotPassword';
import Register from './components/Register';
import ResetPassword from './components/ResetPassword';
import UserDashboard from './components/UserDashboard';
import Customers from './components/Customers';
import HumanResources from './components/HumanResources';
import Products from './components/Products';
import Sales from './components/Sales';
import Reports from './components/Reports';
import ProductPriceHistory from './components/ProductPriceHistory';

const BrandHeader = ({ onNavigate }) => (
    <header
        style={{
            height: '70px',
            borderBottom: '1px solid #E2E8F0',
            background: '#FFFFFF',
            padding: '0 40px',
            display: 'flex',
            alignItems: 'center',
            boxSizing: 'border-box',
        }}
    >
        <div
            onClick={() => onNavigate('landing')}
            style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}
        >
            <div
                style={{
                    width: '30px',
                    height: '30px',
                    background: '#312E81',
                    borderRadius: '6px',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                }}
            >
                <svg
                    width="18"
                    height="18"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="white"
                    strokeWidth="2.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                >
                    <polygon points="12 2 2 7 12 12 22 7 12 2" />
                    <polyline points="2 17 12 22 22 17" />
                    <polyline points="2 12 12 17 22 12" />
                </svg>
            </div>
            <span style={{ fontWeight: 800, fontSize: '1.1rem', color: '#1E1B4B' }}>
                HOPE, Inc. ERP
            </span>
        </div>
    </header>
);

const BrandFooter = ({ onNavigate }) => (
    <footer
        style={{
            padding: '24px 40px',
            borderTop: '1px solid #F1F5F9',
            background: '#FFFFFF',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            fontSize: '0.85rem',
            color: '#94A3B8',
            boxSizing: 'border-box',
        }}
    >
        <div>© 2026 HOPE ERP. All rights reserved.</div>
        <div style={{ display: 'flex', gap: '32px' }}>
            <span onClick={() => onNavigate?.('privacy')} style={{ cursor: 'pointer' }}>
                Privacy policy
            </span>
            <span onClick={() => onNavigate?.('contact')} style={{ cursor: 'pointer' }}>
                Contact support
            </span>
        </div>
    </footer>
);

function parseAuthCallbackParams() {
    const hashRaw = window.location.hash ? window.location.hash.replace(/^#/, '') : '';
    const searchRaw = window.location.search ? window.location.search.replace(/^\?/, '') : '';

    const hashParams = new URLSearchParams(hashRaw);
    const searchParams = new URLSearchParams(searchRaw);

    const accessToken = hashParams.get('access_token') || searchParams.get('access_token') || '';
    const refreshToken = hashParams.get('refresh_token') || searchParams.get('refresh_token') || '';
    const code = searchParams.get('code') || hashParams.get('code') || '';
    const type = hashParams.get('type') || searchParams.get('type') || '';
    const error = hashParams.get('error') || searchParams.get('error') || '';
    const errorCode = hashParams.get('error_code') || searchParams.get('error_code') || '';
    const rawErrorDesc =
        hashParams.get('error_description') || searchParams.get('error_description') || '';
    const errorDescription = rawErrorDesc ? decodeURIComponent(rawErrorDesc.replace(/\+/g, ' ')) : '';

    const isRecoveryCallback = type === 'recovery';
    const hasAuthError = Boolean(error || errorDescription);
    const isSignupConfirmation =
        !isRecoveryCallback &&
        !hasAuthError &&
        (type === 'signup' ||
            type === 'email' ||
            type === 'email_confirmation' ||
            Boolean(accessToken) ||
            Boolean(code));
    const hasAuthCallback = Boolean(
        isRecoveryCallback || isSignupConfirmation || hasAuthError
    );

    return {
        hasAuthCallback,
        isRecoveryCallback,
        isSignupConfirmation,
        access_token: accessToken,
        refresh_token: refreshToken,
        code,
        error,
        error_code: errorCode,
        error_description: errorDescription,
    };
}

export default function App() {
    const [currentView, setCurrentView] = useState(() => {
        try {
            const savedUser = JSON.parse(localStorage.getItem('hope_user') || 'null');
            const savedView = localStorage.getItem('hope_view') || localStorage.getItem('hope_active_view');
            const hasValidSavedSession = Boolean(
                savedUser &&
                typeof savedUser === 'object' &&
                (savedUser.email || savedUser.id) &&
                savedView &&
                savedView !== 'login' &&
                savedView !== 'register' &&
                savedView !== 'forgot-password' &&
                savedView !== 'reset-password'
            );

            const parsed = parseAuthCallbackParams();
            if (parsed.hasAuthCallback) {
                if (parsed.isRecoveryCallback) {
                    return 'reset-password';
                }
                if (hasValidSavedSession) {
                    return savedView;
                }
                return 'login';
            }

            if (hasValidSavedSession) {
                return savedView;
            }
        } catch (_) {}
        return 'landing';
    });
    const [currentUser, setCurrentUser] = useState(() => {
        try {
            const savedUser = JSON.parse(localStorage.getItem('hope_user') || 'null');
            if (savedUser && typeof savedUser === 'object' && (savedUser.email || savedUser.id)) {
                return savedUser;
            }
        } catch (_) {}
        return {
            full_name: 'Jose Marie',
            email: 'superadmin@hope.com',
            role: 'Superadmin',
        };
    });
    const [resetPayload, setResetPayload] = useState({
        access_token: '',
        refresh_token: '',
        code: '',
        error: '',
        error_code: '',
        error_description: '',
    });
    const [selectedPriceHistoryProduct, setSelectedPriceHistoryProduct] = useState(null);

    const refreshUserRights = async (activeUserObj) => {
        if (!activeUserObj?.email) return;
        try {
            const res = await fetch('http://localhost:5000/api/auth/users');
            if (!res.ok) return;
            const list = await res.json();
            if (!Array.isArray(list)) return;
            const matched = list.find(
                (u) =>
                    (activeUserObj.id && u.id === activeUserObj.id) ||
                    ((u.email || '').trim().toLowerCase() === activeUserObj.email.trim().toLowerCase())
            );
            if (matched) {
                setCurrentUser((prev) => {
                    const nextRights = matched.rights || prev.rights || {};
                    const nextFullName = matched.full_name || [matched.first_name, matched.last_name].filter(Boolean).join(' ') || prev.full_name;
                    const updated = {
                        ...prev,
                        id: matched.id ?? prev.id,
                        full_name: nextFullName,
                        role: matched.role || prev.role,
                        rights: nextRights,
                    };
                    try {
                        localStorage.setItem('hope_user', JSON.stringify(updated));
                    } catch (_) {}
                    return updated;
                });
            }
        } catch (_) {
            // Keep existing rights if backend is unreachable
        }
    };

    useEffect(() => {
        try {
            if (currentView) {
                localStorage.setItem('hope_view', currentView);
            }
        } catch (_) {}
    }, [currentView]);

    useEffect(() => {
        const parsed = parseAuthCallbackParams();
        if (!parsed.hasAuthCallback && currentUser?.email && currentView !== 'login' && currentView !== 'landing') {
            refreshUserRights(currentUser);
        }
        const onFocus = () => {
            const pNow = parseAuthCallbackParams();
            if (!pNow.hasAuthCallback && currentUser?.email && currentView !== 'login' && currentView !== 'landing') {
                refreshUserRights(currentUser);
            }
        };
        window.addEventListener('focus', onFocus);
        return () => window.removeEventListener('focus', onFocus);
    }, [currentUser?.email, currentUser?.id, currentView]);

    const handleNavigate = (view, payload) => {
        if (view === 'product-price-history' && payload) {
            setSelectedPriceHistoryProduct(payload);
        }
        setCurrentView(view);
        try {
            if (view) {
                localStorage.setItem('hope_view', view);
            }
        } catch (_) {}
        if (currentUser?.email) {
            refreshUserRights(currentUser);
        }
    };

    const handleLogin = async ({ email }) => {
        const trimmed = (email || '').trim();
        const normalized = trimmed.toLowerCase();
        const lookupEmail = trimmed || 'user@hope.com';

        let role = 'User';
        let fullName = trimmed ? trimmed.split('@')[0] : 'User';
        let userId = null;
        let rights = {};

        if (normalized.includes('superadmin') || normalized.includes('ceo')) {
            role = 'Superadmin';
            fullName = 'Jose Marie';
        } else if (normalized.includes('admin') || normalized.includes('manager')) {
            role = 'Admin';
            fullName = 'Maria Clara';
        } else {
            role = 'User';
            fullName = trimmed ? trimmed.split('@')[0] : 'User';
        }

        try {
            const sessionRaw = JSON.parse(localStorage.getItem('hope_session') || 'null');
            const sessionUser = sessionRaw?.user || sessionRaw?.session?.user || null;
            if (sessionUser) {
                const metaName = String(
                    sessionUser.full_name ||
                    sessionUser.user_metadata?.full_name ||
                    sessionUser.user_metadata?.name ||
                    ''
                ).trim();
                if (metaName) {
                    fullName = metaName;
                }
                userId = userId || sessionUser.id || null;
            }
        } catch (_) {}

        try {
            const res = await fetch('http://localhost:5000/api/auth/users');
            if (res.ok) {
                const users = await res.json();
                const matched = Array.isArray(users)
                    ? users.find((u) => (u.email || '').trim().toLowerCase() === lookupEmail.toLowerCase())
                    : null;
                if (matched) {
                    userId = matched.id ?? null;
                    fullName = matched.full_name || [matched.first_name, matched.last_name].filter(Boolean).join(' ') || fullName;
                    role = matched.role || role;
                    rights = matched.rights || {};
                }
            }
        } catch (_) {
            // Fallback if backend is unreachable
        }

        if (!Object.keys(rights).length) {
            try {
                const savedUser = JSON.parse(localStorage.getItem('hope_user') || 'null');
                if (savedUser && (savedUser.email || '').toLowerCase() === lookupEmail.toLowerCase() && savedUser.rights) {
                    rights = savedUser.rights;
                    userId = userId || savedUser.id || null;
                }
            } catch (_) {}
        }

        const nextUser = {
            id: userId,
            full_name: fullName,
            email: lookupEmail,
            role,
            rights,
        };

        try {
            localStorage.setItem('hope_user', JSON.stringify(nextUser));
        } catch (_) {}

        setCurrentUser(nextUser);
        setCurrentView('dashboard');
    };

    useEffect(() => {
        const syncAuthCallbackFromUrl = () => {
            const parsed = parseAuthCallbackParams();
            if (parsed.hasAuthCallback) {
                setResetPayload({
                    access_token: parsed.access_token,
                    refresh_token: parsed.refresh_token,
                    code: parsed.code,
                    error: parsed.error,
                    error_code: parsed.error_code,
                    error_description: parsed.error_description,
                });

                
                if (parsed.isRecoveryCallback) {
                    setCurrentView('reset-password');
                } else {
                    try {
                        const savedUser = JSON.parse(localStorage.getItem('hope_user') || 'null');
                        const savedView = localStorage.getItem('hope_view') || localStorage.getItem('hope_active_view');
                        if (
                            savedUser &&
                            typeof savedUser === 'object' &&
                            (savedUser.email || savedUser.id) &&
                            savedView &&
                            savedView !== 'login' &&
                            savedView !== 'register' &&
                            savedView !== 'forgot-password' &&
                            savedView !== 'reset-password'
                        ) {
                            setCurrentView(savedView);
                        } else {
                            setCurrentView('login');
                        }
                    } catch (_) {
                        setCurrentView('login');
                    }

                    try {
                        const cleanUrl = `${window.location.pathname}${window.location.search}`;
                        window.history.replaceState(null, '', cleanUrl);
                    } catch (_) {}
                }
            }
        };

        syncAuthCallbackFromUrl();
        window.addEventListener('hashchange', syncAuthCallbackFromUrl);
        window.addEventListener('popstate', syncAuthCallbackFromUrl);
        return () => {
            window.removeEventListener('hashchange', syncAuthCallbackFromUrl);
            window.removeEventListener('popstate', syncAuthCallbackFromUrl);
        };
    }, []);

    if (currentView === 'dashboard') {
        const role = currentUser?.role?.toLowerCase();
        if (role === 'superadmin') {
            return <SuperadminDashboard onNavigate={handleNavigate} user={currentUser} />;
        }
        if (role === 'admin') {
            return <AdminDashboard onNavigate={handleNavigate} user={currentUser} />;
        }
        return <UserDashboard onNavigate={handleNavigate} user={currentUser} />;
    }

    if (currentView === 'customers') {
        return <Customers onNavigate={handleNavigate} currentUser={currentUser} />;
    }

    if (currentView === 'hr' || currentView === 'human-resources') {
        const role = currentUser?.role?.toLowerCase();
        return <HumanResources onNavigate={handleNavigate} currentUser={currentUser} />;
    }

    if (currentView === 'products') {
        return (
            <Products
                onNavigate={handleNavigate}
                currentUser={currentUser}
                onOpenPriceHistory={(prod) => handleNavigate('product-price-history', prod)}
            />
        );
    }

    if (currentView === 'product-price-history') {
        return (
            <ProductPriceHistory
                onNavigate={handleNavigate}
                currentUser={currentUser}
                product={selectedPriceHistoryProduct || undefined}
            />
        );
    }

    if (currentView === 'sales') {
        return <Sales onNavigate={handleNavigate} currentUser={currentUser} />;
    }

    if (currentView === 'reports') {
        return <Reports onNavigate={handleNavigate} currentUser={currentUser} />;
    }
    if (currentView === 'user-management') {
        const role = currentUser?.role?.toLowerCase();
        if (role !== 'superadmin' && role !== 'admin') {
            return <UserDashboard onNavigate={handleNavigate} user={currentUser} />;
        }
        return <UserManagement onNavigate={handleNavigate} currentUser={currentUser} />;
    }

    if (currentView === 'audit-logs') {
        const role = currentUser?.role?.toLowerCase();
        if (role !== 'superadmin') {
            return <UserDashboard onNavigate={handleNavigate} user={currentUser} />;
        }
        return <AuditLogViewer onNavigate={handleNavigate} currentUser={currentUser} />;
    }

    if (currentView === 'login') {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    background: '#F8FAFC',
                    display: 'flex',
                    flexDirection: 'column',
                    color: '#0F172A',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
            >
                <BrandHeader onNavigate={handleNavigate} />
                <main style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                    <SignIn
                        onNavigate={handleNavigate}
                        onLogin={handleLogin}
                        setCurrentUser={setCurrentUser}
                    />
                </main>
                <BrandFooter onNavigate={handleNavigate} />
            </div>
        );
    }

    if (currentView === 'forgot-password') {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    background: '#F8FAFC',
                    display: 'flex',
                    flexDirection: 'column',
                    color: '#0F172A',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
            >
                <BrandHeader onNavigate={handleNavigate} />
                <ForgotPassword onNavigate={handleNavigate} />
                <BrandFooter onNavigate={handleNavigate} />
            </div>
        );
    }

    if (currentView === 'reset-password') {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    background: '#F8FAFC',
                    display: 'flex',
                    flexDirection: 'column',
                    color: '#0F172A',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
            >
                <BrandHeader onNavigate={handleNavigate} />
                <ResetPassword
                    onNavigate={handleNavigate}
                    tokens={resetPayload}
                    callbackError={resetPayload.error_description || resetPayload.error}
                />
                <BrandFooter onNavigate={handleNavigate} />
            </div>
        );
    }

    if (currentView === 'register') {
        return (
            <div
                style={{
                    minHeight: '100vh',
                    background: '#F8FAFC',
                    display: 'flex',
                    flexDirection: 'column',
                    color: '#0F172A',
                    fontFamily: "'Plus Jakarta Sans', sans-serif",
                }}
            >
                <BrandHeader onNavigate={handleNavigate} />
                <Register onNavigate={handleNavigate} />
                <BrandFooter onNavigate={handleNavigate} />
            </div>
        );
    }

    return (
        <div
            style={{
                minHeight: '100vh',
                background: '#F8FAFC',
                display: 'flex',
                flexDirection: 'column',
                color: '#0F172A',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
            }}
        >
            <BrandHeader onNavigate={handleNavigate} />

            <main
                style={{
                    flex: 1,
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    justifyContent: 'center',
                    padding: '40px 20px',
                    textAlign: 'center',
                }}
            >
                <h1
                    style={{
                        fontSize: '3.2rem',
                        fontWeight: 800,
                        color: '#09090B',
                        letterSpacing: '-1.2px',
                        marginBottom: '24px',
                        display: 'flex',
                        alignItems: 'center',
                        gap: '12px',
                        flexWrap: 'wrap',
                        justifyContent: 'center',
                    }}
                >
                    An ERP System Built to
                    <span
                        style={{
                            background: '#E0E7FF',
                            color: '#3730A3',
                            padding: '4px 24px',
                            borderRadius: '40px',
                            fontWeight: 700,
                        }}
                    >
                        Perform.
                    </span>
                </h1>

                <p
                    style={{
                        maxWidth: '640px',
                        color: '#64748B',
                        fontSize: '1.1rem',
                        lineHeight: '1.6',
                        marginBottom: '40px',
                        fontWeight: 400,
                    }}
                >
                    HOPE, Inc. ERP unifies Sales, Product Catalog, Customer Relationship Management, and HR onto one cohesive platform. Make data-driven decisions and streamline operations across the board.
                </p>

                <div style={{ display: 'flex', gap: '16px', alignItems: 'center' }}>
                    <button
                        onClick={() => handleNavigate('register')}
                        style={{
                            padding: '14px 36px',
                            borderRadius: '30px',
                            background: '#C7D2FE',
                            color: '#312E81',
                            border: 'none',
                            fontWeight: 600,
                            fontSize: '1rem',
                            cursor: 'pointer',
                        }}
                    >
                        Register Now
                    </button>
                    <button
                        onClick={() => handleNavigate('login')}
                        style={{
                            padding: '14px 44px',
                            borderRadius: '30px',
                            background: '#2E2A72',
                            color: '#FFFFFF',
                            border: 'none',
                            fontWeight: 600,
                            fontSize: '1rem',
                            cursor: 'pointer',
                        }}
                    >
                        Sign in
                    </button>
                </div>
            </main>

            <BrandFooter onNavigate={handleNavigate} />
        </div>
    );
}
