import React, { useEffect, useMemo, useState } from 'react';
import SalePaymentsSection from './SalePaymentsSection';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000';
const FALLBACK_APP_USER_ID = 'f01f0ba6-c00d-43bc-ac53-018ec4cd9a95';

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
    background: 'transparent',
    border: 'none',
    width: '100%',
    textAlign: 'left',
    fontFamily: 'inherit',
    fontSize: '0.86rem',
    lineHeight: 'normal',
    appearance: 'none',
    boxSizing: 'border-box',
};

const activeNavItemStyle = {
    ...navItemStyle,
    background: '#3730A3',
    color: '#FFFFFF',
    fontWeight: 600,
};

const rowActionBtnStyle = {
    padding: '5px 12px',
    borderRadius: '6px',
    border: '1px solid #E2E8F0',
    background: '#FFFFFF',
    color: '#334155',
    fontFamily: 'inherit',
    fontSize: '0.75rem',
    fontWeight: 600,
    cursor: 'pointer',
    whiteSpace: 'nowrap',
    lineHeight: 1.2,
    boxSizing: 'border-box',
};

const deleteActionBtnStyle = {
    ...rowActionBtnStyle,
};

const formatCurrency = (value) => {
    const num = Number(value);
    if (!Number.isFinite(num)) return '$0.00';
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    }).format(num);
};

const formatDateInput = (dateStr) => {
    if (!dateStr) return '';
    const raw = String(dateStr).trim();
    const isoMatch = raw.match(/^(\d{4}-\d{2}-\d{2})/);
    if (isoMatch) return isoMatch[1];
    const d = new Date(raw);
    if (Number.isNaN(d.getTime())) return '';
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    return `${yyyy}-${mm}-${dd}`;
};

const formatDateDisplay = (dateStr) => {
    const iso = formatDateInput(dateStr);
    if (iso) return iso;
    if (!dateStr) return '\u2014';
    const d = new Date(dateStr);
    if (Number.isNaN(d.getTime())) return String(dateStr);
    return d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: '2-digit' });
};

const getTodayDateInput = () => {
    const now = new Date();
    const tzOffset = now.getTimezoneOffset() * 60000;
    return new Date(now.getTime() - tzOffset).toISOString().slice(0, 10);
};

const generateNextTransNo = (salesList = []) => {
    let maxNum = 0;
    for (const sale of salesList) {
        const raw = String(sale?.transno ?? sale?.trans_no ?? '').trim();
        const match = raw.match(/(\d+)$/);
        if (match) {
            const parsed = parseInt(match[1], 10);
            if (!Number.isNaN(parsed) && parsed > maxNum) {
                maxNum = parsed;
            }
        }
    }
    return `T-${String(maxNum + 1).padStart(3, '0')}`;
};

const getInitials = (name) => {
    const parts = String(name || 'U').trim().split(/\s+/).filter(Boolean);
    if (parts.length === 0) return 'U';
    if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
    return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
};

const BrandLayersIcon = ({ size = 16, stroke = '#FFFFFF' }) => (
    <svg
        width={size}
        height={size}
        viewBox="0 0 24 24"
        fill="none"
        stroke={stroke}
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
        style={{ flexShrink: 0 }}
    >
        <polygon points="12 2 2 7 12 12 22 7 12 2" />
        <polyline points="2 17 12 22 22 17" />
        <polyline points="2 12 12 17 22 12" />
    </svg>
);

export default function Sales({ onNavigate, currentUser, onLogout }) {
    const [sales, setSales] = useState([]);
    const [customers, setCustomers] = useState([]);
    const [employees, setEmployees] = useState([]);
    const [statusFilter, setStatusFilter] = useState('active'); // 'active' | 'inactive' | 'all'
    const [searchQuery, setSearchQuery] = useState('');
    const [loading, setLoading] = useState(true);
    const [errorBanner, setErrorBanner] = useState('');
    const [statusToast, setStatusToast] = useState('');

    // Create Sale Modal State
    const [isCreateOpen, setIsCreateOpen] = useState(false);
    const [transNo, setTransNo] = useState('T-001');
    const [salesDate, setSalesDate] = useState(getTodayDateInput());
    const [selectedCustNo, setSelectedCustNo] = useState('');
    const [selectedEmpNo, setSelectedEmpNo] = useState('');
    const [fieldErrors, setFieldErrors] = useState({});
    const [submitting, setSubmitting] = useState(false);

    // Sale Details & Line Items Modal State
    const [selectedSaleDetail, setSelectedSaleDetail] = useState(null);
    const [detailLoading, setDetailLoading] = useState(false);
    const [detailError, setDetailError] = useState('');
    const [productOptions, setProductOptions] = useState([]);
    const [newItemProdcode, setNewItemProdcode] = useState('');
    const [newItemQty, setNewItemQty] = useState('1');
    const [itemSubmitting, setItemSubmitting] = useState(false);
    const [itemFeedback, setItemFeedback] = useState(null);
    const [editingProdcode, setEditingProdcode] = useState(null);
    const [editItemProdcode, setEditItemProdcode] = useState('');
    const [editItemQty, setEditItemQty] = useState('1');

    const roleText = String(currentUser?.role || 'USER');
    const roleUpper = roleText.toUpperCase();
    const roleLower = roleText.toLowerCase();
    const isSuperadmin = roleLower === 'superadmin';
    const isAdmin = roleLower === 'admin';
    const showSalesMetaColumns = isAdmin || isSuperadmin;
    const canAccessHr = true;

    // Role permissions:
    // superadmin: add, see details, edit, delete
    // admin: add, see details, edit
    // user: add, see details, edit
    const salesRawRights = currentUser?.rights || (function() { try { return JSON.parse(localStorage.getItem('hope_user') || 'null')?.rights || {}; } catch (_) { return {}; } })();
    const salesSectionRights = salesRawRights.sales || {};
    const hasAddSaleRight = Boolean(
        salesSectionRights.create ??
        salesSectionRights['Add Sale'] ??
        salesRawRights['Add Sale'] ??
        salesRawRights.sales?.create
    );
    const hasEditSaleRight = Boolean(
        salesSectionRights.edit ??
        salesSectionRights['Edit Sale'] ??
        salesRawRights['Edit Sale'] ??
        salesRawRights.sales?.edit
    );
    const hasDeleteSaleRight = Boolean(
        salesSectionRights.delete ??
        salesSectionRights['Delete Sale'] ??
        salesRawRights['Delete Sale'] ??
        salesRawRights.sales?.delete
    );
    const hasDeleteSaleDetailRight = Boolean(
        salesSectionRights['Delete Sale Detail'] ??
        salesRawRights['Delete Sale Detail'] ??
        hasDeleteSaleRight
    );
    const canView = Boolean(
        isSuperadmin ||
        isAdmin ||
        salesSectionRights.view === true ||
        hasAddSaleRight ||
        hasEditSaleRight ||
        hasDeleteSaleRight ||
        hasDeleteSaleDetailRight
    );
    const canAddSale = Boolean(isSuperadmin || isAdmin || hasAddSaleRight);
    const canSeeDetails = Boolean(canView);
    const canEditSale = Boolean(isSuperadmin || isAdmin || hasEditSaleRight);
    const canDeleteSale = Boolean(isSuperadmin || isAdmin || hasDeleteSaleRight);
    const canSoftDeleteSale = Boolean(isSuperadmin || isAdmin || hasDeleteSaleRight || hasDeleteSaleDetailRight);

    const displayName = currentUser?.full_name || currentUser?.name || currentUser?.email || 'User';

    const avatarColors = useMemo(() => {
        if (isSuperadmin) {
            return { bg: '#FACC15', text: '#0F172A', badgeBg: '#FEF08A', badgeText: '#854D0E' };
        }
        if (isAdmin) {
            return { bg: '#9333EA', text: '#FFFFFF', badgeBg: '#F3E8FF', badgeText: '#7E22CE' };
        }
        return { bg: '#00C853', text: '#0F172A', badgeBg: '#DCFCE7', badgeText: '#15803D' };
    }, [isSuperadmin, isAdmin]);

    const authHeaders = useMemo(() => {
        const headers = { 'Content-Type': 'application/json' };
        const userId = currentUser?.id || currentUser?.user_id || FALLBACK_APP_USER_ID;
        const token = currentUser?.token || currentUser?.access_token;
        if (userId) headers['x-user-id'] = userId;
        if (roleUpper) headers['x-user-role'] = roleUpper;
        if (token) headers['Authorization'] = `Bearer ${token}`;
        return headers;
    }, [currentUser, roleUpper]);

    const goView = (viewName) => {
        if (typeof onNavigate === 'function') {
            onNavigate(viewName);
        }
    };

    const handleLogoutClick = () => {
        if (typeof onLogout === 'function') {
            onLogout();
            return;
        }
        try {
            localStorage.removeItem('currentUser');
            localStorage.removeItem('user');
            localStorage.removeItem('token');
        } catch {
            // ignore storage errors
        }
        goView('landing');
    };

    const loadSalesData = async () => {
        if (!canView) {
            setLoading(false);
            return;
        }
        setLoading(true);
        setErrorBanner('');
        try {
            const [custRes, empRes, salesRes] = await Promise.allSettled([
                fetch(`${API_BASE_URL}/api/customers`, { headers: authHeaders }),
                fetch(`${API_BASE_URL}/api/employees`, { headers: authHeaders }),
                fetch(`${API_BASE_URL}/api/sales`, { headers: authHeaders }),
            ]);

            if (custRes.status === 'fulfilled' && custRes.value.ok) {
                const custJson = await custRes.value.json();
                const custList = Array.isArray(custJson)
                    ? custJson
                    : custJson?.customers || custJson?.data || [];
                setCustomers(custList.filter((c) => !c.is_deleted));
            }

            if (empRes.status === 'fulfilled' && empRes.value.ok) {
                const empJson = await empRes.value.json();
                const empList = Array.isArray(empJson)
                    ? empJson
                    : empJson?.employees || empJson?.data || [];
                setEmployees(empList.filter((e) => !e.is_deleted));
            }

            if (salesRes.status === 'fulfilled' && salesRes.value.ok) {
                const salesJson = await salesRes.value.json();
                const list = Array.isArray(salesJson)
                    ? salesJson
                    : salesJson?.sales || salesJson?.data || [];
                setSales(list);
            } else {
                const errJson =
                    salesRes.status === 'fulfilled'
                        ? await salesRes.value.json().catch(() => ({}))
                        : {};
                throw new Error(errJson?.error || 'Failed to load sales records.');
            }
        } catch (err) {
            setErrorBanner(err?.message || 'Unable to load sales data.');
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        loadSalesData();
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [authHeaders]);

    const customerMap = useMemo(() => {
        const map = new Map();
        for (const c of customers) {
            const code = String(c.custno ?? c.id ?? '').trim();
            if (code) {
                const labelName = c.custname || c.name || '';
                map.set(code, labelName ? `${code} \u2014 ${labelName}` : code);
            }
        }
        return map;
    }, [customers]);

    const employeeMap = useMemo(() => {
        const map = new Map();
        for (const e of employees) {
            const code = String(e.empno ?? e.id ?? '').trim();
            const fullName =
                e.full_name ||
                [e.firstname, e.lastname].filter(Boolean).join(' ').trim() ||
                e.name ||
                code;
            if (code) {
                map.set(code, `${code} \u2014 ${fullName}`);
            }
        }
        return map;
    }, [employees]);

    const enrichedSales = useMemo(() => {
        return sales.map((s) => {
            const transno = String(s.transno ?? s.trans_no ?? '').trim();
            const custno = String(s.custno ?? s.cust_no ?? '').trim();
            const empno = String(s.empno ?? s.emp_no ?? '').trim();
            const isDeleted = Boolean(s.is_deleted);

            const customerLabel =
                customerMap.get(custno) ||
                (s.custname ? (custno ? `${custno} - ${s.custname}` : s.custname) : custno || '-');

            const empRawName = s.salesperson_name || s.emp_name || '';
            const employeeLabel =
                employeeMap.get(empno) ||
                (empRawName ? (empno ? `${empno} - ${empRawName}` : empRawName) : empno || '-');

            const totalValue = Number(s.total_amount ?? s.computed_total ?? 0);

            return {
                ...s,
                transno,
                custno,
                empno,
                isDeleted,
                customerLabel,
                employeeLabel,
                totalValue: Number.isFinite(totalValue) ? totalValue : 0,
                stampText: s.stamp || (isDeleted ? 'INACTIVE' : 'ACTIVE'),
            };
        });
    }, [sales, customerMap, employeeMap]);

    const counts = useMemo(() => {
        const activeCount = enrichedSales.filter((s) => !s.isDeleted).length;
        const inactiveCount = enrichedSales.filter((s) => s.isDeleted).length;
        return {
            active: activeCount,
            inactive: inactiveCount,
            all: enrichedSales.length,
        };
    }, [enrichedSales]);

    const filteredSales = useMemo(() => {
        const q = searchQuery.trim().toLowerCase();
        return enrichedSales.filter((item) => {
            if (statusFilter === 'active' && item.isDeleted) return false;
            if (statusFilter === 'inactive' && !item.isDeleted) return false;            if (!q) return true;
            return (
                item.transno.toLowerCase().includes(q) ||
                formatDateDisplay(item.salesdate).toLowerCase().includes(q) ||
                item.customerLabel.toLowerCase().includes(q) ||
                item.employeeLabel.toLowerCase().includes(q) ||
                item.stampText.toLowerCase().includes(q) ||
                String(item.totalValue).toLowerCase().includes(q)
            );
        });
    }, [enrichedSales, statusFilter,  searchQuery]);

    const openCreateModal = () => {
        if (!canAddSale) return;
        setTransNo(generateNextTransNo(sales));
        setSalesDate(getTodayDateInput());
        setSelectedCustNo('');
        setSelectedEmpNo('');
        setFieldErrors({});
        setErrorBanner('');
        setIsCreateOpen(true);
    };

    const handleCreateSale = async (e) => {
        e.preventDefault();
        if (!canAddSale) return;
        const errs = {};
        if (!String(transNo || '').trim()) errs.transno = 'Transaction No is required.';
        if (!String(salesDate || '').trim()) errs.salesdate = 'Sales Date is required.';
        if (!String(selectedCustNo || '').trim()) errs.custno = 'Customer is required.';
        if (!String(selectedEmpNo || '').trim()) errs.empno = 'Employee is required.';

        setFieldErrors(errs);
        if (Object.keys(errs).length > 0) return;

        setSubmitting(true);
        setStatusToast('');
        try {
            const res = await fetch(`${API_BASE_URL}/api/sales`, {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify({
                    transno: String(transNo).trim(),
                    salesdate: salesDate,
                    custno: String(selectedCustNo).trim(),
                    empno: String(selectedEmpNo).trim(),
                }),
            });
            const data = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(data?.error || 'Failed to create sale transaction.');
            }

            setIsCreateOpen(false);
            setStatusToast(`Created sale ${data?.transno || transNo}.`);
            await loadSalesData();
        } catch (err) {
            setFieldErrors({ form: err?.message || 'Unable to create sale transaction.' });
        } finally {
            setSubmitting(false);
        }
    };

    const loadProductMetaForDate = async (asOfDate) => {
        try {
            const query = asOfDate ? `?asOfDate=${encodeURIComponent(formatDateInput(asOfDate))}` : '';
            const res = await fetch(`${API_BASE_URL}/api/sales/meta/products${query}`, {
                headers: authHeaders,
            });
            if (!res.ok) return;
            const json = await res.json().catch(() => ({}));
            const list = Array.isArray(json) ? json : json?.products || [];
            setProductOptions(list);
            if (list.length > 0 && !newItemProdcode) {
                setNewItemProdcode(String(list[0].prodcode));
            }
        } catch {
            // ignore meta fetch failure
        }
    };

    const openDetailsModal = async (saleRow, focusEditFirst = false) => {
        if (!canSeeDetails) return;
        const tNo = String(saleRow?.transno || '').trim();
        if (!tNo) return;

        setDetailLoading(true);
        setDetailError('');
        setItemFeedback(null);
        setEditingProdcode(null);
        setNewItemQty('1');
        setSelectedSaleDetail({
            sale: saleRow,
            items: [],
        });

        await loadProductMetaForDate(saleRow.salesdate);

        try {
            const res = await fetch(`${API_BASE_URL}/api/sales/${encodeURIComponent(tNo)}/details`, {
                headers: authHeaders,
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                setDetailError(json?.error || 'Showing saved header summary.');
                setSelectedSaleDetail({
                    sale: saleRow,
                    items: [],
                });
            } else {
                const items = Array.isArray(json?.items) ? json.items : [];
                setSelectedSaleDetail({
                    sale: json?.sale || saleRow,
                    items,
                });
                if (focusEditFirst && items.length > 0 && canEditSale) {
                    const first = items[0];
                    setEditingProdcode(first.prodcode);
                    setEditItemProdcode(String(first.prodcode));
                    setEditItemQty(String(first.quantity ?? 1));
                }
            }
        } catch (err) {
            setDetailError(err?.message || 'Unable to load sale line items.');
        } finally {
            setDetailLoading(false);
        }
    };

    const closeDetailsModal = () => {
        setSelectedSaleDetail(null);
        setDetailError('');
        setItemFeedback(null);
        setEditingProdcode(null);
    };

    const selectedNewProduct = useMemo(
        () => productOptions.find((p) => String(p.prodcode) === String(newItemProdcode)) || null,
        [productOptions, newItemProdcode]
    );

    const selectedEditProduct = useMemo(
        () => productOptions.find((p) => String(p.prodcode) === String(editItemProdcode)) || null,
        [productOptions, editItemProdcode]
    );

    const previewNewLineAmount = useMemo(() => {
        const qty = Number(newItemQty);
        const price = Number(selectedNewProduct?.unitprice);
        if (!Number.isFinite(qty) || qty <= 0 || !Number.isFinite(price)) return null;
        return qty * price;
    }, [newItemQty, selectedNewProduct]);

    const handleAddLineItem = async (e) => {
        e.preventDefault();
        if (!canEditSale || !selectedSaleDetail?.sale?.transno) return;
        const tNo = String(selectedSaleDetail.sale.transno).trim();
        const qty = Number(newItemQty);

        if (!newItemProdcode) {
            setItemFeedback({ type: 'error', text: 'Please select a product.' });
            return;
        }
        if (!Number.isFinite(qty) || qty <= 0) {
            setItemFeedback({ type: 'error', text: 'Quantity must be greater than 0.' });
            return;
        }

        setItemSubmitting(true);
        setItemFeedback(null);
        try {
            const res = await fetch(`${API_BASE_URL}/api/sales/${encodeURIComponent(tNo)}/items`, {
                method: 'POST',
                headers: authHeaders,
                body: JSON.stringify({
                    prodcode: newItemProdcode,
                    quantity: qty,
                }),
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                setItemFeedback({ type: 'error', text: json?.error || 'Failed to add line item.' });
                return;
            }
            setSelectedSaleDetail({
                sale: json?.sale || selectedSaleDetail.sale,
                items: Array.isArray(json?.items) ? json.items : [],
            });
            setNewItemQty('1');
            setItemFeedback({ type: 'success', text: `Added ${newItemProdcode} (${qty}).` });
            await loadSalesData();
        } catch (err) {
            setItemFeedback({ type: 'error', text: err?.message || 'Network error while adding item.' });
        } finally {
            setItemSubmitting(false);
        }
    };

    const startEditLineItem = (item) => {
        if (!canEditSale) return;
        setEditingProdcode(item.prodcode);
        setEditItemProdcode(String(item.prodcode));
        setEditItemQty(String(item.quantity ?? 1));
        setItemFeedback(null);
    };

    const cancelEditLineItem = () => {
        setEditingProdcode(null);
        setEditItemProdcode('');
        setEditItemQty('1');
    };

    const handleSaveEditLineItem = async (currentProdcode) => {
        if (!canEditSale || !selectedSaleDetail?.sale?.transno) return;
        const tNo = String(selectedSaleDetail.sale.transno).trim();
        const qty = Number(editItemQty);

        if (!editItemProdcode) {
            setItemFeedback({ type: 'error', text: 'Please select a product.' });
            return;
        }
        if (!Number.isFinite(qty) || qty <= 0) {
            setItemFeedback({ type: 'error', text: 'Quantity must be greater than 0.' });
            return;
        }

        setItemSubmitting(true);
        setItemFeedback(null);
        try {
            const res = await fetch(
                `${API_BASE_URL}/api/sales/${encodeURIComponent(tNo)}/items/${encodeURIComponent(currentProdcode)}`,
                {
                    method: 'PUT',
                    headers: authHeaders,
                    body: JSON.stringify({
                        prodcode: editItemProdcode,
                        quantity: qty,
                    }),
                }
            );
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                setItemFeedback({ type: 'error', text: json?.error || 'Failed to update line item.' });
                return;
            }
            setSelectedSaleDetail({
                sale: json?.sale || selectedSaleDetail.sale,
                items: Array.isArray(json?.items) ? json.items : [],
            });
            cancelEditLineItem();
            setItemFeedback({ type: 'success', text: `Updated line item (${editItemProdcode}).` });
            await loadSalesData();
        } catch (err) {
            setItemFeedback({ type: 'error', text: err?.message || 'Network error while updating item.' });
        } finally {
            setItemSubmitting(false);
        }
    };

    const handleDeleteLineItem = async (prodcode) => {
        if (!canSoftDeleteSale || !selectedSaleDetail?.sale?.transno) return;
        const tNo = String(selectedSaleDetail.sale.transno).trim();
        setItemSubmitting(true);
        setItemFeedback(null);
        try {
            const res = await fetch(
                `${API_BASE_URL}/api/sales/${encodeURIComponent(tNo)}/items/${encodeURIComponent(prodcode)}`,
                {
                    method: 'DELETE',
                    headers: authHeaders,
                }
            );
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                setItemFeedback({ type: 'error', text: json?.error || 'Failed to delete line item.' });
                return;
            }
            setSelectedSaleDetail({
                sale: json?.sale || selectedSaleDetail.sale,
                items: Array.isArray(json?.items) ? json.items : [],
            });
            if (String(editingProdcode) === String(prodcode)) {
                cancelEditLineItem();
            }
            setItemFeedback({ type: 'success', text: `Deleted line item ${prodcode}.` });
            await loadSalesData();
        } catch (err) {
            setItemFeedback({ type: 'error', text: err?.message || 'Network error while deleting item.' });
        } finally {
            setItemSubmitting(false);
        }
    };

    const handleDeleteSaleRow = async (saleRow) => {
        if (!canSoftDeleteSale) return;
        const tNo = String(saleRow?.transno || '').trim();
        if (!tNo) return;
        if (!window.confirm(`Mark sale ${tNo} as Inactive?`)) return;

        setErrorBanner('');
        setStatusToast('');
        try {
            const res = await fetch(`${API_BASE_URL}/api/sales/${encodeURIComponent(tNo)}`, {
                method: 'DELETE',
                headers: authHeaders,
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                // Show exactly what the server said so a 400 is easy to diagnose
                throw new Error(json?.error || json?.message || `Failed to delete sale ${tNo} (HTTP ${res.status}).`);
            }
            setStatusToast(`Sale ${tNo} marked as Inactive.`);
            if (String(selectedSaleDetail?.sale?.transno) === tNo) {
                closeDetailsModal();
            }
            await loadSalesData();
        } catch (err) {
            setErrorBanner(err?.message || `Unable to delete sale ${tNo}.`);
        }
    };

    const handleRestoreSaleRow = async (saleRow) => {
        if (!canSoftDeleteSale) return;
        const tNo = String(saleRow?.transno || '').trim();
        if (!tNo) return;
        if (!window.confirm(`Restore sale ${tNo} to Active?`)) return;

        setErrorBanner('');
        setStatusToast('');
        try {
            const res = await fetch(`${API_BASE_URL}/api/sales/${encodeURIComponent(tNo)}/restore`, {
                method: 'PATCH',
                headers: authHeaders,
            });
            const json = await res.json().catch(() => ({}));
            if (!res.ok) {
                throw new Error(json?.error || `Failed to restore sale ${tNo} (HTTP ${res.status}).`);
            }
            setStatusToast(`Sale ${tNo} restored to Active.`);
            await loadSalesData();
        } catch (err) {
            setErrorBanner(err?.message || `Unable to restore sale ${tNo}.`);
        }
    };

    return (
        <div
            style={{
                display: 'flex',
                minHeight: '100vh',
                width: '100%',
                background: '#F8FAFC',
                fontFamily: "'Plus Jakarta Sans', sans-serif",
                boxSizing: 'border-box',
                scrollbarGutter: 'stable',
            }}
        >
            {/* ----------------- SIDEBAR (LOCKED 256px) ----------------- */}
            <aside
                style={{
                    width: '256px',
                    minWidth: '256px',
                    maxWidth: '256px',
                    background: '#0B1120',
                    color: '#94A3B8',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                    flexShrink: 0,
                    boxSizing: 'border-box',
                }}
            >
                <div>
                    <div
                        style={{
                            height: '64px',
                            minHeight: '64px',
                            padding: '0 20px',
                            borderBottom: '1px solid rgba(255,255,255,0.05)',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'space-between',
                            boxSizing: 'border-box',
                        }}
                    >
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
                            <div
                                style={{
                                    width: '32px',
                                    height: '32px',
                                    background: '#4F46E5',
                                    borderRadius: '8px',
                                    display: 'flex',
                                    alignItems: 'center',
                                    justifyContent: 'center',
                                    flexShrink: 0,
                                }}
                            >
                                <BrandLayersIcon size={16} stroke="#FFFFFF" />
                            </div>
                            <span
                                style={{
                                    fontWeight: 800,
                                    fontSize: '0.95rem',
                                    color: '#FFFFFF',
                                    whiteSpace: 'nowrap',
                                    letterSpacing: '-0.2px',
                                }}
                            >
                                HOPE, Inc. ERP
                            </span>
                        </div>
                        <svg
                            width="16"
                            height="16"
                            viewBox="0 0 24 24"
                            fill="none"
                            stroke="#64748B"
                            strokeWidth="1.9"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            style={{ cursor: 'pointer', flexShrink: 0 }}
                        >
                            <rect x="3" y="3" width="18" height="18" rx="2" />
                            <line x1="9" y1="3" x2="9" y2="21" />
                        </svg>
                    </div>

                    <nav style={{ padding: '16px 12px', fontSize: '0.86rem', boxSizing: 'border-box' }}>
                        <div
                            style={{
                                padding: '4px 12px 10px',
                                fontSize: '0.68rem',
                                fontWeight: 700,
                                textTransform: 'uppercase',
                                color: '#64748B',
                                letterSpacing: '0.6px',
                            }}
                        >
                            WORKSPACE
                        </div>

                        <button type="button" onClick={() => goView('dashboard')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <rect x="3" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="3" width="7" height="7" rx="1" />
                                <rect x="14" y="14" width="7" height="7" rx="1" />
                                <rect x="3" y="14" width="7" height="7" rx="1" />
                            </svg>
                            <span>Dashboard</span>
                        </button>

                        <button type="button" onClick={() => goView('customers')} style={navItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                                <circle cx="12" cy="7" r="4" />
                            </svg>
                            <span>Customers</span>
                        </button>

                        <button type="button" onClick={() => goView('products')} style={navItemStyle}>
                            <BrandLayersIcon size={17} stroke="currentColor" />
                            <span>Products</span>
                        </button>

                            <button type="button" onClick={() => goView('hr')} style={navItemStyle}>
                                <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                    <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                                    <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
                                </svg>
                                <span>Human Resources</span>
                            </button>

                        <button type="button" onClick={() => goView('sales')} style={activeNavItemStyle}>
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <line x1="18" y1="20" x2="18" y2="10" />
                                <line x1="12" y1="20" x2="12" y2="4" />
                                <line x1="6" y1="20" x2="6" y2="14" />
                            </svg>
                            <span>Sales</span>
                        </button>

                        <button
                            type="button"
                            onClick={() => goView('reports')}
                            style={{ ...navItemStyle, marginBottom: '18px' }}
                        >
                            <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                <polyline points="14 2 14 8 20 8" />
                                <line x1="16" y1="13" x2="8" y2="13" />
                                <line x1="16" y1="17" x2="8" y2="17" />
                            </svg>
                            <span>Reports</span>
                        </button>

                        {(isSuperadmin || isAdmin) && (
                            <>
                                <div
                                    style={{
                                        padding: '4px 12px 10px',
                                        fontSize: '0.68rem',
                                        fontWeight: 700,
                                        textTransform: 'uppercase',
                                        color: '#64748B',
                                        letterSpacing: '0.6px',
                                    }}
                                >
                                    ADMINISTRATION
                                </div>
                                <button type="button" onClick={() => goView('user-management')} style={navItemStyle}>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                        <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                                        <circle cx="9" cy="7" r="4" />
                                        <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                                        <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                                    </svg>
                                    <span>User Management</span>
                                </button>
                                {isSuperadmin && (
                                <button type="button" onClick={() => goView?.('audit-logs')} className={typeof navItemClass === 'function' ? navItemClass('audit-logs') : undefined} style={typeof navItemStyle !== 'undefined' ? navItemStyle : undefined}>
                                    <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                                        <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                                        <polyline points="14 2 14 8 20 8" />
                                        <line x1="8" y1="13" x2="16" y2="13" />
                                        <line x1="8" y1="17" x2="16" y2="17" />
                                    </svg>
                                    <span>Audit Logs</span>
                                </button>
                                )}
                            </>
                        )}
                    </nav>
                </div>

                {/* Footer Profile */}
                <div
                    style={{
                        padding: '16px 20px',
                        borderTop: '1px solid rgba(255,255,255,0.05)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px',
                        boxSizing: 'border-box',
                    }}
                >
                    <div
                        style={{
                            width: '36px',
                            height: '36px',
                            minWidth: '36px',
                            minHeight: '36px',
                            flexShrink: 0,
                            background: avatarColors.bg,
                            color: avatarColors.text,
                            fontWeight: 800,
                            borderRadius: '50%',
                            display: 'flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            fontSize: '0.82rem',
                            lineHeight: 1,
                            letterSpacing: '0px',
                        }}
                    >
                        {getInitials(displayName)}
                    </div>
                    <div style={{ minWidth: 0 }}>
                        <div
                            style={{
                                color: '#FFFFFF',
                                fontWeight: 600,
                                fontSize: '0.82rem',
                                whiteSpace: 'nowrap',
                                overflow: 'hidden',
                                textOverflow: 'ellipsis',
                            }}
                        >
                            {displayName}
                        </div>
                        <span
                            style={{
                                display: 'inline-block',
                                background: avatarColors.badgeBg,
                                color: avatarColors.badgeText,
                                padding: '2px 6px',
                                borderRadius: '4px',
                                fontSize: '0.62rem',
                                fontWeight: 800,
                                lineHeight: 1.2,
                            }}
                        >
                            {roleUpper}
                        </span>
                    </div>
                    <button
                        type="button"
                        onClick={handleLogoutClick}
                        style={{
                            background: 'none',
                            border: 'none',
                            color: '#64748B',
                            fontFamily: 'inherit',
                            fontSize: '0.78rem',
                            fontWeight: 500,
                            cursor: 'pointer',
                            flexShrink: 0,
                            padding: '4px',
                        }}
                    >
                        Logout
                    </button>
                </div>
            </aside>

            {/* ----------------- MAIN CONTENT AREA ----------------- */}
            <main style={{ flex: 1, minWidth: 0, display: 'flex', flexDirection: 'column', boxSizing: 'border-box' }}>
                <header
                    style={{
                        height: '64px',
                        minHeight: '64px',
                        background: '#FFFFFF',
                        borderBottom: '1px solid #E2E8F0',
                        padding: '0 32px',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        boxSizing: 'border-box',
                    }}
                >
                    <h2 style={{ fontSize: '1rem', fontWeight: 700, color: '#0F172A', margin: 0 }}>
                        Sales Management
                    </h2>
                    <span
                        style={{
                            background: avatarColors.badgeBg,
                            color: avatarColors.badgeText,
                            padding: '4px 8px',
                            borderRadius: '4px',
                            fontSize: '0.68rem',
                            fontWeight: 800,
                        }}
                    >
                        {roleUpper}
                    </span>
                </header>

                <div style={{ padding: '28px 40px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
                    {!canView ? (
                        <div
                            style={{
                                background: '#FFFFFF',
                                border: '1px solid #FECACA',
                                borderRadius: '12px',
                                padding: '40px',
                                textAlign: 'center',
                            }}
                        >
                            <h3 style={{ color: '#991B1B', margin: '0 0 8px 0', fontWeight: 800 }}>
                                Access Denied
                            </h3>
                            <p style={{ color: '#64748B', margin: '0 0 18px 0', fontSize: '0.9rem' }}>
                                You do not have permission to view Sales Management.
                            </p>
                            <button
                                type="button"
                                onClick={() => onNavigate?.('dashboard')}
                                style={{
                                    background: '#312E81',
                                    color: '#FFFFFF',
                                    border: 'none',
                                    padding: '10px 18px',
                                    borderRadius: '8px',
                                    fontFamily: 'inherit',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                Back to Dashboard
                            </button>
                        </div>
                    ) : (
                        <>
{errorBanner && (
                        <div
                            style={{
                                background: '#FEE2E2',
                                border: '1px solid #FCA5A5',
                                color: '#991B1B',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                fontSize: '0.82rem',
                                fontWeight: 600,
                                marginBottom: '16px',
                            }}
                        >
                            {errorBanner}
                        </div>
                    )}

                    {statusToast && (
                        <div
                            style={{
                                background: '#DCFCE7',
                                border: '1px solid #86EFAC',
                                color: '#166534',
                                padding: '12px 16px',
                                borderRadius: '8px',
                                fontSize: '0.82rem',
                                fontWeight: 600,
                                marginBottom: '16px',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}
                        >
                            <span>{statusToast}</span>
                            <button
                                type="button"
                                onClick={() => setStatusToast('')}
                                style={{
                                    background: 'none',
                                    border: 'none',
                                    color: '#166534',
                                    cursor: 'pointer',
                                    fontWeight: 700,
                                    fontFamily: 'inherit',
                                }}
                            >
                                {'\u00D7'}
                            </button>
                        </div>
                    )}

                    {/* Single-Row Top Header Toolbar (Matches HR) */}
                    <div
                        style={{
                            display: 'flex',
                            justifyContent: 'space-between',
                            alignItems: 'center',
                            gap: '16px',
                            flexWrap: 'wrap',
                            marginBottom: '22px',
                        }}
                    >
                        <h1
                            style={{
                                fontSize: '1.65rem',
                                fontWeight: 800,
                                color: '#09090B',
                                letterSpacing: '-0.5px',
                                margin: 0,
                            }}
                        >
                            Sales
                        </h1>

                        <div
                            style={{
                                display: 'flex',
                                alignItems: 'center',
                                gap: '10px',
                                flexWrap: 'wrap',
                            }}
                        >
                            {/* Segmented Status Pills: Active (n) | Inactive (n) | All (n) */}
                            <div
                                style={{
                                    display: 'inline-flex',
                                    alignItems: 'center',
                                    background: '#F1F5F9',
                                    padding: '3px',
                                    borderRadius: '9px',
                                    border: '1px solid #E2E8F0',
                                    gap: '2px',
                                }}
                            >
                                {[
                                    { key: 'active', label: `Active (${counts.active})` },
                                    { key: 'inactive', label: `Inactive (${counts.inactive})` },
                                    { key: 'all', label: `All (${counts.all})` },
                                ].map((tab) => {
                                    const isActive = statusFilter === tab.key;
                                    return (
                                        <button
                                            key={tab.key}
                                            type="button"
                                            onClick={() => setStatusFilter(tab.key)}
                                            style={{
                                                padding: '6px 12px',
                                                borderRadius: '7px',
                                                border: isActive ? '1px solid #E2E8F0' : '1px solid transparent',
                                                fontFamily: 'inherit',
                                                fontSize: '0.78rem',
                                                fontWeight: isActive ? 700 : 500,
                                                color: isActive ? '#0F172A' : '#64748B',
                                                background: isActive ? '#FFFFFF' : 'transparent',
                                                boxShadow: isActive ? '0 1px 2px rgba(15, 23, 42, 0.06)' : 'none',
                                                cursor: 'pointer',
                                                whiteSpace: 'nowrap',
                                            }}
                                        >
                                            {tab.label}
                                        </button>
                                    );
                                })}
                            </div>

                            {/* Search Input */}
                            <input
                                type="text"
                                placeholder="Search sales..."
                                value={searchQuery}
                                onChange={(e) => setSearchQuery(e.target.value)}
                                style={{
                                    width: '210px',
                                    padding: '8px 13px',
                                    borderRadius: '9px',
                                    border: '1px solid #E2E8F0',
                                    fontFamily: 'inherit',
                                    fontSize: '0.8rem',
                                    color: '#0F172A',
                                    background: '#FFFFFF',
                                    boxSizing: 'border-box',
                                    outline: 'none',
                                }}
                            />

                            {/* Primary Action Button */}
                            {canAddSale && (
                                <button
                                    type="button"
                                    onClick={openCreateModal}
                                    style={{
                                        background: '#312E81',
                                        color: '#FFFFFF',
                                        border: 'none',
                                        padding: '8px 16px',
                                        borderRadius: '9px',
                                        fontFamily: 'inherit',
                                        fontSize: '0.8rem',
                                        fontWeight: 700,
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    + Add Sale
                                </button>
                            )}
                        </div>
                    </div>

                    {/* Data Table Card (Matches HR) */}
                    <div
                        style={{
                            background: '#FFFFFF',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            overflowX: 'auto',
                        }}
                    >
                        <table
                            style={{
                                width: '100%',
                                borderCollapse: 'collapse',
                                fontSize: '0.84rem',
                                textAlign: 'left',
                            }}
                        >
                            <thead>
                            <tr style={{ background: '#F8FAFC', borderBottom: '1px solid #E2E8F0' }}>
                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'left', whiteSpace: 'nowrap' }}>Trans No.</th>
                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'left', whiteSpace: 'nowrap' }}>Sales Date</th>
                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'left', whiteSpace: 'nowrap' }}>Customer</th>
                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'left', whiteSpace: 'nowrap' }}>Employee</th>
                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right', whiteSpace: 'nowrap' }}>Total</th>
                                {showSalesMetaColumns && <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'left', whiteSpace: 'nowrap' }}>Status</th>}
                                {showSalesMetaColumns && <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'left', whiteSpace: 'nowrap' }}>Stamp</th>}
                                <th style={{ padding: '12px 16px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right', whiteSpace: 'nowrap' }}>Actions</th>
                            </tr>
                            </thead>
                            <tbody>
                            {loading ? (
                                <tr>
                                    <td colSpan={showSalesMetaColumns ? 8 : 6} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
                                        Loading sales transactions...
                                    </td>
                                </tr>
                            ) : filteredSales.length === 0 ? (
                                <tr>
                                    <td colSpan={showSalesMetaColumns ? 8 : 6} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
                                        No sales found.
                                    </td>
                                </tr>
                            ) : (
                                filteredSales.map((row, idx) => (
                                    <tr
                                        key={row.transno}
                                        onClick={() => openDetailsModal(row, false)}
                                        style={{
                                            borderBottom: '1px solid #F1F5F9',
                                            background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
                                            cursor: 'pointer',
                                        }}
                                    >
                                        <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap' }}>
                                            {row.transno}
                                        </td>
                                        <td style={{ padding: '12px 16px', color: '#334155', whiteSpace: 'nowrap' }}>
                                            {formatDateDisplay(row.salesdate)}
                                        </td>
                                        <td style={{ padding: '12px 16px', color: '#334155', fontWeight: 500 }}>
                                            {row.customerLabel}
                                        </td>
                                        <td style={{ padding: '12px 16px', color: '#334155', fontWeight: 500 }}>
                                            {row.employeeLabel}
                                        </td>
                                        <td style={{ padding: '12px 16px', fontWeight: 700, color: '#0F172A', whiteSpace: 'nowrap', textAlign: 'right' }}>
                                            {formatCurrency(row.totalValue)}
                                        </td>
                                        {showSalesMetaColumns && (
                                            <td style={{ padding: '12px 16px', whiteSpace: 'nowrap', textAlign: 'left' }}>
                                                <span
                                                    style={{
                                                        display: 'inline-block',
                                                        padding: '3px 9px',
                                                        borderRadius: '999px',
                                                        fontSize: '0.72rem',
                                                        fontWeight: 700,
                                                        background: row.isDeleted ? '#FEE2E2' : '#DCFCE7',
                                                        color: row.isDeleted ? '#991B1B' : '#166534',
                                                    }}
                                                >
                                                    {row.isDeleted ? 'Inactive' : 'Active'}
                                                </span>
                                            </td>
                                        )}
                                        {showSalesMetaColumns && (
                                            <td style={{ padding: '12px 16px', color: '#64748B', fontSize: '0.78rem', whiteSpace: 'nowrap', textAlign: 'left' }}>
                                                {row.stampText}
                                            </td>
                                        )}
                                        <td
                                            style={{ padding: '12px 16px', textAlign: 'right', whiteSpace: 'nowrap' }}
                                            onClick={(e) => e.stopPropagation()}
                                        >
                                            <div style={{ display: 'inline-flex', gap: '6px', alignItems: 'center' }}>
                                                {canSeeDetails && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openDetailsModal(row, false)}
                                                        style={rowActionBtnStyle}
                                                    >
                                                        Details
                                                    </button>
                                                )}
                                                {canEditSale && !row.isDeleted && (
                                                    <button
                                                        type="button"
                                                        onClick={() => openDetailsModal(row, true)}
                                                        style={rowActionBtnStyle}
                                                    >
                                                        Edit
                                                    </button>
                                                )}
                                                {canSoftDeleteSale && !row.isDeleted && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleDeleteSaleRow(row)}
                                                        style={deleteActionBtnStyle}
                                                    >
                                                        Delete
                                                    </button>
                                                )}
                                                {canSoftDeleteSale && row.isDeleted && (
                                                    <button
                                                        type="button"
                                                        onClick={() => handleRestoreSaleRow(row)}
                                                        style={rowActionBtnStyle}
                                                    >
                                                        Restore
                                                    </button>
                                                )}
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                            </tbody>
                        </table>
                    </div>
                        </>
                    )}
                </div>
            </main>

            {/* ----------------- CREATE SALE MODAL ----------------- */}
            {isCreateOpen && canAddSale && (
                <div
                    onClick={() => setIsCreateOpen(false)}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '16px',
                        zIndex: 999,
                    }}
                >
                    <form
                        onSubmit={handleCreateSale}
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: '450px',
                            background: '#FFFFFF',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            padding: '22px',
                        }}
                    >
                        <h3 style={{ margin: '0 0 14px', fontSize: '1rem', fontWeight: 700, color: '#0F172A' }}>
                            New Sale Transaction
                        </h3>

                        {fieldErrors.form && (
                            <div
                                style={{
                                    marginBottom: '12px',
                                    padding: '8px 10px',
                                    borderRadius: '8px',
                                    background: '#FEF2F2',
                                    border: '1px solid #FECACA',
                                    color: '#B91C1C',
                                    fontSize: '0.78rem',
                                }}
                            >
                                {fieldErrors.form}
                            </div>
                        )}

                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                Transaction No
                            </label>
                            <input
                                type="text"
                                value={transNo}
                                onChange={(e) => setTransNo(e.target.value)}
                                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.82rem', boxSizing: 'border-box' }}
                            />
                            {fieldErrors.transno && (
                                <div style={{ color: '#DC2626', fontSize: '0.72rem', marginTop: '3px' }}>{fieldErrors.transno}</div>
                            )}
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                Sales Date
                            </label>
                            <input
                                type="date"
                                value={salesDate}
                                onChange={(e) => setSalesDate(e.target.value)}
                                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.82rem', boxSizing: 'border-box' }}
                            />
                            {fieldErrors.salesdate && (
                                <div style={{ color: '#DC2626', fontSize: '0.72rem', marginTop: '3px' }}>{fieldErrors.salesdate}</div>
                            )}
                        </div>

                        <div style={{ marginBottom: '12px' }}>
                            <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                Customer
                            </label>
                            <select
                                value={selectedCustNo}
                                onChange={(e) => setSelectedCustNo(e.target.value)}
                                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.82rem', background: '#FFFFFF', boxSizing: 'border-box' }}
                            >
                                <option value="">Select customer...</option>
                                {customers.map((c) => {
                                    const code = String(c.custno ?? c.id ?? '');
                                    return (
                                        <option key={code} value={code}>
                                            {code} {'\u2014'} {c.custname || c.name || code}
                                        </option>
                                    );
                                })}
                            </select>
                            {fieldErrors.custno && (
                                <div style={{ color: '#DC2626', fontSize: '0.72rem', marginTop: '3px' }}>{fieldErrors.custno}</div>
                            )}
                        </div>

                        <div style={{ marginBottom: '18px' }}>
                            <label style={{ display: 'block', fontSize: '0.76rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                Employee
                            </label>
                            <select
                                value={selectedEmpNo}
                                onChange={(e) => setSelectedEmpNo(e.target.value)}
                                style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #CBD5E1', fontSize: '0.82rem', background: '#FFFFFF', boxSizing: 'border-box' }}
                            >
                                <option value="">Select employee...</option>
                                {employees.map((emp) => {
                                    const code = String(emp.empno ?? emp.id ?? '');
                                    const empName =
                                        emp.full_name ||
                                        [emp.firstname, emp.lastname].filter(Boolean).join(' ').trim() ||
                                        code;
                                    return (
                                        <option key={code} value={code}>
                                            {code} {'\u2014'} {empName}
                                        </option>
                                    );
                                })}
                            </select>
                            {fieldErrors.empno && (
                                <div style={{ color: '#DC2626', fontSize: '0.72rem', marginTop: '3px' }}>{fieldErrors.empno}</div>
                            )}
                        </div>

                        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '8px' }}>
                            <button
                                type="button"
                                onClick={() => setIsCreateOpen(false)}
                                style={rowActionBtnStyle}
                            >
                                Cancel
                            </button>
                            <button
                                type="submit"
                                disabled={submitting}
                                style={{
                                    padding: '6px 14px',
                                    borderRadius: '6px',
                                    border: 'none',
                                    background: '#312E81',
                                    color: '#FFFFFF',
                                    fontSize: '0.78rem',
                                    fontWeight: 600,
                                    cursor: 'pointer',
                                }}
                            >
                                {submitting ? 'Saving...' : 'Create Sale'}
                            </button>
                        </div>
                    </form>
                </div>
            )}

            {/* ----------------- SALE DETAILS MODAL ----------------- */}
            {selectedSaleDetail && canSeeDetails && (
                <div
                    onClick={closeDetailsModal}
                    style={{
                        position: 'fixed',
                        inset: 0,
                        background: 'rgba(15, 23, 42, 0.5)',
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        padding: '16px',
                        zIndex: 1000,
                    }}
                >
                    <div
                        onClick={(e) => e.stopPropagation()}
                        style={{
                            width: '100%',
                            maxWidth: '820px',
                            maxHeight: '88vh',
                            overflowY: 'auto',
                            background: '#FFFFFF',
                            borderRadius: '12px',
                            border: '1px solid #E2E8F0',
                            padding: '22px',
                        }}
                    >
                        <div
                            style={{
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'flex-start',
                                gap: '12px',
                                paddingBottom: '12px',
                                borderBottom: '1px solid #E2E8F0',
                            }}
                        >
                            <div>
                                <h3 style={{ margin: 0, fontSize: '1.05rem', fontWeight: 700, color: '#0F172A' }}>
                                    Sale Details {'\u2014'} {selectedSaleDetail.sale?.transno || 'Transaction'}
                                </h3>
                                <div style={{ marginTop: '4px', fontSize: '0.78rem', color: '#64748B' }}>
                                    Date: {formatDateDisplay(selectedSaleDetail.sale?.salesdate)} {'\u2022'} Customer:{' '}
                                    {customerMap.get(String(selectedSaleDetail.sale?.custno || '')) ||
                                        selectedSaleDetail.sale?.custname ||
                                        selectedSaleDetail.sale?.custno ||
                                        '\u2014'}{' '}
                                    {'\u2022'} Employee:{' '}
                                    {employeeMap.get(String(selectedSaleDetail.sale?.empno || '')) ||
                                        selectedSaleDetail.sale?.salesperson_name ||
                                        selectedSaleDetail.sale?.empno ||
                                        '\u2014'}
                                </div>
                            </div>
                            <button
                                type="button"
                                onClick={closeDetailsModal}
                                style={rowActionBtnStyle}
                            >
                                Close
                            </button>
                        </div>

                        {detailError && (
                            <div
                                style={{
                                    marginTop: '12px',
                                    padding: '8px 12px',
                                    borderRadius: '8px',
                                    background: '#FFFBEB',
                                    border: '1px solid #FDE68A',
                                    color: '#92400E',
                                    fontSize: '0.78rem',
                                }}
                            >
                                {detailError}
                            </div>
                        )}

                        {itemFeedback && (
                            <div
                                style={{
                                    marginTop: '12px',
                                    padding: '8px 12px',
                                    borderRadius: '8px',
                                    background: itemFeedback.type === 'error' ? '#FEF2F2' : '#ECFDF5',
                                    border: `1px solid ${itemFeedback.type === 'error' ? '#FECACA' : '#A7F3D0'}`,
                                    color: itemFeedback.type === 'error' ? '#B91C1C' : '#065F46',
                                    fontSize: '0.78rem',
                                    fontWeight: 600,
                                }}
                            >
                                {itemFeedback.text}
                            </div>
                        )}

                        {/* Add Line Item Form */}
                        {canEditSale && (
                            <form
                                onSubmit={handleAddLineItem}
                                style={{
                                    marginTop: '14px',
                                    padding: '12px',
                                    borderRadius: '10px',
                                    background: '#F8FAFC',
                                    border: '1px solid #E2E8F0',
                                    display: 'grid',
                                    gridTemplateColumns: '2fr 1fr 1fr 1fr auto',
                                    gap: '10px',
                                    alignItems: 'end',
                                }}
                            >
                                <div>
                                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                        Product
                                    </label>
                                    <select
                                        value={newItemProdcode}
                                        onChange={(e) => setNewItemProdcode(e.target.value)}
                                        disabled={itemSubmitting || productOptions.length === 0}
                                        style={{ width: '100%', padding: '7px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.8rem', background: '#FFFFFF' }}
                                    >
                                        <option value="">Select product...</option>
                                        {productOptions.map((p) => (
                                            <option key={p.prodcode} value={p.prodcode}>
                                                {p.prodcode} {'\u2014'} {p.description}
                                            </option>
                                        ))}
                                    </select>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                        Quantity
                                    </label>
                                    <input
                                        type="number"
                                        min="1"
                                        step="1"
                                        value={newItemQty}
                                        onChange={(e) => setNewItemQty(e.target.value)}
                                        disabled={itemSubmitting}
                                        style={{ width: '100%', padding: '7px 8px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.8rem', background: '#FFFFFF' }}
                                    />
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                        Unit Price
                                    </label>
                                    <div style={{ padding: '7px 8px', fontSize: '0.8rem', fontWeight: 700, color: '#0F172A' }}>
                                        {formatCurrency(selectedNewProduct?.unitprice)}
                                    </div>
                                </div>

                                <div>
                                    <label style={{ display: 'block', fontSize: '0.72rem', fontWeight: 600, color: '#475569', marginBottom: '4px' }}>
                                        Line Total
                                    </label>
                                    <div style={{ padding: '7px 8px', fontSize: '0.8rem', fontWeight: 700, color: '#312E81' }}>
                                        {formatCurrency(previewNewLineAmount)}
                                    </div>
                                </div>

                                <button
                                    type="submit"
                                    disabled={itemSubmitting}
                                    style={{
                                        padding: '7px 12px',
                                        borderRadius: '6px',
                                        border: 'none',
                                        background: '#312E81',
                                        color: '#FFFFFF',
                                        fontSize: '0.78rem',
                                        fontWeight: 600,
                                        cursor: 'pointer',
                                        whiteSpace: 'nowrap',
                                    }}
                                >
                                    {itemSubmitting ? 'Saving...' : '+ Add Item'}
                                </button>
                            </form>
                        )}

                        {/* Line Items Table */}
                        <div style={{ marginTop: '14px', overflowX: 'auto' }}>
                            <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.8rem' }}>
                                <thead>
                                <tr style={{ borderBottom: '1px solid #E2E8F0', color: '#64748B', fontSize: '0.72rem', textAlign: 'left' }}>
                                    <th style={{ padding: '8px' }}>Product</th>
                                    <th style={{ padding: '8px' }}>Description</th>
                                    <th style={{ padding: '8px' }}>Qty</th>
                                    <th style={{ padding: '8px' }}>Unit Price</th>
                                    <th style={{ padding: '8px' }}>Line Total</th>
                                    <th style={{ padding: '8px', textAlign: 'right' }}>Actions</th>
                                </tr>
                                </thead>
                                <tbody>
                                {detailLoading ? (
                                    <tr>
                                        <td colSpan={6} style={{ padding: '16px', textAlign: 'center', color: '#64748B' }}>
                                            Loading line items...
                                        </td>
                                    </tr>
                                ) : (selectedSaleDetail.items || []).length === 0 ? (
                                    <tr>
                                        <td colSpan={6} style={{ padding: '16px', textAlign: 'center', color: '#64748B' }}>
                                            No line items for this transaction yet.
                                        </td>
                                    </tr>
                                ) : (
                                    selectedSaleDetail.items.map((item) => {
                                        const isEditing = canEditSale && String(editingProdcode) === String(item.prodcode);
                                        const activePrice = isEditing
                                            ? selectedEditProduct?.unitprice ?? item.unitprice
                                            : item.unitprice;
                                        const activeQty = isEditing ? Number(editItemQty) : Number(item.quantity);
                                        const computedLine =
                                            Number.isFinite(activeQty) && Number(activePrice) >= 0
                                                ? activeQty * Number(activePrice)
                                                : item.line_total;

                                        return (
                                            <tr key={item.prodcode} style={{ borderBottom: '1px solid #E2E8F0', background: '#FFFFFF', color: '#0F172A' }}>
                                                <td style={{ padding: '8px', fontWeight: 600 }}>
                                                    {isEditing ? (
                                                        <select
                                                            value={editItemProdcode}
                                                            onChange={(e) => setEditItemProdcode(e.target.value)}
                                                            disabled={itemSubmitting}
                                                            style={{ padding: '5px 6px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.78rem' }}
                                                        >
                                                            {productOptions.map((p) => (
                                                                <option key={p.prodcode} value={p.prodcode}>
                                                                    {p.prodcode}
                                                                </option>
                                                            ))}
                                                        </select>
                                                    ) : (
                                                        item.prodcode
                                                    )}
                                                </td>
                                                <td style={{ padding: '8px' }}>
                                                    {isEditing
                                                        ? selectedEditProduct?.description || item.description
                                                        : item.description}
                                                </td>
                                                <td style={{ padding: '8px' }}>
                                                    {isEditing ? (
                                                        <input
                                                            type="number"
                                                            min="1"
                                                            step="1"
                                                            value={editItemQty}
                                                            onChange={(e) => setEditItemQty(e.target.value)}
                                                            disabled={itemSubmitting}
                                                            style={{ width: '72px', padding: '5px 6px', borderRadius: '6px', border: '1px solid #CBD5E1', fontSize: '0.78rem' }}
                                                        />
                                                    ) : (
                                                        item.quantity
                                                    )}
                                                </td>
                                                <td style={{ padding: '8px' }}>{formatCurrency(activePrice)}</td>
                                                <td style={{ padding: '8px', fontWeight: 700 }}>{formatCurrency(computedLine)}</td>
                                                <td style={{ padding: '8px', textAlign: 'right' }}>
                                                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                                                        {isEditing ? (
                                                            <>
                                                                <button
                                                                    type="button"
                                                                    disabled={itemSubmitting}
                                                                    onClick={() => handleSaveEditLineItem(item.prodcode)}
                                                                    style={rowActionBtnStyle}
                                                                >
                                                                    Save
                                                                </button>
                                                                <button
                                                                    type="button"
                                                                    disabled={itemSubmitting}
                                                                    onClick={cancelEditLineItem}
                                                                    style={rowActionBtnStyle}
                                                                >
                                                                    Cancel
                                                                </button>
                                                            </>
                                                        ) : (
                                                            <>
                                                                {canEditSale && (
                                                                    <button
                                                                        type="button"
                                                                        disabled={itemSubmitting}
                                                                        onClick={() => startEditLineItem(item)}
                                                                        style={rowActionBtnStyle}
                                                                    >
                                                                        Edit
                                                                    </button>
                                                                )}
                                                                {canSoftDeleteSale && (
                                                                    <button
                                                                        type="button"
                                                                        disabled={itemSubmitting}
                                                                        onClick={() => handleDeleteLineItem(item.prodcode)}
                                                                        style={deleteActionBtnStyle}
                                                                    >
                                                                        Delete
                                                                    </button>
                                                                )}
                                                            </>
                                                        )}
                                                    </div>
                                                </td>
                                            </tr>
                                        );
                                    })
                                )}
                                </tbody>
                            </table>
                        </div>

                        {/* Modal Footer Total */}
                        <div
                            style={{
                                marginTop: '14px',
                                paddingTop: '12px',
                                borderTop: '1px solid #E2E8F0',
                                display: 'flex',
                                justifyContent: 'space-between',
                                alignItems: 'center',
                            }}
                        >
                            <span style={{ fontSize: '0.78rem', color: '#64748B' }}>
                                Line items: {(selectedSaleDetail.items || []).length}
                            </span>
                            <div style={{ fontSize: '0.92rem', fontWeight: 700, color: '#0F172A' }}>
                                Total:{' '}
                                {formatCurrency(
                                    selectedSaleDetail.sale?.computed_total !== undefined
                                        ? selectedSaleDetail.sale.computed_total
                                        : selectedSaleDetail.sale?.total_amount ?? 0
                                )}
                            </div>
                        </div>
                        <SalePaymentsSection
                            transno={selectedSaleDetail.sale?.transno}
                            saleTotal={
                                selectedSaleDetail.sale?.computed_total !== undefined
                                    ? selectedSaleDetail.sale.computed_total
                                    : selectedSaleDetail.sale?.total_amount ?? 0
                            }
                            isSuperadmin={Boolean(isSuperadmin)}
                            formatCurrency={formatCurrency}
                            onPaymentChange={loadSalesData}
                        />
                    </div>
                </div>
            )}
        </div>
    );
}
