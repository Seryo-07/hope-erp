const API_BASE_URL = (typeof import.meta !== 'undefined' && import.meta.env?.VITE_API_URL) || 'http://localhost:5000';
const FALLBACK_APP_USER_ID = 'f01f0ba6-c00d-43bc-ac53-018ec4cd9a95';

const extractList = (payload, keys = []) => {
    if (Array.isArray(payload)) return payload;
    for (const key of keys) {
        if (Array.isArray(payload?.[key])) return payload[key];
    }
    return [];
};

const readStoredObject = (key) => {
    try {
        const raw = localStorage.getItem(key);
        if (!raw) return null;
        const parsed = JSON.parse(raw);
        return parsed && typeof parsed === 'object' ? parsed : null;
    } catch {
        return null;
    }
};

const resolveAuthContext = (providedUser = {}) => {
    const storedHopeUser = readStoredObject('hope_user') || {};
    const storedCurrentUser = readStoredObject('currentUser') || {};
    const storedUser = readStoredObject('user') || {};

    let storedToken = '';
    try {
        storedToken =
            localStorage.getItem('token') ||
            localStorage.getItem('access_token') ||
            localStorage.getItem('hope_token') ||
            '';
    } catch {
        storedToken = '';
    }

    const candidates = [providedUser, storedHopeUser, storedCurrentUser, storedUser].filter(
        (item) => item && typeof item === 'object'
    );

    const pick = (keys) => {
        for (const src of candidates) {
            for (const k of keys) {
                const val = src?.[k];
                if (val != null && String(val).trim() !== '') return val;
            }
        }
        return '';
    };

    const userId = pick(['id', 'user_id', 'userId']) || FALLBACK_APP_USER_ID;
    const role = String(pick(['role', 'user_role']) || '').trim().toUpperCase();
    const fullName = String(
        pick(['full_name', 'fullName', 'name']) ||
        providedUser?.user_metadata?.full_name ||
        providedUser?.user_metadata?.name ||
        ''
    ).trim();
    const token = String(pick(['token', 'access_token', 'accessToken']) || storedToken || '').trim();

    return { userId, role, fullName, token };
};

const isCurrentMonthAndYear = (rawDate) => {
    if (!rawDate) return true;
    const match = String(rawDate).trim().match(/^(\d{4})-(\d{2})-(\d{2})/);
    const now = new Date();
    const curYear = now.getFullYear();
    const curMonth = now.getMonth() + 1;

    if (match) {
        return Number(match[1]) === curYear && Number(match[2]) === curMonth;
    }

    const parsed = new Date(rawDate);
    if (Number.isNaN(parsed.getTime())) return false;
    return parsed.getFullYear() === curYear && (parsed.getMonth() + 1) === curMonth;
};

export const formatCurrencyUsd = (amount) => {
    const num = Number(amount);
    const safe = Number.isFinite(num) ? num : 0;
    return `$${safe.toLocaleString('en-US', {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
    })}`;
};

export const DEFAULT_DASHBOARD_STATS = {
    totalCustomers: 0,
    productsCount: 0,
    openOrders: 0,
    revenueMtdValue: 0,
    revenueMtd: '$00.00',
    customersSubtext: 'Active customers',
    productsSubtext: 'Active products',
    ordersSubtext: 'Active sales orders',
    revenueSubtext: 'Month-to-date active sales',
};

export async function fetchDashboardAnalytics(currentUser = {}) {
    const { userId, role, fullName, token } = resolveAuthContext(currentUser);
    const headers = { 'Content-Type': 'application/json' };

    if (userId) headers['x-user-id'] = String(userId);
    if (role) headers['x-user-role'] = role;
    if (fullName) headers['x-user-name'] = fullName;
    if (token) headers['Authorization'] = `Bearer ${token}`;

    const [custRes, prodRes, salesRes] = await Promise.allSettled([
        fetch(`${API_BASE_URL}/api/customers?status=All`, { headers }),
        fetch(`${API_BASE_URL}/api/products`, { headers }),
        fetch(`${API_BASE_URL}/api/sales`, { headers }),
    ]);

    let totalCustomers = 0;
    let customersSubtext = 'Active customers';
    if (custRes.status === 'fulfilled' && custRes.value.ok) {
        const custJson = await custRes.value.json().catch(() => []);
        const list = extractList(custJson, ['customers', 'data']);
        const hasStatus = list.some((c) => c && c.status != null);
        const activeCustomers = hasStatus
            ? list.filter((c) => String(c?.status || '').toLowerCase() === 'active')
            : list;
        totalCustomers = activeCustomers.length;
        customersSubtext = hasStatus
            ? `${activeCustomers.length} active of ${list.length} total`
            : `${list.length} total records`;
    }

    let productsCount = 0;
    let productsSubtext = 'Active products';
    if (prodRes.status === 'fulfilled' && prodRes.value.ok) {
        const prodJson = await prodRes.value.json().catch(() => []);
        const list = extractList(prodJson, ['products', 'data']);
        const activeProducts = list.filter((p) => {
            const isInactive =
                Boolean(p?.is_deleted) ||
                String(p?.status || '').toLowerCase() === 'inactive';
            return !isInactive;
        });
        productsCount = activeProducts.length;
        productsSubtext = `${activeProducts.length} active of ${list.length} total`;
    }

    let openOrders = 0;
    let revenueMtdValue = 0;
    let ordersSubtext = 'Active sales orders';
    let revenueSubtext = 'Month-to-date active sales';
    if (salesRes.status === 'fulfilled' && salesRes.value.ok) {
        const salesJson = await salesRes.value.json().catch(() => []);
        const list = extractList(salesJson, ['sales', 'data']);
        const activeSales = list.filter((s) => !Boolean(s?.is_deleted));
        openOrders = activeSales.length;
        ordersSubtext = `${activeSales.length} active of ${list.length} total`;

        const mtdSales = activeSales.filter((s) =>
            isCurrentMonthAndYear(s?.salesdate ?? s?.sales_date ?? s?.created_at)
        );
        revenueMtdValue = mtdSales.reduce((sum, s) => {
            const rawAmount = Number(s?.total_amount ?? s?.computed_total ?? 0);
            return sum + (Number.isFinite(rawAmount) ? rawAmount : 0);
        }, 0);
        revenueSubtext = `${mtdSales.length} active sale(s) this month`;
    }

    return {
        totalCustomers,
        productsCount,
        openOrders,
        revenueMtdValue,
        revenueMtd: formatCurrencyUsd(revenueMtdValue),
        customersSubtext,
        productsSubtext,
        ordersSubtext,
        revenueSubtext,
    };
}