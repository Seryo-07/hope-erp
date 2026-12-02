import React, { useState, useEffect } from 'react';
import { ProductFormModal } from './ProductFormModal';
import { ConfirmActionModal } from './ConfirmActionModal';
import { PriceHistoryModal } from './PriceHistoryModal';

const navItemStyle = {
    padding: '10px 12px',
    borderRadius: '8px',
    cursor: 'pointer',
    display: 'flex',
    alignItems: 'center',
    gap: '12px',
    color: '#94A3B8',
    fontWeight: 500,
    marginBottom: '4px',
    boxSizing: 'border-box'
};

const rowActionBtnStyle = {
    background: '#FFFFFF',
    border: '1px solid #E2E8F0',
    borderRadius: '6px',
    padding: '6px 12px',
    fontSize: '0.76rem',
    fontWeight: 600,
    color: '#334155',
    cursor: 'pointer',
    display: 'inline-flex',
    alignItems: 'center',
    gap: '5px',
    whiteSpace: 'nowrap'
};

export default function Products({ onNavigate, currentUser, onOpenPriceHistory }) {
    const loggedInUser = currentUser || {
        full_name: 'Jose Marie',
        email: 'superadmin@hope.com',
        role: 'Superadmin',
        rights: { products: { view: true, create: true, edit: true, delete: true } }
    };

    const role = loggedInUser.role?.toLowerCase();
    const isSuperadmin = role === 'superadmin';
    const isAdmin = role === 'admin';

    const hasExplicitProductRights =
        loggedInUser.rights &&
        typeof loggedInUser.rights === 'object' &&
        loggedInUser.rights.products &&
        typeof loggedInUser.rights.products === 'object';

    const productRights = hasExplicitProductRights ? loggedInUser.rights.products : {};

    const resolveActionRight = (actionKey, defaultWhenNoRights) => {
        if (isSuperadmin) return true;
        if (hasExplicitProductRights && typeof productRights[actionKey] === 'boolean') {
            return productRights[actionKey];
        }
        if (isAdmin) return defaultWhenNoRights;
        return Boolean(productRights[actionKey]);
    };

    const canView = resolveActionRight('view', true);
    const canCreate = resolveActionRight('create', true);
    const canEdit = resolveActionRight('edit', true);
    const canDelete = resolveActionRight('delete', true);

    const [products, setProducts] = useState([
        { id: 'P-001', name: 'Ergonomic Office Chair', category: 'Furniture', unit_price: 4500.00, stock: 24, status: 'Active', stamp: 'EDITED admin 2026-10-13 1:15 PM' },
        { id: 'P-002', name: 'Wireless Mechanical Keyboard', category: 'Electronics', unit_price: 2850.00, stock: 42, status: 'Active', stamp: 'CREATED system 2026-10-02 10:15 AM' },
        { id: 'P-003', name: '27" IPS Monitor', category: 'Electronics', unit_price: 12400.00, stock: 15, status: 'Active', stamp: 'EDITED user1 2026-10-11 2:40 PM' },
        { id: 'P-004', name: 'Standing Desk Frame', category: 'Furniture', unit_price: 8900.00, stock: 8, status: 'Active', stamp: 'CREATED system 2026-10-03 9:30 AM' },
        { id: 'P-005', name: 'USB-C Docking Station', category: 'Accessories', unit_price: 3200.00, stock: 31, status: 'Active', stamp: 'CREATED system 2026-10-04 11:00 AM' },
        { id: 'P-006', name: '27-inch 4K IPS Monitor', category: 'Electronics', unit_price: 16500.00, stock: 0, status: 'Inactive', stamp: 'DELETED system 2026-10-06 3:45 PM' },
    ]);

    const [activeTab, setActiveTab] = useState('Active');
    const [selectedCategory, setSelectedCategory] = useState('All');
    const [searchQuery, setSearchQuery] = useState('');
    const [feedbackMessage, setFeedbackMessage] = useState('');

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [formMode, setFormMode] = useState('create');
    const [editingProduct, setEditingProduct] = useState(null);

    const [statusTargetProduct, setStatusTargetProduct] = useState(null);
    const [isStatusSubmitting, setIsStatusSubmitting] = useState(false);

    const [priceHistoryTarget, setPriceHistoryTarget] = useState(null);

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const res = await fetch('http://localhost:5000/api/products');
                if (res.ok) {
                    const data = await res.json();
                    if (Array.isArray(data) && data.length > 0) {
                        setProducts(data);
                    }
                }
            } catch (err) {
                console.log('Using default product dataset.');
            }
        };
        if (canView) fetchProducts();
    }, [canView]);

    const isInactiveProduct = (prod) => prod?.status?.toLowerCase() === 'inactive';

    const getNextProdNo = () => {
        const maxNum = products.reduce((max, p) => {
            const match = String(p.id).match(/\d+/);
            const num = match ? parseInt(match[0], 10) : 0;
            return num > max ? num : max;
        }, 0);
        return `P-${String(maxNum + 1).padStart(3, '0')}`;
    };

    const formatAuditStamp = (actionLabel) => {
        const actor = (loggedInUser.full_name || 'user').trim().split(' ')[0].toLowerCase();
        const now = new Date();
        const yyyy = now.getFullYear();
        const mm = String(now.getMonth() + 1).padStart(2, '0');
        const dd = String(now.getDate()).padStart(2, '0');
        const timeStr = now.toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true });
        return `${actionLabel} ${actor} ${yyyy}-${mm}-${dd} ${timeStr}`;
    };

    const handleOpenCreate = () => {
        if (!canCreate) return;
        setFormMode('create');
        setEditingProduct(null);
        setIsFormOpen(true);
    };

    const handleOpenEdit = (prod) => {
        if (!canEdit || isInactiveProduct(prod)) return;
        setFormMode('edit');
        setEditingProduct(prod);
        setIsFormOpen(true);
    };

    const handleOpenHistory = (prod) => {
        if (onOpenPriceHistory) {
            onOpenPriceHistory(prod);
            return;
        }
        setPriceHistoryTarget(prod);
    };

    const handleUpdateProductPriceFromHistory = (productId, nextUnitPrice, nextHistory) => {
        const updatedStamp = formatAuditStamp('EDITED');
        setProducts((prev) =>
            prev.map((item) => {
                if (item.id !== productId) return item;
                const updated = {
                    ...item,
                    priceHistory: nextHistory,
                    ...(nextUnitPrice !== null && nextUnitPrice !== undefined
                        ? { unit_price: nextUnitPrice, stamp: updatedStamp }
                        : {})
                };
                setPriceHistoryTarget((current) => (current?.id === productId ? updated : current));
                return updated;
            })
        );
        if (nextUnitPrice !== null && nextUnitPrice !== undefined) {
            setFeedbackMessage(`Updated current price for ${productId}.`);
        }
    };

    const handleSaveProduct = (savedProduct, mode) => {
        const normalizedProduct = {
            ...savedProduct,
            stamp: savedProduct.stamp || formatAuditStamp(mode === 'edit' ? 'EDITED' : 'CREATED'),
        };

        if (mode === 'edit') {
            setProducts(products.map((p) => (p.id === normalizedProduct.id ? normalizedProduct : p)));
            setFeedbackMessage(`Product ${normalizedProduct.id} updated.`);
        } else {
            setProducts([...products, normalizedProduct]);
            setFeedbackMessage(`Product ${normalizedProduct.id} added.`);
        }
    };

    const handleRequestToggleStatus = (prod) => {
        if (!canDelete) return;
        setStatusTargetProduct(prod);
    };

    const handleConfirmToggleStatus = async () => {
        if (!statusTargetProduct || !canDelete) return;

        const isCurrentlyInactive = isInactiveProduct(statusTargetProduct);
        const nextStatus = isCurrentlyInactive ? 'Active' : 'Inactive';
        const nextStamp = formatAuditStamp(isCurrentlyInactive ? 'RESTORED' : 'DELETED');
        const endpointAction = isCurrentlyInactive ? 'restore' : 'deactivate';

        setIsStatusSubmitting(true);
        try {
            await fetch(`http://localhost:5000/api/products/${encodeURIComponent(statusTargetProduct.id)}/${endpointAction}`, {
                method: 'PATCH',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify({
                    status: nextStatus,
                    stamp: nextStamp,
                    updated_by: loggedInUser.full_name,
                }),
            });
        } catch (err) {
            console.log('Backend route not yet connected; applying local soft delete/restore state.');
        } finally {
            setProducts((prev) =>
                prev.map((item) =>
                    item.id === statusTargetProduct.id
                        ? { ...item, status: nextStatus, stamp: nextStamp }
                        : item
                )
            );
            setFeedbackMessage(
                isCurrentlyInactive
                    ? `Product ${statusTargetProduct.id} (${statusTargetProduct.name}) restored to Active.`
                    : `Product ${statusTargetProduct.id} (${statusTargetProduct.name}) marked as Inactive.`
            );
            setIsStatusSubmitting(false);
            setStatusTargetProduct(null);
        }
    };

    const categories = ['All', ...Array.from(new Set(products.map(p => p.category).filter(Boolean)))];

    const activeCount = products.filter(p => p.status?.toLowerCase() === 'active').length;
    const inactiveCount = products.filter(p => p.status?.toLowerCase() === 'inactive').length;
    const allCount = products.length;

    const filteredProducts = products.filter((p) => {
        const matchesTab =
            activeTab === 'All' ||
            p.status?.toLowerCase() === activeTab.toLowerCase();

        const matchesCategory =
            selectedCategory === 'All' ||
            p.category?.toLowerCase() === selectedCategory.toLowerCase();

        const q = searchQuery.toLowerCase();
        const matchesSearch =
            p.id?.toLowerCase().includes(q) ||
            p.name?.toLowerCase().includes(q) ||
            p.category?.toLowerCase().includes(q);

        return matchesTab && matchesCategory && matchesSearch;
    });

    const formatCurrency = (amount) => {
        const num = Number(amount) || 0;
        return `₱${num.toLocaleString('en-PH', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
    };

    const getInitials = (name) => {
        if (!name) return 'JM';
        const parts = name.trim().split(' ').filter(Boolean);
        if (parts.length >= 2) {
            return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
        }
        return name.slice(0, 2).toUpperCase();
    };

    const getAvatarStyle = () => {
        if (isSuperadmin) return { bg: '#FACC15', text: '#0F172A', badgeBg: '#FDE047', badgeText: '#713F12' };
        if (isAdmin) return { bg: '#9333EA', text: '#FFFFFF', badgeBg: '#F3E8FF', badgeText: '#7E22CE' };
        return { bg: '#00C853', text: '#0F172A', badgeBg: '#DCFCE7', badgeText: '#15803D' };
    };

    const avatarColors = getAvatarStyle();
    const isTargetInactive = isInactiveProduct(statusTargetProduct);
    const hasActionsColumn = canEdit || canDelete;

    return (
        <div style={{ display: 'flex', minHeight: '100vh', width: '100%', background: '#F8FAFC', fontFamily: "'Plus Jakarta Sans', sans-serif", boxSizing: 'border-box' }}>
            <aside style={{ width: '256px', minWidth: '256px', maxWidth: '256px', background: '#0B1120', color: '#94A3B8', display: 'flex', flexDirection: 'column', justifyContent: 'space-between', flexShrink: 0, boxSizing: 'border-box' }}>
                <div>
                    <div style={{ height: '64px', minHeight: '64px', padding: '0 18px', borderBottom: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                        <div
                            onClick={() => onNavigate && onNavigate('landing')}
                            style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0, cursor: 'pointer' }}
                        >
                            <div style={{ width: '32px', height: '32px', background: '#FFFFFF', borderRadius: '8px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#0B1120" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round">
                                    <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                    <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                    <line x1="12" y1="22.08" x2="12" y2="12" />
                                </svg>
                            </div>
                            <span style={{ fontWeight: 800, fontSize: '0.95rem', color: '#FFFFFF', whiteSpace: 'nowrap', letterSpacing: '-0.2px' }}>
                                HOPE, Inc. ERP
                            </span>
                        </div>
                        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="#64748B" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ cursor: 'pointer', flexShrink: 0 }}>
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <line x1="9" y1="3" x2="9" y2="21" />
                        </svg>
                    </div>

                    <nav style={{ padding: '16px 12px', fontSize: '0.86rem', boxSizing: 'border-box' }}>
                        <div style={{ padding: '4px 12px 10px', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.6px' }}>
                            WORKSPACE
                        </div>

                        <div onClick={() => onNavigate('dashboard')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="14" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                            </svg>
                            <span>Dashboard</span>
                        </div>

                        <div onClick={() => onNavigate('customers')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            <span>Customers</span>
                        </div>

                        <div style={{ padding: '10px 12px', background: '#1E293B', borderRadius: '8px', color: '#FFFFFF', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '4px', boxSizing: 'border-box' }}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z" />
                                <polyline points="3.27 6.96 12 12.01 20.73 6.96" />
                                <line x1="12" y1="22.08" x2="12" y2="12" />
                            </svg>
                            <span>Products</span>
                        </div>

                        <div style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                            </svg>
                            <span>Human Resources</span>
                        </div>

                        <div style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <line x1="18" y1="20" x2="18" y2="10" />
                                <line x1="12" y1="20" x2="12" y2="4" />
                                <line x1="6" y1="20" x2="6" y2="14" />
                            </svg>
                            <span>Sales</span>
                        </div>

                        <div style={{ ...navItemStyle, marginBottom: '18px' }}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <span>Reports</span>
                        </div>

                        {(isSuperadmin || isAdmin) && (
                            <>
                                <div style={{ padding: '4px 12px 10px', fontSize: '0.68rem', fontWeight: 700, textTransform: 'uppercase', color: '#64748B', letterSpacing: '0.6px' }}>
                                    ADMINISTRATION
                                </div>
                                <div onClick={() => onNavigate('user-management')} style={navItemStyle}>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                    <span>User Management</span>
                                </div>
                            </>
                        )}
                    </nav>
                </div>

                <div style={{ padding: '16px 18px', borderTop: '1px solid rgba(255,255,255,0.05)', display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px', boxSizing: 'border-box' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                        <div style={{
                            width: '38px',
                            height: '38px',
                            minWidth: '38px',
                            minHeight: '38px',
                            flexShrink: 0,
                            background: avatarColors.bg,
                            color: avatarColors.text,
                            fontWeight: 800,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.85rem',
                            lineHeight: 1
                        }}>
                            {getInitials(loggedInUser.full_name)}
                        </div>
                        <div style={{ minWidth: 0 }}>
                            <div style={{ color: '#F8FAFC', fontWeight: 700, fontSize: '0.85rem', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', lineHeight: 1.25 }}>
                                {loggedInUser.full_name}
                            </div>
                            <span style={{
                                display: 'inline-block',
                                background: avatarColors.badgeBg,
                                color: avatarColors.badgeText,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                fontSize: '0.62rem',
                                fontWeight: 800,
                                lineHeight: 1.2,
                                marginTop: '3px',
                                letterSpacing: '0.3px'
                            }}>
                                {loggedInUser.role.toUpperCase()}
                            </span>
                        </div>
                    </div>
                    <button onClick={() => onNavigate('landing')} style={{ background: 'none', border: 'none', color: '#64748B', fontSize: '0.78rem', fontWeight: 500, cursor: 'pointer', flexShrink: 0, padding: '4px' }}>
                        Logout
                    </button>
                </div>
            </aside>

            <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
                <header style={{ height: '64px', minHeight: '64px', background: '#FFFFFF', borderBottom: '1px solid #E2E8F0', padding: '0 32px', display: 'flex', alignItems: 'center', justifyContent: 'space-between', boxSizing: 'border-box' }}>
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>Products</h2>
                    <span style={{
                        background: avatarColors.badgeBg,
                        color: avatarColors.badgeText,
                        padding: '4px 8px',
                        borderRadius: '4px',
                        fontSize: '0.68rem',
                        fontWeight: 800
                    }}>
                        {loggedInUser.role.toUpperCase()}
                    </span>
                </header>

                <div style={{ padding: '32px 40px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                    {!canView ? (
                        <div style={{ background: '#FFFFFF', border: '1px solid #FECACA', borderRadius: '12px', padding: '40px', textAlign: 'center' }}>
                            <h3 style={{ color: '#991B1B', margin: '0 0 8px 0', fontWeight: 800 }}>Access Restricted</h3>
                            <p style={{ color: '#64748B', fontSize: '0.9rem', margin: 0 }}>
                                You do not have permission to view Product Management. Please contact an Admin to request access.
                            </p>
                        </div>
                    ) : (
                        <>
                            <h1 style={{ fontSize: '1.5rem', fontWeight: 800, color: '#0F172A', margin: '0 0 20px 0', letterSpacing: '-0.3px' }}>
                                Product Management
                            </h1>

                            {feedbackMessage && (
                                <div
                                    style={{
                                        background: '#ECFDF5',
                                        border: '1px solid #A7F3D0',
                                        color: '#065F46',
                                        padding: '10px 14px',
                                        borderRadius: '8px',
                                        fontSize: '0.82rem',
                                        fontWeight: 600,
                                        marginBottom: '16px',
                                        display: 'flex',
                                        alignItems: 'center',
                                        justifyContent: 'space-between',
                                    }}
                                >
                                    <span>{feedbackMessage}</span>
                                    <button
                                        type="button"
                                        onClick={() => setFeedbackMessage('')}
                                        style={{ background: 'none', border: 'none', color: '#065F46', fontWeight: 700, cursor: 'pointer', fontSize: '0.85rem' }}
                                    >
                                        ×
                                    </button>
                                </div>
                            )}

                            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px', flexWrap: 'wrap' }}>
                                <div style={{ display: 'inline-flex', background: '#F1F5F9', padding: '4px', borderRadius: '8px', border: '1px solid #E2E8F0' }}>
                                    {[
                                        { key: 'Active', label: `Active (${activeCount})` },
                                        { key: 'Inactive', label: `Inactive (${inactiveCount})` },
                                        { key: 'All', label: `All (${allCount})` }
                                    ].map((tab) => {
                                        const isSelected = activeTab === tab.key;
                                        return (
                                            <button
                                                key={tab.key}
                                                onClick={() => setActiveTab(tab.key)}
                                                style={{
                                                    padding: '6px 14px',
                                                    borderRadius: '6px',
                                                    border: 'none',
                                                    fontSize: '0.8rem',
                                                    fontWeight: isSelected ? 700 : 500,
                                                    background: isSelected ? '#FFFFFF' : 'transparent',
                                                    color: isSelected ? '#0F172A' : '#64748B',
                                                    boxShadow: isSelected ? '0 1px 2px rgba(0,0,0,0.06)' : 'none',
                                                    cursor: 'pointer'
                                                }}
                                            >
                                                {tab.label}
                                            </button>
                                        );
                                    })}
                                </div>

                                <select
                                    value={selectedCategory}
                                    onChange={(e) => setSelectedCategory(e.target.value)}
                                    style={{
                                        padding: '8px 12px',
                                        borderRadius: '8px',
                                        border: '1px solid #E2E8F0',
                                        background: '#FFFFFF',
                                        fontSize: '0.82rem',
                                        fontWeight: 500,
                                        color: '#0F172A',
                                        outline: 'none',
                                        cursor: 'pointer'
                                    }}
                                >
                                    {categories.map((cat) => (
                                        <option key={cat} value={cat}>
                                            {cat === 'All' ? 'All Categories' : cat}
                                        </option>
                                    ))}
                                </select>

                                <input
                                    type="text"
                                    placeholder="Search products..."
                                    value={searchQuery}
                                    onChange={(e) => setSearchQuery(e.target.value)}
                                    style={{
                                        padding: '8px 14px',
                                        borderRadius: '8px',
                                        border: '1px solid #E2E8F0',
                                        background: '#FFFFFF',
                                        fontSize: '0.82rem',
                                        color: '#0F172A',
                                        width: '190px',
                                        outline: 'none'
                                    }}
                                />

                                {canCreate && (
                                    <button
                                        onClick={handleOpenCreate}
                                        style={{
                                            background: '#312E81',
                                            color: '#FFFFFF',
                                            border: 'none',
                                            borderRadius: '8px',
                                            padding: '9px 16px',
                                            fontSize: '0.82rem',
                                            fontWeight: 700,
                                            cursor: 'pointer',
                                            whiteSpace: 'nowrap',
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '6px'
                                        }}
                                    >
                                        <span>+ Add Product</span>
                                    </button>
                                )}
                            </div>

                            <div style={{ background: '#FFFFFF', borderRadius: '10px', border: '1px solid #E2E8F0', overflow: 'hidden', width: '100%', boxSizing: 'border-box' }}>
                                <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '0.84rem' }}>
                                    <thead>
                                    <tr style={{ background: '#F8FAFC', color: '#64748B', textTransform: 'uppercase', fontSize: '0.72rem', fontWeight: 700, letterSpacing: '0.4px', borderBottom: '1px solid #E2E8F0' }}>
                                        <th style={{ padding: '14px 20px' }}>PROD NO</th>
                                        <th style={{ padding: '14px 20px' }}>PRODUCT NAME</th>
                                        <th style={{ padding: '14px 20px' }}>CATEGORY</th>
                                        <th style={{ padding: '14px 20px' }}>UNIT PRICE</th>
                                        <th style={{ padding: '14px 20px' }}>STOCK</th>
                                        <th style={{ padding: '14px 20px' }}>STATUS</th>
                                        <th style={{ padding: '14px 20px' }}>STAMP</th>
                                        {hasActionsColumn && <th style={{ padding: '14px 20px' }}>ACTIONS</th>}
                                    </tr>
                                    </thead>
                                    <tbody>
                                    {filteredProducts.map((prod) => {
                                        const isInactive = isInactiveProduct(prod);
                                        const isLowStock = prod.stock <= 5;
                                        return (
                                            <tr key={prod.id} style={{ borderBottom: '1px solid #F1F5F9', background: isInactive ? '#FAFAFA' : '#FFFFFF' }}>
                                                <td style={{ padding: '16px 20px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>{prod.id}</td>
                                                <td style={{ padding: '16px 20px', color: '#0F172A', fontWeight: 600, maxWidth: '190px', lineHeight: 1.4 }}>{prod.name}</td>
                                                <td style={{ padding: '16px 20px', color: '#64748B', fontWeight: 500 }}>{prod.category}</td>
                                                <td style={{ padding: '16px 20px', color: '#0F172A', fontWeight: 600, whiteSpace: 'nowrap' }}>{formatCurrency(prod.unit_price)}</td>
                                                <td style={{ padding: '16px 20px', fontWeight: 600, color: isLowStock ? '#B91C1C' : '#334155' }}>
                                                    {prod.stock}
                                                </td>
                                                <td style={{ padding: '16px 20px' }}>
                                                    <span style={{
                                                        background: isInactive ? '#FEE2E2' : '#DCFCE7',
                                                        color: isInactive ? '#B91C1C' : '#15803D',
                                                        padding: '3px 10px',
                                                        borderRadius: '999px',
                                                        fontSize: '0.72rem',
                                                        fontWeight: 700
                                                    }}>
                                                        {prod.status}
                                                    </span>
                                                </td>
                                                <td style={{ padding: '16px 20px', color: '#64748B', fontSize: '0.75rem', maxWidth: '170px', lineHeight: 1.4 }}>
                                                    {prod.stamp}
                                                </td>
                                                {hasActionsColumn && (
                                                    <td style={{ padding: '16px 20px' }}>
                                                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                                                            <button
                                                                onClick={() => handleOpenHistory(prod)}
                                                                style={rowActionBtnStyle}
                                                            >
                                                                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                                                                    <circle cx="12" cy="12" r="9" />
                                                                    <polyline points="12 7 12 12 15 15" />
                                                                </svg>
                                                                <span>History</span>
                                                            </button>
                                                            {!isInactive && canEdit && (
                                                                <button onClick={() => handleOpenEdit(prod)} style={rowActionBtnStyle}>
                                                                    Edit
                                                                </button>
                                                            )}
                                                            {canDelete && (
                                                                <button
                                                                    onClick={() => handleRequestToggleStatus(prod)}
                                                                    style={{
                                                                        ...rowActionBtnStyle,
                                                                        borderColor: isInactive ? '#86EFAC' : '#FECACA',
                                                                        background: isInactive ? '#F0FDF4' : '#FFFFFF',
                                                                        color: isInactive ? '#15803D' : '#B91C1C'
                                                                    }}
                                                                >
                                                                    {isInactive ? 'Restore' : 'Delete'}
                                                                </button>
                                                            )}
                                                        </div>
                                                    </td>
                                                )}
                                            </tr>
                                        );
                                    })}
                                    {filteredProducts.length === 0 && (
                                        <tr>
                                            <td colSpan={hasActionsColumn ? 8 : 7} style={{ padding: '32px', textAlign: 'center', color: '#94A3B8' }}>
                                                No products found.
                                            </td>
                                        </tr>
                                    )}
                                    </tbody>
                                </table>
                            </div>
                        </>
                    )}
                </div>

                <ProductFormModal
                    isOpen={isFormOpen}
                    onClose={() => setIsFormOpen(false)}
                    mode={formMode}
                    product={editingProduct}
                    nextProdNo={getNextProdNo()}
                    currentUserName={loggedInUser.full_name}
                    canSubmit={formMode === 'edit' ? canEdit : canCreate}
                    onSave={handleSaveProduct}
                />

                <PriceHistoryModal
                    isOpen={Boolean(priceHistoryTarget)}
                    onClose={() => setPriceHistoryTarget(null)}
                    product={priceHistoryTarget}
                    currentUserName={loggedInUser.full_name}
                    canCreate={canCreate}
                    canEdit={canEdit}
                    canDelete={canDelete}
                    onUpdateProductPrice={handleUpdateProductPriceFromHistory}
                />

                <ConfirmActionModal
                    isOpen={Boolean(statusTargetProduct)}
                    title={isTargetInactive ? 'Restore Product' : 'Delete Product'}
                    message={
                        statusTargetProduct
                            ? isTargetInactive
                                ? `Are you sure you want to restore ${statusTargetProduct.id} (${statusTargetProduct.name}) back to Active?`
                                : `Are you sure you want to mark ${statusTargetProduct.id} (${statusTargetProduct.name}) as Inactive? It will remain in the records and can be restored later.`
                            : ''
                    }
                    confirmLabel={isTargetInactive ? 'Restore Product' : 'Delete Product'}
                    variant={isTargetInactive ? 'success' : 'danger'}
                    isSubmitting={isStatusSubmitting}
                    onConfirm={handleConfirmToggleStatus}
                    onClose={() => !isStatusSubmitting && setStatusTargetProduct(null)}
                />
            </main>
        </div>
    );
}
