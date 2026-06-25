
import { useState, useEffect, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AdminLayout from "../components/AdminLayout";
import RoleBadge from "../components/RoleBadge";
import {
  FaUsers, FaGlobe, FaClock, FaSearch,
  FaChevronDown, FaChevronUp, FaCheckCircle,
} from "react-icons/fa";
import { MdAdminPanelSettings } from "react-icons/md";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY      = "#1500fc";
const PRIMARY_SOFT = "#eceeff";

const ROLES = ["ADMIN", "EMPLOYEE_USER", "REGISTERED_USER"];

const ROLE_COLORS = {
  SUPER_ADMIN:     { bg: "#ede9fe", color: "#7c3aed" },
  ADMIN:           { bg: PRIMARY_SOFT, color: PRIMARY },
  EMPLOYEE_USER:   { bg: "#dcfce7", color: "#16a34a" },
  REGISTERED_USER: { bg: "#f3f4f6", color: "#374151" },
};

function initials(name = "") {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}
function avatarColor(name = "") {
  const palette = [
    { bg: PRIMARY_SOFT, color: PRIMARY },
    { bg: "#dcfce7",    color: "#16a34a" },
    { bg: "#ede9fe",    color: "#7c3aed" },
    { bg: "#fef9c3",    color: "#ca8a04" },
    { bg: "#fee2e2",    color: "#dc2626" },
  ];
  return palette[(name.charCodeAt(0) || 0) % palette.length];
}
function formatLastLogin(dateStr) {
  if (!dateStr) return "Never";
  const diff  = Date.now() - new Date(dateStr).getTime();
  const mins  = Math.floor(diff / 60000);
  const hours = Math.floor(diff / 3600000);
  const days  = Math.floor(diff / 86400000);
  if (mins  < 1)  return "Just now";
  if (mins  < 60) return `${mins}m ago`;
  if (hours < 24) return `${hours}h ago`;
  if (days  === 1)return "Yesterday";
  return `${days}d ago`;
}

function Avatar({ name = "", size = 34, src }) {
  const { bg, color } = avatarColor(name);
  if (src) return <img src={src} alt={name} style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />;
  return (
    <div style={{ width: size, height: size, borderRadius: "50%", background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: size * 0.35, fontWeight: 700, flexShrink: 0 }}>
      {initials(name)}
    </div>
  );
}

function RolePill({ role }) {
  const c = ROLE_COLORS[role] || ROLE_COLORS.REGISTERED_USER;
  return (
    <span style={{ fontSize: 11, fontWeight: 600, padding: "3px 10px", borderRadius: 100, background: c.bg, color: c.color, whiteSpace: "nowrap" }}>
      {role?.replace(/_/g, " ")}
    </span>
  );
}

function StatCards({ users, domains }) {
  const totalDomains = domains?.length || 0;
  const activeUsers  = users.filter(u => u.isActive !== false).length;
  const orgDomains   = (domains || []).filter(d => !["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"].includes(d.domain)).length;

  const stats = [
    { label: "Total Users",   value: users.length, color: PRIMARY,    bg: PRIMARY_SOFT, icon: <FaUsers /> },
    { label: "Active Users",  value: activeUsers,  color: "#16a34a",  bg: "#dcfce7",   icon: <FaCheckCircle /> },
    { label: "Total Domains", value: totalDomains, color: "#7c3aed",  bg: "#ede9fe",   icon: <FaGlobe /> },
    { label: "Org Domains",   value: orgDomains,   color: "#ca8a04",  bg: "#fef9c3",   icon: <MdAdminPanelSettings /> },
  ];

  return (
    <div style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
      {stats.map(s => (
        <div
          key={s.label}
          style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 14, padding: "18px 20px", display: "flex", alignItems: "center", gap: 14, transition: "transform 0.2s, box-shadow 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(21,0,252,0.08)"; }}
          onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}
        >
          <div style={{ width: 44, height: 44, borderRadius: 11, background: s.bg, color: s.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 18, flexShrink: 0 }}>
            {s.icon}
          </div>
          <div>
            <div style={{ fontSize: 24, fontWeight: 700, color: "#111827", lineHeight: 1.1, letterSpacing: "-0.02em" }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>{s.label}</div>
          </div>
        </div>
      ))}
    </div>
  );
}

function AllUsersTab({ users, me, isSuperAdmin, onRoleChange, onToggleActive }) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return users;
    return users.filter(u =>
      u.name.toLowerCase().includes(q) ||
      u.email.toLowerCase().includes(q) ||
      u.role.toLowerCase().includes(q)
    );
  }, [users, search]);

  return (
    <div>
=      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        background: "#fff", border: "1.5px solid #ebe8ff", borderRadius: 10,
        padding: "8px 14px", marginBottom: 16,
        transition: "border-color 0.18s, box-shadow 0.18s",
      }}
        onFocus={e => { e.currentTarget.style.borderColor = PRIMARY; e.currentTarget.style.boxShadow = "0 0 0 3px rgba(21,0,252,0.10)"; }}
        onBlur={e => { e.currentTarget.style.borderColor = "#ebe8ff"; e.currentTarget.style.boxShadow = "none"; }}
      >
        <FaSearch style={{ color: "#9ca3af", fontSize: 12, flexShrink: 0 }} />
        <input
          placeholder="Search by name, email or role…"
          value={search}
          onChange={e => setSearch(e.target.value)}
          style={{ background: "transparent", border: "none", outline: "none", fontSize: 13, color: "#374151", width: "100%", fontFamily: "inherit" }}
        />
        {search && (
          <span style={{ fontSize: 11, color: "#9ca3af", cursor: "pointer" }} onClick={() => setSearch("")}>✕</span>
        )}
      </div>

      <div style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 14, overflow: "hidden" }}>
        <div style={{ display: "grid", gridTemplateColumns: "1.8fr 1.2fr 1fr auto", gap: 16, padding: "10px 22px", borderBottom: "1px solid #ebe8ff", background: "#fafafe" }}>
          {["User", "Role", "Last Login", "Actions"].map(h => (
            <div key={h} style={{ fontSize: 10, fontWeight: 700, color: "#b0a8f8", textTransform: "uppercase", letterSpacing: "0.08em" }}>{h}</div>
          ))}
        </div>

        {filtered.length === 0 && (
          <div style={{ padding: 40, textAlign: "center", color: "#9ca3af", fontSize: 13 }}>No users match your search.</div>
        )}

        {filtered.map((u, idx) => (
          <div
            key={u.id}
            style={{
              display: "grid", gridTemplateColumns: "1.8fr 1.2fr 1fr auto",
              gap: 16, padding: "12px 22px",
              borderBottom: idx < filtered.length - 1 ? "1px solid #f3f4f6" : "none",
              alignItems: "center",
              opacity: u.isActive === false ? 0.55 : 1,
              transition: "background 0.15s",
            }}
            onMouseEnter={e => { e.currentTarget.style.background = "#fafafe"; }}
            onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
          >
            <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
              <Avatar name={u.name} size={34} src={u.avatar} />
              <div style={{ minWidth: 0 }}>
                <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", display: "flex", alignItems: "center", gap: 6 }}>
                  {u.name}
                  {u.id === me?.id && <span style={{ fontSize: 10, color: PRIMARY, fontWeight: 400 }}>(you)</span>}
                  {u.isActive === false && (
                    <span style={{ fontSize: 10, background: "#fee2e2", color: "#dc2626", padding: "1px 6px", borderRadius: 4, fontWeight: 600 }}>Deactivated</span>
                  )}
                </div>
                <div style={{ fontSize: 11, color: "#9ca3af", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</div>
              </div>
            </div>

            <div>
              {isSuperAdmin() && u.id !== me?.id && u.role !== "SUPER_ADMIN" ? (
                <select
                  value={u.role}
                  onChange={e => onRoleChange(u.id, e.target.value)}
                  style={{
                    fontSize: 11, border: "1.5px solid #ebe8ff", borderRadius: 8,
                    padding: "4px 8px", background: "#fff", color: "#374151",
                    fontWeight: 600, cursor: "pointer", outline: "none", fontFamily: "inherit",
                    transition: "border-color 0.15s",
                  }}
                  onFocus={e => { e.target.style.borderColor = PRIMARY; }}
                  onBlur={e => { e.target.style.borderColor = "#ebe8ff"; }}
                >
                  {ROLES.map(r => <option key={r} value={r}>{r.replace(/_/g, " ")}</option>)}
                </select>
              ) : (
                <RolePill role={u.role} />
              )}
            </div>

            <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#6b7280" }}>
              <FaClock style={{ fontSize: 10, color: "#9ca3af" }} />
              {formatLastLogin(u.lastLoginAt)}
            </div>

            <div>
              {u.id !== me?.id && u.role !== "SUPER_ADMIN" ? (
                <button
                  onClick={() => onToggleActive(u.id)}
                  style={{
                    fontSize: 11, padding: "5px 12px", borderRadius: 8,
                    border: "none", cursor: "pointer", fontWeight: 600, fontFamily: "inherit",
                    background: u.isActive === false ? "#dcfce7" : "#fee2e2",
                    color:      u.isActive === false ? "#16a34a"  : "#dc2626",
                    transition: "opacity 0.15s",
                  }}
                  onMouseEnter={e => { e.currentTarget.style.opacity = "0.8"; }}
                  onMouseLeave={e => { e.currentTarget.style.opacity = "1"; }}
                >
                  {u.isActive === false ? "Activate" : "Deactivate"}
                </button>
              ) : (
                <span style={{ fontSize: 11, color: "#9ca3af" }}>—</span>
              )}
            </div>
          </div>
        ))}
      </div>

      <div style={{ marginTop: 10, fontSize: 12, color: "#9ca3af", textAlign: "right" }}>
        Showing {filtered.length} of {users.length} users
      </div>
    </div>
  );
}

function DomainTab({ domains }) {
  const [search, setSearch]         = useState("");
  const [openDomains, setOpenDomains] = useState(new Set((domains || []).map(d => d.domain)));

  const filtered = useMemo(() => {
    const q = search.toLowerCase();
    if (!q) return domains || [];
    return (domains || []).map(d => {
      if (d.domain.includes(q)) return d;
      const users = d.users.filter(u => u.name.toLowerCase().includes(q) || u.email.toLowerCase().includes(q));
      return users.length ? { ...d, users } : null;
    }).filter(Boolean);
  }, [domains, search]);

  function toggleDomain(domain) {
    setOpenDomains(prev => {
      const next = new Set(prev);
      next.has(domain) ? next.delete(domain) : next.add(domain);
      return next;
    });
  }

  return (
    <div>
      <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 16, flexWrap: "wrap" }}>
        <div style={{
          flex: 1, minWidth: 200,
          display: "flex", alignItems: "center", gap: 8,
          background: "#fff", border: "1.5px solid #ebe8ff", borderRadius: 10, padding: "8px 14px",
        }}>
          <FaSearch style={{ color: "#9ca3af", fontSize: 12 }} />
          <input
            placeholder="Search domain, name or email…"
            value={search}
            onChange={e => setSearch(e.target.value)}
            style={{ background: "transparent", border: "none", outline: "none", fontSize: 13, color: "#374151", width: "100%", fontFamily: "inherit" }}
          />
        </div>
        <button
          onClick={() => setOpenDomains(new Set(filtered.map(d => d.domain)))}
          style={{ fontSize: 12, color: PRIMARY, background: PRIMARY_SOFT, border: `1px solid #c7d2fe`, borderRadius: 9, padding: "8px 14px", cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }}
        >
          Expand all
        </button>
        <button
          onClick={() => setOpenDomains(new Set())}
          style={{ fontSize: 12, color: "#6b7280", background: "#fff", border: "1px solid #ebe8ff", borderRadius: 9, padding: "8px 14px", cursor: "pointer", fontWeight: 600, whiteSpace: "nowrap" }}
        >
          Collapse all
        </button>
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {filtered.map((d, idx) => {
          const isOpen = openDomains.has(d.domain);
          const isOrg  = !["gmail.com", "yahoo.com", "hotmail.com", "outlook.com"].includes(d.domain);
          const accentColors = [
            { bg: PRIMARY_SOFT, color: PRIMARY },
            { bg: "#dcfce7",    color: "#16a34a" },
            { bg: "#ede9fe",    color: "#7c3aed" },
            { bg: "#fef9c3",    color: "#ca8a04" },
            { bg: "#fee2e2",    color: "#dc2626" },
          ][idx % 5];

          return (
            <div
              key={d.domain}
              style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 14, overflow: "hidden", transition: "box-shadow 0.2s" }}
              onMouseEnter={e => { e.currentTarget.style.boxShadow = "0 4px 16px rgba(21,0,252,0.07)"; }}
              onMouseLeave={e => { e.currentTarget.style.boxShadow = "none"; }}
            >
              <div
                onClick={() => toggleDomain(d.domain)}
                style={{ display: "flex", alignItems: "center", gap: 14, padding: "14px 20px", cursor: "pointer", userSelect: "none", transition: "background 0.15s" }}
                onMouseEnter={e => { e.currentTarget.style.background = "#fafafe"; }}
                onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
              >
                <div style={{ width: 40, height: 40, borderRadius: 10, background: accentColors.bg, color: accentColors.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
                  <FaGlobe />
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 8, flexWrap: "wrap" }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>{d.domain}</span>
                    {isOrg && (
                      <span style={{ fontSize: 10, background: "#dcfce7", color: "#16a34a", padding: "2px 8px", borderRadius: 6, fontWeight: 600 }}>Org</span>
                    )}
                  </div>
                  <div style={{ fontSize: 12, color: "#9ca3af", marginTop: 2 }}>
                    {d.count} registered user{d.count !== 1 ? "s" : ""}
                  </div>
                </div>
                <span style={{ fontSize: 12, fontWeight: 700, background: accentColors.bg, color: accentColors.color, padding: "5px 14px", borderRadius: 100 }}>
                  {d.count}
                </span>
                <div style={{ color: "#b0a8f8", fontSize: 12 }}>
                  {isOpen ? <FaChevronUp /> : <FaChevronDown />}
                </div>
              </div>

              {isOpen && (
                <div style={{ borderTop: "1px solid #f3f4f6" }}>
                  <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr auto auto", gap: 16, padding: "8px 20px", background: "#fafafe", borderBottom: "1px solid #f3f4f6" }}>
                    {["User", "Email", "Last Login", "Role"].map(h => (
                      <div key={h} style={{ fontSize: 10, fontWeight: 700, color: "#b0a8f8", textTransform: "uppercase", letterSpacing: "0.07em" }}>{h}</div>
                    ))}
                  </div>
                  {d.users.map((u, ui) => (
                    <div
                      key={u.id}
                      style={{
                        display: "grid", gridTemplateColumns: "1fr 1fr auto auto", gap: 16,
                        padding: "10px 20px",
                        borderBottom: ui < d.users.length - 1 ? "1px solid #f9fafb" : "none",
                        alignItems: "center",
                        opacity: u.isActive === false ? 0.55 : 1,
                        transition: "background 0.15s",
                      }}
                      onMouseEnter={e => { e.currentTarget.style.background = "#fafafe"; }}
                      onMouseLeave={e => { e.currentTarget.style.background = "transparent"; }}
                    >
                      <div style={{ display: "flex", alignItems: "center", gap: 9, minWidth: 0 }}>
                        <Avatar name={u.name} size={28} src={u.avatar} />
                        <span style={{ fontSize: 13, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.name}</span>
                      </div>
                      <div style={{ fontSize: 12, color: "#6b7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>{u.email}</div>
                      <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12, color: "#6b7280", whiteSpace: "nowrap" }}>
                        <FaClock style={{ fontSize: 10, color: "#9ca3af" }} />
                        {formatLastLogin(u.lastLoginAt)}
                      </div>
                      <RolePill role={u.role} />
                    </div>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {filtered.length === 0 && (
          <div style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 14, padding: 48, textAlign: "center", color: "#9ca3af", fontSize: 13 }}>
            <FaSearch style={{ fontSize: 22, marginBottom: 10, display: "block", margin: "0 auto 12px", opacity: 0.3 }} />
            No domains or users match your search.
          </div>
        )}
      </div>
    </div>
  );
}

export default function AdminUsersPage() {
  const { user: me, token, isSuperAdmin, isAdmin } = useAuth();
  const navigate = useNavigate();

  const [activeTab, setActiveTab]   = useState("all");
  const [users, setUsers]           = useState([]);
  const [domainData, setDomainData] = useState({ domains: [], totalUsers: 0, totalDomains: 0 });
  const [loading, setLoading]       = useState(true);
  const [message, setMessage]       = useState({ text: "", type: "success" });

  useEffect(() => { fetchAll(); }, []);

  async function fetchAll() {
    setLoading(true);
    try {
      const [usersRes, domainRes] = await Promise.all([
        fetch("/api/users",          { headers: { Authorization: `Bearer ${token}` } }),
        fetch("/api/users/by-domain",{ headers: { Authorization: `Bearer ${token}` } }),
      ]);
      const [usersData, domainJson] = await Promise.all([usersRes.json(), domainRes.json()]);
      if (usersRes.ok)  setUsers(usersData.users);
      if (domainRes.ok) setDomainData(domainJson);
    } finally {
      setLoading(false);
    }
  }

  function showMessage(text, type = "success") {
    setMessage({ text, type });
    setTimeout(() => setMessage({ text: "", type: "success" }), 3000);
  }

  async function handleRoleChange(id, role) {
    const res  = await fetch(`/api/users/${id}/role`, { method: "PATCH", headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` }, body: JSON.stringify({ role }) });
    const data = await res.json();
    if (res.ok) { setUsers(prev => prev.map(u => u.id === id ? { ...u, role: data.user.role } : u)); showMessage(data.message); }
    else showMessage(data.error || "Failed to update role", "error");
  }

  async function handleToggleActive(id) {
    const res  = await fetch(`/api/users/${id}/toggle-active`, { method: "PATCH", headers: { Authorization: `Bearer ${token}` } });
    const data = await res.json();
    if (res.ok) { setUsers(prev => prev.map(u => u.id === id ? { ...u, isActive: data.user.isActive } : u)); showMessage(data.message); }
    else showMessage(data.error || "Failed to update status", "error");
  }

  const TAB_STYLE = (active) => ({
    padding: "8px 18px", fontSize: 13,
    fontWeight: active ? 600 : 500,
    color: active ? PRIMARY : "#6b7280",
    background: active ? PRIMARY_SOFT : "transparent",
    border: "none", borderRadius: 8, cursor: "pointer",
    display: "flex", alignItems: "center", gap: 6,
    transition: "all 0.15s", fontFamily: "inherit",
  });

  const topbarRight = (
    <span style={{ fontSize: 11, color: "#9ca3af", whiteSpace: "nowrap" }}>
      {users.length} users
    </span>
  );

  return (
    <AdminLayout topbarTitle="User Management" topbarIcon={<FaUsers />} topbarRight={topbarRight}>
      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        * { box-sizing: border-box; }
        @media (max-width: 768px) {
          .usr-stat-grid { grid-template-columns: 1fr 1fr !important; }
        }
        @media (max-width: 480px) {
          .usr-stat-grid { grid-template-columns: 1fr !important; }
        }
      `}</style>

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#111827", margin: 0, letterSpacing: "-0.02em" }}>User Management</h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>
          Manage roles, permissions and access. {users.length} total users.
        </p>
      </div>

      {message.text && (
        <div style={{
          marginBottom: 18, padding: "12px 18px", borderRadius: 12, fontSize: 13, fontWeight: 500,
          display: "flex", alignItems: "center", gap: 8,
          background: message.type === "error" ? "#fef2f2" : "#f0fdf4",
          border: `1px solid ${message.type === "error" ? "#fecaca" : "#bbf7d0"}`,
          color: message.type === "error" ? "#b91c1c" : "#15803d",
        }}>
          <FaCheckCircle style={{ flexShrink: 0 }} />
          {message.text}
        </div>
      )}

      <div className="usr-stat-grid" style={{ display: "grid", gridTemplateColumns: "repeat(4, 1fr)", gap: 14, marginBottom: 24 }}>
        <StatCards users={users} domains={domainData.domains} />
      </div>

      <div style={{
        background: "#fff", border: "1px solid #ebe8ff",
        borderRadius: 12, padding: "5px 6px",
        display: "inline-flex", gap: 3, marginBottom: 20,
      }}>
        <button style={TAB_STYLE(activeTab === "all")} onClick={() => setActiveTab("all")}>
          <FaUsers style={{ fontSize: 12 }} />
          All Users
          <span style={{
            background: activeTab === "all" ? "#dde1ff" : "#f3f4f6",
            color: activeTab === "all" ? PRIMARY : "#9ca3af",
            fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 100,
          }}>
            {users.length}
          </span>
        </button>
        <button style={TAB_STYLE(activeTab === "domain")} onClick={() => setActiveTab("domain")}>
          <FaGlobe style={{ fontSize: 12 }} />
          By Domain
          <span style={{
            background: activeTab === "domain" ? "#dde1ff" : "#f3f4f6",
            color: activeTab === "domain" ? PRIMARY : "#9ca3af",
            fontSize: 10, fontWeight: 700, padding: "1px 7px", borderRadius: 100,
          }}>
            {domainData.totalDomains}
          </span>
        </button>
      </div>

      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", padding: 80 }}>
          <AiOutlineLoading3Quarters style={{ fontSize: 28, color: PRIMARY, animation: "spin 1s linear infinite" }} />
        </div>
      ) : (
        <>
          {activeTab === "all" && (
            <AllUsersTab
              users={users}
              me={me}
              isSuperAdmin={isSuperAdmin}
              onRoleChange={handleRoleChange}
              onToggleActive={handleToggleActive}
            />
          )}
          {activeTab === "domain" && (
            <DomainTab
              domains={domainData.domains}
              totalUsers={domainData.totalUsers}
              totalDomains={domainData.totalDomains}
            />
          )}
        </>
      )}
    </AdminLayout>
  );
}