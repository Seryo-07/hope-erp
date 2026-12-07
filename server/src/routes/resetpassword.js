import React, { useState, useEffect } from 'react';

const API_BASE_ROOT = 'http://localhost:5000/api';

function parseRecoveryTokens() {
    const hash = window.location.hash ? window.location.hash.slice(1) : '';
    const search = window.location.search ? window.location.search.slice(1) : '';
    const hashParams = new URLSearchParams(hash);
    const searchParams = new URLSearchParams(search);

    const accessToken = hashParams.get('access_token') || searchParams.get('access_token') || '';
    const refreshToken = hashParams.get('refresh_token') || searchParams.get('refresh_token') || '';
    const type = hashParams.get('type') || searchParams.get('type') || '';

    return {
        accessToken,
        refreshToken,
        isRecovery: type === 'recovery' || Boolean(accessToken),
    };
}

export default function ResetPassword({ onNavigate }) {
    const [tokens, setTokens] = useState(() => parseRecoveryTokens());
    const [email, setEmail] = useState('');
    const [newPassword, setNewPassword] = useState('');
    const [confirmPassword, setConfirmPassword] = useState('');
    const [statusMsg, setStatusMsg] = useState('');
    const [errorMsg, setErrorMsg] = useState('');
    const [isSubmitting, setIsSubmitting] = useState(false);

    useEffect(() => {
        const handleHashOrUrlChange = () => {
            setTokens(parseRecoveryTokens());
        };
        window.addEventListener('hashchange', handleHashOrUrlChange);
        return () => window.removeEventListener('hashchange', handleHashOrUrlChange);
    }, []);

    const handleRequestReset = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setStatusMsg('');
        setIsSubmitting(true);

        try {
            const res = await fetch(`${API_BASE_ROOT}/forgot-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({ email: email.trim() }),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setErrorMsg(data.error || 'Failed to send password reset email.');
                return;
            }

            setStatusMsg(data.message || 'Password reset link sent to your email.');
        } catch {
            setErrorMsg('Unable to reach the server while requesting reset link.');
        } finally {
            setIsSubmitting(false);
        }
    };

    const handleUpdatePassword = async (e) => {
        e.preventDefault();
        setErrorMsg('');
        setStatusMsg('');

        if (newPassword.length < 6) {
            setErrorMsg('Password must be at least 6 characters.');
            return;
        }
        if (newPassword !== confirmPassword) {
            setErrorMsg('Passwords do not match.');
            return;
        }

        setIsSubmitting(true);
        try {
            const res = await fetch(`${API_BASE_ROOT}/reset-password`, {
                method: 'POST',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    new_password: newPassword,
                    access_token: tokens.accessToken,
                    refresh_token: tokens.refreshToken,
                }),
            });
            const data = await res.json().catch(() => ({}));

            if (!res.ok) {
                setErrorMsg(data.error || 'Failed to update password.');
                return;
            }

            setStatusMsg(data.message || 'Password has been reset successfully! You can now log in.');
            setNewPassword('');
            setConfirmPassword('');
        } catch {
            setErrorMsg('Unable to reach the server while updating password.');
        } finally {
            setIsActionOrSubmitDone();
        }

        function setActionOrSubmitDone() {
            setIsSubmitting(false);
        }
    };

    return (
        <div
            style={{
                maxWidth: '420px',
                margin: '60px auto',
                padding: '28px',
                border: '1px solid #E2E8F0',
                borderRadius: '12px',
                background: '#FFFFFF',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                boxSizing: 'border-box',
            }}
        >
            <h2 style={{ margin: '0 0 8px 0', fontSize: '1.25rem', color: '#0F172A' }}>
                {tokens.isRecovery ? 'Set New Password' : 'Forgot Password'}
            </h2>
            <p style={{ margin: '0 0 18px 0', fontSize: '0.85rem', color: '#64748B' }}>
                {tokens.isRecovery
                    ? 'Enter your new password below to complete your reset.'
                    : 'Enter your email address and we will send you a password reset link.'}
            </p>

            {errorMsg && (
                <div
                    style={{
                        background: '#FEE2E2',
                        border: '1px solid #FCA5A5',
                        color: '#991B1B',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        marginBottom: '14px',
                    }}
                >
                    {errorMsg}
                </div>
            )}

            {statusMsg && (
                <div
                    style={{
                        background: '#DCFCE7',
                        border: '1px solid #86EFAC',
                        color: '#15803D',
                        padding: '10px 12px',
                        borderRadius: '8px',
                        fontSize: '0.82rem',
                        marginBottom: '14px',
                    }}
                >
                    {statusMsg}
                </div>
            )}

            {!tokens.isRecovery ? (
                <form onSubmit={handleRequestReset}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>
                        Email Address
                    </label>
                    <input
                        type="email"
                        required
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        placeholder="you@example.com"
                        style={{
                            width: '100%',
                            padding: '10px 12px',
                            marginBottom: '14px',
                            borderRadius: '8px',
                            border: '1px solid #CBD5E1',
                            fontSize: '0.88rem',
                            boxSizing: 'border-box',
                        }}
                    />
                    <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                            width: '100%',
                            padding: '10px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#312E81',
                            color: '#FFFFFF',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {isSubmitting ? 'Sending Link...' : 'Send Reset Link'}
                    </button>
                </form>
            ) : (
                <form onSubmit={handleUpdatePassword}>
                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>
                        New Password
                    </label>
                    <input
                        type="password"
                        required
                        value={newPassword}
                        onChange={(e) => setNewPassword(e.target.value)}
                        placeholder="At least 6 characters"
                        style={{
                            width: '100%',
                            padding: '10px 12px',
                            marginBottom: '12px',
                            borderRadius: '8px',
                            border: '1px solid #CBD5E1',
                            fontSize: '0.88rem',
                            boxSizing: 'border-box',
                        }}
                    />

                    <label style={{ display: 'block', marginBottom: '6px', fontSize: '0.82rem', fontWeight: 600, color: '#334155' }}>
                        Confirm New Password
                    </label>
                    <input
                        type="password"
                        required
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                        placeholder="Re-enter new password"
                        style={{
                            width: '100%',
                            padding: '10px 12px',
                            marginBottom: '14px',
                            borderRadius: '8px',
                            border: '1px solid #CBD5E1',
                            fontSize: '0.88rem',
                            boxSizing: 'border-box',
                        }}
                    />

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        style={{
                            width: '100%',
                            padding: '10px 16px',
                            borderRadius: '8px',
                            border: 'none',
                            background: '#312E81',
                            color: '#FFFFFF',
                            fontWeight: 700,
                            fontSize: '0.88rem',
                            cursor: isSubmitting ? 'not-allowed' : 'pointer',
                        }}
                    >
                        {isSubmitting ? 'Updating Password...' : 'Update Password'}
                    </button>
                </form>
            )}

            {typeof onNavigate === 'function' && (
                <div style={{ marginTop: '16px', textAlign: 'center' }}>
                    <button
                        type="button"
                        onClick={() => onNavigate('login')}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#3730A3',
                            fontWeight: 600,
                            fontSize: '0.84rem',
                            cursor: 'pointer',
                        }}
                    >
                        Back to Login
                    </button>
                </div>
            )}
        </div>
    );
}