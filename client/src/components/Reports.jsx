import React, { useCallback, useEffect, useMemo, useState } from 'react';

const API_BASE_ROOT = 'http://localhost:5000/api';
const FALLBACK_APP_USER_ID = 'f01f0ba6-c00d-43bc-ac53-018ec4cd9a95';

const REPORT_TABS = [
  { key: 'Product Master List', label: 'Product Master List' },
  { key: 'Active Employees', label: 'Active Employees' },
  { key: 'All Employees', label: 'All Employees' },
  { key: 'Employee Job History', label: 'Employee Job History' },
  { key: 'Top Customers', label: 'Top Customers' },
  { key: 'Top Products', label: 'Top Products' },
  { key: 'Top Sales', label: 'Top Sales' },
  { key: 'Balance View', label: 'Balance View' },
];

const SALES_ANALYTICS_TABS = new Set(['Top Customers', 'Top Products', 'Top Sales']);

const TOP_N_OPTIONS = [5, 10, 20, 50, 'All'];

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

const getStoredHopeUser = () => {
  try {
    const raw = localStorage.getItem('hope_user');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (parsed && typeof parsed === 'object') {
        return {
          ...parsed,
          id: parsed.id || parsed.user_id || FALLBACK_APP_USER_ID,
        };
      }
    }
  } catch {
    // Ignore storage read error and use fallback
  }

  return {
    id: FALLBACK_APP_USER_ID,
    full_name: 'Jose Marie',
    email: 'superadmin@hope.com',
    role: 'Superadmin',
    rights: {},
  };
};

const normalizeList = (payload, keys = []) => {
  if (Array.isArray(payload)) return payload;
  for (const k of keys) {
    if (Array.isArray(payload?.[k])) return payload[k];
  }
  return [];
};

const extractDateOnly = (val) => {
  if (!val) return '';
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return '';
};

const formatDateDisplay = (val) => {
  if (!val) return '—';
  const str = String(val).trim();
  if (/^\d{4}-\d{2}-\d{2}/.test(str)) {
    return str.slice(0, 10);
  }
  const parsed = new Date(str);
  if (!Number.isNaN(parsed.getTime())) {
    return parsed.toISOString().slice(0, 10);
  }
  return str;
};

const formatMoneyDisplay = (val) => {
  if (val === undefined || val === null || val === '') return '—';
  const num = Number(val);
  if (Number.isNaN(num)) return String(val);
  return num.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
};

const formatQtyDisplay = (val) => {
  const num = Number(val || 0);
  if (Number.isNaN(num)) return '0';
  return Number.isInteger(num)
    ? num.toLocaleString('en-US')
    : num.toLocaleString('en-US', { minimumFractionDigits: 0, maximumFractionDigits: 2 });
};

const getEmployeeNameParts = (emp) => {
  const directLast = String(emp?.lastname || emp?.last_name || '').trim();
  const directFirst = String(emp?.firstname || emp?.first_name || '').trim();
  if (directLast || directFirst) {
    return {
      lastName: directLast || '—',
      firstName: directFirst || '—',
    };
  }

  const combined = String(emp?.full_name || emp?.fullname || emp?.name || '').trim();
  if (!combined) {
    return { lastName: '—', firstName: '—' };
  }

  if (combined.includes(',')) {
    const [l, f] = combined.split(',');
    return {
      lastName: (l || '').trim() || '—',
      firstName: (f || '').trim() || '—',
    };
  }

  const parts = combined.split(/\s+/).filter(Boolean);
  if (parts.length === 1) {
    return { lastName: parts[0], firstName: '—' };
  }
  return {
    lastName: parts[parts.length - 1],
    firstName: parts.slice(0, -1).join(' '),
  };
};

const getSaleTotalAmount = (sale) => {
  const raw = sale?.total_amount ?? sale?.computed_total ?? sale?.total ?? 0;
  const num = Number(raw);
  return Number.isFinite(num) ? num : 0;
};

const getBalanceStatus = (totalAmount, totalPaid, balance) => {
  if (totalAmount <= 0 && totalPaid <= 0) return 'Settled';
  if (balance <= 0.005) return 'Paid';
  if (totalPaid > 0) return 'Partial';
  return 'Unpaid';
};

export default function Reports({ onNavigate, currentUser }) {
  const loggedInUser = useMemo(() => {
    const stored = getStoredHopeUser();
    const base = currentUser || stored || {};
    const resolvedId =
      base.id ||
      base.user_id ||
      stored?.id ||
      stored?.user_id ||
      FALLBACK_APP_USER_ID;

    return {
      ...stored,
      ...currentUser,
      id: resolvedId,
      full_name: currentUser?.full_name || stored?.full_name || 'Jose Marie',
      email: currentUser?.email || stored?.email || 'superadmin@hope.com',
      role: currentUser?.role || stored?.role || 'Superadmin',
      rights: currentUser?.rights || stored?.rights || {},
    };
  }, [currentUser]);

  const roleLower = String(loggedInUser.role || '').toLowerCase();
  const isSuperadmin = roleLower === 'superadmin';
  const isAdmin = roleLower === 'admin';

  const [dbPermissions, setDbPermissions] = useState([]);
  const [activeReport, setActiveReport] = useState('Product Master List');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedEmpno, setSelectedEmpno] = useState('');

  // Sales analytics filters (S4-DEV-05)
  const [dateFrom, setDateFrom] = useState('');
  const [dateTo, setDateTo] = useState('');
  const [topN, setTopN] = useState(10);

  // Balance view state (S4-DEV-06)
  const [balanceViewMode, setBalanceViewMode] = useState('transaction'); // 'transaction' | 'customer'
  const [balanceStatusFilter, setBalanceStatusFilter] = useState('all'); // 'all' | 'open' | 'paid'
  const [paymentsByTransno, setPaymentsByTransno] = useState({});

  const [products, setProducts] = useState([]);
  const [activeEmployees, setActiveEmployees] = useState([]);
  const [allEmployees, setAllEmployees] = useState([]);
  const [jobHistory, setJobHistory] = useState([]);

  const [salesRecords, setSalesRecords] = useState([]);
  const [customersList, setCustomersList] = useState([]);
  const [employeesList, setEmployeesList] = useState([]);
  const [saleDetailsByTransno, setSaleDetailsByTransno] = useState({});

  const [isLoading, setIsLoading] = useState(false);
  const [apiError, setApiError] = useState('');

  const getAuthHeaders = useCallback(() => {
    const headers = { 'Content-Type': 'application/json' };
    if (loggedInUser?.id) {
      headers['x-user-id'] = loggedInUser.id;
    }
    if (loggedInUser?.full_name) {
      headers['x-user-name'] = loggedInUser.full_name;
    }
    if (loggedInUser?.role) {
      headers['x-user-role'] = loggedInUser.role;
    }
    return headers;
  }, [loggedInUser?.id, loggedInUser?.full_name, loggedInUser?.role]);

  useEffect(() => {
    if (isSuperadmin || !loggedInUser?.id) return;
    let cancelled = false;

    fetch(`${API_BASE_ROOT}/permissions/${encodeURIComponent(loggedInUser.id)}`, {
      headers: getAuthHeaders(),
    })
      .then((res) => (res.ok ? res.json() : { permissions: [] }))
      .then((data) => {
        if (!cancelled) {
          setDbPermissions(Array.isArray(data?.permissions) ? data.permissions : []);
        }
      })
      .catch(() => {
        if (!cancelled) setDbPermissions([]);
      });

    return () => {
      cancelled = true;
    };
  }, [isSuperadmin, loggedInUser?.id, getAuthHeaders]);

  const canViewReport = useCallback(
    (reportKey) => {
      if (isSuperadmin) return true;

      const rightsMap = loggedInUser?.rights || {};
      const directRight = rightsMap[reportKey];
      if (typeof directRight === 'boolean') return directRight;
      if (directRight && typeof directRight === 'object' && typeof directRight.view === 'boolean') {
        return directRight.view;
      }

      const reportsGroup = rightsMap.reports || rightsMap.Reports;
      if (reportsGroup && typeof reportsGroup === 'object' && typeof reportsGroup[reportKey] === 'boolean') {
        return reportsGroup[reportKey];
      }

      const matchedPerm = dbPermissions.find(
        (p) =>
          String(p.module || '').toLowerCase() === reportKey.toLowerCase() ||
          String(p.permission || '').toLowerCase() === reportKey.toLowerCase()
      );
      if (matchedPerm) {
        return matchedPerm.can_view !== false;
      }

      if (reportKey === 'Balance View') {
        const legacyBalanceRight = rightsMap['Balances'] ?? rightsMap['Customer Balances'];
        if (typeof legacyBalanceRight === 'boolean') return legacyBalanceRight;
        const salesPerm = dbPermissions.find(
          (p) => String(p.module || '').toLowerCase() === 'sales'
        );
        if (salesPerm) return salesPerm.can_view !== false;
      }

      return false;
    },
    [isSuperadmin, loggedInUser?.rights, dbPermissions]
  );

  const allowedTabs = useMemo(
    () => REPORT_TABS.filter((tab) => canViewReport(tab.key)),
    [canViewReport]
  );

  useEffect(() => {
    if (allowedTabs.length > 0 && !allowedTabs.some((t) => t.key === activeReport)) {
      setActiveReport(allowedTabs[0].key);
    }
  }, [allowedTabs, activeReport]);

  const fetchReportData = useCallback(async () => {
    if (allowedTabs.length === 0) return;
    setIsLoading(true);
    setApiError('');

    try {
      if (activeReport === 'Product Master List') {
        const res = await fetch(`${API_BASE_ROOT}/products`, { headers: getAuthHeaders() });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setApiError(data?.error || 'Failed to load Product Master List.');
          setProducts([]);
          return;
        }
        const list = normalizeList(data, ['products', 'items', 'data']);
        setProducts(list.filter((p) => !p?.is_deleted));
      } else if (activeReport === 'Active Employees') {
        const res = await fetch(`${API_BASE_ROOT}/employees?status=Active`, {
          headers: getAuthHeaders(),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setApiError(data?.error || 'Failed to load Active Employees.');
          setActiveEmployees([]);
          return;
        }
        const list = normalizeList(data, ['employees', 'data']);
        setActiveEmployees(
          list.filter((emp) => {
            const st = String(emp?.status || '').toLowerCase();
            return st !== 'inactive' && st !== 'separated' && !emp?.is_deleted && !emp?.sepdate;
          })
        );
      } else if (activeReport === 'All Employees') {
        const res = await fetch(`${API_BASE_ROOT}/employees?status=All&includeDeleted=true`, {
          headers: getAuthHeaders(),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setApiError(data?.error || 'Failed to load All Employees.');
          setAllEmployees([]);
          return;
        }
        setAllEmployees(normalizeList(data, ['employees', 'data']));
      } else if (activeReport === 'Employee Job History') {
        const query = selectedEmpno ? `?empno=${encodeURIComponent(selectedEmpno)}` : '';
        const res = await fetch(`${API_BASE_ROOT}/job-history${query}`, {
          headers: getAuthHeaders(),
        });
        const data = await res.json().catch(() => null);
        if (!res.ok) {
          setApiError(data?.error || 'Failed to load Employee Job History.');
          setJobHistory([]);
          return;
        }
        const list = normalizeList(data, ['jobHistory', 'job_history', 'records', 'data']);
        setJobHistory(list.filter((r) => !r?.is_deleted));
      } else if (SALES_ANALYTICS_TABS.has(activeReport)) {
        const headers = getAuthHeaders();
        const [salesRes, custRes, empRes, prodRes] = await Promise.allSettled([
          fetch(`${API_BASE_ROOT}/sales`, { headers }),
          fetch(`${API_BASE_ROOT}/customers`, { headers }),
          fetch(`${API_BASE_ROOT}/employees`, { headers }),
          fetch(`${API_BASE_ROOT}/products`, { headers }),
        ]);

        if (salesRes.status !== 'fulfilled' || !salesRes.value.ok) {
          const errJson =
            salesRes.status === 'fulfilled'
              ? await salesRes.value.json().catch(() => ({}))
              : {};
          setApiError(errJson?.error || 'Failed to load sales data for analytics.');
          setSalesRecords([]);
          return;
        }

        const salesJson = await salesRes.value.json().catch(() => []);
        const rawSales = normalizeList(salesJson, ['sales', 'data']);
        const activeSales = rawSales.filter((s) => !s?.is_deleted);
        setSalesRecords(activeSales);

        if (custRes.status === 'fulfilled' && custRes.value.ok) {
          const custJson = await custRes.value.json().catch(() => []);
          const list = normalizeList(custJson, ['customers', 'data']).filter((c) => !c?.is_deleted);
          setCustomersList(list);
        }

        if (empRes.status === 'fulfilled' && empRes.value.ok) {
          const empJson = await empRes.value.json().catch(() => []);
          setEmployeesList(normalizeList(empJson, ['employees', 'data']));
        }

        if (prodRes.status === 'fulfilled' && prodRes.value.ok) {
          const prodJson = await prodRes.value.json().catch(() => []);
          const list = normalizeList(prodJson, ['products', 'items', 'data']).filter((p) => !p?.is_deleted);
          setProducts(list);
        }

        if (activeReport === 'Top Products') {
          const transnos = Array.from(
            new Set(
              activeSales
                .map((s) => String(s?.transno ?? s?.trans_no ?? '').trim())
                .filter(Boolean)
            )
          );

          const detailEntries = await Promise.all(
            transnos.map(async (tNo) => {
              try {
                const detRes = await fetch(
                  `${API_BASE_ROOT}/sales/${encodeURIComponent(tNo)}/details`,
                  { headers }
                );
                if (!detRes.ok) return [tNo, []];
                const detJson = await detRes.json().catch(() => ({}));
                const items = Array.isArray(detJson?.items) ? detJson.items : [];
                return [tNo, items];
              } catch {
                return [tNo, []];
              }
            })
          );

          const nextDetailsMap = {};
          for (const [tNo, items] of detailEntries) {
            nextDetailsMap[tNo] = items;
          }
          setSaleDetailsByTransno(nextDetailsMap);
        }
      } else if (activeReport === 'Balance View') {
        const headers = getAuthHeaders();
        const [salesRes, custRes] = await Promise.allSettled([
          fetch(`${API_BASE_ROOT}/sales`, { headers }),
          fetch(`${API_BASE_ROOT}/customers`, { headers }),
        ]);

        if (salesRes.status !== 'fulfilled' || !salesRes.value.ok) {
          const errJson =
            salesRes.status === 'fulfilled'
              ? await salesRes.value.json().catch(() => ({}))
              : {};
          setApiError(errJson?.error || 'Failed to load sales records for balance view.');
          setSalesRecords([]);
          setPaymentsByTransno({});
          return;
        }

        const salesJson = await salesRes.value.json().catch(() => []);
        const rawSales = normalizeList(salesJson, ['sales', 'data']);
        const activeSales = rawSales.filter((s) => !s?.is_deleted);
        setSalesRecords(activeSales);

        if (custRes.status === 'fulfilled' && custRes.value.ok) {
          const custJson = await custRes.value.json().catch(() => []);
          const list = normalizeList(custJson, ['customers', 'data']).filter((c) => !c?.is_deleted);
          setCustomersList(list);
        }

        const transnos = Array.from(
          new Set(
            activeSales
              .map((s) => String(s?.transno ?? s?.trans_no ?? '').trim())
              .filter(Boolean)
          )
        );

        const paymentEntries = await Promise.all(
          transnos.map(async (tNo) => {
            try {
              const payRes = await fetch(
                `${API_BASE_ROOT}/payments?transno=${encodeURIComponent(tNo)}`,
                { headers }
              );
              if (!payRes.ok) return [tNo, 0];
              const payJson = await payRes.json().catch(() => ({}));
              const list = Array.isArray(payJson?.payments) ? payJson.payments : [];
              const paidSum = list
                .filter((p) => !p?.is_deleted)
                .reduce((acc, p) => acc + (Number(p?.amount) || 0), 0);
              return [tNo, paidSum];
            } catch {
              return [tNo, 0];
            }
          })
        );

        const nextPaidMap = {};
        for (const [tNo, paidSum] of paymentEntries) {
          nextPaidMap[tNo] = paidSum;
        }
        setPaymentsByTransno(nextPaidMap);
      }
    } catch {
      setApiError('Unable to reach the server while loading report data.');
    } finally {
      setIsLoading(false);
    }
  }, [allowedTabs.length, activeReport, selectedEmpno, getAuthHeaders]);

  useEffect(() => {
    fetchReportData();
  }, [fetchReportData]);

  const customerMap = useMemo(() => {
    const map = new Map();
    customersList.forEach((c) => {
      const code = String(c?.custno ?? c?.cust_no ?? c?.id ?? '').trim();
      const name = String(c?.custname ?? c?.customer_name ?? c?.name ?? '').trim();
      if (code) {
        map.set(code, name || code);
      }
    });
    return map;
  }, [customersList]);

  const employeeMap = useMemo(() => {
    const map = new Map();
    employeesList.forEach((e) => {
      const code = String(e?.empno ?? e?.employee_code ?? '').trim();
      if (!code) return;
      const { lastName, firstName } = getEmployeeNameParts(e);
      const formatted =
        lastName !== '—' && firstName !== '—'
          ? `${lastName}, ${firstName}`
          : String(e?.full_name || e?.fullname || e?.name || '').trim();
      map.set(code, formatted ? `${code} — ${formatted}` : code);
    });
    return map;
  }, [employeesList]);

  const productMetaMap = useMemo(() => {
    const map = new Map();
    products.forEach((p) => {
      const code = String(p?.prodcode ?? p?.product_code ?? '').trim().toUpperCase();
      if (!code) return;
      map.set(code, {
        prodcode: p.prodcode || p.product_code || code,
        description: p.description || p.name || '—',
        unit: p.unit || '—',
        unitprice: Number(p.unitprice ?? p.unit_price ?? p.price ?? 0) || 0,
      });
    });
    return map;
  }, [products]);

  const dateFilteredSales = useMemo(() => {
    return salesRecords.filter((s) => {
      if (s?.is_deleted) return false;
      const saleDate = extractDateOnly(s?.salesdate ?? s?.sales_date ?? s?.date);
      if (dateFrom && (!saleDate || saleDate < dateFrom)) return false;
      if (dateTo && (!saleDate || saleDate > dateTo)) return false;
      return true;
    });
  }, [salesRecords, dateFrom, dateTo]);

  const applyTopN = useCallback(
    (rows) => {
      if (topN === 'All') return rows;
      const limit = Number(topN);
      if (!Number.isFinite(limit) || limit <= 0) return rows;
      return rows.slice(0, limit);
    },
    [topN]
  );

  const q = searchQuery.trim().toLowerCase();

  // Balance View computations (S4-DEV-06)
  const transactionBalanceRows = useMemo(() => {
    const rows = dateFilteredSales.map((s, idx) => {
      const transno = String(s?.transno ?? s?.trans_no ?? '').trim() || `SALE-${idx + 1}`;
      const custno = String(s?.custno ?? s?.cust_no ?? '').trim();
      const custNameFromSale = String(s?.custname ?? s?.customer_name ?? '').trim();
      const customerName =
        customerMap.get(custno) ||
        custNameFromSale ||
        (custno ? custno : 'Walk-in / Unspecified');
      const customerDisplay = custno ? `${custno} — ${customerName}` : customerName;

      const salesDate = extractDateOnly(s?.salesdate ?? s?.sales_date ?? s?.date);
      const totalAmount = getSaleTotalAmount(s);
      const totalPaid = Number(paymentsByTransno[transno] || 0);
      const balance = Math.max(0, totalAmount - totalPaid);
      const status = getBalanceStatus(totalAmount, totalPaid, balance);

      return {
        transno,
        salesDate: salesDate || '—',
        custno: custno || '—',
        customerName,
        customerDisplay,
        totalAmount,
        totalPaid,
        balance,
        status,
      };
    });

    const filteredByStatus = rows.filter((r) => {
      if (balanceStatusFilter === 'open') return r.balance > 0.005;
      if (balanceStatusFilter === 'paid') return r.balance <= 0.005;
      return true;
    });

    if (!q) return filteredByStatus;
    return filteredByStatus.filter((r) =>
      [r.transno, r.salesDate, r.custno, r.customerName, r.status, r.totalAmount, r.totalPaid, r.balance]
        .filter((v) => v !== undefined && v !== null)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [dateFilteredSales, customerMap, paymentsByTransno, balanceStatusFilter, q]);

  const customerBalanceRows = useMemo(() => {
    const grouped = new Map();

    dateFilteredSales.forEach((s, idx) => {
      const transno = String(s?.transno ?? s?.trans_no ?? '').trim() || `SALE-${idx + 1}`;
      const custno = String(s?.custno ?? s?.cust_no ?? '').trim();
      const custNameFromSale = String(s?.custname ?? s?.customer_name ?? '').trim();
      const customerName =
        customerMap.get(custno) ||
        custNameFromSale ||
        (custno ? custno : 'Walk-in / Unspecified');
      const key = custno || customerName.toLowerCase();

      const totalAmount = getSaleTotalAmount(s);
      const totalPaid = Number(paymentsByTransno[transno] || 0);

      const existing = grouped.get(key) || {
        custno: custno || '—',
        customerName,
        transactionCount: 0,
        totalBilled: 0,
        totalPaid: 0,
        balance: 0,
        status: 'Unpaid',
      };

      existing.transactionCount += 1;
      existing.totalBilled += totalAmount;
      existing.totalPaid += totalPaid;
      existing.balance = Math.max(0, existing.totalBilled - existing.totalPaid);
      existing.status = getBalanceStatus(existing.totalBilled, existing.totalPaid, existing.balance);

      if (!existing.customerName || existing.customerName === existing.custno) {
        existing.customerName = customerName;
      }

      grouped.set(key, existing);
    });

    const sorted = Array.from(grouped.values()).sort((a, b) => b.balance - a.balance || b.totalBilled - a.totalBilled);
    const filteredByStatus = sorted.filter((r) => {
      if (balanceStatusFilter === 'open') return r.balance > 0.005;
      if (balanceStatusFilter === 'paid') return r.balance <= 0.005;
      return true;
    });

    if (!q) return filteredByStatus;
    return filteredByStatus.filter((r) =>
      [r.custno, r.customerName, r.transactionCount, r.totalBilled, r.totalPaid, r.balance, r.status]
        .filter((v) => v !== undefined && v !== null)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [dateFilteredSales, customerMap, paymentsByTransno, balanceStatusFilter, q]);

  const balanceSummary = useMemo(() => {
    const sourceRows = balanceViewMode === 'customer' ? customerBalanceRows : transactionBalanceRows;
    const totalBilled = sourceRows.reduce(
      (sum, r) => sum + Number(balanceViewMode === 'customer' ? r.totalBilled : r.totalAmount || 0),
      0
    );
    const totalPaid = sourceRows.reduce((sum, r) => sum + Number(r.totalPaid || 0), 0);
    const totalBalance = sourceRows.reduce((sum, r) => sum + Number(r.balance || 0), 0);
    return {
      count: sourceRows.length,
      totalBilled,
      totalPaid,
      totalBalance,
    };
  }, [balanceViewMode, customerBalanceRows, transactionBalanceRows]);

  const topCustomersRows = useMemo(() => {
    const grouped = new Map();

    dateFilteredSales.forEach((s) => {
      const custno = String(s?.custno ?? s?.cust_no ?? '').trim();
      const custNameFromSale = String(s?.custname ?? s?.customer_name ?? '').trim();
      const mappedName = customerMap.get(custno);
      const customerName = mappedName || custNameFromSale || (custno ? custno : 'Walk-in / Unspecified');
      const key = custno || customerName.toLowerCase();
      const amount = getSaleTotalAmount(s);

      const existing = grouped.get(key) || {
        custno: custno || '—',
        customerName,
        orderCount: 0,
        totalAmount: 0,
      };
      existing.orderCount += 1;
      existing.totalAmount += amount;
      if (!existing.customerName || existing.customerName === existing.custno) {
        existing.customerName = customerName;
      }
      grouped.set(key, existing);
    });

    const sorted = Array.from(grouped.values()).sort((a, b) => b.totalAmount - a.totalAmount);
    const searched = !q
      ? sorted
      : sorted.filter((r) =>
          [r.custno, r.customerName, r.orderCount, r.totalAmount]
            .filter((v) => v !== undefined && v !== null)
            .some((v) => String(v).toLowerCase().includes(q))
        );

    return applyTopN(searched).map((row, index) => ({
      ...row,
      rank: index + 1,
    }));
  }, [dateFilteredSales, customerMap, q, applyTopN]);

  const topProductsRows = useMemo(() => {
    const grouped = new Map();

    dateFilteredSales.forEach((s) => {
      const tNo = String(s?.transno ?? s?.trans_no ?? '').trim();
      const items = tNo && Array.isArray(saleDetailsByTransno[tNo]) ? saleDetailsByTransno[tNo] : [];

      items.forEach((item) => {
        const rawCode = String(item?.prodcode ?? item?.product_code ?? item?.code ?? '').trim();
        const normCode = rawCode.toUpperCase();
        if (!normCode) return;

        const meta = productMetaMap.get(normCode);
        const description =
          item?.description || item?.product_description || item?.name || meta?.description || '—';
        const unit = item?.unit || meta?.unit || '—';
        const qty = Number(item?.qty ?? item?.quantity ?? 0) || 0;
        const unitPrice =
          Number(item?.unitprice ?? item?.unit_price ?? item?.price ?? meta?.unitprice ?? 0) || 0;
        const lineTotalRaw = item?.subtotal ?? item?.line_total ?? item?.amount ?? qty * unitPrice;
        const lineTotal = Number(lineTotalRaw) || 0;

        const existing = grouped.get(normCode) || {
          prodcode: meta?.prodcode || rawCode,
          description,
          unit,
          totalQty: 0,
          totalAmount: 0,
        };
        existing.totalQty += qty;
        existing.totalAmount += lineTotal;
        if (existing.description === '—' && description !== '—') {
          existing.description = description;
        }
        if (existing.unit === '—' && unit !== '—') {
          existing.unit = unit;
        }
        grouped.set(normCode, existing);
      });
    });

    const sorted = Array.from(grouped.values()).sort((a, b) => b.totalAmount - a.totalAmount);
    const searched = !q
      ? sorted
      : sorted.filter((r) =>
          [r.prodcode, r.description, r.unit, r.totalQty, r.totalAmount]
            .filter((v) => v !== undefined && v !== null)
            .some((v) => String(v).toLowerCase().includes(q))
        );

    return applyTopN(searched).map((row, index) => ({
      ...row,
      rank: index + 1,
    }));
  }, [dateFilteredSales, saleDetailsByTransno, productMetaMap, q, applyTopN]);

  const topSalesRows = useMemo(() => {
    const mapped = dateFilteredSales.map((s, idx) => {
      const transno = String(s?.transno ?? s?.trans_no ?? '').trim() || `SALE-${idx + 1}`;
      const custno = String(s?.custno ?? s?.cust_no ?? '').trim();
      const custNameFromSale = String(s?.custname ?? s?.customer_name ?? '').trim();
      const customerLabel =
        customerMap.get(custno) ||
        (custNameFromSale ? (custno ? `${custno} — ${custNameFromSale}` : custNameFromSale) : custno || '—');

      const empno = String(s?.empno ?? s?.emp_no ?? '').trim();
      const empRawName = String(s?.salesperson_name ?? s?.emp_name ?? '').trim();
      const salespersonLabel =
        employeeMap.get(empno) ||
        (empRawName ? (empno ? `${empno} — ${empRawName}` : empRawName) : empno || '—');

      const salesDate = extractDateOnly(s?.salesdate ?? s?.sales_date ?? s?.date);
      const totalAmount = getSaleTotalAmount(s);

      return {
        transno,
        salesDate: salesDate || '—',
        customerLabel,
        salespersonLabel,
        totalAmount,
      };
    });

    const sorted = mapped.sort((a, b) => b.totalAmount - a.totalAmount);
    const searched = !q
      ? sorted
      : sorted.filter((r) =>
          [r.transno, r.salesDate, r.customerLabel, r.salespersonLabel, r.totalAmount]
            .filter((v) => v !== undefined && v !== null)
            .some((v) => String(v).toLowerCase().includes(q))
        );

    return applyTopN(searched).map((row, index) => ({
      ...row,
      rank: index + 1,
    }));
  }, [dateFilteredSales, customerMap, employeeMap, q, applyTopN]);

  const filteredProducts = useMemo(() => {
    if (!q) return products;
    return products.filter((p) =>
      [p.prodcode, p.description, p.unit, p.unitprice, p.unit_price]
        .filter((v) => v !== undefined && v !== null)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [products, q]);

  const filteredActiveEmployees = useMemo(() => {
    if (!q) return activeEmployees;
    return activeEmployees.filter((e) => {
      const { lastName, firstName } = getEmployeeNameParts(e);
      return [
        e.empno,
        e.employee_code,
        lastName,
        firstName,
        e.full_name,
        e.fullname,
        e.name,
        e.gender,
        e.birthdate,
        e.hiredate,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [activeEmployees, q]);

  const filteredAllEmployees = useMemo(() => {
    if (!q) return allEmployees;
    return allEmployees.filter((e) => {
      const { lastName, firstName } = getEmployeeNameParts(e);
      const isSeparated = Boolean(
        e.is_deleted ||
          e.sepdate ||
          String(e.status || '').toLowerCase() === 'inactive' ||
          String(e.status || '').toLowerCase() === 'separated'
      );
      const statusText = isSeparated ? 'Separated' : 'Active';
      return [
        e.empno,
        e.employee_code,
        lastName,
        firstName,
        e.full_name,
        e.fullname,
        e.name,
        e.gender,
        e.birthdate,
        e.hiredate,
        e.sepdate,
        e.status,
        statusText,
      ]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [allEmployees, q]);

  const filteredJobHistory = useMemo(() => {
    return jobHistory.filter((row) => {
      const empMatch =
        !selectedEmpno ||
        String(row.empno || '').toLowerCase() === selectedEmpno.toLowerCase();
      if (!empMatch) return false;
      if (!q) return true;
      return [row.empno, row.jobcode, row.deptcode, row.effdate, row.salary]
        .filter((v) => v !== undefined && v !== null)
        .some((v) => String(v).toLowerCase().includes(q));
    });
  }, [jobHistory, selectedEmpno, q]);

  const employeeOptions = useMemo(() => {
    const source = allEmployees.length > 0 ? allEmployees : activeEmployees;
    const map = new Map();
    source.forEach((e) => {
      const code = e.empno || e.employee_code;
      if (code && !map.has(code)) {
        const { lastName, firstName } = getEmployeeNameParts(e);
        const labelName =
          lastName !== '—' && firstName !== '—'
            ? `${lastName}, ${firstName}`
            : e.full_name || e.fullname || e.name || '';
        map.set(code, labelName ? `${code} — ${labelName}` : code);
      }
    });
    jobHistory.forEach((r) => {
      if (r.empno && !map.has(r.empno)) {
        map.set(r.empno, r.empno);
      }
    });
    return Array.from(map.entries());
  }, [allEmployees, activeEmployees, jobHistory]);

  const getInitials = (name) => {
    if (!name) return 'JM';
    const parts = name.trim().split(' ').filter(Boolean);
    if (parts.length >= 2) {
      return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
    }
    return name.slice(0, 2).toUpperCase();
  };

  const getAvatarStyle = () => {
    if (isSuperadmin) {
      return { bg: '#FACC15', text: '#0F172A', badgeBg: '#FEF08A', badgeText: '#854D0E' };
    }
    if (isAdmin) {
      return { bg: '#9333EA', text: '#FFFFFF', badgeBg: '#F3E8FF', badgeText: '#7E22CE' };
    }
    return { bg: '#00C853', text: '#0F172A', badgeBg: '#DCFCE7', badgeText: '#15803D' };
  };

  const avatarColors = getAvatarStyle();

  const reportHeading =
    activeReport === 'Active Employees'
      ? 'Active Employees (Not Separated)'
      : activeReport === 'All Employees'
      ? 'All Employees (Including Separated)'
      : activeReport === 'Balance View'
      ? balanceViewMode === 'customer'
        ? 'Balance View — Per Customer'
        : 'Balance View — Per Transaction'
      : activeReport;

  const analyticsSubtitle = useMemo(() => {
    const rangeLabel =
      dateFrom || dateTo
        ? `${dateFrom || 'Beginning'} to ${dateTo || 'Present'}`
        : 'All Dates';

    if (activeReport === 'Balance View') {
      const modeLabel = balanceViewMode === 'customer' ? 'Per Customer' : 'Per Transaction';
      const statusLabel =
        balanceStatusFilter === 'open'
          ? 'Open Balance Only'
          : balanceStatusFilter === 'paid'
          ? 'Paid Only'
          : 'All Statuses';
      return `${modeLabel} • ${statusLabel} • Date Range: ${rangeLabel}`;
    }

    if (!SALES_ANALYTICS_TABS.has(activeReport)) return '';
    const topLabel = topN === 'All' ? 'All Records' : `Top ${topN}`;
    return `${topLabel} • Date Range: ${rangeLabel}`;
  }, [activeReport, dateFrom, dateTo, topN, balanceViewMode, balanceStatusFilter]);

  const getActiveReportRowsForExport = () => {
    if (activeReport === 'Product Master List') {
      return {
        headers: ['Product Code', 'Description', 'Unit', 'Unit Price'],
        alignRight: [false, false, false, true],
        rows: filteredProducts.map((p) => [
          p.prodcode || '—',
          p.description || p.name || '—',
          p.unit || '—',
          formatMoneyDisplay(p.unitprice ?? p.unit_price ?? p.price),
        ]),
      };
    }

    if (activeReport === 'Active Employees') {
      return {
        headers: ['Emp No', 'Last Name', 'First Name', 'Gender', 'Birth Date', 'Hire Date'],
        alignRight: [false, false, false, false, false, false],
        rows: filteredActiveEmployees.map((emp) => {
          const { lastName, firstName } = getEmployeeNameParts(emp);
          return [
            emp.empno || emp.employee_code || '—',
            lastName,
            firstName,
            emp.gender || '—',
            formatDateDisplay(emp.birthdate),
            formatDateDisplay(emp.hiredate),
          ];
        }),
      };
    }

    if (activeReport === 'All Employees') {
      return {
        headers: ['Emp No', 'Last Name', 'First Name', 'Gender', 'Birth Date', 'Hire Date', 'Sep Date', 'Status'],
        alignRight: [false, false, false, false, false, false, false, false],
        rows: filteredAllEmployees.map((emp) => {
          const { lastName, firstName } = getEmployeeNameParts(emp);
          const isSeparated = Boolean(
            emp.is_deleted ||
              emp.sepdate ||
              String(emp.status || '').toLowerCase() === 'inactive' ||
              String(emp.status || '').toLowerCase() === 'separated'
          );
          return [
            emp.empno || emp.employee_code || '—',
            lastName,
            firstName,
            emp.gender || '—',
            formatDateDisplay(emp.birthdate),
            formatDateDisplay(emp.hiredate),
            formatDateDisplay(emp.sepdate),
            isSeparated ? 'Separated' : 'Active',
          ];
        }),
      };
    }

    if (activeReport === 'Employee Job History') {
      return {
        headers: ['Emp No.', 'Effective Date', 'Job Code', 'Department', 'Salary'],
        alignRight: [false, false, false, false, true],
        rows: filteredJobHistory.map((row) => [
          row.empno || '—',
          formatDateDisplay(row.effdate),
          row.jobcode || '—',
          row.deptcode || '—',
          formatMoneyDisplay(row.salary),
        ]),
      };
    }

    if (activeReport === 'Top Customers') {
      return {
        headers: ['Rank', 'Cust No', 'Customer Name', 'Transactions', 'Total Sales'],
        alignRight: [false, false, false, true, true],
        rows: topCustomersRows.map((row) => [
          `#${row.rank}`,
          row.custno,
          row.customerName,
          String(row.orderCount),
          formatMoneyDisplay(row.totalAmount),
        ]),
      };
    }

    if (activeReport === 'Top Products') {
      return {
        headers: ['Rank', 'Product Code', 'Description', 'Unit', 'Qty Sold', 'Total Sales'],
        alignRight: [false, false, false, false, true, true],
        rows: topProductsRows.map((row) => [
          `#${row.rank}`,
          row.prodcode,
          row.description,
          row.unit,
          formatQtyDisplay(row.totalQty),
          formatMoneyDisplay(row.totalAmount),
        ]),
      };
    }

    if (activeReport === 'Balance View') {
      if (balanceViewMode === 'customer') {
        return {
          headers: ['Cust No', 'Customer Name', 'Transactions', 'Total Billed', 'Total Paid', 'Balance', 'Status'],
          alignRight: [false, false, true, true, true, true, false],
          rows: customerBalanceRows.map((row) => [
            row.custno,
            row.customerName,
            String(row.transactionCount),
            formatMoneyDisplay(row.totalBilled),
            formatMoneyDisplay(row.totalPaid),
            formatMoneyDisplay(row.balance),
            row.status,
          ]),
        };
      }

      return {
        headers: ['Trans No', 'Sales Date', 'Customer', 'Total Amount', 'Total Paid', 'Balance', 'Status'],
        alignRight: [false, false, false, true, true, true, false],
        rows: transactionBalanceRows.map((row) => [
          row.transno,
          formatDateDisplay(row.salesDate),
          row.customerDisplay,
          formatMoneyDisplay(row.totalAmount),
          formatMoneyDisplay(row.totalPaid),
          formatMoneyDisplay(row.balance),
          row.status,
        ]),
      };
    }

    return {
      headers: ['Rank', 'Trans No', 'Sales Date', 'Customer', 'Salesperson', 'Total Amount'],
      alignRight: [false, false, false, false, false, true],
      rows: topSalesRows.map((row) => [
        `#${row.rank}`,
        row.transno,
        formatDateDisplay(row.salesDate),
        row.customerLabel,
        row.salespersonLabel,
        formatMoneyDisplay(row.totalAmount),
      ]),
    };
  };

  const handlePrint = () => {
    window.print();
  };

  const handleSaveAsPdf = () => {
    const { headers, alignRight, rows } = getActiveReportRowsForExport();
    const safeTitle = String(reportHeading || 'Report').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    const subtitleText =
      activeReport === 'Active Employees'
        ? '<p style="margin:4px 0 14px;color:#64748B;font-size:12px;">Employees with no separation date.</p>'
        : analyticsSubtitle
        ? `<p style="margin:4px 0 14px;color:#64748B;font-size:12px;">${String(analyticsSubtitle).replace(/</g, '&lt;')}</p>`
        : '';
    const generatedAt = new Date().toLocaleString();

    const thHtml = headers
      .map(
        (h, idx) =>
          `<th style="padding:10px 12px;border-bottom:1px solid #CBD5E1;background:#F8FAFC;color:#334155;font-size:11px;text-transform:uppercase;text-align:${
            alignRight[idx] ? 'right' : 'left'
          };">${String(h).replace(/</g, '&lt;')}</th>`
      )
      .join('');

    const trHtml =
      rows.length === 0
        ? `<tr><td colspan="${headers.length}" style="padding:20px;text-align:center;color:#64748B;">No records to export.</td></tr>`
        : rows
            .map(
              (r, rIdx) =>
                `<tr style="background:${rIdx % 2 === 1 ? '#FAFCFF' : '#FFFFFF'};">${r
                  .map(
                    (cell, cIdx) =>
                      `<td style="padding:10px 12px;border-bottom:1px solid #E2E8F0;color:#0F172A;font-size:12px;text-align:${
                        alignRight[cIdx] ? 'right' : 'left'
                      };">${String(cell ?? '—').replace(/</g, '&lt;')}</td>`
                  )
                  .join('')}</tr>`
            )
            .join('');

    const pdfWin = window.open('', '_blank', 'width=960,height=700');
    if (!pdfWin) {
      window.print();
      return;
    }

    pdfWin.document.open();
    pdfWin.document.write(`<!doctype html>
<html>
<head>
  <meta charset="utf-8" />
  <title>${safeTitle}</title>
  <style>
    @page { margin: 16mm; }
    body {
      font-family: 'Plus Jakarta Sans', Arial, sans-serif;
      color: #0F172A;
      margin: 0;
      padding: 16px;
    }
    .pdf-header {
      display: flex;
      justify-content: space-between;
      align-items: baseline;
      border-bottom: 2px solid #312E81;
      padding-bottom: 10px;
      margin-bottom: 10px;
    }
    h1 { margin: 0; font-size: 20px; font-weight: 800; color: #09090B; }
    .meta { font-size: 11px; color: #64748B; }
    table { width: 100%; border-collapse: collapse; margin-top: 8px; }
  </style>
</head>
<body>
  <div class="pdf-header">
    <h1>${safeTitle}</h1>
    <div class="meta">HOPE, Inc. ERP • ${generatedAt}</div>
  </div>
  ${subtitleText}
  <table>
    <thead><tr>${thHtml}</tr></thead>
    <tbody>${trHtml}</tbody>
  </table>
  <script>
    window.onload = function() {
      setTimeout(function() {
        window.print();
      }, 150);
    };
  </script>
</body>
</html>`);
    pdfWin.document.close();
  };

  const renderRankBadge = (rank) => {
    const isTopThree = rank <= 3;
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 9px',
          borderRadius: '999px',
          fontSize: '0.72rem',
          fontWeight: 700,
          background: isTopThree ? '#EEF2FF' : '#F1F5F9',
          color: isTopThree ? '#312E81' : '#334155',
        }}
      >
        #{rank}
      </span>
    );
  };

  const renderBalanceStatusBadge = (status) => {
    const isPaid = status === 'Paid' || status === 'Settled';
    const isPartial = status === 'Partial';
    return (
      <span
        style={{
          display: 'inline-block',
          padding: '3px 9px',
          borderRadius: '999px',
          fontSize: '0.72rem',
          fontWeight: 700,
          background: isPaid ? '#DCFCE7' : isPartial ? '#FEF3C7' : '#FEE2E2',
          color: isPaid ? '#166534' : isPartial ? '#92400E' : '#991B1B',
        }}
      >
        {status}
      </span>
    );
  };

  const renderTableRows = () => {
    if (isLoading) {
      const cols =
        activeReport === 'Product Master List'
          ? 4
          : activeReport === 'Active Employees'
          ? 6
          : activeReport === 'All Employees'
          ? 8
          : activeReport === 'Balance View'
          ? 7
          : activeReport === 'Employee Job History' || activeReport === 'Top Customers'
          ? 5
          : 6;
      return (
        <tr>
          <td colSpan={cols} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
            Loading {activeReport.toLowerCase()}...
          </td>
        </tr>
      );
    }

    if (activeReport === 'Product Master List') {
      if (filteredProducts.length === 0) {
        return (
          <tr>
            <td colSpan={4} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
              No products found.
            </td>
          </tr>
        );
      }

      return filteredProducts.map((p, idx) => {
        const priceVal = p.unitprice ?? p.unit_price ?? p.price;
        return (
          <tr
            key={p.prodcode || idx}
            style={{
              borderBottom: '1px solid #F1F5F9',
              background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
            }}
          >
            <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>
              {p.prodcode || '—'}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>
              {p.description || p.name || '—'}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155' }}>
              {p.unit || '—'}
            </td>
            <td style={{ padding: '13px 18px', color: '#0F172A', fontWeight: 600, textAlign: 'right' }}>
              {formatMoneyDisplay(priceVal)}
            </td>
          </tr>
        );
      });
    }

    if (activeReport === 'Active Employees') {
      if (filteredActiveEmployees.length === 0) {
        return (
          <tr>
            <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
              No active employees found.
            </td>
          </tr>
        );
      }

      return filteredActiveEmployees.map((emp, idx) => {
        const { lastName, firstName } = getEmployeeNameParts(emp);
        return (
          <tr
            key={emp.empno || emp.id || idx}
            style={{
              borderBottom: '1px solid #F1F5F9',
              background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
            }}
          >
            <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>
              {emp.empno || emp.employee_code || '—'}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>
              {lastName}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>
              {firstName}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155' }}>
              {emp.gender || '—'}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', whiteSpace: 'nowrap' }}>
              {formatDateDisplay(emp.birthdate)}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', whiteSpace: 'nowrap' }}>
              {formatDateDisplay(emp.hiredate)}
            </td>
          </tr>
        );
      });
    }

    if (activeReport === 'All Employees') {
      if (filteredAllEmployees.length === 0) {
        return (
          <tr>
            <td colSpan={8} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
              No employees found.
            </td>
          </tr>
        );
      }

      return filteredAllEmployees.map((emp, idx) => {
        const { lastName, firstName } = getEmployeeNameParts(emp);
        const isSeparated = Boolean(
          emp.is_deleted ||
            emp.sepdate ||
            String(emp.status || '').toLowerCase() === 'inactive' ||
            String(emp.status || '').toLowerCase() === 'separated'
        );
        const statusText = isSeparated ? 'Separated' : 'Active';

        return (
          <tr
            key={emp.empno || emp.id || idx}
            style={{
              borderBottom: '1px solid #F1F5F9',
              background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
            }}
          >
            <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>
              {emp.empno || emp.employee_code || '—'}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>
              {lastName}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>
              {firstName}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155' }}>
              {emp.gender || '—'}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', whiteSpace: 'nowrap' }}>
              {formatDateDisplay(emp.birthdate)}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', whiteSpace: 'nowrap' }}>
              {formatDateDisplay(emp.hiredate)}
            </td>
            <td style={{ padding: '13px 18px', color: '#334155', whiteSpace: 'nowrap' }}>
              {formatDateDisplay(emp.sepdate)}
            </td>
            <td style={{ padding: '13px 18px' }}>
              <span
                style={{
                  display: 'inline-block',
                  padding: '3px 9px',
                  borderRadius: '999px',
                  fontSize: '0.72rem',
                  fontWeight: 700,
                  background: isSeparated ? '#FEE2E2' : '#DCFCE7',
                  color: isSeparated ? '#991B1B' : '#166534',
                }}
              >
                {statusText}
              </span>
            </td>
          </tr>
        );
      });
    }

    if (activeReport === 'Employee Job History') {
      if (filteredJobHistory.length === 0) {
        return (
          <tr>
            <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
              No job history records found.
            </td>
          </tr>
        );
      }

      return filteredJobHistory.map((row, idx) => (
        <tr
          key={`${row.empno || 'row'}-${row.effdate || idx}-${idx}`}
          style={{
            borderBottom: '1px solid #F1F5F9',
            background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
          }}
        >
          <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>
            {row.empno || '—'}
          </td>
          <td style={{ padding: '13px 18px', color: '#334155', whiteSpace: 'nowrap' }}>
            {formatDateDisplay(row.effdate)}
          </td>
          <td style={{ padding: '13px 18px', color: '#334155' }}>
            {row.jobcode || '—'}
          </td>
          <td style={{ padding: '13px 18px', color: '#334155' }}>
            {row.deptcode || '—'}
          </td>
          <td style={{ padding: '13px 18px', color: '#0F172A', fontWeight: 600, textAlign: 'right' }}>
            {formatMoneyDisplay(row.salary)}
          </td>
        </tr>
      ));
    }

    if (activeReport === 'Top Customers') {
      if (topCustomersRows.length === 0) {
        return (
          <tr>
            <td colSpan={5} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
              No customer sales found for the selected filters.
            </td>
          </tr>
        );
      }

      return topCustomersRows.map((row, idx) => (
        <tr
          key={`${row.custno}-${row.customerName}-${idx}`}
          style={{
            borderBottom: '1px solid #F1F5F9',
            background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
          }}
        >
          <td style={{ padding: '13px 18px' }}>{renderRankBadge(row.rank)}</td>
          <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>{row.custno}</td>
          <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>{row.customerName}</td>
          <td style={{ padding: '13px 18px', color: '#334155', textAlign: 'right' }}>
            {formatQtyDisplay(row.orderCount)}
          </td>
          <td style={{ padding: '13px 18px', color: '#0F172A', fontWeight: 700, textAlign: 'right' }}>
            {formatMoneyDisplay(row.totalAmount)}
          </td>
        </tr>
      ));
    }

    if (activeReport === 'Top Products') {
      if (topProductsRows.length === 0) {
        return (
          <tr>
            <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
              No product sales found for the selected filters.
            </td>
          </tr>
        );
      }

      return topProductsRows.map((row, idx) => (
        <tr
          key={`${row.prodcode}-${idx}`}
          style={{
            borderBottom: '1px solid #F1F5F9',
            background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
          }}
        >
          <td style={{ padding: '13px 18px' }}>{renderRankBadge(row.rank)}</td>
          <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>{row.prodcode}</td>
          <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>{row.description}</td>
          <td style={{ padding: '13px 18px', color: '#334155' }}>{row.unit}</td>
          <td style={{ padding: '13px 18px', color: '#334155', textAlign: 'right' }}>
            {formatQtyDisplay(row.totalQty)}
          </td>
          <td style={{ padding: '13px 18px', color: '#0F172A', fontWeight: 700, textAlign: 'right' }}>
            {formatMoneyDisplay(row.totalAmount)}
          </td>
        </tr>
      ));
    }

    if (activeReport === 'Balance View') {
      if (balanceViewMode === 'customer') {
        if (customerBalanceRows.length === 0) {
          return (
            <tr>
              <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
                No customer balance records found for the selected filters.
              </td>
            </tr>
          );
        }

        return customerBalanceRows.map((row, idx) => (
          <tr
            key={`${row.custno}-${row.customerName}-${idx}`}
            style={{
              borderBottom: '1px solid #F1F5F9',
              background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
            }}
          >
            <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>{row.custno}</td>
            <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>{row.customerName}</td>
            <td style={{ padding: '13px 18px', color: '#334155', textAlign: 'right' }}>
              {formatQtyDisplay(row.transactionCount)}
            </td>
            <td style={{ padding: '13px 18px', color: '#0F172A', fontWeight: 600, textAlign: 'right' }}>
              {formatMoneyDisplay(row.totalBilled)}
            </td>
            <td style={{ padding: '13px 18px', color: '#15803D', fontWeight: 600, textAlign: 'right' }}>
              {formatMoneyDisplay(row.totalPaid)}
            </td>
            <td
              style={{
                padding: '13px 18px',
                color: row.balance > 0.005 ? '#B45309' : '#15803D',
                fontWeight: 700,
                textAlign: 'right',
              }}
            >
              {formatMoneyDisplay(row.balance)}
            </td>
            <td style={{ padding: '13px 18px' }}>{renderBalanceStatusBadge(row.status)}</td>
          </tr>
        ));
      }

      if (transactionBalanceRows.length === 0) {
        return (
          <tr>
            <td colSpan={7} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
              No transaction balance records found for the selected filters.
            </td>
          </tr>
        );
      }

      return transactionBalanceRows.map((row, idx) => (
        <tr
          key={`${row.transno}-${idx}`}
          style={{
            borderBottom: '1px solid #F1F5F9',
            background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
          }}
        >
          <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>{row.transno}</td>
          <td style={{ padding: '13px 18px', color: '#334155', whiteSpace: 'nowrap' }}>
            {formatDateDisplay(row.salesDate)}
          </td>
          <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>{row.customerDisplay}</td>
          <td style={{ padding: '13px 18px', color: '#0F172A', fontWeight: 600, textAlign: 'right' }}>
            {formatMoneyDisplay(row.totalAmount)}
          </td>
          <td style={{ padding: '13px 18px', color: '#15803D', fontWeight: 600, textAlign: 'right' }}>
            {formatMoneyDisplay(row.totalPaid)}
          </td>
          <td
            style={{
              padding: '13px 18px',
              color: row.balance > 0.005 ? '#B45309' : '#15803D',
              fontWeight: 700,
              textAlign: 'right',
            }}
          >
            {formatMoneyDisplay(row.balance)}
          </td>
          <td style={{ padding: '13px 18px' }}>{renderBalanceStatusBadge(row.status)}</td>
        </tr>
      ));
    }

    if (topSalesRows.length === 0) {
      return (
        <tr>
          <td colSpan={6} style={{ padding: '32px', textAlign: 'center', color: '#64748B' }}>
            No sales transactions found for the selected filters.
          </td>
        </tr>
      );
    }

    return topSalesRows.map((row, idx) => (
      <tr
        key={`${row.transno}-${idx}`}
        style={{
          borderBottom: '1px solid #F1F5F9',
          background: idx % 2 === 1 ? '#FAFCFF' : '#FFFFFF',
        }}
      >
        <td style={{ padding: '13px 18px' }}>{renderRankBadge(row.rank)}</td>
        <td style={{ padding: '13px 18px', fontWeight: 700, color: '#0F172A' }}>{row.transno}</td>
        <td style={{ padding: '13px 18px', color: '#334155', whiteSpace: 'nowrap' }}>
          {formatDateDisplay(row.salesDate)}
        </td>
        <td style={{ padding: '13px 18px', color: '#334155', fontWeight: 500 }}>{row.customerLabel}</td>
        <td style={{ padding: '13px 18px', color: '#334155' }}>{row.salespersonLabel}</td>
        <td style={{ padding: '13px 18px', color: '#0F172A', fontWeight: 700, textAlign: 'right' }}>
          {formatMoneyDisplay(row.totalAmount)}
        </td>
      </tr>
    ));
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
      <style>{`
        @media print {
          .no-print { display: none !important; }
          body { background: #FFFFFF !important; }
          main { padding: 0 !important; }
        }
      `}</style>

      {/* ----------------- SIDEBAR (LOCKED 256px) ----------------- */}
      <aside
        className="no-print"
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
              style={{ flexShrink: 0 }}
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

            <button type="button" onClick={() => onNavigate?.('dashboard')} style={navItemStyle}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <rect x="3" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="3" width="7" height="7" rx="1" />
                <rect x="14" y="14" width="7" height="7" rx="1" />
                <rect x="3" y="14" width="7" height="7" rx="1" />
              </svg>
              <span>Dashboard</span>
            </button>

            <button type="button" onClick={() => onNavigate?.('customers')} style={navItemStyle}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
                <circle cx="12" cy="7" r="4" />
              </svg>
              <span>Customers</span>
            </button>

            <button type="button" onClick={() => onNavigate?.('products')} style={navItemStyle}>
              <BrandLayersIcon size={17} stroke="currentColor" />
              <span>Products</span>
            </button>

            <button type="button" onClick={() => onNavigate?.('hr')} style={navItemStyle}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <rect x="2" y="7" width="20" height="14" rx="2" ry="2" />
                <path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16" />
              </svg>
              <span>Human Resources</span>
            </button>

            <button type="button" onClick={() => onNavigate?.('sales')} style={navItemStyle}>
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                <line x1="18" y1="20" x2="18" y2="10" />
                <line x1="12" y1="20" x2="12" y2="4" />
                <line x1="6" y1="20" x2="6" y2="14" />
              </svg>
              <span>Sales</span>
            </button>

            <button
              type="button"
              onClick={() => onNavigate?.('reports')}
              style={{ ...activeNavItemStyle, marginBottom: '18px' }}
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
                <button type="button" onClick={() => onNavigate?.('user-management')} style={navItemStyle}>
                  <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.9" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                    <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
                    <circle cx="9" cy="7" r="4" />
                    <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
                    <path d="M16 3.13a4 4 0 0 1 0 7.75" />
                  </svg>
                  <span>User Management</span>
                </button>
                {isSuperadmin && (
                <button type="button" onClick={() => onNavigate?.('audit-logs')} className={typeof navItemClass === 'function' ? navItemClass('audit-logs') : undefined} style={typeof navItemStyle !== 'undefined' ? navItemStyle : undefined}>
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
            {getInitials(loggedInUser.full_name)}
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
              {loggedInUser.full_name}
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
              {String(loggedInUser.role || 'User').toUpperCase()}
            </span>
          </div>
          <button
            type="button"
            onClick={() => onNavigate?.('landing')}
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
          className="no-print"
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
            Reports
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
            {String(loggedInUser.role || 'User').toUpperCase()}
          </span>
        </header>

        <div style={{ padding: '28px 40px', flex: 1, width: '100%', boxSizing: 'border-box' }}>
          {allowedTabs.length === 0 ? (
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
                You do not have permission to view any reports.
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
              {/* Top Header Toolbar */}
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  gap: '16px',
                  flexWrap: 'wrap',
                  marginBottom:
                    activeReport === 'Active Employees' ||
                    SALES_ANALYTICS_TABS.has(activeReport) ||
                    activeReport === 'Balance View'
                      ? '6px'
                      : '12px',
                }}
              >
                <div>
                  <h1
                    style={{
                      fontSize: '1.65rem',
                      fontWeight: 800,
                      color: '#09090B',
                      letterSpacing: '-0.5px',
                      margin: 0,
                    }}
                  >
                    {reportHeading}
                  </h1>
                </div>

                <div
                  className="no-print"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '10px',
                    flexWrap: 'wrap',
                  }}
                >
                  {activeReport === 'Employee Job History' && (
                    <select
                      value={selectedEmpno}
                      onChange={(e) => setSelectedEmpno(e.target.value)}
                      style={{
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
                    >
                      <option value="">All Employees</option>
                      {employeeOptions.map(([code, label]) => (
                        <option key={code} value={code}>
                          {label}
                        </option>
                      ))}
                    </select>
                  )}

                  <input
                    type="text"
                    placeholder={`Search ${activeReport.toLowerCase()}...`}
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    style={{
                      width: '220px',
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

                  <button
                    type="button"
                    onClick={handlePrint}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      background: '#FFFFFF',
                      color: '#0F172A',
                      border: '1px solid #E2E8F0',
                      padding: '8px 14px',
                      borderRadius: '8px',
                      fontFamily: 'inherit',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 1px 2px rgba(15, 23, 42, 0.04)',
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                      <polyline points="6 9 6 2 18 2 18 9" />
                      <path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2" />
                      <rect x="6" y="14" width="12" height="8" />
                    </svg>
                    <span>Print</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleSaveAsPdf}
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '7px',
                      background: '#312E81',
                      color: '#FFFFFF',
                      border: '1px solid #312E81',
                      padding: '8px 16px',
                      borderRadius: '8px',
                      fontFamily: 'inherit',
                      fontSize: '0.8rem',
                      fontWeight: 700,
                      cursor: 'pointer',
                      whiteSpace: 'nowrap',
                      boxShadow: '0 1px 2px rgba(49, 46, 129, 0.16)',
                    }}
                  >
                    <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" style={{ flexShrink: 0 }}>
                      <path d="M14 2H6a2 2 0 0 0-2 2v16a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V8z" />
                      <polyline points="14 2 14 8 20 8" />
                      <line x1="16" y1="13" x2="8" y2="13" />
                      <line x1="16" y1="17" x2="8" y2="17" />
                    </svg>
                    <span>Save as PDF</span>
                  </button>
                </div>
              </div>

              {activeReport === 'Active Employees' && (
                <p
                  style={{
                    margin: '0 0 12px 0',
                    fontSize: '0.84rem',
                    color: '#64748B',
                    fontWeight: 500,
                  }}
                >
                  Employees with no separation date.
                </p>
              )}

              {(SALES_ANALYTICS_TABS.has(activeReport) || activeReport === 'Balance View') && (
                <p
                  style={{
                    margin: '0 0 12px 0',
                    fontSize: '0.84rem',
                    color: '#64748B',
                    fontWeight: 500,
                  }}
                >
                  {analyticsSubtitle}
                </p>
              )}

              {/* Separated Report Tabs Below Heading */}
              <div
                role="tablist"
                aria-label="Report Types"
                className="no-print"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px',
                  flexWrap: 'wrap',
                  marginBottom:
                    SALES_ANALYTICS_TABS.has(activeReport) || activeReport === 'Balance View'
                      ? '12px'
                      : '20px',
                }}
              >
                {allowedTabs.map((tab) => {
                  const selected = activeReport === tab.key;
                  return (
                    <button
                      key={tab.key}
                      type="button"
                      role="tab"
                      aria-selected={selected}
                      onClick={() => {
                        setActiveReport(tab.key);
                        setSearchQuery('');
                      }}
                      style={{
                        padding: '7px 14px',
                        borderRadius: '8px',
                        border: selected ? '1px solid #312E81' : '1px solid #E2E8F0',
                        background: selected ? '#312E81' : '#FFFFFF',
                        color: selected ? '#FFFFFF' : '#334155',
                        fontFamily: 'inherit',
                        fontSize: '0.8rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                        whiteSpace: 'nowrap',
                      }}
                    >
                      {tab.label}
                    </button>
                  );
                })}
              </div>

              {/* Date Range & Top N Controls for Sales Analytics */}
              {SALES_ANALYTICS_TABS.has(activeReport) && (
                <div
                  className="no-print"
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '12px',
                    flexWrap: 'wrap',
                    background: '#FFFFFF',
                    border: '1px solid #E2E8F0',
                    borderRadius: '10px',
                    padding: '10px 14px',
                    marginBottom: '20px',
                  }}
                >
                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 600, color: '#475569' }}>
                    <span>From:</span>
                    <input
                      type="date"
                      value={dateFrom}
                      onChange={(e) => setDateFrom(e.target.value)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '7px',
                        border: '1px solid #E2E8F0',
                        fontFamily: 'inherit',
                        fontSize: '0.78rem',
                        color: '#0F172A',
                        background: '#FFFFFF',
                      }}
                    />
                  </label>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 600, color: '#475569' }}>
                    <span>To:</span>
                    <input
                      type="date"
                      value={dateTo}
                      onChange={(e) => setDateTo(e.target.value)}
                      style={{
                        padding: '6px 10px',
                        borderRadius: '7px',
                        border: '1px solid #E2E8F0',
                        fontFamily: 'inherit',
                        fontSize: '0.78rem',
                        color: '#0F172A',
                        background: '#FFFFFF',
                      }}
                    />
                  </label>

                  <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 600, color: '#475569' }}>
                    <span>Show:</span>
                    <select
                      value={topN}
                      onChange={(e) =>
                        setTopN(e.target.value === 'All' ? 'All' : Number(e.target.value))
                      }
                      style={{
                        padding: '6px 10px',
                        borderRadius: '7px',
                        border: '1px solid #E2E8F0',
                        fontFamily: 'inherit',
                        fontSize: '0.78rem',
                        color: '#0F172A',
                        background: '#FFFFFF',
                        fontWeight: 600,
                      }}
                    >
                      {TOP_N_OPTIONS.map((opt) => (
                        <option key={String(opt)} value={opt}>
                          {opt === 'All' ? 'All' : `Top ${opt}`}
                        </option>
                      ))}
                    </select>
                  </label>

                  {(dateFrom || dateTo || topN !== 10) && (
                    <button
                      type="button"
                      onClick={() => {
                        setDateFrom('');
                        setDateTo('');
                        setTopN(10);
                      }}
                      style={{
                        marginLeft: 'auto',
                        padding: '6px 12px',
                        borderRadius: '7px',
                        border: '1px solid #E2E8F0',
                        background: '#F8FAFC',
                        color: '#334155',
                        fontFamily: 'inherit',
                        fontSize: '0.76rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      Reset Filters
                    </button>
                  )}
                </div>
              )}

              {/* Balance View Controls & Summary (S4-DEV-06) */}
              {activeReport === 'Balance View' && (
                <>
                  <div
                    className="no-print"
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '12px',
                      flexWrap: 'wrap',
                      background: '#FFFFFF',
                      border: '1px solid #E2E8F0',
                      borderRadius: '10px',
                      padding: '10px 14px',
                      marginBottom: '16px',
                    }}
                  >
                    <div style={{ display: 'inline-flex', gap: '6px' }}>
                      <button
                        type="button"
                        onClick={() => setBalanceViewMode('transaction')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '7px',
                          border: balanceViewMode === 'transaction' ? '1px solid #312E81' : '1px solid #E2E8F0',
                          background: balanceViewMode === 'transaction' ? '#EEF2FF' : '#FFFFFF',
                          color: balanceViewMode === 'transaction' ? '#312E81' : '#334155',
                          fontFamily: 'inherit',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Per Transaction
                      </button>
                      <button
                        type="button"
                        onClick={() => setBalanceViewMode('customer')}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '7px',
                          border: balanceViewMode === 'customer' ? '1px solid #312E81' : '1px solid #E2E8F0',
                          background: balanceViewMode === 'customer' ? '#EEF2FF' : '#FFFFFF',
                          color: balanceViewMode === 'customer' ? '#312E81' : '#334155',
                          fontFamily: 'inherit',
                          fontSize: '0.78rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Per Customer
                      </button>
                    </div>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 600, color: '#475569' }}>
                      <span>Status:</span>
                      <select
                        value={balanceStatusFilter}
                        onChange={(e) => setBalanceStatusFilter(e.target.value)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '7px',
                          border: '1px solid #E2E8F0',
                          fontFamily: 'inherit',
                          fontSize: '0.78rem',
                          color: '#0F172A',
                          background: '#FFFFFF',
                          fontWeight: 600,
                        }}
                      >
                        <option value="all">All</option>
                        <option value="open">With Balance</option>
                        <option value="paid">Paid</option>
                      </select>
                    </label>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 600, color: '#475569' }}>
                      <span>From:</span>
                      <input
                        type="date"
                        value={dateFrom}
                        onChange={(e) => setDateFrom(e.target.value)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '7px',
                          border: '1px solid #E2E8F0',
                          fontFamily: 'inherit',
                          fontSize: '0.78rem',
                          color: '#0F172A',
                          background: '#FFFFFF',
                        }}
                      />
                    </label>

                    <label style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontSize: '0.78rem', fontWeight: 600, color: '#475569' }}>
                      <span>To:</span>
                      <input
                        type="date"
                        value={dateTo}
                        onChange={(e) => setDateTo(e.target.value)}
                        style={{
                          padding: '6px 10px',
                          borderRadius: '7px',
                          border: '1px solid #E2E8F0',
                          fontFamily: 'inherit',
                          fontSize: '0.78rem',
                          color: '#0F172A',
                          background: '#FFFFFF',
                        }}
                      />
                    </label>

                    {(dateFrom || dateTo || balanceStatusFilter !== 'all') && (
                      <button
                        type="button"
                        onClick={() => {
                          setDateFrom('');
                          setDateTo('');
                          setBalanceStatusFilter('all');
                        }}
                        style={{
                          marginLeft: 'auto',
                          padding: '6px 12px',
                          borderRadius: '7px',
                          border: '1px solid #E2E8F0',
                          background: '#F8FAFC',
                          color: '#334155',
                          fontFamily: 'inherit',
                          fontSize: '0.76rem',
                          fontWeight: 700,
                          cursor: 'pointer',
                        }}
                      >
                        Reset Filters
                      </button>
                    )}
                  </div>

                  <div
                    style={{
                      display: 'grid',
                      gridTemplateColumns: 'repeat(3, minmax(0, 1fr))',
                      gap: '14px',
                      marginBottom: '20px',
                    }}
                  >
                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        padding: '14px 16px',
                      }}
                    >
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                        Total Billed ({balanceSummary.count})
                      </div>
                      <div style={{ marginTop: '6px', fontSize: '1.15rem', fontWeight: 800, color: '#0F172A' }}>
                        {formatMoneyDisplay(balanceSummary.totalBilled)}
                      </div>
                    </div>

                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        padding: '14px 16px',
                      }}
                    >
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                        Total Paid
                      </div>
                      <div style={{ marginTop: '6px', fontSize: '1.15rem', fontWeight: 800, color: '#15803D' }}>
                        {formatMoneyDisplay(balanceSummary.totalPaid)}
                      </div>
                    </div>

                    <div
                      style={{
                        background: '#FFFFFF',
                        border: '1px solid #E2E8F0',
                        borderRadius: '10px',
                        padding: '14px 16px',
                      }}
                    >
                      <div style={{ fontSize: '0.72rem', fontWeight: 700, color: '#64748B', textTransform: 'uppercase' }}>
                        Outstanding Balance
                      </div>
                      <div
                        style={{
                          marginTop: '6px',
                          fontSize: '1.15rem',
                          fontWeight: 800,
                          color: balanceSummary.totalBalance > 0.005 ? '#B45309' : '#15803D',
                        }}
                      >
                        {formatMoneyDisplay(balanceSummary.totalBalance)}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {apiError && (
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
                  {apiError}
                </div>
              )}

              {/* Data Table */}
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
                      {activeReport === 'Product Master List' && (
                        <>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Product Code
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Description
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Unit
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Unit Price
                          </th>
                        </>
                      )}

                      {activeReport === 'Active Employees' && (
                        <>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Emp No
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Last Name
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            First Name
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Gender
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Birth Date
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Hire Date
                          </th>
                        </>
                      )}

                      {activeReport === 'All Employees' && (
                        <>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Emp No
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Last Name
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            First Name
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Gender
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Birth Date
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Hire Date
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Sep Date
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Status
                          </th>
                        </>
                      )}

                      {activeReport === 'Employee Job History' && (
                        <>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Emp No.
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Effective Date
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Job Code
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Department
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Salary
                          </th>
                        </>
                      )}

                      {activeReport === 'Top Customers' && (
                        <>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Rank
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Cust No
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Customer Name
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Transactions
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Total Sales
                          </th>
                        </>
                      )}

                      {activeReport === 'Top Products' && (
                        <>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Rank
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Product Code
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Description
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Unit
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Qty Sold
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Total Sales
                          </th>
                        </>
                      )}

                      {activeReport === 'Balance View' && balanceViewMode === 'transaction' && (
                        <>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Trans No
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Sales Date
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Customer
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Total Amount
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Total Paid
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Balance
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Status
                          </th>
                        </>
                      )}

                      {activeReport === 'Balance View' && balanceViewMode === 'customer' && (
                        <>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Cust No
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Customer Name
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Transactions
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Total Billed
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Total Paid
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Balance
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Status
                          </th>
                        </>
                      )}

                      {activeReport === 'Top Sales' && (
                        <>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Rank
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Trans No
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Sales Date
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Customer
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase' }}>
                            Salesperson
                          </th>
                          <th style={{ padding: '12px 18px', fontWeight: 700, color: '#475569', fontSize: '0.74rem', textTransform: 'uppercase', textAlign: 'right' }}>
                            Total Amount
                          </th>
                        </>
                      )}
                    </tr>
                  </thead>
                  <tbody>{renderTableRows()}</tbody>
                </table>
              </div>
            </>
          )}
        </div>
      </main>
    </div>
  );
}
