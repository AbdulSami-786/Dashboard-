import { useState, useEffect, useContext, createContext, useRef } from "react";
import {
  login as apiLogin,
  getProducts, addProduct, updateProduct, deleteProduct,
  getOrders, createOrder, updateOrder,
  getCustomers, addCustomer, updateCustomer,
  getSuppliers, addSupplier,
  getInventory, addInventory,
  getExpenses, addExpense,
  getPayroll, addSalary,
  getSalesmen, addSalesman, updateSalesman, deleteSalesman, addSalesmanPayment,
  getAssets, addAsset, updateAsset, deleteAsset, addAssetMaintenance,
  initOfflineSync,
} from "./Googlesheet";

// ─────────────────────────────────────────────
// CONTEXT
// ─────────────────────────────────────────────
const AppContext = createContext(null);
function useApp() { return useContext(AppContext); }

// ─────────────────────────────────────────────
// ICONS (full SVG set)
// ─────────────────────────────────────────────
const Icon = ({ name, size = 18, className = "" }) => {
  const icons = {
    dashboard: <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>,
    orders: <><rect x="2" y="3" width="20" height="14" rx="2"/><path d="M8 21h8M12 17v4"/></>,
    products: <><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></>,
    customers: <><path d="M17 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="9" cy="7" r="4"/><path d="M23 21v-2a4 4 0 0 0-3-3.87"/><path d="M16 3.13a4 4 0 0 1 0 7.75"/></>,
    suppliers: <><rect x="1" y="3" width="15" height="13"/><polygon points="16 8 20 8 23 11 23 16 16 16 16 8"/><circle cx="5.5" cy="18.5" r="2.5"/><circle cx="18.5" cy="18.5" r="2.5"/></>,
    inventory: <><line x1="8" y1="6" x2="21" y2="6"/><line x1="8" y1="12" x2="21" y2="12"/><line x1="8" y1="18" x2="21" y2="18"/><line x1="3" y1="6" x2="3.01" y2="6"/><line x1="3" y1="12" x2="3.01" y2="12"/><line x1="3" y1="18" x2="3.01" y2="18"/></>,
    reports: <><line x1="18" y1="20" x2="18" y2="10"/><line x1="12" y1="20" x2="12" y2="4"/><line x1="6" y1="20" x2="6" y2="14"/></>,
    accounts: <><rect x="2" y="5" width="20" height="14" rx="2"/><line x1="2" y1="10" x2="22" y2="10"/></>,
    expenses: <><line x1="12" y1="1" x2="12" y2="23"/><path d="M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"/></>,
    payroll: <><path d="M20 7H4a2 2 0 0 0-2 2v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2V9a2 2 0 0 0-2-2z"/><circle cx="12" cy="12" r="2"/></>,
    settings: <><circle cx="12" cy="12" r="3"/><path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1z"/></>,
    plus: <><line x1="12" y1="5" x2="12" y2="19"/><line x1="5" y1="12" x2="19" y2="12"/></>,
    search: <><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></>,
    bell: <><path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/><path d="M13.73 21a2 2 0 0 1-3.46 0"/></>,
    user: <><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="12" cy="7" r="4"/></>,
    edit: <><path d="M11 4H4a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2v-7"/><path d="M18.5 2.5a2.121 2.121 0 0 1 3 3L12 15l-4 1 1-4 9.5-9.5z"/></>,
    trash: <><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6"/><path d="M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></>,
    x: <><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></>,
    check: <polyline points="20 6 9 17 4 12"/>,
    menu: <><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="18" x2="21" y2="18"/></>,
    print: <><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></>,
    download: <><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></>,
    wifi: <><path d="M5 12.55a11 11 0 0 1 14.08 0"/><path d="M1.42 9a16 16 0 0 1 21.16 0"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></>,
    wifiOff: <><line x1="1" y1="1" x2="23" y2="23"/><path d="M16.72 11.06A10.94 10.94 0 0 1 19 12.55"/><path d="M5 12.55a10.94 10.94 0 0 1 5.17-2.39"/><path d="M10.71 5.05A16 16 0 0 1 22.56 9"/><path d="M1.42 9a15.91 15.91 0 0 1 4.7-2.88"/><path d="M8.53 16.11a6 6 0 0 1 6.95 0"/><line x1="12" y1="20" x2="12.01" y2="20"/></>,
    eye: <><path d="M1 12s4-8 11-8 11 8 11 8-4 8-11 8-11-8-11-8z"/><circle cx="12" cy="12" r="3"/></>,
    logout: <><path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"/><polyline points="16 17 21 12 16 7"/><line x1="21" y1="12" x2="9" y2="12"/></>,
    trending: <><polyline points="23 6 13.5 15.5 8.5 10.5 1 18"/><polyline points="17 6 23 6 23 12"/></>,
    package: <><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"/><polyline points="3.27 6.96 12 12.01 20.73 6.96"/><line x1="12" y1="22.08" x2="12" y2="12"/></>,
    alert: <><circle cx="12" cy="12" r="10"/><line x1="12" y1="8" x2="12" y2="12"/><line x1="12" y1="16" x2="12.01" y2="16"/></>,
    refresh: <><polyline points="23 4 23 10 17 10"/><path d="M20.49 15a9 9 0 1 1-2.12-9.36L23 10"/></>,
    money: <><rect x="2" y="6" width="20" height="12" rx="2"/><circle cx="12" cy="12" r="2"/><path d="M6 12h.01M18 12h.01"/></>,
    star: <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2"/>,
    arrowLeft: <><line x1="19" y1="12" x2="5" y2="12"/><polyline points="12 19 5 12 12 5"/></>,
    receipt: <><path d="M4 2v20l2-1 2 1 2-1 2 1 2-1 2 1 2-1 2 1V2l-2 1-2-1-2 1-2-1-2 1-2-1-2 1-2-1z"/><line x1="8" y1="9" x2="16" y2="9"/><line x1="8" y1="13" x2="16" y2="13"/><line x1="8" y1="17" x2="12" y2="17"/></>,
    userPlus: <><path d="M16 21v-2a4 4 0 0 0-4-4H5a4 4 0 0 0-4 4v2"/><circle cx="8.5" cy="7" r="4"/><line x1="20" y1="8" x2="20" y2="14"/><line x1="23" y1="11" x2="17" y2="11"/></>,
    creditCard: <><rect x="1" y="4" width="22" height="16" rx="2" ry="2"/><line x1="1" y1="10" x2="23" y2="10"/></>,
    award: <><circle cx="12" cy="8" r="6"/><path d="M15.477 12.89L17 22l-5-3-5 3 1.523-9.11"/></>,
    briefcase: <><rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/></>,
    tool: <><path d="M14.7 6.3a1 1 0 0 0 0 1.4l1.6 1.6a1 1 0 0 0 1.4 0l3.77-3.77a6 6 0 0 1-7.94 7.94l-6.91 6.91a2.12 2.12 0 0 1-3-3l6.91-6.91a6 6 0 0 1 7.94-7.94l-3.76 3.76z"/></>,
    building: <><rect x="1" y="3" width="15" height="18"/><path d="M16 8h4l3 3v10H16V8z"/><line x1="5" y1="3" x2="5" y2="21"/><line x1="9" y1="3" x2="9" y2="21"/><line x1="13" y1="3" x2="13" y2="21"/><line x1="5" y1="12" x2="13" y2="12"/></>,
    percent: <><line x1="19" y1="5" x2="5" y2="19"/><circle cx="6.5" cy="6.5" r="2.5"/><circle cx="17.5" cy="17.5" r="2.5"/></>,
    shield: <><path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/></>,
    lock: <><rect x="3" y="11" width="18" height="11" rx="2" ry="2"/><path d="M7 11V7a5 5 0 0 1 10 0v4"/></>,
  };
  return (
    <svg xmlns="http://www.w3.org/2000/svg" width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" className={className}>
      {icons[name] || null}
    </svg>
  );
};

// ─────────────────────────────────────────────
// UTILITIES
// ─────────────────────────────────────────────
const fmt = (n) => "Rs " + Number(n || 0).toLocaleString("en-PK");
const fmtNum = (n) => Number(n || 0).toLocaleString("en-PK");
const today = () => new Date().toISOString().split("T")[0];
const thisMonth = () => new Date().toISOString().slice(0, 7);
const PAYMENT_METHODS = ["Cash", "JazzCash", "EasyPaisa", "Bank", "Credit"];

function getLocalSalesmen() {
  try {
    const d = localStorage.getItem("dukandar_salesmen");
    return d ? JSON.parse(d) : [
      { id: "SM001", name: "Ahmed Ali", phone: "0300-1234567", commissionRate: 2, salary: 15000 },
      { id: "SM002", name: "Bilal Khan", phone: "0311-9876543", commissionRate: 3, salary: 18000 },
    ];
  } catch { return []; }
}
function saveLocalSalesmen(list) { localStorage.setItem("dukandar_salesmen", JSON.stringify(list)); }

function Spinner() {
  return (
    <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 48, gap: 10, color: "#475569", fontSize: 13 }}>
      <Icon name="refresh" size={16} className="spin" />
      Loading from Google Sheet…
      <style>{`@keyframes spin { to { transform: rotate(360deg); } } .spin { animation: spin 0.8s linear infinite; }`}</style>
    </div>
  );
}

// ─────────────────────────────────────────────
// LOGIN PAGE
// ─────────────────────────────────────────────
function LoginPage({ onLogin }) {
  const [form, setForm] = useState({ username: "", password: "" });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async () => {
    setLoading(true); setError("");
    try {
      const result = await apiLogin(form.username, form.password);
      if (result.success && result.user) {
        onLogin({ username: result.user.username, role: result.user.role, name: result.user.name });
        return;
      }
    } catch (_) {}
    await new Promise(r => setTimeout(r, 600));
    if (form.username === "admin" && form.password === "123admin") {
      onLogin({ username: "admin", role: "Admin", name: "Admin User" });
    } else if (form.username === "manager" && form.password === "manager123") {
      onLogin({ username: "manager", role: "Manager", name: "Store Manager" });
    } else { setError("Invalid username or password."); setLoading(false); }
  };

  return (
    <div style={{ minHeight: "100vh", background: "#0f172a", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "'DM Sans', sans-serif" }}>
      <style>{`@import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap');`}</style>
      <div style={{ width: "100%", maxWidth: 400, padding: "0 20px" }}>
        <div style={{ textAlign: "center", marginBottom: 40 }}>
          <div style={{ display: "inline-flex", alignItems: "center", gap: 10, marginBottom: 8 }}>
            <div style={{ width: 44, height: 44, background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", borderRadius: 12, display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontSize: 22, fontWeight: 800, fontFamily: "'Syne',sans-serif" }}>د</span>
            </div>
            <span style={{ color: "#fff", fontSize: 28, fontWeight: 800, fontFamily: "'Syne',sans-serif", letterSpacing: "-0.5px" }}>Dukandar</span>
          </div>
          <p style={{ color: "#94a3b8", fontSize: 14 }}>ERP & Business Management</p>
        </div>
        <div style={{ background: "#1e293b", borderRadius: 16, padding: 32, border: "1px solid #334155" }}>
          <h2 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 20, marginBottom: 24, fontFamily: "'Syne',sans-serif" }}>Sign In</h2>
          <div style={{ marginBottom: 16 }}>
            <label style={{ color: "#94a3b8", fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>Username</label>
            <input value={form.username} onChange={e => setForm({ ...form, username: e.target.value })} placeholder="admin"
              style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 14px", color: "#f1f5f9", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
          </div>
          <div style={{ marginBottom: 20 }}>
            <label style={{ color: "#94a3b8", fontSize: 13, fontWeight: 500, display: "block", marginBottom: 6 }}>Password</label>
            <input type="password" value={form.password} onChange={e => setForm({ ...form, password: e.target.value })}
              onKeyDown={e => e.key === "Enter" && handleSubmit()} placeholder="••••••••"
              style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "10px 14px", color: "#f1f5f9", fontSize: 14, outline: "none", boxSizing: "border-box" }} />
          </div>
          {error && <div style={{ background: "#7f1d1d22", border: "1px solid #ef4444", borderRadius: 8, padding: "8px 12px", color: "#f87171", fontSize: 13, marginBottom: 16 }}>{error}</div>}
          <button onClick={handleSubmit} disabled={loading}
            style={{ width: "100%", background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", border: "none", borderRadius: 8, padding: "12px", color: "#fff", fontSize: 15, fontWeight: 600, cursor: "pointer", fontFamily: "'DM Sans',sans-serif" }}>
            {loading ? "Signing in…" : "Sign In"}
          </button>
          <div style={{ marginTop: 16, padding: "12px", background: "#0f172a", borderRadius: 8, fontSize: 12, color: "#64748b" }}>
            <strong style={{ color: "#94a3b8" }}>Demo:</strong> admin / 123admin &nbsp;|&nbsp; manager / manager123
          </div>
        </div>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SIDEBAR
// ─────────────────────────────────────────────
const NAV_ITEMS = [
  { id: "dashboard", label: "Dashboard", icon: "dashboard" },
  { id: "orders", label: "Orders", icon: "orders" },
  { id: "products", label: "Products", icon: "products" },
  { id: "customers", label: "Customers", icon: "customers" },
  { id: "suppliers", label: "Suppliers", icon: "suppliers" },
  { id: "inventory", label: "Inventory", icon: "inventory" },
  { id: "salesmen", label: "Salesmen", icon: "award" },
  { id: "assets", label: "Assets", icon: "building" },
  { id: "reports", label: "Reports", icon: "reports" },
  { id: "accounts", label: "Accounts", icon: "accounts" },
  { id: "expenses", label: "Expenses", icon: "expenses" },
  { id: "payroll", label: "Payroll", icon: "payroll" },
  { id: "settings", label: "Settings", icon: "settings" },
];

function Sidebar({ page, setPage, collapsed, setCollapsed }) {
  return (
    <div style={{ width: collapsed ? 64 : 220, minHeight: "100vh", background: "#0f172a", borderRight: "1px solid #1e293b", display: "flex", flexDirection: "column", transition: "width 0.2s", flexShrink: 0, position: "relative", zIndex: 10 }}>
      <div style={{ padding: "20px 16px 16px", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", gap: 10 }}>
        <div style={{ width: 34, height: 34, background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", borderRadius: 9, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
          <span style={{ color: "#fff", fontSize: 18, fontWeight: 800, fontFamily: "'Syne',sans-serif" }}>د</span>
        </div>
        {!collapsed && <span style={{ color: "#f1f5f9", fontSize: 18, fontWeight: 800, fontFamily: "'Syne',sans-serif", letterSpacing: "-0.5px" }}>Dukandar</span>}
      </div>
      <nav style={{ flex: 1, padding: "12px 8px", overflowY: "auto" }}>
        {NAV_ITEMS.map(item => {
          const active = page === item.id;
          return (
            <button key={item.id} onClick={() => setPage(item.id)} title={collapsed ? item.label : undefined}
              style={{ width: "100%", display: "flex", alignItems: "center", gap: 10, padding: "9px 10px", borderRadius: 8, border: "none", cursor: "pointer", background: active ? "#1e40af22" : "transparent", color: active ? "#60a5fa" : "#64748b", fontSize: 13, fontWeight: active ? 600 : 400, fontFamily: "'DM Sans',sans-serif", marginBottom: 2, textAlign: "left", transition: "all 0.15s" }}>
              <span style={{ flexShrink: 0 }}><Icon name={item.icon} size={17} /></span>
              {!collapsed && <span>{item.label}</span>}
            </button>
          );
        })}
      </nav>
      <button onClick={() => setCollapsed(!collapsed)}
        style={{ margin: "8px", padding: "9px", borderRadius: 8, background: "#1e293b", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
        <Icon name="menu" size={16} />
      </button>
    </div>
  );
}

// ─────────────────────────────────────────────
// TOPBAR
// ─────────────────────────────────────────────
function Topbar({ page, user, onLogout, isOnline }) {
  const label = NAV_ITEMS.find(n => n.id === page)?.label || "Dashboard";
  return (
    <div style={{ height: 56, background: "#0f172a", borderBottom: "1px solid #1e293b", display: "flex", alignItems: "center", padding: "0 20px", gap: 12, flexShrink: 0 }}>
      <h1 style={{ flex: 1, color: "#f1f5f9", fontSize: 16, fontWeight: 700, fontFamily: "'Syne',sans-serif", margin: 0 }}>{label}</h1>
      <div style={{ display: "flex", alignItems: "center", gap: 5, padding: "4px 10px", borderRadius: 20, background: isOnline ? "#05250d" : "#2d1010", border: `1px solid ${isOnline ? "#16a34a44" : "#ef444444"}` }}>
        <Icon name={isOnline ? "wifi" : "wifiOff"} size={13} />
        <span style={{ fontSize: 11, fontWeight: 600, color: isOnline ? "#4ade80" : "#f87171" }}>{isOnline ? "Online" : "Offline"}</span>
      </div>
      <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
        <div style={{ width: 32, height: 32, borderRadius: 8, background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <span style={{ color: "#fff", fontSize: 13, fontWeight: 700 }}>{user.name[0]}</span>
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <span style={{ color: "#f1f5f9", fontSize: 12, fontWeight: 600 }}>{user.name}</span>
          <span style={{ color: "#64748b", fontSize: 11 }}>{user.role}</span>
        </div>
        <button onClick={onLogout} style={{ marginLeft: 4, width: 30, height: 30, borderRadius: 8, background: "transparent", border: "none", color: "#64748b", cursor: "pointer", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <Icon name="logout" size={15} />
        </button>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// SHARED UI COMPONENTS
// ─────────────────────────────────────────────

function Card({ children, style = {} }) {
  return <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 20, ...style }}>{children}</div>;
}

function Badge({ label, color = "blue" }) {
  const colors = { blue: { bg: "#1e3a5f", text: "#60a5fa" }, green: { bg: "#052e16", text: "#4ade80" }, red: { bg: "#450a0a", text: "#f87171" }, yellow: { bg: "#422006", text: "#fbbf24" }, purple: { bg: "#2e1065", text: "#c084fc" }, cyan: { bg: "#08303522", text: "#22d3ee" } };
  const c = colors[color] || colors.blue;
  return <span style={{ padding: "3px 10px", borderRadius: 20, fontSize: 11, fontWeight: 600, background: c.bg, color: c.text }}>{label}</span>;
}

function Btn({ children, onClick, variant = "primary", size = "md", icon, disabled, style: extraStyle = {} }) {
  const base = { display: "inline-flex", alignItems: "center", gap: 6, borderRadius: 8, fontWeight: 600, cursor: disabled ? "not-allowed" : "pointer", border: "none", fontFamily: "'DM Sans',sans-serif", transition: "opacity 0.15s", opacity: disabled ? 0.5 : 1 };
  const sizes = { sm: { padding: "6px 12px", fontSize: 12 }, md: { padding: "8px 16px", fontSize: 13 }, lg: { padding: "11px 20px", fontSize: 14 } };
  const variants = {
    primary: { background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", color: "#fff" },
    secondary: { background: "#334155", color: "#cbd5e1" },
    danger: { background: "#7f1d1d", color: "#fca5a5" },
    ghost: { background: "transparent", color: "#94a3b8", border: "1px solid #334155" },
    success: { background: "#052e16", color: "#4ade80", border: "1px solid #16a34a44" },
    warning: { background: "#422006", color: "#fbbf24", border: "1px solid #f9731644" },
  };
  return (
    <button onClick={onClick} disabled={disabled} style={{ ...base, ...sizes[size], ...variants[variant], ...extraStyle }}>
      {icon && <Icon name={icon} size={size === "sm" ? 13 : 15} />}
      {children}
    </button>
  );
}

function Input({ label, value, onChange, placeholder, type = "text", required, style = {}, min, max }) {
  return (
    <div style={style}>
      {label && <label style={{ color: "#94a3b8", fontSize: 12, fontWeight: 500, display: "block", marginBottom: 5 }}>{label}{required && <span style={{ color: "#ef4444" }}> *</span>}</label>}
      <input type={type} value={value} onChange={onChange} placeholder={placeholder} min={min} max={max}
        style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "'DM Sans',sans-serif" }} />
    </div>
  );
}

function Select({ label, value, onChange, options, style = {} }) {
  return (
    <div style={style}>
      {label && <label style={{ color: "#94a3b8", fontSize: 12, fontWeight: 500, display: "block", marginBottom: 5 }}>{label}</label>}
      <select value={value} onChange={onChange}
        style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "'DM Sans',sans-serif" }}>
        {options.map(o => <option key={o.value ?? o} value={o.value ?? o}>{o.label ?? o}</option>)}
      </select>
    </div>
  );
}

function Modal({ title, children, onClose, width = 560 }) {
  return (
    <div style={{ position: "fixed", inset: 0, background: "#00000088", display: "flex", alignItems: "center", justifyContent: "center", zIndex: 1000, padding: 16 }}>
      <div style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 16, width: "100%", maxWidth: width, maxHeight: "90vh", overflow: "auto" }}>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "18px 24px", borderBottom: "1px solid #334155" }}>
          <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 16, margin: 0, fontFamily: "'Syne',sans-serif" }}>{title}</h3>
          <button onClick={onClose} style={{ background: "none", border: "none", color: "#94a3b8", cursor: "pointer" }}><Icon name="x" size={18} /></button>
        </div>
        <div style={{ padding: 24 }}>{children}</div>
      </div>
    </div>
  );
}

function Table({ columns, data, onEdit, onDelete, onView }) {
  if (!data?.length) return <div style={{ textAlign: "center", color: "#475569", padding: "40px 0", fontSize: 14 }}>No records found</div>;
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontFamily: "'DM Sans',sans-serif" }}>
        <thead>
          <tr>{columns.map(c => <th key={c.key + c.label} style={{ padding: "10px 14px", textAlign: "left", color: "#64748b", fontWeight: 600, fontSize: 12, borderBottom: "1px solid #334155", whiteSpace: "nowrap" }}>{c.label}</th>)}
            {(onEdit || onDelete || onView) && <th style={{ padding: "10px 14px", color: "#64748b", fontWeight: 600, fontSize: 12, borderBottom: "1px solid #334155" }}>Actions</th>}
          </tr>
        </thead>
        <tbody>
          {data.map((row, i) => (
            <tr key={i} style={{ borderBottom: "1px solid #1e293b" }}>
              {columns.map(c => (
                <td key={c.key + c.label} style={{ padding: "10px 14px", color: "#cbd5e1", whiteSpace: "nowrap" }}>
                  {c.render ? c.render(row[c.key], row) : row[c.key]}
                </td>
              ))}
              {(onEdit || onDelete || onView) && (
                <td style={{ padding: "10px 14px" }}>
                  <div style={{ display: "flex", gap: 6 }}>
                    {onView && <button onClick={() => onView(row)} style={{ padding: "5px 8px", borderRadius: 6, background: "#1e293b", border: "1px solid #334155", color: "#94a3b8", cursor: "pointer" }}><Icon name="eye" size={13} /></button>}
                    {onEdit && <button onClick={() => onEdit(row)} style={{ padding: "5px 8px", borderRadius: 6, background: "#1e3a5f", border: "none", color: "#60a5fa", cursor: "pointer" }}><Icon name="edit" size={13} /></button>}
                    {onDelete && <button onClick={() => onDelete(row)} style={{ padding: "5px 8px", borderRadius: 6, background: "#450a0a", border: "none", color: "#f87171", cursor: "pointer" }}><Icon name="trash" size={13} /></button>}
                  </div>
                </td>
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

function MultiPaymentInput({ payments, onChange, maxTotal, label = "Payments" }) {
  const total = Object.values(payments).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const remaining = maxTotal !== undefined ? Math.max(0, maxTotal - total) : null;
  const overLimit = maxTotal !== undefined && total > maxTotal;
  return (
    <div style={{ background: "#0f172a", borderRadius: 10, padding: 14, border: `1px solid ${overLimit ? "#ef4444" : "#334155"}` }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.04em" }}>{label}</span>
        {maxTotal !== undefined && (
          <span style={{ fontSize: 12, color: overLimit ? "#f87171" : remaining === 0 ? "#4ade80" : "#64748b" }}>
            {overLimit ? `Over by Rs ${(total - maxTotal).toLocaleString()}` : `Remaining: Rs ${remaining.toLocaleString()}`}
          </span>
        )}
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
        {PAYMENT_METHODS.map(method => (
          <div key={method}>
            <label style={{ color: "#64748b", fontSize: 11, fontWeight: 500, display: "block", marginBottom: 4 }}>{method}</label>
            <input
              type="number"
              value={payments[method] || ""}
              onChange={e => {
                const val = parseFloat(e.target.value) || 0;
                if (maxTotal !== undefined) {
                  const otherTotal = Object.entries(payments).filter(([k]) => k !== method).reduce((s, [, v]) => s + (parseFloat(v) || 0), 0);
                  if (otherTotal + val > maxTotal) return;
                }
                onChange({ ...payments, [method]: e.target.value });
              }}
              min="0"
              placeholder="0"
              style={{ width: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 6, padding: "7px 10px", color: "#f1f5f9", fontSize: 13, outline: "none", boxSizing: "border-box" }}
            />
          </div>
        ))}
      </div>
      <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 0 0", borderTop: "1px solid #1e293b", marginTop: 10 }}>
        <span style={{ color: "#94a3b8", fontSize: 13 }}>Total Paid</span>
        <span style={{ color: overLimit ? "#f87171" : "#4ade80", fontWeight: 700, fontSize: 14 }}>{fmt(total)}</span>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// BILL / RECEIPT PRINT MODAL
// ─────────────────────────────────────────────
function BillReceiptModal({ order, onClose }) {
  const items = (() => { try { return typeof order.items === "string" ? JSON.parse(order.items) : (order.items || order.cart || []); } catch { return order.cart || []; } })();
  const payments = (() => { try { return typeof order.payments === "string" ? JSON.parse(order.payments) : (order.payments || {}); } catch { return {}; } })();
  const due = Number(order.total || 0) - Number(order.paid || 0);
  const storeName = localStorage.getItem("dukandar_store_name") || "Dukandar Store";

  const handlePrint = () => {
    const printWin = window.open("", "_blank");
    printWin.document.write(`
      <!DOCTYPE html><html><head><title>Invoice ${order.id}</title>
      <style>
        * { margin:0; padding:0; box-sizing:border-box; }
        body { font-family: 'Courier New', monospace; font-size: 12px; color: #000; padding: 10px; max-width: 300px; margin: auto; }
        .header { text-align:center; border-bottom: 2px dashed #000; padding-bottom: 10px; margin-bottom: 10px; }
        .header h1 { font-size:18px; font-weight:800; }
        .header p { font-size:11px; color:#333; margin-top:2px; }
        .meta { margin-bottom:10px; font-size:11px; }
        .meta span { display:block; }
        table { width:100%; border-collapse:collapse; margin-bottom:10px; }
        th { text-align:left; border-bottom:1px solid #000; padding:3px 0; font-size:11px; }
        td { padding:3px 0; font-size:11px; }
        .total-row { border-top:1px dashed #000; margin-top:6px; padding-top:6px; display:flex; justify-content:space-between; }
        .due { color:#c00; font-weight:bold; font-size:13px; }
        .paid-row { display:flex; justify-content:space-between; font-size:11px; margin-top:2px; }
        .footer { text-align:center; border-top:2px dashed #000; padding-top:10px; margin-top:10px; font-size:11px; }
      </style></head><body>
      <div class="header">
        <h1>${storeName}</h1>
        <p>Invoice / Bill Receipt</p>
      </div>
      <div class="meta">
        <span><b>Bill #:</b> ${order.id}</span>
        <span><b>Date:</b> ${order.date}</span>
        <span><b>Customer:</b> ${order.customer || "Walk-in"}</span>
        ${order.salesman ? `<span><b>Salesman:</b> ${order.salesman}</span>` : ""}
      </div>
      <table>
        <thead><tr><th>Item</th><th>Qty</th><th>Price</th><th>Total</th></tr></thead>
        <tbody>
          ${items.map(i => `<tr><td>${i.name}</td><td>${i.qty}</td><td>Rs ${Number(i.price).toLocaleString()}</td><td>Rs ${(Number(i.qty)*Number(i.price)).toLocaleString()}</td></tr>`).join("")}
        </tbody>
      </table>
      ${Number(order.discount) > 0 ? `<div class="paid-row"><span>Discount (${order.discount}%)</span><span>- Rs ${Math.round(Number(order.total)/(1-Number(order.discount)/100)*Number(order.discount)/100).toLocaleString()}</span></div>` : ""}
      <div class="total-row"><span><b>TOTAL</b></span><span><b>Rs ${Number(order.total).toLocaleString()}</b></span></div>
      ${Object.entries(payments).filter(([,v])=>parseFloat(v)>0).map(([m,v])=>`<div class="paid-row"><span>Paid (${m})</span><span>Rs ${Number(v).toLocaleString()}</span></div>`).join("")}
      ${due > 0.01 ? `<div class="paid-row due"><span>CREDIT DUE</span><span>Rs ${Number(due).toLocaleString()}</span></div>` : ""}
      <div class="footer">
        <p>Thank you for your business!</p>
        <p>Powered by Dukandar ERP</p>
      </div>
      </body></html>
    `);
    printWin.document.close();
    printWin.focus();
    setTimeout(() => { printWin.print(); printWin.close(); }, 300);
  };

  return (
    <Modal title={`Bill Receipt — ${order.id}`} onClose={onClose} width={420}>
      <div style={{ background: "#0f172a", borderRadius: 10, padding: 20, fontFamily: "'Courier New', monospace", fontSize: 13, marginBottom: 20 }}>
        <div style={{ textAlign: "center", borderBottom: "2px dashed #334155", paddingBottom: 12, marginBottom: 12 }}>
          <div style={{ color: "#f1f5f9", fontWeight: 800, fontSize: 18 }}>{storeName}</div>
          <div style={{ color: "#64748b", fontSize: 11 }}>Invoice / Bill Receipt</div>
        </div>
        <div style={{ marginBottom: 12, fontSize: 12, color: "#94a3b8" }}>
          <div>Bill #: <span style={{ color: "#f1f5f9" }}>{order.id}</span></div>
          <div>Date: <span style={{ color: "#f1f5f9" }}>{order.date}</span></div>
          <div>Customer: <span style={{ color: "#f1f5f9" }}>{order.customer || "Walk-in"}</span></div>
          {order.salesman && <div>Salesman: <span style={{ color: "#f1f5f9" }}>{order.salesman}</span></div>}
        </div>
        <div style={{ borderTop: "1px dashed #334155", paddingTop: 8, marginBottom: 8 }}>
          {items.map((item, i) => (
            <div key={i} style={{ display: "flex", justifyContent: "space-between", marginBottom: 4, fontSize: 12 }}>
              <span style={{ color: "#cbd5e1" }}>{item.name} x{item.qty}</span>
              <span style={{ color: "#f1f5f9" }}>{fmt(Number(item.qty) * Number(item.price))}</span>
            </div>
          ))}
        </div>
        <div style={{ borderTop: "1px dashed #334155", paddingTop: 8 }}>
          <div style={{ display: "flex", justifyContent: "space-between", fontWeight: 700, fontSize: 14, color: "#f1f5f9", marginBottom: 4 }}>
            <span>TOTAL</span><span>{fmt(order.total)}</span>
          </div>
          {Object.entries(payments).filter(([, v]) => parseFloat(v) > 0).map(([m, v]) => (
            <div key={m} style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#4ade80", marginBottom: 2 }}>
              <span>Paid ({m})</span><span>{fmt(v)}</span>
            </div>
          ))}
          {due > 0.01 && (
            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, color: "#f87171", fontWeight: 700, marginTop: 4 }}>
              <span>CREDIT DUE</span><span>{fmt(due)}</span>
            </div>
          )}
        </div>
        <div style={{ textAlign: "center", borderTop: "1px dashed #334155", paddingTop: 10, marginTop: 10, color: "#64748b", fontSize: 11 }}>
          Thank you for your business!
        </div>
      </div>
      <div style={{ display: "flex", gap: 10 }}>
        <Btn icon="print" onClick={handlePrint} style={{ flex: 1, justifyContent: "center" }}>Print Receipt</Btn>
        <Btn variant="ghost" onClick={onClose}>Close</Btn>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────
// DASHBOARD
// ─────────────────────────────────────────────
function StatCard({ label, value, icon, color, sub }) {
  const colors = { blue: { bg: "#1e3a5f22", border: "#3b82f644", icon: "#3b82f6" }, green: { bg: "#052e1622", border: "#16a34a44", icon: "#4ade80" }, purple: { bg: "#2e106522", border: "#8b5cf644", icon: "#c084fc" }, orange: { bg: "#43160022", border: "#f9731644", icon: "#fb923c" }, red: { bg: "#450a0a22", border: "#ef444444", icon: "#f87171" }, cyan: { bg: "#08303522", border: "#22d3ee44", icon: "#22d3ee" }, yellow: { bg: "#42200622", border: "#f9731644", icon: "#fbbf24" } };
  const c = colors[color] || colors.blue;
  return (
    <div style={{ background: c.bg, border: `1px solid ${c.border}`, borderRadius: 12, padding: "16px 20px", display: "flex", alignItems: "center", gap: 14 }}>
      <div style={{ width: 42, height: 42, borderRadius: 10, background: c.icon + "22", display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
        <Icon name={icon} size={20} />
      </div>
      <div>
        <div style={{ color: "#94a3b8", fontSize: 12, fontWeight: 500, marginBottom: 2 }}>{label}</div>
        <div style={{ color: "#f1f5f9", fontSize: 18, fontWeight: 700, fontFamily: "'Syne',sans-serif" }}>{value}</div>
        {sub && <div style={{ color: "#64748b", fontSize: 11, marginTop: 1 }}>{sub}</div>}
      </div>
    </div>
  );
}

function MiniChart({ data }) {
  if (!data?.length) return null;
  const max = Math.max(...data.map(d => d.sales), 1);
  return (
    <div style={{ display: "flex", alignItems: "flex-end", gap: 4, height: 60 }}>
      {data.map((d, i) => (
        <div key={i} style={{ flex: 1, display: "flex", flexDirection: "column", alignItems: "center", gap: 4 }}>
          <div style={{ width: "100%", height: Math.max(Math.round((d.sales / max) * 48), 4), background: "linear-gradient(180deg,#3b82f6,#8b5cf6)", borderRadius: 4 }} />
          <span style={{ color: "#475569", fontSize: 10 }}>{d.day}</span>
        </div>
      ))}
    </div>
  );
}

function DashboardPage() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchAll();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [oRes, pRes, cRes] = await Promise.all([getOrders(), getProducts(), getCustomers()]);
      if (!mountedRef.current) return;
      if (oRes.success) setOrders(oRes.orders || []);
      if (pRes.success) setProducts(pRes.products || []);
      if (cRes.success) setCustomers(cRes.customers || []);
    } catch (err) {
      console.error("Dashboard fetchAll error:", err);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }

  const todayStr = today(), monthStr = thisMonth();
  const todaySales = orders.filter(o => o.date === todayStr).reduce((s, o) => s + Number(o.total || 0), 0);
  const monthlySales = orders.filter(o => String(o.date).startsWith(monthStr)).reduce((s, o) => s + Number(o.total || 0), 0);
  const monthOrders = orders.filter(o => String(o.date).startsWith(monthStr)).length;
  const loyalCount = customers.filter(c => c.loyal).length;
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().split("T")[0];
    const days = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
    return { day: days[d.getDay()], sales: orders.filter(o => o.date === ds).reduce((s, o) => s + Number(o.total || 0), 0) };
  });
  const lowStock = products.filter(p => Number(p.stock) > 0 && Number(p.stock) < 10);

  if (loading) return <Spinner />;
  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12, marginBottom: 20 }}>
        <StatCard label="Today Sales" value={fmt(todaySales)} icon="trending" color="green" sub="Live from sheet" />
        <StatCard label="Monthly Sales" value={fmt(monthlySales)} icon="reports" color="blue" sub={monthStr} />
        <StatCard label="Monthly Orders" value={fmtNum(monthOrders)} icon="orders" color="purple" />
        <StatCard label="Total Customers" value={fmtNum(customers.length)} icon="customers" color="cyan" sub={`${loyalCount} loyal`} />
      </div>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16, marginBottom: 20 }}>
        <Card>
          <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, marginBottom: 16, fontFamily: "'Syne',sans-serif" }}>Last 7 Days Sales</h3>
          <MiniChart data={last7} />
        </Card>
        <Card>
          <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, marginBottom: 16, fontFamily: "'Syne',sans-serif" }}>Low Stock Alerts</h3>
          {lowStock.length === 0
            ? <div style={{ color: "#4ade80", fontSize: 13 }}>✓ All products have adequate stock</div>
            : lowStock.map(p => (
              <div key={p.id} style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "8px 12px", background: "#450a0a22", borderRadius: 8, border: "1px solid #ef444444", marginBottom: 6 }}>
                <span style={{ color: "#f1f5f9", fontSize: 13 }}>{p.name}</span>
                <Badge label={`${p.stock} left`} color="red" />
              </div>
            ))}
        </Card>
      </div>
      <Card>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
          <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, margin: 0, fontFamily: "'Syne',sans-serif" }}>Recent Orders</h3>
          <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchAll}>Refresh</Btn>
        </div>
        <Table
          columns={[
            { key: "id", label: "Order ID" },
            { key: "date", label: "Date" },
            { key: "customer", label: "Customer" },
            { key: "total", label: "Amount", render: v => fmt(v) },
            { key: "status", label: "Status", render: v => <Badge label={v === "paid" ? "Paid" : "Credit"} color={v === "paid" ? "green" : "yellow"} /> },
          ]}
          data={orders.slice(0, 5)}
        />
      </Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// PRODUCTS PAGE
// ─────────────────────────────────────────────
function ProductsPage() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const blank = { name: "", category: "", brand: "", unit: "Piece", purchasePrice: "", sellingPrice: "", stock: "", barcode: "" };
  const [form, setForm] = useState(blank);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchProds();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchProds() {
    setLoading(true);
    try {
      const res = await getProducts();
      if (!mountedRef.current) return;
      if (res.success) setProducts(res.products || []);
    } catch (err) { console.error("fetchProds error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  const filtered = products.filter(p => p.name?.toLowerCase().includes(search.toLowerCase()) || p.category?.toLowerCase().includes(search.toLowerCase()) || p.barcode?.includes(search));
  const openAdd = () => { setForm(blank); setEditItem(null); setShowForm(true); };
  const openEdit = (row) => { setForm({ ...row }); setEditItem(row); setShowForm(true); };
  const f = k => e => setForm({ ...form, [k]: e.target.value });

  async function save() {
    if (!form.name || !form.sellingPrice) return;
    setSaving(true);
    try {
      const result = editItem ? await updateProduct(editItem.id, form) : await addProduct(form);
      if (result.success) {
        await fetchProds();
        setShowForm(false);
      } else {
        alert(result.error || "Failed to save product.");
      }
    } catch (error) {
      alert("Network or server error. Please try again.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  async function del(row) {
    if (!window.confirm(`Delete "${row.name}"?`)) return;
    try {
      const result = await deleteProduct(row.id);
      if (result.success) {
        await fetchProds();
      } else {
        alert(result.error || "Failed to delete product.");
      }
    } catch (error) {
      alert("Network error while deleting.");
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search products…" style={{ flex: 1, background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 13, outline: "none" }} />
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchProds}>Refresh</Btn>
        <Btn onClick={openAdd} icon="plus">Add Product</Btn>
      </div>
      <Card>{loading ? <Spinner /> : <Table columns={[
        { key: "barcode", label: "Barcode" }, { key: "name", label: "Product Name" }, { key: "category", label: "Category" }, { key: "brand", label: "Brand" },
        { key: "purchasePrice", label: "Purchase", render: v => fmt(v) }, { key: "sellingPrice", label: "Selling", render: v => fmt(v) },
        { key: "stock", label: "Stock", render: v => <span style={{ color: Number(v) < 10 ? "#f87171" : "#4ade80", fontWeight: 600 }}>{v}</span> },
      ]} data={filtered} onEdit={openEdit} onDelete={del} />}</Card>
      {showForm && (
        <Modal title={editItem ? "Edit Product" : "Add Product"} onClose={() => setShowForm(false)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Input label="Product Name" value={form.name} onChange={f("name")} required style={{ gridColumn: "1/-1" }} />
            <Input label="Category" value={form.category} onChange={f("category")} />
            <Input label="Brand" value={form.brand} onChange={f("brand")} />
            <Input label="Barcode" value={form.barcode} onChange={f("barcode")} />
            <Input label="Unit" value={form.unit} onChange={f("unit")} />
            <Input label="Purchase Price" type="number" value={form.purchasePrice} onChange={f("purchasePrice")} />
            <Input label="Selling Price" type="number" value={form.sellingPrice} onChange={f("sellingPrice")} required />
            <Input label="Stock Quantity" type="number" value={form.stock} onChange={f("stock")} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : "Save Product"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// CUSTOMERS PAGE
// ─────────────────────────────────────────────
function CustomersPage() {
  const [customers, setCustomers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const blank = { name: "", phone: "", city: "", loyal: false, discount: 0, creditLimit: 0 };
  const [form, setForm] = useState(blank);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchCusts();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchCusts() {
    setLoading(true);
    try {
      const res = await getCustomers();
      if (!mountedRef.current) return;
      if (res.success) setCustomers(res.customers || []);
    } catch (err) { console.error("fetchCusts error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  const filtered = customers.filter(c => c.name?.toLowerCase().includes(search.toLowerCase()) || c.phone?.includes(search));
  const f = k => e => setForm({ ...form, [k]: e.target.value });
  const openAdd = () => { setForm(blank); setEditItem(null); setShowForm(true); };
  const openEdit = (row) => { setForm({ ...row }); setEditItem(row); setShowForm(true); };

  async function save() {
    if (!form.name || !form.phone) return;
    setSaving(true);
    try {
      const result = editItem ? await updateCustomer(editItem.id, form) : await addCustomer(form);
      if (result.success) {
        await fetchCusts();
        setShowForm(false);
      } else {
        alert(result.error || "Failed to save customer.");
      }
    } catch (error) {
      alert("Network or server error.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <input value={search} onChange={e => setSearch(e.target.value)} placeholder="Search customers…" style={{ flex: 1, background: "#1e293b", border: "1px solid #334155", borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 13, outline: "none" }} />
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchCusts}>Refresh</Btn>
        <Btn onClick={openAdd} icon="plus">Add Customer</Btn>
      </div>
      <Card>{loading ? <Spinner /> : <Table columns={[
        { key: "id", label: "ID" }, { key: "name", label: "Name" }, { key: "phone", label: "Phone" }, { key: "city", label: "City" },
        { key: "creditLimit", label: "Credit Limit", render: v => Number(v) > 0 ? <Badge label={fmt(v)} color="cyan" /> : <span style={{ color: "#475569" }}>No limit</span> },
        { key: "balance", label: "Balance", render: v => <span style={{ color: Number(v) < 0 ? "#f87171" : "#4ade80" }}>{fmt(Math.abs(v))}{Number(v) < 0 ? " Dr" : ""}</span> },
        { key: "loyal", label: "Loyalty", render: (v, row) => v ? <Badge label={`${row.discount}% off`} color="purple" /> : "—" },
      ]} data={filtered} onEdit={openEdit} />}</Card>
      {showForm && (
        <Modal title={editItem ? "Edit Customer" : "Add Customer"} onClose={() => setShowForm(false)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Input label="Customer Name" value={form.name} onChange={f("name")} required style={{ gridColumn: "1/-1" }} />
            <Input label="Phone" value={form.phone} onChange={f("phone")} required />
            <Input label="City" value={form.city} onChange={f("city")} />
            <Input label="Credit Limit (Rs)" type="number" value={form.creditLimit} onChange={f("creditLimit")} placeholder="0 = no limit" />
            <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0" }}>
              <input type="checkbox" checked={!!form.loyal} onChange={e => setForm({ ...form, loyal: e.target.checked })} id="loyal" />
              <label htmlFor="loyal" style={{ color: "#94a3b8", fontSize: 13 }}>Loyalty Customer</label>
            </div>
            {form.loyal && <Input label="Discount %" type="number" value={form.discount} onChange={f("discount")} />}
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : "Save Customer"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// ORDER DETAIL MODAL (with credit payment & bill receipt)
// ─────────────────────────────────────────────
function OrderDetailModal({ order, onClose, onPaymentAdded }) {
  const [showPayForm, setShowPayForm] = useState(false);
  const [newPayments, setNewPayments] = useState({ Cash: "", JazzCash: "", EasyPaisa: "", Bank: "", Credit: "" });
  const [saving, setSaving] = useState(false);
  const [showBill, setShowBill] = useState(false);

  const items = (() => { try { return typeof order.items === "string" ? JSON.parse(order.items) : (order.items || order.cart || []); } catch { return order.cart || []; } })();
  const payments = (() => { try { return typeof order.payments === "string" ? JSON.parse(order.payments) : (order.payments || {}); } catch { return {}; } })();
  const due = Number(order.total || 0) - Number(order.paid || 0);
  const newPayTotal = Object.values(newPayments).reduce((s, v) => s + (parseFloat(v) || 0), 0);

  const ledgerRows = [];
  ledgerRows.push({ date: order.date, type: "Order", description: "Order Created", debit: Number(order.total || 0), credit: 0 });
  Object.entries(payments).forEach(([method, amount]) => {
    if (Number(amount) > 0) ledgerRows.push({ date: order.date, type: method, description: `Payment via ${method}`, debit: 0, credit: Number(amount) });
  });
  if (order.extraPayments) {
    order.extraPayments.forEach(p => ledgerRows.push({ date: p.date, type: p.method, description: `Extra Payment via ${p.method}`, debit: 0, credit: Number(p.amount) }));
  }

  async function addPayment() {
    if (newPayTotal <= 0) return;
    if (newPayTotal > due) { alert(`Cannot collect more than Rs ${due.toLocaleString()} due.`); return; }
    setSaving(true);
    try {
      for (const [method, amtStr] of Object.entries(newPayments)) {
        const amt = parseFloat(amtStr) || 0;
        if (amt > 0) {
          const result = await updateOrder(order.id, { newPaymentAmount: amt, newPaymentMethod: method });
          if (!result.success) {
            alert(`Failed to record payment via ${method}: ${result.error || 'Unknown error'}`);
            setSaving(false);
            return;
          }
        }
      }
      setShowPayForm(false);
      setNewPayments({ Cash: "", JazzCash: "", EasyPaisa: "", Bank: "", Credit: "" });
      onPaymentAdded();
    } catch (error) {
      console.error("Payment error:", error);
      alert("Network error while processing payment.");
    } finally {
      setSaving(false);
    }
  }

  if (showBill) return <BillReceiptModal order={order} onClose={() => setShowBill(false)} />;

  return (
    <Modal title={`Order Detail — ${order.id}`} onClose={onClose} width={700}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 12, marginBottom: 20 }}>
        {[["Customer", order.customer || "Walk-in"], ["Date", order.date], ["Salesman", order.salesman || "—"], ["Status", null], ["Total", fmt(order.total)], ["Due", fmt(Math.max(due, 0))]].map(([label, val], i) => (
          <div key={i} style={{ background: "#0f172a", borderRadius: 8, padding: "10px 14px" }}>
            <div style={{ color: "#64748b", fontSize: 11, marginBottom: 3 }}>{label}</div>
            <div style={{ color: "#f1f5f9", fontWeight: 600, fontSize: 13 }}>
              {label === "Status" ? <Badge label={order.status === "paid" ? "Paid" : "Credit"} color={order.status === "paid" ? "green" : "yellow"} /> : val}
            </div>
          </div>
        ))}
      </div>

      <h4 style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>Order Items</h4>
      <div style={{ background: "#0f172a", borderRadius: 8, padding: 12, marginBottom: 20 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr>{["Product","Qty","Price","Total"].map(h=><th key={h} style={{ padding:"6px 10px", color:"#64748b", fontWeight:600, fontSize:11, textAlign:"left", borderBottom:"1px solid #1e293b" }}>{h}</th>)}</tr></thead>
          <tbody>
            {items.map((item, i) => (
              <tr key={i} style={{ borderBottom: "1px solid #1e293b" }}>
                <td style={{ padding: "8px 10px", color: "#f1f5f9" }}>{item.name}</td>
                <td style={{ padding: "8px 10px", color: "#94a3b8" }}>{item.qty}</td>
                <td style={{ padding: "8px 10px", color: "#94a3b8" }}>{fmt(item.price)}</td>
                <td style={{ padding: "8px 10px", color: "#60a5fa", fontWeight: 600 }}>{fmt(item.qty * item.price)}</td>
              </tr>
            ))}
            {!items.length && <tr><td colSpan={4} style={{ padding: "16px 10px", color: "#475569", textAlign: "center" }}>No item details</td></tr>}
          </tbody>
        </table>
      </div>

      <h4 style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600, marginBottom: 10, textTransform: "uppercase", letterSpacing: "0.05em" }}>Payment Ledger</h4>
      <div style={{ background: "#0f172a", borderRadius: 8, padding: 12, marginBottom: 20 }}>
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
          <thead><tr>{["Date","Type","Description","Debit","Credit","Balance"].map(h=><th key={h} style={{ padding:"6px 10px", color:"#64748b", fontWeight:600, fontSize:11, textAlign:"left", borderBottom:"1px solid #1e293b" }}>{h}</th>)}</tr></thead>
          <tbody>{(() => {
            let balance = 0;
            return ledgerRows.map((row, i) => {
              balance += row.debit - row.credit;
              return (
                <tr key={i} style={{ borderBottom: "1px solid #1e293b" }}>
                  <td style={{ padding: "8px 10px", color: "#94a3b8" }}>{row.date}</td>
                  <td style={{ padding: "8px 10px" }}><Badge label={row.type} color={row.type === "Order" ? "blue" : row.type === "Credit" ? "yellow" : "green"} /></td>
                  <td style={{ padding: "8px 10px", color: "#cbd5e1" }}>{row.description}</td>
                  <td style={{ padding: "8px 10px", color: "#f87171" }}>{row.debit > 0 ? fmt(row.debit) : "—"}</td>
                  <td style={{ padding: "8px 10px", color: "#4ade80" }}>{row.credit > 0 ? fmt(row.credit) : "—"}</td>
                  <td style={{ padding: "8px 10px", color: balance > 0 ? "#fbbf24" : "#4ade80", fontWeight: 600 }}>{fmt(Math.abs(balance))}{balance > 0 ? " Dr" : " Cr"}</td>
                </tr>
              );
            });
          })()}</tbody>
        </table>
        <div style={{ display: "flex", justifyContent: "space-between", padding: "10px 10px 0", borderTop: "1px solid #334155", marginTop: 8 }}>
          <span style={{ color: "#94a3b8", fontSize: 13 }}>Total Due</span>
          <span style={{ color: due > 0 ? "#f87171" : "#4ade80", fontWeight: 700, fontSize: 14 }}>{fmt(Math.max(due, 0))}</span>
        </div>
      </div>

      {due > 0.01 && (
        <div style={{ background: "#422006", border: "1px solid #f9731644", borderRadius: 10, padding: 16, marginBottom: 16 }}>
          <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: showPayForm ? 14 : 0 }}>
            <div>
              <div style={{ color: "#fbbf24", fontWeight: 700, fontSize: 14 }}>Credit Due: {fmt(due)}</div>
              <div style={{ color: "#94a3b8", fontSize: 12 }}>You can split payment across multiple methods</div>
            </div>
            {!showPayForm && <Btn variant="warning" icon="money" size="sm" onClick={() => setShowPayForm(true)}>Collect Payment</Btn>}
          </div>
          {showPayForm && (
            <div>
              <MultiPaymentInput payments={newPayments} onChange={setNewPayments} maxTotal={due} label="Collect Payment (max: due amount)" />
              <div style={{ display: "flex", gap: 8, marginTop: 12 }}>
                <Btn onClick={addPayment} disabled={saving || newPayTotal <= 0} variant="success" size="sm">{saving ? "Saving…" : `Collect ${fmt(newPayTotal)}`}</Btn>
                <Btn variant="ghost" size="sm" onClick={() => { setShowPayForm(false); setNewPayments({ Cash: "", JazzCash: "", EasyPaisa: "", Bank: "", Credit: "" }); }}>Cancel</Btn>
              </div>
            </div>
          )}
        </div>
      )}

      <div style={{ display: "flex", gap: 10 }}>
        <Btn icon="receipt" onClick={() => setShowBill(true)}>Print Bill Receipt</Btn>
        <Btn variant="ghost" size="sm" onClick={onClose}>Close</Btn>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────
// QUICK ADD CUSTOMER MODAL
// ─────────────────────────────────────────────
function QuickAddCustomerModal({ onClose, onAdded }) {
  const [form, setForm] = useState({ name: "", phone: "", city: "", loyal: false, discount: 0, creditLimit: 0 });
  const [saving, setSaving] = useState(false);
  const f = k => e => setForm({ ...form, [k]: e.target.value });

  async function save() {
    if (!form.name || !form.phone) return;
    setSaving(true);
    try {
      const res = await addCustomer(form);
      if (res.success) {
        onAdded({ ...form, id: res.id || "new" });
        onClose();
      } else {
        alert(res.error || "Failed to add customer.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal title="Quick Add Customer" onClose={onClose} width={440}>
      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
        <Input label="Name" value={form.name} onChange={f("name")} required style={{ gridColumn: "1/-1" }} />
        <Input label="Phone" value={form.phone} onChange={f("phone")} required />
        <Input label="City" value={form.city} onChange={f("city")} />
        <Input label="Credit Limit (Rs)" type="number" value={form.creditLimit} onChange={f("creditLimit")} placeholder="0 = no limit" />
        <div style={{ display: "flex", alignItems: "center", gap: 10, padding: "10px 0" }}>
          <input type="checkbox" checked={!!form.loyal} onChange={e => setForm({ ...form, loyal: e.target.checked })} id="ql" />
          <label htmlFor="ql" style={{ color: "#94a3b8", fontSize: 13 }}>Loyalty Customer</label>
        </div>
        {form.loyal && <Input label="Discount %" type="number" value={form.discount} onChange={f("discount")} />}
      </div>
      <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
        <Btn variant="ghost" onClick={onClose}>Cancel</Btn>
        <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : "Add Customer"}</Btn>
      </div>
    </Modal>
  );
}

// ─────────────────────────────────────────────
// ORDERS PAGE (with full error handling)
// ─────────────────────────────────────────────
function OrdersPage() {
  const [view, setView] = useState("list");
  const [orders, setOrders] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [allCustomers, setAllCustomers] = useState([]);
  const [allSalesmen, setAllSalesmen] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cart, setCart] = useState([]);
  const [selectedCustomer, setSelectedCustomer] = useState("Walk-in Customer");
  const [selectedCustomerObj, setSelectedCustomerObj] = useState(null);
  const [selectedSalesman, setSelectedSalesman] = useState("");
  const [payments, setPayments] = useState({ Cash: "", JazzCash: "", EasyPaisa: "", Bank: "", Credit: "" });
  const [discount, setDiscount] = useState(0);
  const [productSearch, setProductSearch] = useState("");
  const [showInvoice, setShowInvoice] = useState(false);
  const [lastOrder, setLastOrder] = useState(null);
  const [saving, setSaving] = useState(false);
  const [showQuickCustomer, setShowQuickCustomer] = useState(false);
  const [viewOrder, setViewOrder] = useState(null);
  const [creditLimitErr, setCreditLimitErr] = useState(null);
  const [showBillForOrder, setShowBillForOrder] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchAll();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [oRes, pRes, cRes, sRes] = await Promise.all([getOrders(), getProducts(), getCustomers(), getSalesmen()]);
      if (!mountedRef.current) return;
      if (oRes.success) setOrders(oRes.orders || []);
      if (pRes.success) setAllProducts(pRes.products || []);
      if (cRes.success) setAllCustomers(cRes.customers || []);
      if (sRes.success) setAllSalesmen(sRes.salesmen || []);
      else setAllSalesmen(getLocalSalesmen());
    } catch (err) {
      console.error("Orders fetchAll error:", err);
    } finally {
      if (mountedRef.current) setLoading(false);
    }
  }

  function handleCustomerChange(name) {
    setSelectedCustomer(name);
    const cust = allCustomers.find(c => c.name === name);
    setSelectedCustomerObj(cust || null);
    setDiscount(cust?.loyal && Number(cust.discount) > 0 ? Number(cust.discount) : 0);
    setCreditLimitErr(null);
  }

  const subtotal = cart.reduce((s, i) => s + i.qty * i.price, 0);
  const discountAmt = Math.round(subtotal * discount / 100);
  const total = subtotal - discountAmt;
  const totalPaid = Object.values(payments).reduce((s, v) => s + (parseFloat(v) || 0), 0);
  const due = total - totalPaid;
  const paidOverTotal = totalPaid > total;
  const creditDue = due > 0 ? due : 0;
  const custCreditLimit = Number(selectedCustomerObj?.creditLimit || 0);
  const custExistingDue = selectedCustomerObj ? Math.abs(Math.min(0, Number(selectedCustomerObj.balance || 0))) : 0;
  const creditLimitExceeded = custCreditLimit > 0 && (custExistingDue + creditDue) > custCreditLimit;
  const canSave = cart.length > 0 && !saving && !paidOverTotal && !creditLimitExceeded;

  const addToCart = (product) => {
    const existing = cart.find(i => i.id === product.id);
    if (existing) setCart(cart.map(i => i.id === product.id ? { ...i, qty: i.qty + 1 } : i));
    else setCart([...cart, { ...product, qty: 1, price: Number(product.sellingPrice) }]);
    setProductSearch("");
  };
  const removeFromCart = (id) => setCart(cart.filter(i => i.id !== id));
  const updateQty = (id, qty) => qty < 1 ? removeFromCart(id) : setCart(cart.map(i => i.id === id ? { ...i, qty } : i));
  const updatePrice = (id, price) => setCart(cart.map(i => i.id === id ? { ...i, price: parseFloat(price) || 0 } : i));

  async function saveOrder() {
    if (!canSave) return;
    setSaving(true);
    setCreditLimitErr(null);
    const customer = allCustomers.find(c => c.name === selectedCustomer);
    const sm = allSalesmen.find(s => s.name === selectedSalesman || s.id === selectedSalesman);
    const orderPayload = {
      customerId: customer?.id || "",
      customer: selectedCustomer,
      salesmanId: sm?.id || "",
      salesman: selectedSalesman,
      items: cart.map(i => ({ productId: i.id, name: i.name, qty: i.qty, price: i.price })),
      payments,
      discount,
      total,
      paid: totalPaid,
      status: due > 0 ? "credit" : "paid",
      date: today(),
    };
    try {
      const res = await createOrder(orderPayload);
      if (!res.success) {
        if (res.creditLimitExceeded) {
          setCreditLimitErr(res.error);
        } else {
          alert(res.error || "Failed to create order.");
        }
        setSaving(false);
        return;
      }
      const orderId = res.orderId || "ORD-" + Date.now().toString().slice(-5);
      const finalOrder = { id: orderId, ...orderPayload, cart };
      setLastOrder(finalOrder);
      setShowInvoice(true);
      setCart([]);
      setPayments({ Cash: "", JazzCash: "", EasyPaisa: "", Bank: "", Credit: "" });
      setDiscount(0);
      setSelectedCustomer("Walk-in Customer");
      setSelectedCustomerObj(null);
      setSelectedSalesman("");
      await fetchAll();
    } catch (error) {
      console.error("Order save error:", error);
      alert("Network or server error while saving order.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  const filteredProducts = allProducts.filter(p => productSearch && (p.name?.toLowerCase().includes(productSearch.toLowerCase()) || p.barcode?.includes(productSearch)));
  const customerOptions = [{ value: "Walk-in Customer", label: "Walk-in Customer" }, ...allCustomers.map(c => ({ value: c.name, label: c.loyal ? `⭐ ${c.name} (${c.discount}% off)` : c.name }))];
  const salesmanOptions = [{ value: "", label: "— No Salesman —" }, ...allSalesmen.map(s => ({ value: s.name || s.id, label: `${s.name} (${s.commissionRate}%)` }))];

  if (view === "new") return (
    <div style={{ padding: 24, display: "grid", gridTemplateColumns: "1fr 380px", gap: 16, alignItems: "start" }}>
      <div>
        <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 16 }}>
          <Btn variant="ghost" size="sm" icon="arrowLeft" onClick={() => setView("list")}>Back</Btn>
          <h2 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 16, margin: 0, fontFamily: "'Syne',sans-serif" }}>New Order</h2>
        </div>

        <Card style={{ marginBottom: 12 }}>
          <div style={{ display: "flex", alignItems: "flex-end", gap: 10 }}>
            <div style={{ flex: 1 }}>
              <label style={{ color: "#94a3b8", fontSize: 12, fontWeight: 500, display: "block", marginBottom: 5 }}>Customer</label>
              <select value={selectedCustomer} onChange={e => handleCustomerChange(e.target.value)}
                style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 13, outline: "none", boxSizing: "border-box", fontFamily: "'DM Sans',sans-serif" }}>
                {customerOptions.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
            </div>
            <Btn size="sm" variant="ghost" icon="userPlus" onClick={() => setShowQuickCustomer(true)}>New</Btn>
          </div>
          {selectedCustomerObj?.loyal && (
            <div style={{ marginTop: 10, display: "flex", alignItems: "center", gap: 8, padding: "8px 12px", background: "#2e106522", border: "1px solid #8b5cf644", borderRadius: 8 }}>
              <Icon name="star" size={14} />
              <span style={{ color: "#c084fc", fontSize: 13, fontWeight: 600 }}>Loyalty Customer — {selectedCustomerObj.discount}% discount auto-applied</span>
            </div>
          )}
          {custCreditLimit > 0 && (
            <div style={{ marginTop: 8, padding: "8px 12px", background: "#08303522", border: "1px solid #22d3ee44", borderRadius: 8, fontSize: 12, color: "#22d3ee" }}>
              <Icon name="shield" size={13} style={{ marginRight: 6 }} />
              Credit Limit: {fmt(custCreditLimit)} &nbsp;|&nbsp; Used: {fmt(custExistingDue)} &nbsp;|&nbsp; Available: {fmt(Math.max(0, custCreditLimit - custExistingDue))}
            </div>
          )}
        </Card>

        <Card style={{ marginBottom: 12 }}>
          <Select label="Salesman (optional)" value={selectedSalesman} onChange={e => setSelectedSalesman(e.target.value)} options={salesmanOptions} />
        </Card>

        <Card style={{ marginBottom: 12 }}>
          <div style={{ position: "relative" }}>
            <Input label="Search / Scan Product" value={productSearch} onChange={e => setProductSearch(e.target.value)} placeholder="Product name or barcode…" />
            {filteredProducts.length > 0 && (
              <div style={{ position: "absolute", left: 0, right: 0, top: "100%", background: "#1e293b", border: "1px solid #334155", borderRadius: 8, zIndex: 20, maxHeight: 200, overflowY: "auto" }}>
                {filteredProducts.map(p => (
                  <div key={p.id} onClick={() => addToCart(p)} style={{ padding: "10px 14px", cursor: "pointer", borderBottom: "1px solid #1e293b", color: "#cbd5e1", fontSize: 13 }}>
                    <strong>{p.name}</strong> — {fmt(p.sellingPrice)} &nbsp;<span style={{ color: "#64748b" }}>Stock: {p.stock}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Card>

        <Card>
          <h3 style={{ color: "#94a3b8", fontSize: 13, fontWeight: 600, marginBottom: 12 }}>Cart Items</h3>
          {!cart.length ? <div style={{ color: "#475569", textAlign: "center", padding: 24, fontSize: 13 }}>No items added</div> : (
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead><tr>{["Product","Qty","Price","Total",""].map(h=><th key={h} style={{ padding:"8px 10px", color:"#64748b", fontWeight:600, fontSize:12, textAlign:"left", borderBottom:"1px solid #334155" }}>{h}</th>)}</tr></thead>
              <tbody>{cart.map(item => (
                <tr key={item.id} style={{ borderBottom: "1px solid #1e293b" }}>
                  <td style={{ padding: "8px 10px", color: "#f1f5f9" }}>{item.name}</td>
                  <td style={{ padding: "8px 10px" }}>
                    <div style={{ display: "flex", alignItems: "center", gap: 6 }}>
                      <button onClick={() => updateQty(item.id, item.qty - 1)} style={{ width: 24, height: 24, borderRadius: 6, background: "#334155", border: "none", color: "#f1f5f9", cursor: "pointer" }}>-</button>
                      <span style={{ color: "#f1f5f9", minWidth: 20, textAlign: "center" }}>{item.qty}</span>
                      <button onClick={() => updateQty(item.id, item.qty + 1)} style={{ width: 24, height: 24, borderRadius: 6, background: "#334155", border: "none", color: "#f1f5f9", cursor: "pointer" }}>+</button>
                    </div>
                  </td>
                  <td style={{ padding: "8px 10px" }}>
                    <input type="number" value={item.price} onChange={e => updatePrice(item.id, e.target.value)} style={{ width: 80, background: "#0f172a", border: "1px solid #334155", borderRadius: 6, padding: "4px 8px", color: "#f1f5f9", fontSize: 12 }} />
                  </td>
                  <td style={{ padding: "8px 10px", color: "#60a5fa", fontWeight: 600 }}>{fmt(item.qty * item.price)}</td>
                  <td style={{ padding: "8px 10px" }}><button onClick={() => removeFromCart(item.id)} style={{ background: "none", border: "none", color: "#f87171", cursor: "pointer" }}><Icon name="x" size={14} /></button></td>
                </tr>
              ))}</tbody>
            </table>
          )}
        </Card>
      </div>

      {/* Payment Panel */}
      <div>
        <Card style={{ marginBottom: 12 }}>
          <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, marginBottom: 14, fontFamily: "'Syne',sans-serif" }}>Payment</h3>
          <div style={{ marginBottom: 12 }}>
            <label style={{ color: "#94a3b8", fontSize: 12, fontWeight: 500, display: "block", marginBottom: 5 }}>
              Discount %
              {selectedCustomerObj?.loyal && <span style={{ color: "#c084fc", marginLeft: 6 }}>(Loyalty: {selectedCustomerObj.discount}%)</span>}
            </label>
            <input type="number" value={discount} onChange={e => setDiscount(parseFloat(e.target.value) || 0)}
              style={{ width: "100%", background: "#0f172a", border: "1px solid #334155", borderRadius: 8, padding: "9px 12px", color: "#f1f5f9", fontSize: 13, outline: "none", boxSizing: "border-box" }} />
          </div>
          <MultiPaymentInput payments={payments} onChange={setPayments} maxTotal={total} label="Split Payments (max: order total)" />
        </Card>

        <Card style={{ marginBottom: 12 }}>
          {[["Subtotal", fmt(subtotal)], ["Discount", `- ${fmt(discountAmt)}`], ["Total", fmt(total)], ["Paid", fmt(totalPaid)], ["Due (Credit)", fmt(due)]].map(([label, val], i) => (
            <div key={label} style={{ display: "flex", justifyContent: "space-between", padding: "7px 0", borderBottom: i < 4 ? "1px solid #1e293b" : "none" }}>
              <span style={{ color: "#94a3b8", fontSize: 13 }}>{label}</span>
              <span style={{ color: i === 4 && due > 0 ? "#f87171" : i === 4 && due <= 0 ? "#4ade80" : "#f1f5f9", fontWeight: i === 2 || i === 4 ? 700 : 400, fontSize: i === 2 ? 16 : 13 }}>{val}</span>
            </div>
          ))}
        </Card>

        {paidOverTotal && (
          <div style={{ background: "#450a0a22", border: "1px solid #ef4444", borderRadius: 8, padding: "10px 14px", marginBottom: 12, color: "#f87171", fontSize: 13 }}>
            <Icon name="alert" size={14} style={{ marginRight: 6 }} />
            Paid amount (Rs {totalPaid.toLocaleString()}) exceeds order total (Rs {total.toLocaleString()}).
          </div>
        )}
        {creditLimitExceeded && (
          <div style={{ background: "#450a0a22", border: "1px solid #ef4444", borderRadius: 8, padding: "10px 14px", marginBottom: 12, color: "#f87171", fontSize: 13 }}>
            <Icon name="lock" size={14} style={{ marginRight: 6 }} />
            Credit limit of {fmt(custCreditLimit)} exceeded. Existing due: {fmt(custExistingDue)}. New credit: {fmt(creditDue)}.
          </div>
        )}
        {creditLimitErr && (
          <div style={{ background: "#450a0a22", border: "1px solid #ef4444", borderRadius: 8, padding: "10px 14px", marginBottom: 12, color: "#f87171", fontSize: 12 }}>{creditLimitErr}</div>
        )}

        <Btn onClick={saveOrder} size="lg" disabled={!canSave} style={{ width: "100%", justifyContent: "center" }}>
          {saving ? "Saving…" : paidOverTotal ? "Paid Exceeds Total" : creditLimitExceeded ? "Credit Limit Exceeded" : "Save Order"}
        </Btn>
      </div>

      {showQuickCustomer && (
        <QuickAddCustomerModal onClose={() => setShowQuickCustomer(false)} onAdded={(cust) => { setAllCustomers(prev => [...prev, cust]); handleCustomerChange(cust.name); }} />
      )}

      {showInvoice && lastOrder && (
        <Modal title="Order Saved!" onClose={() => { setShowInvoice(false); setView("list"); }} width={420}>
          <div style={{ textAlign: "center", marginBottom: 20 }}>
            <div style={{ width: 56, height: 56, background: "#052e16", border: "2px solid #4ade80", borderRadius: "50%", display: "flex", alignItems: "center", justifyContent: "center", margin: "0 auto 12px" }}>
              <Icon name="check" size={28} />
            </div>
            <div style={{ color: "#4ade80", fontSize: 18, fontWeight: 700, fontFamily: "'Syne',sans-serif" }}>Order Saved!</div>
            <div style={{ color: "#64748b", fontSize: 13, marginTop: 4 }}>Order ID: {lastOrder.id}</div>
          </div>
          <div style={{ display: "flex", gap: 10, justifyContent: "center" }}>
            <Btn icon="receipt" onClick={() => { setShowInvoice(false); setShowBillForOrder(lastOrder); }}>Print Bill Receipt</Btn>
            <Btn variant="ghost" onClick={() => { setShowInvoice(false); setView("list"); }}>Done</Btn>
          </div>
        </Modal>
      )}
    </div>
  );

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <h2 style={{ flex: 1, color: "#f1f5f9", fontWeight: 700, fontSize: 16, margin: 0, fontFamily: "'Syne',sans-serif" }}>Orders</h2>
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchAll}>Refresh</Btn>
        <Btn onClick={() => setView("new")} icon="plus">New Order</Btn>
      </div>
      <Card>
        {loading ? <Spinner /> : (
          <Table
            columns={[
              { key: "id", label: "Order ID" }, { key: "date", label: "Date" }, { key: "customer", label: "Customer" },
              { key: "salesman", label: "Salesman", render: v => v || <span style={{ color: "#475569" }}>—</span> },
              { key: "total", label: "Total", render: v => fmt(v) }, { key: "paid", label: "Paid", render: v => fmt(v) },
              { key: "status", label: "Status", render: v => <Badge label={v === "paid" ? "Paid" : "Credit"} color={v === "paid" ? "green" : "yellow"} /> },
            ]}
            data={orders}
            onView={row => setViewOrder(row)}
          />
        )}
      </Card>
      {viewOrder && (
        <OrderDetailModal order={viewOrder} onClose={() => setViewOrder(null)}
          onPaymentAdded={async () => { await fetchAll(); setViewOrder(null); }}
        />
      )}
      {showBillForOrder && <BillReceiptModal order={showBillForOrder} onClose={() => setShowBillForOrder(null)} />}
    </div>
  );
}

// ─────────────────────────────────────────────
// SUPPLIERS PAGE
// ─────────────────────────────────────────────
function SuppliersPage() {
  const [suppliers, setSuppliers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const blank = { name: "", phone: "", city: "", category: "" };
  const [form, setForm] = useState(blank);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchSups();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchSups() {
    setLoading(true);
    try {
      const res = await getSuppliers();
      if (!mountedRef.current) return;
      if (res.success) setSuppliers(res.suppliers || []);
    } catch (err) { console.error("fetchSups error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  const f = k => e => setForm({ ...form, [k]: e.target.value });

  async function save() {
    if (!form.name) return;
    setSaving(true);
    try {
      const result = await addSupplier(form);
      if (result.success) {
        await fetchSups();
        setShowForm(false);
        setForm(blank);
      } else {
        alert(result.error || "Failed to add supplier.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <h2 style={{ flex: 1, color: "#f1f5f9", fontWeight: 700, fontSize: 16, margin: 0, fontFamily: "'Syne',sans-serif" }}>Suppliers</h2>
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchSups}>Refresh</Btn>
        <Btn onClick={() => { setForm(blank); setShowForm(true); }} icon="plus">Add Supplier</Btn>
      </div>
      <Card>{loading ? <Spinner /> : <Table columns={[
        { key: "id", label: "ID" }, { key: "name", label: "Supplier Name" }, { key: "phone", label: "Phone" }, { key: "city", label: "City" }, { key: "category", label: "Category" },
        { key: "balance", label: "Balance", render: v => <span style={{ color: Number(v) < 0 ? "#f87171" : "#4ade80" }}>{fmt(Math.abs(v))}{Number(v) < 0 ? " Dr" : ""}</span> },
      ]} data={suppliers} />}</Card>
      {showForm && (
        <Modal title="Add Supplier" onClose={() => setShowForm(false)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Input label="Supplier Name" value={form.name} onChange={f("name")} required style={{ gridColumn: "1/-1" }} />
            <Input label="Phone" value={form.phone} onChange={f("phone")} />
            <Input label="City" value={form.city} onChange={f("city")} />
            <Input label="Category" value={form.category} onChange={f("category")} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : "Save"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// INVENTORY PAGE
// ─────────────────────────────────────────────
function InventoryPage() {
  const [entries, setEntries] = useState([]);
  const [allSuppliers, setAllSuppliers] = useState([]);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const blank = { supplierId: "", supplier: "", productId: "", product: "", qty: "", purchasePrice: "", payment: "Cash" };
  const [form, setForm] = useState(blank);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchAll();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [invRes, supRes, proRes] = await Promise.all([getInventory(), getSuppliers(), getProducts()]);
      if (!mountedRef.current) return;
      if (invRes.success) setEntries(invRes.inventory || []);
      if (supRes.success) setAllSuppliers(supRes.suppliers || []);
      if (proRes.success) setAllProducts(proRes.products || []);
    } catch (err) { console.error("Inventory fetchAll error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  const f = k => e => setForm({ ...form, [k]: e.target.value });

  async function save() {
    if (!form.product || !form.qty) return;
    setSaving(true);
    try {
      const result = await addInventory({
        supplierId: form.supplierId,
        supplier: form.supplier,
        items: [{ productId: form.productId, productName: form.product, qty: Number(form.qty), purchasePrice: Number(form.purchasePrice) }],
        payment: form.payment,
        total: Number(form.qty) * Number(form.purchasePrice)
      });
      if (result.success) {
        await fetchAll();
        setShowForm(false);
        setForm(blank);
      } else {
        alert(result.error || "Failed to add inventory.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <h2 style={{ flex: 1, color: "#f1f5f9", fontWeight: 700, fontSize: 16, margin: 0, fontFamily: "'Syne',sans-serif" }}>Inventory / Stock In</h2>
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchAll}>Refresh</Btn>
        <Btn onClick={() => setShowForm(true)} icon="plus">Add Inventory</Btn>
      </div>
      <Card>{loading ? <Spinner /> : <Table columns={[
        { key: "id", label: "ID" }, { key: "date", label: "Date" }, { key: "supplier", label: "Supplier" }, { key: "product", label: "Product" },
        { key: "qty", label: "Qty" }, { key: "purchasePrice", label: "Price", render: v => fmt(v) }, { key: "total", label: "Total", render: v => fmt(v) }, { key: "payment", label: "Payment" },
      ]} data={entries} />}</Card>
      {showForm && (
        <Modal title="Add Inventory" onClose={() => setShowForm(false)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Select label="Supplier" value={form.supplierId} onChange={e => { const s = allSuppliers.find(x => x.id === e.target.value); setForm({ ...form, supplierId: e.target.value, supplier: s?.name || "" }); }} style={{ gridColumn: "1/-1" }}
              options={[{ value: "", label: "Select Supplier" }, ...allSuppliers.map(s => ({ value: s.id, label: s.name }))]} />
            <Select label="Product" value={form.productId} onChange={e => { const p = allProducts.find(x => x.id === e.target.value); setForm({ ...form, productId: e.target.value, product: p?.name || "", purchasePrice: p?.purchasePrice || "" }); }} style={{ gridColumn: "1/-1" }}
              options={[{ value: "", label: "Select Product" }, ...allProducts.map(p => ({ value: p.id, label: p.name }))]} />
            <Input label="Quantity" type="number" value={form.qty} onChange={f("qty")} />
            <Input label="Purchase Price" type="number" value={form.purchasePrice} onChange={f("purchasePrice")} />
            <Select label="Payment Method" value={form.payment} onChange={f("payment")} options={["Cash", "JazzCash", "EasyPaisa", "Bank", "Credit"]} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : "Save Inventory"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// EXPENSES PAGE
// ─────────────────────────────────────────────
function ExpensesPage() {
  const [expenses, setExpenses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const blank = { category: "Rent", amount: "", payments: { Cash: "", JazzCash: "", EasyPaisa: "", Bank: "", Credit: "" }, note: "" };
  const [form, setForm] = useState(blank);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchExp();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchExp() {
    setLoading(true);
    try {
      const res = await getExpenses();
      if (!mountedRef.current) return;
      if (res.success) setExpenses(res.expenses || []);
    } catch (err) { console.error("fetchExp error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  const f = k => e => setForm({ ...form, [k]: e.target.value });
  const total = expenses.reduce((s, e) => s + parseFloat(e.amount || 0), 0);
  const payTotal = Object.values(form.payments).reduce((s, v) => s + (parseFloat(v) || 0), 0);

  async function save() {
    const amount = form.amount || payTotal;
    if (!amount) return;
    setSaving(true);
    try {
      const result = await addExpense({ ...form, amount: parseFloat(amount) || payTotal, date: today() });
      if (result.success) {
        await fetchExp();
        setShowForm(false);
        setForm(blank);
      } else {
        alert(result.error || "Failed to add expense.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  const parsePayments = (v) => {
    try { return typeof v === "string" ? (v.startsWith("{") ? JSON.parse(v) : { [v]: null }) : v; } catch { return {}; }
  };

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <h2 style={{ flex: 1, color: "#f1f5f9", fontWeight: 700, fontSize: 16, margin: 0, fontFamily: "'Syne',sans-serif" }}>Expenses</h2>
        <div style={{ background: "#450a0a22", border: "1px solid #ef444444", borderRadius: 8, padding: "6px 14px", color: "#f87171", fontSize: 13, fontWeight: 600 }}>Total: {fmt(total)}</div>
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchExp}>Refresh</Btn>
        <Btn onClick={() => setShowForm(true)} icon="plus">Add Expense</Btn>
      </div>
      <Card>{loading ? <Spinner /> : <Table columns={[
        { key: "id", label: "ID" }, { key: "date", label: "Date" }, { key: "category", label: "Category" },
        { key: "amount", label: "Amount", render: v => fmt(v) },
        { key: "payments", label: "Payment Methods", render: v => {
          const p = parsePayments(v);
          if (typeof p === "object") {
            const methods = Object.entries(p).filter(([,amt]) => parseFloat(amt) > 0).map(([m, amt]) => `${m}: ${fmt(amt)}`);
            return methods.length ? methods.join(", ") : (typeof v === "string" ? v : "—");
          }
          return v || "—";
        }},
        { key: "note", label: "Note" },
      ]} data={expenses} />}</Card>
      {showForm && (
        <Modal title="Add Expense" onClose={() => setShowForm(false)}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 14 }}>
            <Select label="Category" value={form.category} onChange={f("category")} options={["Salary", "Rent", "Fuel", "Electricity", "Internet", "Marketing", "Maintenance", "Other"]} />
            <Input label="Total Amount (or auto from payments)" type="number" value={form.amount} onChange={f("amount")} placeholder={`Auto: ${payTotal}`} />
            <Input label="Note" value={form.note} onChange={f("note")} style={{ gridColumn: "1/-1" }} />
          </div>
          <MultiPaymentInput payments={form.payments} onChange={p => setForm({ ...form, payments: p })} label="Split Payment Methods" />
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : "Save Expense"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// PAYROLL PAGE
// ─────────────────────────────────────────────
function PayrollPage() {
  const [payroll, setPayroll] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(null);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchPay();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchPay() {
    setLoading(true);
    try {
      const res = await getPayroll(thisMonth());
      if (!mountedRef.current) return;
      if (res.success) setPayroll(res.payroll || []);
    } catch (err) { console.error("fetchPay error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  async function markPaid(emp) {
    setSaving(emp.id);
    try {
      const result = await addSalary({ employeeId: emp.id, name: emp.employeeName, role: emp.role, amount: emp.salary, month: emp.month || thisMonth(), paymentMethod: "Cash" });
      if (result.success) {
        await fetchPay();
      } else {
        alert(result.error || "Failed to mark paid.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      if (mountedRef.current) setSaving(null);
    }
  }

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 20 }}>
        <h2 style={{ flex: 1, color: "#f1f5f9", fontWeight: 700, fontSize: 16, margin: 0, fontFamily: "'Syne',sans-serif" }}>Payroll — {thisMonth()}</h2>
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchPay}>Refresh</Btn>
      </div>
      <Card>{loading ? <Spinner /> : (
        <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13, fontFamily: "'DM Sans',sans-serif" }}>
          <thead><tr>{["ID","Name","Role","Salary","Paid","Status","Action"].map(h=><th key={h} style={{ padding:"10px 14px", color:"#64748b", fontWeight:600, fontSize:12, textAlign:"left", borderBottom:"1px solid #334155" }}>{h}</th>)}</tr></thead>
          <tbody>
            {payroll.map(emp => (
              <tr key={emp.id} style={{ borderBottom: "1px solid #1e293b" }}>
                <td style={{ padding:"10px 14px", color:"#94a3b8" }}>{emp.id}</td>
                <td style={{ padding:"10px 14px", color:"#f1f5f9" }}>{emp.employeeName}</td>
                <td style={{ padding:"10px 14px", color:"#94a3b8" }}>{emp.role}</td>
                <td style={{ padding:"10px 14px", color:"#f1f5f9" }}>{fmt(emp.salary)}</td>
                <td style={{ padding:"10px 14px", color:"#4ade80" }}>{fmt(emp.net)}</td>
                <td style={{ padding:"10px 14px" }}><Badge label={emp.status === "paid" ? "Paid" : "Pending"} color={emp.status === "paid" ? "green" : "yellow"} /></td>
                <td style={{ padding:"10px 14px" }}>{emp.status !== "paid" && <Btn size="sm" variant="success" onClick={() => markPaid(emp)} disabled={saving === emp.id} icon="check">{saving === emp.id ? "…" : "Pay Now"}</Btn>}</td>
              </tr>
            ))}
            {!payroll.length && <tr><td colSpan={7} style={{ padding:"40px 14px", textAlign:"center", color:"#475569" }}>No payroll records for this month</td></tr>}
          </tbody>
        </table>
      )}</Card>
    </div>
  );
}

// ─────────────────────────────────────────────
// SALESMEN PAGE
// ─────────────────────────────────────────────
function SalesmenPage() {
  const [salesmen, setSalesmen] = useState([]);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewSM, setViewSM] = useState(null);
  const [showPayModal, setShowPayModal] = useState(null);
  const [tab, setTab] = useState("list");

  const blank = { name: "", phone: "", city: "", commissionRate: 2, salary: 0, joiningDate: today(), status: "active", notes: "" };
  const [form, setForm] = useState(blank);
  const [payForm, setPayForm] = useState({ type: "salary", amount: "", month: thisMonth(), note: "", paymentMethod: "Cash" });
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchAll();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [smRes, oRes] = await Promise.all([getSalesmen(), getOrders()]);
      if (!mountedRef.current) return;
      if (smRes.success) setSalesmen(smRes.salesmen || []);
      else setSalesmen(getLocalSalesmen());
      if (oRes.success) setOrders(oRes.orders || []);
    } catch (err) { console.error("Salesmen fetchAll error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  const f = k => e => setForm({ ...form, [k]: e.target.value });
  const openAdd = () => { setForm(blank); setEditItem(null); setShowForm(true); };
  const openEdit = (row) => { setForm({ ...row }); setEditItem(row); setShowForm(true); };

  async function save() {
    if (!form.name) return;
    setSaving(true);
    try {
      const result = editItem ? await updateSalesman(editItem.id, form) : await addSalesman(form);
      if (result.success) {
        await fetchAll();
        setShowForm(false);
      } else {
        alert(result.error || "Failed to save salesman.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  async function del(row) {
    if (!window.confirm(`Delete salesman "${row.name}"?`)) return;
    try {
      const result = await deleteSalesman(row.id);
      if (result.success) {
        await fetchAll();
      } else {
        alert(result.error || "Failed to delete salesman.");
      }
    } catch (error) {
      alert("Network error.");
    }
  }

  async function payNow() {
    if (!showPayModal || !payForm.amount) return;
    setSaving(true);
    try {
      const result = await addSalesmanPayment({ salesmanId: showPayModal.id, salesmanName: showPayModal.name, ...payForm, amount: parseFloat(payForm.amount) });
      if (result.success) {
        await fetchAll();
        setShowPayModal(null);
        setPayForm({ type: "salary", amount: "", month: thisMonth(), note: "", paymentMethod: "Cash" });
      } else {
        alert(result.error || "Payment failed.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  const getSmOrders = (sm) => orders.filter(o => o.salesman === sm.name || o.salesmanId === sm.id);

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["list", "performance"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", background: tab === t ? "linear-gradient(135deg,#3b82f6,#8b5cf6)" : "#1e293b", color: tab === t ? "#fff" : "#64748b" }}>
            {t === "list" ? "Salesmen" : "Performance"}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchAll}>Refresh</Btn>
        <Btn onClick={openAdd} icon="plus">Add Salesman</Btn>
      </div>

      {loading ? <Spinner /> : (
        <>
          {tab === "list" && (
            <Card>
              <Table
                columns={[
                  { key: "id", label: "ID" },
                  { key: "name", label: "Name" },
                  { key: "phone", label: "Phone" },
                  { key: "city", label: "City" },
                  { key: "salary", label: "Salary", render: v => fmt(v) },
                  { key: "commissionRate", label: "Commission", render: v => <Badge label={`${v}%`} color="purple" /> },
                  { key: "totalSales", label: "Total Sales", render: v => fmt(v) },
                  { key: "totalCommission", label: "Commission Earned", render: v => <span style={{ color: "#c084fc", fontWeight: 700 }}>{fmt(v)}</span> },
                  { key: "totalPaid", label: "Paid Out", render: v => fmt(v) },
                  { key: "balance", label: "Pending", render: v => <span style={{ color: Number(v) > 0 ? "#f87171" : "#4ade80" }}>{fmt(Math.abs(v || 0))}</span> },
                  { key: "status", label: "Status", render: v => <Badge label={v || "active"} color={v === "active" ? "green" : "red"} /> },
                ]}
                data={salesmen}
                onEdit={openEdit}
                onDelete={del}
                onView={row => setViewSM(row)}
              />
            </Card>
          )}

          {tab === "performance" && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(240px,1fr))", gap: 12, marginBottom: 20 }}>
                {salesmen.map(sm => {
                  const smOrders = getSmOrders(sm);
                  const smSales = smOrders.reduce((s, o) => s + Number(o.total || 0), 0);
                  const smComm = Math.round(smSales * Number(sm.commissionRate || 0) / 100);
                  return (
                    <div key={sm.id} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 16 }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 12 }}>
                        <div style={{ width: 40, height: 40, borderRadius: 10, background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
                          <span style={{ color: "#fff", fontWeight: 700, fontSize: 16 }}>{sm.name?.[0] || "S"}</span>
                        </div>
                        <div>
                          <div style={{ color: "#f1f5f9", fontWeight: 700 }}>{sm.name}</div>
                          <Badge label={`${sm.commissionRate}%`} color="purple" />
                        </div>
                        <Btn size="sm" variant="warning" style={{ marginLeft: "auto" }} onClick={() => setShowPayModal(sm)}>Pay</Btn>
                      </div>
                      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
                        {[["Orders", smOrders.length, "#f1f5f9"], ["Sales", fmt(smSales), "#4ade80"], ["Commission", fmt(smComm), "#c084fc"], ["Salary", fmt(sm.salary), "#60a5fa"]].map(([l, v, c]) => (
                          <div key={l} style={{ background: "#0f172a", borderRadius: 8, padding: "8px 10px" }}>
                            <div style={{ color: "#64748b", fontSize: 11 }}>{l}</div>
                            <div style={{ color: c, fontWeight: 700, fontSize: 13 }}>{v}</div>
                          </div>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </>
      )}

      {showForm && (
        <Modal title={editItem ? "Edit Salesman" : "Add Salesman"} onClose={() => setShowForm(false)} width={600}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Input label="Full Name" value={form.name} onChange={f("name")} required style={{ gridColumn: "1/-1" }} />
            <Input label="Phone" value={form.phone} onChange={f("phone")} />
            <Input label="City" value={form.city} onChange={f("city")} />
            <Input label="Monthly Salary (Rs)" type="number" value={form.salary} onChange={f("salary")} />
            <Input label="Commission Rate (%)" type="number" value={form.commissionRate} onChange={f("commissionRate")} />
            <Input label="Joining Date" type="date" value={form.joiningDate} onChange={f("joiningDate")} />
            <Select label="Status" value={form.status} onChange={f("status")} options={["active", "inactive", "resigned"]} />
            <Input label="Notes" value={form.notes} onChange={f("notes")} style={{ gridColumn: "1/-1" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : "Save Salesman"}</Btn>
          </div>
        </Modal>
      )}

      {viewSM && (
        <Modal title={`Salesman — ${viewSM.name}`} onClose={() => setViewSM(null)} width={700}>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 12, marginBottom: 20 }}>
            {[["Phone", viewSM.phone || "—"], ["City", viewSM.city || "—"], ["Joining", viewSM.joiningDate || "—"], ["Salary", fmt(viewSM.salary)], ["Commission", `${viewSM.commissionRate}%`], ["Status", viewSM.status || "active"]].map(([l, v]) => (
              <div key={l} style={{ background: "#0f172a", borderRadius: 8, padding: "10px 14px" }}>
                <div style={{ color: "#64748b", fontSize: 11 }}>{l}</div>
                <div style={{ color: "#f1f5f9", fontWeight: 600, fontSize: 13 }}>{v}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(4,1fr)", gap: 12, marginBottom: 20 }}>
            {[["Total Sales", fmt(viewSM.totalSales), "#4ade80"], ["Commission Earned", fmt(viewSM.totalCommission), "#c084fc"], ["Total Paid", fmt(viewSM.totalPaid), "#60a5fa"], ["Pending Balance", fmt(viewSM.balance), Number(viewSM.balance) > 0 ? "#f87171" : "#4ade80"]].map(([l, v, c]) => (
              <div key={l} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 10, padding: "12px 14px" }}>
                <div style={{ color: "#64748b", fontSize: 11, marginBottom: 4 }}>{l}</div>
                <div style={{ color: c, fontWeight: 700, fontSize: 15 }}>{v}</div>
              </div>
            ))}
          </div>
          {viewSM.notes && <div style={{ background: "#0f172a", borderRadius: 8, padding: "10px 14px", color: "#94a3b8", fontSize: 13, marginBottom: 16 }}><strong>Notes:</strong> {viewSM.notes}</div>}
          <h4 style={{ color: "#94a3b8", fontSize: 12, fontWeight: 600, marginBottom: 10, textTransform: "uppercase" }}>Order History</h4>
          <Table
            columns={[
              { key: "id", label: "Order ID" }, { key: "date", label: "Date" }, { key: "customer", label: "Customer" },
              { key: "total", label: "Total", render: v => fmt(v) },
              { key: "status", label: "Status", render: v => <Badge label={v === "paid" ? "Paid" : "Credit"} color={v === "paid" ? "green" : "yellow"} /> },
            ]}
            data={getSmOrders(viewSM)}
          />
          <div style={{ display: "flex", gap: 10, marginTop: 16 }}>
            <Btn variant="warning" icon="money" onClick={() => { setViewSM(null); setShowPayModal(viewSM); }}>Make Payment</Btn>
            <Btn variant="ghost" onClick={() => setViewSM(null)}>Close</Btn>
          </div>
        </Modal>
      )}

      {showPayModal && (
        <Modal title={`Pay — ${showPayModal.name}`} onClose={() => setShowPayModal(null)} width={480}>
          <div style={{ background: "#0f172a", borderRadius: 10, padding: 14, marginBottom: 16 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {[["Salary", fmt(showPayModal.salary)], ["Commission Earned", fmt(showPayModal.totalCommission)], ["Already Paid", fmt(showPayModal.totalPaid)], ["Pending", fmt(showPayModal.balance)]].map(([l, v]) => (
                <div key={l}><span style={{ color: "#64748b", fontSize: 11 }}>{l}: </span><span style={{ color: "#f1f5f9", fontWeight: 600 }}>{v}</span></div>
              ))}
            </div>
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Select label="Payment Type" value={payForm.type} onChange={e => setPayForm({ ...payForm, type: e.target.value })} options={[{ value: "salary", label: "Salary" }, { value: "commission", label: "Commission" }, { value: "bonus", label: "Bonus" }, { value: "advance", label: "Advance" }, { value: "deduction", label: "Deduction" }]} />
            <Input label="Amount (Rs)" type="number" value={payForm.amount} onChange={e => setPayForm({ ...payForm, amount: e.target.value })} required />
            <Input label="Month" type="month" value={payForm.month} onChange={e => setPayForm({ ...payForm, month: e.target.value })} />
            <Select label="Payment Method" value={payForm.paymentMethod} onChange={e => setPayForm({ ...payForm, paymentMethod: e.target.value })} options={["Cash", "Bank", "JazzCash", "EasyPaisa"]} />
            <Input label="Note" value={payForm.note} onChange={e => setPayForm({ ...payForm, note: e.target.value })} style={{ gridColumn: "1/-1" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowPayModal(null)}>Cancel</Btn>
            <Btn onClick={payNow} disabled={saving || !payForm.amount}>{saving ? "Saving…" : "Process Payment"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// ASSETS PAGE
// ─────────────────────────────────────────────
function AssetsPage() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editItem, setEditItem] = useState(null);
  const [viewAsset, setViewAsset] = useState(null);
  const [showMaintForm, setShowMaintForm] = useState(null);
  const [tab, setTab] = useState("list");

  const blank = { name: "", category: "Equipment", purchaseDate: today(), purchasePrice: "", currentValue: "", location: "", condition: "Good", serialNo: "", vendor: "", warrantyExpiry: "", notes: "" };
  const [form, setForm] = useState(blank);
  const mBlank = { type: "Repair", cost: "", vendor: "", date: today(), nextDue: "", notes: "", paymentMethod: "Cash" };
  const [mForm, setMForm] = useState(mBlank);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchAssets();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchAssets() {
    setLoading(true);
    try {
      const res = await getAssets();
      if (!mountedRef.current) return;
      if (res.success) setAssets(res.assets || []);
    } catch (err) { console.error("fetchAssets error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  const f = k => e => setForm({ ...form, [k]: e.target.value });
  const mf = k => e => setMForm({ ...mForm, [k]: e.target.value });
  const openAdd = () => { setForm(blank); setEditItem(null); setShowForm(true); };
  const openEdit = (row) => { setForm({ ...row }); setEditItem(row); setShowForm(true); };

  async function save() {
    if (!form.name) return;
    setSaving(true);
    try {
      const result = editItem ? await updateAsset(editItem.id, form) : await addAsset(form);
      if (result.success) {
        await fetchAssets();
        setShowForm(false);
      } else {
        alert(result.error || "Failed to save asset.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  async function del(row) {
    if (!window.confirm(`Delete asset "${row.name}"?`)) return;
    try {
      const result = await deleteAsset(row.id);
      if (result.success) {
        await fetchAssets();
      } else {
        alert(result.error || "Failed to delete asset.");
      }
    } catch (error) {
      alert("Network error.");
    }
  }

  async function saveMaint() {
    if (!showMaintForm || !mForm.type) return;
    setSaving(true);
    try {
      const result = await addAssetMaintenance({ assetId: showMaintForm.id, assetName: showMaintForm.name, ...mForm });
      if (result.success) {
        await fetchAssets();
        setShowMaintForm(null);
        setMForm(mBlank);
      } else {
        alert(result.error || "Maintenance record failed.");
      }
    } catch (error) {
      alert("Network error.");
    } finally {
      if (mountedRef.current) setSaving(false);
    }
  }

  const totalValue = assets.reduce((s, a) => s + Number(a.currentValue || a.purchasePrice || 0), 0);
  const totalCost  = assets.reduce((s, a) => s + Number(a.purchasePrice || 0), 0);
  const categories = [...new Set(assets.map(a => a.category).filter(Boolean))];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {["list", "summary"].map(t => (
          <button key={t} onClick={() => setTab(t)} style={{ padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", background: tab === t ? "linear-gradient(135deg,#3b82f6,#8b5cf6)" : "#1e293b", color: tab === t ? "#fff" : "#64748b" }}>
            {t === "list" ? "Assets" : "Summary"}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchAssets}>Refresh</Btn>
        <Btn onClick={openAdd} icon="plus">Add Asset</Btn>
      </div>

      {loading ? <Spinner /> : (
        <>
          {tab === "summary" && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12, marginBottom: 20 }}>
                <StatCard label="Total Assets" value={fmtNum(assets.length)} icon="building" color="blue" />
                <StatCard label="Purchase Cost" value={fmt(totalCost)} icon="money" color="red" />
                <StatCard label="Current Value" value={fmt(totalValue)} icon="trending" color="green" />
                <StatCard label="Depreciation" value={fmt(totalCost - totalValue)} icon="alert" color="yellow" sub="Cost - Current Value" />
              </div>
              {categories.map(cat => {
                const catAssets = assets.filter(a => a.category === cat);
                const catVal = catAssets.reduce((s, a) => s + Number(a.currentValue || a.purchasePrice || 0), 0);
                return (
                  <Card key={cat} style={{ marginBottom: 12 }}>
                    <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 12 }}>
                      <h4 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, margin: 0, fontFamily: "'Syne',sans-serif" }}>{cat}</h4>
                      <span style={{ color: "#4ade80", fontWeight: 700 }}>{fmt(catVal)}</span>
                    </div>
                    <Table columns={[
                      { key: "name", label: "Asset" }, { key: "purchaseDate", label: "Purchased" },
                      { key: "purchasePrice", label: "Cost", render: v => fmt(v) }, { key: "currentValue", label: "Current Value", render: v => fmt(v) },
                      { key: "condition", label: "Condition", render: v => <Badge label={v} color={v === "Good" || v === "Excellent" ? "green" : v === "Fair" ? "yellow" : "red"} /> },
                    ]} data={catAssets} />
                  </Card>
                );
              })}
            </div>
          )}

          {tab === "list" && (
            <Card>
              <Table
                columns={[
                  { key: "id", label: "ID" }, { key: "name", label: "Asset Name" }, { key: "category", label: "Category" },
                  { key: "purchaseDate", label: "Purchased" },
                  { key: "purchasePrice", label: "Cost", render: v => fmt(v) },
                  { key: "currentValue", label: "Current Value", render: v => fmt(v) },
                  { key: "location", label: "Location" },
                  { key: "condition", label: "Condition", render: v => <Badge label={v || "Good"} color={v === "Good" || v === "Excellent" ? "green" : v === "Fair" ? "yellow" : "red"} /> },
                  { key: "warrantyExpiry", label: "Warranty", render: v => v || "—" },
                ]}
                data={assets}
                onEdit={openEdit}
                onDelete={del}
                onView={row => setViewAsset(row)}
              />
            </Card>
          )}
        </>
      )}

      {showForm && (
        <Modal title={editItem ? "Edit Asset" : "Add Asset"} onClose={() => setShowForm(false)} width={640}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Input label="Asset Name" value={form.name} onChange={f("name")} required style={{ gridColumn: "1/-1" }} />
            <Select label="Category" value={form.category} onChange={f("category")} options={["Equipment", "Vehicle", "Furniture", "Electronics", "Building", "Land", "Software", "Other"]} />
            <Input label="Location" value={form.location} onChange={f("location")} />
            <Input label="Purchase Date" type="date" value={form.purchaseDate} onChange={f("purchaseDate")} />
            <Input label="Purchase Price (Rs)" type="number" value={form.purchasePrice} onChange={f("purchasePrice")} />
            <Input label="Current Value (Rs)" type="number" value={form.currentValue} onChange={f("currentValue")} placeholder="Leave blank = same as purchase" />
            <Select label="Condition" value={form.condition} onChange={f("condition")} options={["Excellent", "Good", "Fair", "Poor", "Damaged"]} />
            <Input label="Serial Number" value={form.serialNo} onChange={f("serialNo")} />
            <Input label="Vendor / Supplier" value={form.vendor} onChange={f("vendor")} />
            <Input label="Warranty Expiry" type="date" value={form.warrantyExpiry} onChange={f("warrantyExpiry")} />
            <Input label="Notes" value={form.notes} onChange={f("notes")} style={{ gridColumn: "1/-1" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowForm(false)}>Cancel</Btn>
            <Btn onClick={save} disabled={saving}>{saving ? "Saving…" : "Save Asset"}</Btn>
          </div>
        </Modal>
      )}

      {viewAsset && (
        <Modal title={`Asset — ${viewAsset.name}`} onClose={() => setViewAsset(null)} width={600}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12, marginBottom: 20 }}>
            {[["Category", viewAsset.category], ["Location", viewAsset.location || "—"], ["Purchased", viewAsset.purchaseDate], ["Cost", fmt(viewAsset.purchasePrice)], ["Current Value", fmt(viewAsset.currentValue || viewAsset.purchasePrice)], ["Condition", viewAsset.condition], ["Serial No", viewAsset.serialNo || "—"], ["Vendor", viewAsset.vendor || "—"], ["Warranty Expiry", viewAsset.warrantyExpiry || "—"]].map(([l, v]) => (
              <div key={l} style={{ background: "#0f172a", borderRadius: 8, padding: "10px 14px" }}>
                <div style={{ color: "#64748b", fontSize: 11 }}>{l}</div>
                <div style={{ color: "#f1f5f9", fontWeight: 600, fontSize: 13 }}>{v}</div>
              </div>
            ))}
          </div>
          {viewAsset.notes && <div style={{ background: "#0f172a", borderRadius: 8, padding: "10px 14px", color: "#94a3b8", fontSize: 13, marginBottom: 16 }}>{viewAsset.notes}</div>}
          <div style={{ display: "flex", gap: 10 }}>
            <Btn icon="tool" variant="warning" onClick={() => { setViewAsset(null); setShowMaintForm(viewAsset); }}>Add Maintenance</Btn>
            <Btn variant="ghost" onClick={() => { openEdit(viewAsset); setViewAsset(null); }} icon="edit">Edit</Btn>
            <Btn variant="ghost" onClick={() => setViewAsset(null)}>Close</Btn>
          </div>
        </Modal>
      )}

      {showMaintForm && (
        <Modal title={`Maintenance — ${showMaintForm.name}`} onClose={() => setShowMaintForm(null)} width={480}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14 }}>
            <Select label="Type" value={mForm.type} onChange={mf("type")} options={["Repair", "Service", "Inspection", "Replacement", "Upgrade"]} />
            <Input label="Cost (Rs)" type="number" value={mForm.cost} onChange={mf("cost")} />
            <Input label="Vendor / Technician" value={mForm.vendor} onChange={mf("vendor")} />
            <Select label="Payment Method" value={mForm.paymentMethod} onChange={mf("paymentMethod")} options={["Cash", "Bank", "JazzCash", "EasyPaisa"]} />
            <Input label="Date" type="date" value={mForm.date} onChange={mf("date")} />
            <Input label="Next Due Date" type="date" value={mForm.nextDue} onChange={mf("nextDue")} />
            <Input label="Notes" value={mForm.notes} onChange={mf("notes")} style={{ gridColumn: "1/-1" }} />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: 10, marginTop: 20 }}>
            <Btn variant="ghost" onClick={() => setShowMaintForm(null)}>Cancel</Btn>
            <Btn onClick={saveMaint} disabled={saving}>{saving ? "Saving…" : "Save Maintenance"}</Btn>
          </div>
        </Modal>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// REPORTS PAGE
// ─────────────────────────────────────────────
function ReportsPage() {
  const [tab, setTab] = useState("sales");
  const [orders, setOrders] = useState([]);
  const [products, setProducts] = useState([]);
  const [customers, setCustomers] = useState([]);
  const [salesmen, setSalesmen] = useState([]);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchAll();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [oRes, pRes, cRes, sRes] = await Promise.all([getOrders(), getProducts(), getCustomers(), getSalesmen()]);
      if (!mountedRef.current) return;
      if (oRes.success) setOrders(oRes.orders || []);
      if (pRes.success) setProducts(pRes.products || []);
      if (cRes.success) setCustomers(cRes.customers || []);
      if (sRes.success) setSalesmen(sRes.salesmen || []);
      else setSalesmen(getLocalSalesmen());
    } catch (err) { console.error("Reports fetchAll error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  const monthStr = thisMonth(), todayStr = today();
  const todaySales = orders.filter(o => o.date === todayStr).reduce((s, o) => s + Number(o.total || 0), 0);
  const monthlySales = orders.filter(o => String(o.date).startsWith(monthStr)).reduce((s, o) => s + Number(o.total || 0), 0);
  const last7 = Array.from({ length: 7 }, (_, i) => {
    const d = new Date(); d.setDate(d.getDate() - (6 - i));
    const ds = d.toISOString().split("T")[0];
    const days = ["Sun","Mon","Tue","Wed","Thu","Fri","Sat"];
    return { day: days[d.getDay()], sales: orders.filter(o => o.date === ds).reduce((s, o) => s + Number(o.total || 0), 0) };
  });
  const totalRevenue = orders.reduce((s, o) => s + Number(o.total || 0), 0);
  const totalCost = products.reduce((p, pr) => p + Number(pr.purchasePrice || 0) * Number(pr.stock || 0), 0);

  const tabs = [{ id: "sales", label: "Sales" }, { id: "salesmen", label: "Salesman Report" }, { id: "products", label: "Products" }, { id: "customers", label: "Customers" }, { id: "profit", label: "Profit" }];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 20, flexWrap: "wrap" }}>
        {tabs.map(t => (
          <button key={t.id} onClick={() => setTab(t.id)} style={{ padding: "8px 16px", borderRadius: 8, border: "none", cursor: "pointer", fontSize: 13, fontWeight: 600, fontFamily: "'DM Sans',sans-serif", background: tab === t.id ? "linear-gradient(135deg,#3b82f6,#8b5cf6)" : "#1e293b", color: tab === t.id ? "#fff" : "#64748b" }}>
            {t.label}
          </button>
        ))}
        <div style={{ flex: 1 }} />
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchAll}>Refresh</Btn>
      </div>
      {loading ? <Spinner /> : (
        <>
          {tab === "sales" && (
            <div style={{ display: "grid", gap: 16 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
                <StatCard label="Today Sales" value={fmt(todaySales)} icon="trending" color="green" />
                <StatCard label="Monthly Sales" value={fmt(monthlySales)} icon="reports" color="blue" />
                <StatCard label="Total Orders" value={fmtNum(orders.length)} icon="orders" color="purple" />
              </div>
              <Card><h3 style={{ color:"#f1f5f9", fontWeight:700, fontSize:14, marginBottom:16, fontFamily:"'Syne',sans-serif" }}>Last 7 Days</h3><MiniChart data={last7} /></Card>
              <Card>
                <h3 style={{ color:"#f1f5f9", fontWeight:700, fontSize:14, marginBottom:16, fontFamily:"'Syne',sans-serif" }}>All Orders</h3>
                <Table columns={[
                  { key:"id", label:"Order ID" }, { key:"date", label:"Date" }, { key:"customer", label:"Customer" },
                  { key:"salesman", label:"Salesman", render: v => v || <span style={{ color:"#475569" }}>—</span> },
                  { key:"total", label:"Total", render: v => fmt(v) },
                  { key:"status", label:"Status", render: v => <Badge label={v==="paid"?"Paid":"Credit"} color={v==="paid"?"green":"yellow"} /> },
                ]} data={orders} />
              </Card>
            </div>
          )}
          {tab === "salesmen" && (
            <div>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(220px,1fr))", gap: 12, marginBottom: 20 }}>
                {salesmen.map(sm => {
                  const smOrders = orders.filter(o => o.salesman === sm.name || o.salesmanId === sm.id);
                  const smSales = smOrders.reduce((s, o) => s + Number(o.total || 0), 0);
                  const smComm = Math.round(smSales * Number(sm.commissionRate || 0) / 100);
                  return (
                    <div key={sm.id} style={{ background: "#1e293b", border: "1px solid #334155", borderRadius: 12, padding: 16 }}>
                      <div style={{ color: "#f1f5f9", fontWeight: 700, marginBottom: 8 }}>{sm.name}</div>
                      <Badge label={`${sm.commissionRate}%`} color="purple" />
                      <div style={{ marginTop: 10, fontSize: 13, color: "#94a3b8" }}>Orders: <strong style={{ color: "#f1f5f9" }}>{smOrders.length}</strong></div>
                      <div style={{ fontSize: 13, color: "#94a3b8" }}>Sales: <strong style={{ color: "#4ade80" }}>{fmt(smSales)}</strong></div>
                      <div style={{ fontSize: 13, color: "#94a3b8" }}>Commission: <strong style={{ color: "#c084fc" }}>{fmt(smComm)}</strong></div>
                    </div>
                  );
                })}
              </div>
              <Card>
                <Table columns={[
                  { key:"name", label:"Salesman" }, { key:"commissionRate", label:"Rate", render: v => `${v}%` },
                  { key:"totalSales", label:"Total Sales", render: v => fmt(v) },
                  { key:"totalCommission", label:"Commission", render: v => <span style={{ color:"#c084fc", fontWeight:700 }}>{fmt(v)}</span> },
                  { key:"totalPaid", label:"Paid Out", render: v => fmt(v) },
                  { key:"balance", label:"Pending", render: v => <span style={{ color: Number(v)>0?"#f87171":"#4ade80" }}>{fmt(Math.abs(v||0))}</span> },
                ]} data={salesmen} />
              </Card>
            </div>
          )}
          {tab === "products" && (
            <Card>
              <Table columns={[
                { key:"name", label:"Product" }, { key:"category", label:"Category" },
                { key:"sellingPrice", label:"Price", render: v => fmt(v) }, { key:"purchasePrice", label:"Cost", render: v => fmt(v) },
                { key:"stock", label:"Stock" },
                { key:"sellingPrice", label:"Profit/Unit", render: (v, row) => <span style={{ color:"#4ade80" }}>{fmt(Number(row.sellingPrice)-Number(row.purchasePrice))}</span> },
              ]} data={products} />
            </Card>
          )}
          {tab === "customers" && (
            <Card>
              <Table columns={[
                { key:"name", label:"Customer" }, { key:"phone", label:"Phone" },
                { key:"loyal", label:"Loyalty", render: (v, row) => v ? <Badge label={`${row.discount}% off`} color="purple" /> : "—" },
                { key:"creditLimit", label:"Credit Limit", render: v => Number(v)>0 ? <Badge label={fmt(v)} color="cyan" /> : "No limit" },
                { key:"balance", label:"Balance", render: v => <span style={{ color: Number(v)<0?"#f87171":"#4ade80" }}>{fmt(Math.abs(v))}</span> },
              ]} data={[...customers].sort((a,b) => Number(b.totalOrders||0)-Number(a.totalOrders||0))} />
            </Card>
          )}
          {tab === "profit" && (
            <div style={{ display: "grid", gap: 16 }}>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
                <StatCard label="Gross Revenue" value={fmt(totalRevenue)} icon="trending" color="green" />
                <StatCard label="Inventory Cost" value={fmt(totalCost)} icon="package" color="red" />
                <StatCard label="Est. Net" value={fmt(totalRevenue - totalCost)} icon="reports" color="blue" />
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// ACCOUNTS PAGE
// ─────────────────────────────────────────────
function AccountsPage() {
  const [tab, setTab] = useState("balance");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const mountedRef = useRef(true);

  useEffect(() => {
    mountedRef.current = true;
    fetchAll();
    return () => { mountedRef.current = false; };
  }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const oRes = await getOrders();
      if (!mountedRef.current) return;
      if (oRes.success) setOrders(oRes.orders || []);
    } catch (err) { console.error("Accounts fetchAll error:", err); }
    finally { if (mountedRef.current) setLoading(false); }
  }

  const creditReceivable = orders.filter(o => o.status === "credit").reduce((s, o) => s + (Number(o.total || 0) - Number(o.paid || 0)), 0);
  const tabs = [{ id: "balance", label: "Balance Sheet" }, { id: "ledger", label: "Ledger" }, { id: "moneyflow", label: "Money Flow" }];

  return (
    <div style={{ padding: 24 }}>
      <div style={{ display: "flex", gap: 8, marginBottom: 20 }}>
        {tabs.map(t => <button key={t.id} onClick={() => setTab(t.id)} style={{ padding:"8px 16px", borderRadius:8, border:"none", cursor:"pointer", fontSize:13, fontWeight:600, fontFamily:"'DM Sans',sans-serif", background: tab===t.id?"linear-gradient(135deg,#3b82f6,#8b5cf6)":"#1e293b", color: tab===t.id?"#fff":"#64748b" }}>{t.label}</button>)}
        <div style={{ flex: 1 }} />
        <Btn size="sm" variant="ghost" icon="refresh" onClick={fetchAll}>Refresh</Btn>
      </div>
      {loading ? <Spinner /> : (
        <>
          {tab === "balance" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <Card>
                <h3 style={{ color:"#4ade80", fontWeight:700, fontSize:14, marginBottom:14, fontFamily:"'Syne',sans-serif" }}>Assets</h3>
                {[["Sales Revenue", orders.reduce((s,o)=>s+Number(o.total||0),0)], ["Credit Receivable", creditReceivable]].map(([l,v])=>(
                  <div key={l} style={{ display:"flex", justifyContent:"space-between", padding:"7px 0", borderBottom:"1px solid #1e293b", fontSize:13 }}>
                    <span style={{ color:"#94a3b8" }}>{l}</span><span style={{ color:"#f1f5f9" }}>{fmt(v)}</span>
                  </div>
                ))}
                <div style={{ display:"flex", justifyContent:"space-between", padding:"10px 0 0", fontWeight:700 }}>
                  <span style={{ color:"#4ade80" }}>Total</span><span style={{ color:"#4ade80" }}>{fmt(orders.reduce((s,o)=>s+Number(o.total||0),0))}</span>
                </div>
              </Card>
              <Card>
                <h3 style={{ color:"#f87171", fontWeight:700, fontSize:14, marginBottom:14, fontFamily:"'Syne',sans-serif" }}>Liabilities</h3>
                <div style={{ padding:"7px 0", borderBottom:"1px solid #1e293b", display:"flex", justifyContent:"space-between", fontSize:13 }}>
                  <span style={{ color:"#94a3b8" }}>Credit Owed by Customers</span>
                  <span style={{ color:"#f1f5f9" }}>{fmt(creditReceivable)}</span>
                </div>
              </Card>
            </div>
          )}
          {tab === "ledger" && (
            <Card>
              <Table columns={[
                { key:"date", label:"Date" }, { key:"id", label:"Order ID" }, { key:"customer", label:"Customer" },
                { key:"total", label:"Invoice", render: v => <span style={{ color:"#4ade80" }}>{fmt(v)}</span> },
                { key:"paid", label:"Paid", render: v => <span style={{ color:"#60a5fa" }}>{fmt(v)}</span> },
                { key:"status", label:"Status", render: (v, row) => {
                  const due = Number(row.total||0) - Number(row.paid||0);
                  return <span style={{ display:"flex", alignItems:"center", gap:6 }}>
                    <Badge label={v==="paid"?"Cleared":"Pending"} color={v==="paid"?"green":"yellow"} />
                    {due>0 && <span style={{ color:"#f87171", fontSize:11 }}>{fmt(due)} due</span>}
                  </span>;
                }},
              ]} data={orders} />
            </Card>
          )}
          {tab === "moneyflow" && (
            <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill,minmax(200px,1fr))", gap: 12 }}>
              <StatCard label="Total Revenue" value={fmt(orders.reduce((s,o)=>s+Number(o.total||0),0))} icon="trending" color="green" />
              <StatCard label="Collected" value={fmt(orders.reduce((s,o)=>s+Number(o.paid||0),0))} icon="accounts" color="blue" />
              <StatCard label="Credit Receivable" value={fmt(creditReceivable)} icon="alert" color="yellow" />
              <StatCard label="Total Orders" value={fmtNum(orders.length)} icon="orders" color="purple" />
            </div>
          )}
        </>
      )}
    </div>
  );
}

// ─────────────────────────────────────────────
// SETTINGS PAGE
// ─────────────────────────────────────────────
function SettingsPage({ user }) {
  const [storeName, setStoreName] = useState(localStorage.getItem("dukandar_store_name") || "My Dukandar Store");
  const [saved, setSaved] = useState(false);
  function saveSettings() { localStorage.setItem("dukandar_store_name", storeName); setSaved(true); setTimeout(() => setSaved(false), 2000); }
  return (
    <div style={{ padding: 24 }}>
      <div style={{ maxWidth: 600 }}>
        <Card style={{ marginBottom: 16 }}>
          <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, marginBottom: 16, fontFamily: "'Syne',sans-serif" }}>Store Settings</h3>
          <Input label="Store Name (shown on receipts)" value={storeName} onChange={e => setStoreName(e.target.value)} style={{ marginBottom: 14 }} />
          <div style={{ background: "#052e1622", border: "1px solid #16a34a44", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#4ade80", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
            <Icon name="check" size={14} /> Google Sheet connected — API configured in googlesheet.js
          </div>
          <Btn onClick={saveSettings}>{saved ? "✓ Saved!" : "Save Settings"}</Btn>
        </Card>
        <Card style={{ marginBottom: 16 }}>
          <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, marginBottom: 16, fontFamily: "'Syne',sans-serif" }}>Account</h3>
          <div style={{ display: "flex", gap: 14, alignItems: "center", padding: "10px 0", borderBottom: "1px solid #1e293b", marginBottom: 10 }}>
            <div style={{ width: 44, height: 44, borderRadius: 10, background: "linear-gradient(135deg,#3b82f6,#8b5cf6)", display: "flex", alignItems: "center", justifyContent: "center" }}>
              <span style={{ color: "#fff", fontWeight: 700, fontSize: 18 }}>{user.name[0]}</span>
            </div>
            <div><div style={{ color: "#f1f5f9", fontWeight: 600 }}>{user.name}</div><div style={{ color: "#64748b", fontSize: 12 }}>{user.role}</div></div>
          </div>
          {user.role === "Admin" && (
            <div style={{ background: "#052e1622", border: "1px solid #16a34a44", borderRadius: 8, padding: "10px 14px", fontSize: 13, color: "#4ade80" }}>
              ✓ Full Admin Access — All features unlocked
            </div>
          )}
        </Card>
        <Card>
          <h3 style={{ color: "#f1f5f9", fontWeight: 700, fontSize: 14, marginBottom: 14, fontFamily: "'Syne',sans-serif" }}>Features Summary</h3>
          {[
            ["Order Limit", "Paid amount cannot exceed order total — button disabled if over"],
            ["Credit Limit", "Set per customer, enforced at order save — button disabled if exceeded"],
            ["Multi-Payment", "Split any payment (order, expense, credit collection) across Cash, JazzCash, EasyPaisa, Bank, Credit"],
            ["Bill Receipt", "Print thermal-style receipt from any order — also shown right after saving"],
            ["Salesmen", "Full salesman management: salary, commission, payments, performance"],
            ["Assets", "Asset register with depreciation tracking, maintenance logs"],
            ["Offline Sync", "IndexedDB queue — auto-syncs when back online"],
          ].map(([t, d]) => (
            <div key={t} style={{ padding: "10px 0", borderBottom: "1px solid #1e293b" }}>
              <div style={{ color: "#f1f5f9", fontSize: 13, fontWeight: 600 }}>{t}</div>
              <div style={{ color: "#64748b", fontSize: 12, marginTop: 2 }}>{d}</div>
            </div>
          ))}
        </Card>
      </div>
    </div>
  );
}

// ─────────────────────────────────────────────
// MAIN APP
// ─────────────────────────────────────────────
export default function DukandarApp() {
  const [user, setUser] = useState(null);
  const [page, setPage] = useState("dashboard");
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [isOnline, setIsOnline] = useState(navigator.onLine);

  useEffect(() => {
    const on = () => setIsOnline(true);
    const off = () => setIsOnline(false);
    window.addEventListener("online", on);
    window.addEventListener("offline", off);
    initOfflineSync();
    return () => { window.removeEventListener("online", on); window.removeEventListener("offline", off); };
  }, []);

  if (!user) return <LoginPage onLogin={setUser} />;

  const pages = {
    dashboard: <DashboardPage />,
    orders: <OrdersPage />,
    products: <ProductsPage />,
    customers: <CustomersPage />,
    suppliers: <SuppliersPage />,
    inventory: <InventoryPage />,
    salesmen: <SalesmenPage />,
    assets: <AssetsPage />,
    reports: <ReportsPage />,
    accounts: <AccountsPage />,
    expenses: <ExpensesPage />,
    payroll: <PayrollPage />,
    settings: <SettingsPage user={user} />,
  };

  return (
    <AppContext.Provider value={{ user, isOnline }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@400;500;600;700&family=Syne:wght@700;800&display=swap');
        * { box-sizing: border-box; margin: 0; padding: 0; }
        body { background: #0f172a; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: #0f172a; }
        ::-webkit-scrollbar-thumb { background: #334155; border-radius: 4px; }
        input[type=number]::-webkit-inner-spin-button { -webkit-appearance: none; }
      `}</style>
      <div style={{ display: "flex", minHeight: "100vh", fontFamily: "'DM Sans', sans-serif", background: "#0f172a" }}>
        <Sidebar page={page} setPage={setPage} collapsed={sidebarCollapsed} setCollapsed={setSidebarCollapsed} />
        <div style={{ flex: 1, display: "flex", flexDirection: "column", minWidth: 0 }}>
          <Topbar page={page} user={user} onLogout={() => setUser(null)} isOnline={isOnline} />
          <main style={{ flex: 1, overflowY: "auto" }}>
            {pages[page] || <DashboardPage />}
          </main>
        </div>
      </div>
    </AppContext.Provider>
  );
}