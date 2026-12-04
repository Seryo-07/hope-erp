import React, { useState, useEffect } from 'react';
import UserManagement from './components/UserManagement';
import SuperadminDashboard from './components/SuperAdminDashboard';
import AdminDashboard from './components/AdminDashboard';
import SignIn from './components/SignInPage';
import ForgotPassword from './components/ForgotPassword';
import Register from './components/Register';
import ResetPassword from './components/ResetPassword';
import UserDashboard from './components/UserDashboard';
import Customers from './components/Customers';
import HumanResources from './components/HumanResources';
import Products from './components/Products';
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

export default function App() {
    const [currentView, setCurrentView] = useState('landing');
    const [currentUser, setCurrentUser] = useState({
        full_name: 'Jose Marie',
        email: 'superadmin@hope.com',
        role: 'Superadmin',
    });
    const [resetTokens, setResetTokens] = useState({ access_token: '', refresh_token: '' });
    const [selectedPriceHistoryProduct, setSelectedPriceHistoryProduct] = useState(null);

    const handleNavigate = (view, payload) => {
        if (view === 'product-price-history' && payload) {
            setSelectedPriceHistoryProduct(payload);
        }
        setCurrentView(view);
    };

    const handleLogin = ({ email }) => {
        const trimmed = (email || '').trim();
        const normalized = trimmed.toLowerCase();

        let role = 'User';
        let fullName = 'Jade Jenner';

        if (normalized.includes('superadmin') || normalized.includes('ceo')) {
            role = 'Superadmin';
            fullName = 'Jose Marie';
        } else if (normalized.includes('admin') || normalized.includes('manager')) {
            role = 'Admin';
            fullName = 'Admin User';
        } else if (trimmed) {
            fullName = trimmed.split('@')[0];
        }

        setCurrentUser({
            full_name: fullName,
            email: trimmed || 'user@hope.com',
            role,
        });
        setCurrentView('dashboard');
    };

    useEffect(() => {
        const handleUrlHash = () => {
            const hash = window.location.hash;
            if (hash && (hash.includes('type=recovery') || hash.includes('access_token='))) {
                const params = new URLSearchParams(hash.replace('#', '?'));
                const accessToken = params.get('access_token');
                const refreshToken = params.get('refresh_token');

                if (accessToken) {
                    setResetTokens({
                        access_token: accessToken,
                        refresh_token: refreshToken || '',
                    });
                    setCurrentView('reset-password');
                }
            }
        };

        handleUrlHash();
        window.addEventListener('hashchange', handleUrlHash);
        return () => window.removeEventListener('hashchange', handleUrlHash);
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

    if (currentView === 'user-management') {
        const role = currentUser?.role?.toLowerCase();
        if (role !== 'superadmin' && role !== 'admin') {
            return <UserDashboard onNavigate={handleNavigate} user={currentUser} />;
        }
        return <UserManagement onNavigate={handleNavigate} currentUser={currentUser} />;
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
                <ResetPassword onNavigate={handleNavigate} tokens={resetTokens} />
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
