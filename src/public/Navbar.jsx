import { useState, useEffect, useRef } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../utils/api";
import OnboardingModal from "../components/OnboardingModal";
import {
  FaHome, FaCogs, FaBoxOpen, FaImages, FaInfoCircle, FaEnvelope,
  FaSignInAlt, FaSignOutAlt, FaTachometerAlt, FaBars, FaTimes,
  FaShieldAlt, FaUser, FaChevronDown,
  FaEraser, FaTrash, FaUserSlash, FaCheck, FaCompass,
  FaStar, FaPoll,
} from "react-icons/fa";
import { RiLayoutGridFill } from "react-icons/ri";

const PRIMARY      = "#1500fc";
const PRIMARY_SOFT = "#eceeff";

const NAV_LINKS = [
  { label: "Home",         path: "/",             icon: <FaHome /> },
  { label: "Services",     path: "/services",     icon: <FaCogs /> },
  { label: "Products",     path: "/products",     icon: <FaBoxOpen /> },
  { label: "Gallery",      path: "/gallery",      icon: <FaImages /> },
  { label: "About",        path: "/about",        icon: <FaInfoCircle /> },
  { label: "Contact",      path: "/contact",      icon: <FaEnvelope /> },
  { label: "Testimonials", path: "/testimonials", icon: <FaStar /> },
  { label: "Surveys",      path: "/surveys",      icon: <FaPoll /> },
];

function PrivacyDataModal({ token, onClose, onLogout }) {
  const navigate = useNavigate();
  const [step, setStep] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  async function doAction(endpoint, label) {
    setBusy(true);
    try {
      await apiFetch(`/api/engagement/${endpoint}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setDone(label);
      setStep(null);
      if (endpoint === "delete-account") {
        setTimeout(() => { onLogout(); onClose(); navigate("/"); }, 1500);
      }
    } catch (e) {
      alert(e.message);
    }
    setBusy(false);
  }

  const actions = [
    {
      key: "history",
      icon: <FaEraser />,
      label: "Clear Browsing History",
      desc: "Remove all recently-viewed records from your account.",
      color: "#2563eb", bg: "#dbeafe",
      fn: () => doAction("history", "Browsing history cleared"),
    },
    {
      key: "interactions",
      icon: <FaTrash />,
      label: "Clear All Interactions",
      desc: "Delete all your likes, ratings, and favorites.",
      color: "#7c3aed", bg: "#ede9fe",
      fn: () => doAction("interactions", "All interactions cleared"),
    },
    {
      key: "forget",
      icon: <FaShieldAlt />,
      label: "Forget Me",
      desc: "Wipe all your personal data while keeping your account.",
      color: "#ca8a04", bg: "#fef9c3",
      fn: () => doAction("forget-me", "Personal data cleared"),
    },
    {
      key: "delete",
      icon: <FaUserSlash />,
      label: "Delete Account",
      desc: "Permanently delete your account and all associated data.",
      color: "#dc2626", bg: "#fee2e2",
      fn: () => doAction("delete-account", "Account deleted"),
    },
  ];

  return (
    <div className="nb-privacy-overlay" onClick={onClose}>
      <div className="nb-privacy-modal" onClick={e => e.stopPropagation()}>
        <div className="nb-privacy-hdr">
          <span className="nb-privacy-title">
            <FaShieldAlt style={{ color: PRIMARY }} /> Privacy &amp; Data
          </span>
          <button onClick={onClose} className="nb-privacy-close"><FaTimes /></button>
        </div>
        <div style={{ padding: "20px 24px 24px" }}>
          {done && (
            <div className="nb-privacy-done">
              <FaCheck /> {done}
            </div>
          )}
          {actions.map(a => (
            <div key={a.key} className="nb-privacy-row">
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <div className="nb-privacy-ico" style={{ background: a.bg, color: a.color }}>
                  {a.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{a.label}</div>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>{a.desc}</div>
                </div>
                {step === a.key ? (
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button onClick={a.fn} disabled={busy} className="nb-privacy-confirm" style={{ background: a.color, opacity: busy ? 0.6 : 1 }}>
                      {busy ? "…" : "Confirm"}
                    </button>
                    <button onClick={() => setStep(null)} className="nb-privacy-cancel">Cancel</button>
                  </div>
                ) : (
                  <button onClick={() => setStep(a.key)} className="nb-privacy-trigger" style={{ borderColor: `${a.color}40`, background: a.bg, color: a.color }}>
                    {a.label.split(" ")[0]}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default function Navbar() {
  const { user, token, isAdmin, isSuperAdmin, logout } = useAuth();
  const navigate  = useNavigate();
  const location  = useLocation();

  const [mobileOpen,    setMobileOpen]    = useState(false);
  const [scrolled,      setScrolled]      = useState(false);
  const [userMenuOpen,  setUserMenuOpen]  = useState(false);
  const [showPrivacy,   setShowPrivacy]   = useState(false);
  const [showInterests, setShowInterests] = useState(false);

  const drawerRef   = useRef(null);
  const userMenuRef = useRef(null);

  function checkIsAdmin() {
    if (!user) return false;
    if (typeof isAdmin === "function" && isAdmin()) return true;
    if (typeof isSuperAdmin === "function" && isSuperAdmin()) return true;
    const role = (user.role || "").toUpperCase();
    return ["ADMIN", "SUPER_ADMIN", "SUPERADMIN", "EMPLOYEE_USER"].includes(role);
  }

  const canAccessDashboard = checkIsAdmin();

  useEffect(() => { setMobileOpen(false); setUserMenuOpen(false); }, [location.pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!mobileOpen) return;
    const h = (e) => {
      if (drawerRef.current && !drawerRef.current.contains(e.target)) setMobileOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [mobileOpen]);

  useEffect(() => {
    if (!userMenuOpen) return;
    const h = (e) => {
      if (userMenuRef.current && !userMenuRef.current.contains(e.target)) setUserMenuOpen(false);
    };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, [userMenuOpen]);

  const isActive = (path) =>
    path === "/" ? location.pathname === "/" : location.pathname.startsWith(path);

  async function handleLogout() {
    setUserMenuOpen(false);
    await logout();
    navigate("/");
  }

  const userInitial = user?.name ? user.name[0].toUpperCase() : "U";

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@300;400;500;600;700&display=swap');

        .nb-root {
          position: sticky; top: 0; left: 0; right: 0; z-index: 900;
          background: rgba(255,255,255,0.98);
          backdrop-filter: blur(16px);
          border-bottom: 1px solid transparent;
          transition: border-color 0.3s, box-shadow 0.3s;
          height: 68px;
          font-family: 'DM Sans', -apple-system, sans-serif;
        }
        .nb-root.nb-scrolled {
          border-color: #e8e4ff;
          box-shadow: 0 4px 24px rgba(21,0,252,0.07);
        }
        .nb-inner {
          height: 100%; max-width: 1400px; margin: 0 auto;
          padding: 0 clamp(16px, 3vw, 40px);
          display: flex; align-items: center; gap: 16px;
        }

        /* Logo */
        .nb-logo {
          display: flex; align-items: center; gap: 10px;
          cursor: pointer; flex-shrink: 0; text-decoration: none; margin-right: 8px;
        }
        .nb-logo-icon {
          width: 40px; height: 40px;
          background: linear-gradient(135deg, ${PRIMARY} 0%, #4a3bff 100%);
          border-radius: 11px; display: flex; align-items: center;
          justify-content: center; color: #fff; font-size: 19px;
          box-shadow: 0 4px 16px rgba(21,0,252,0.28);
          transition: transform 0.2s;
        }
        .nb-logo:hover .nb-logo-icon { transform: scale(1.06); }
        .nb-logo-name {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-weight: 800; font-size: 18px; color: #0f172a;
          letter-spacing: -0.02em; line-height: 1.1;
        }
        .nb-logo-sub { font-size: 10px; color: #a0aec0; }

        /* Desktop nav */
        .nb-links {
          display: flex; align-items: center; list-style: none; margin: 0; padding: 0; gap: 2px;
        }
        .nb-link {
          display: inline-flex; align-items: center; gap: 4px;
          padding: 8px 13px; border-radius: 10px;
          font-size: 14px; font-weight: 500; color: #4b5563;
          cursor: pointer; white-space: nowrap;
          transition: color 0.18s, background 0.18s;
          border: none; background: none; font-family: 'DM Sans', sans-serif;
        }
        .nb-link:hover { color: ${PRIMARY}; background: ${PRIMARY_SOFT}; }
        .nb-link.nb-active {
          color: ${PRIMARY}; font-weight: 700; background: ${PRIMARY_SOFT};
        }

        /* Actions area */
        .nb-actions {
          display: flex; align-items: center; gap: 8px; flex-shrink: 0; margin-left: auto;
        }

        /* Auth buttons */
        .nb-btn {
          display: inline-flex; align-items: center; gap: 6px;
          padding: 9px 18px; border-radius: 11px;
          font-size: 13.5px; font-weight: 600; border: none;
          transition: all 0.22s; white-space: nowrap;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
        }
        .nb-btn-outline {
          background: #fff; border: 2px solid ${PRIMARY}; color: ${PRIMARY};
        }
        .nb-btn-outline:hover { background: ${PRIMARY_SOFT}; }
        .nb-btn-primary {
          background: linear-gradient(135deg, ${PRIMARY}, #4a3bff); color: #fff;
          box-shadow: 0 4px 14px rgba(21,0,252,0.25);
        }
        .nb-btn-primary:hover { box-shadow: 0 6px 20px rgba(21,0,252,0.35); transform: translateY(-1px); }
        .nb-btn-ghost {
          background: #f8f8fc; border: 1.5px solid #e8edf5; color: #4b5563;
        }
        .nb-btn-ghost:hover { border-color: #c7d2fe; color: ${PRIMARY}; background: ${PRIMARY_SOFT}; }

        /* Dashboard button — prominent */
        .nb-btn-dashboard {
          background: linear-gradient(135deg, ${PRIMARY}, #4a3bff);
          color: #fff !important;
          border: none !important;
          box-shadow: 0 4px 14px rgba(21,0,252,0.25);
          padding: 9px 18px;
          border-radius: 11px;
          font-size: 13.5px;
          font-weight: 700;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.22s;
          white-space: nowrap;
        }
        .nb-btn-dashboard:hover {
          box-shadow: 0 6px 20px rgba(21,0,252,0.40);
          transform: translateY(-1px);
        }

        /* User avatar button */
        .nb-user-btn {
          display: flex; align-items: center; gap: 8px;
          padding: 5px 10px 5px 5px; border-radius: 12px;
          border: 1.5px solid #e8edf5; background: #fff;
          cursor: pointer; transition: all 0.18s;
          font-family: 'DM Sans', sans-serif;
        }
        .nb-user-btn:hover { border-color: ${PRIMARY}; background: ${PRIMARY_SOFT}; }
        .nb-avatar {
          width: 32px; height: 32px; border-radius: 9px;
          background: linear-gradient(135deg, ${PRIMARY}, #4a3bff);
          color: #fff; font-size: 13px; font-weight: 700;
          display: flex; align-items: center; justify-content: center;
          overflow: hidden; flex-shrink: 0;
        }
        .nb-avatar img { width: 100%; height: 100%; object-fit: cover; }
        .nb-user-name {
          font-size: 13px; font-weight: 600; color: #0f172a; max-width: 100px;
          overflow: hidden; text-overflow: ellipsis; white-space: nowrap;
        }
        .nb-chevron {
          font-size: 10px; color: #9ca3af;
          transition: transform 0.2s;
        }
        .nb-chevron.open { transform: rotate(180deg); }

        /* User dropdown */
        .nb-user-menu-wrap { position: relative; }
        .nb-user-menu {
          position: absolute; top: calc(100% + 8px); right: 0;
          width: 240px; background: #fff;
          border: 1px solid #e8edf5; border-radius: 16px;
          box-shadow: 0 16px 48px rgba(15,23,42,0.14);
          padding: 8px;
          animation: nb-fadeDown 0.18s cubic-bezier(.4,0,.2,1);
          z-index: 950;
        }
        @keyframes nb-fadeDown {
          from { opacity: 0; transform: translateY(-8px); }
          to   { opacity: 1; transform: translateY(0); }
        }
        .nb-menu-header {
          padding: 10px 12px 8px; border-bottom: 1px solid #f3f4f6; margin-bottom: 6px;
        }
        .nb-menu-name { font-size: 13.5px; font-weight: 700; color: #0f172a; }
        .nb-menu-email { font-size: 11.5px; color: #9ca3af; margin-top: 1px; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .nb-menu-role {
          display: inline-block; margin-top: 4px;
          font-size: 10px; font-weight: 700; padding: 2px 8px;
          border-radius: 100px; background: ${PRIMARY_SOFT}; color: ${PRIMARY};
          text-transform: uppercase; letter-spacing: 0.05em;
        }
        .nb-menu-item {
          width: 100%; display: flex; align-items: center; gap: 10px;
          padding: 9px 12px; border-radius: 10px; border: none; background: transparent;
          font-size: 13.5px; font-weight: 500; color: #374151;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: background 0.15s, color 0.15s; text-align: left;
        }
        .nb-menu-item:hover { background: #f8f9ff; color: ${PRIMARY}; }
        .nb-menu-item .nb-mi-icon {
          width: 28px; height: 28px; border-radius: 8px;
          display: flex; align-items: center; justify-content: center; font-size: 12px;
          flex-shrink: 0;
        }
        .nb-menu-divider { height: 1px; background: #f3f4f6; margin: 6px 0; }
        .nb-menu-item--danger { color: #dc2626; }
        .nb-menu-item--danger:hover { background: #fff1f2; color: #dc2626; }

        /* Hamburger */
        .nb-hamburger {
          display: none; background: none; border: 1.5px solid #e8edf5;
          font-size: 17px; color: #374151; padding: 7px 9px;
          border-radius: 10px; cursor: pointer; transition: all 0.15s;
        }
        .nb-hamburger:hover { border-color: ${PRIMARY}; color: ${PRIMARY}; background: ${PRIMARY_SOFT}; }

        /* Mobile drawer */
        .nb-backdrop {
          display: none; position: fixed; inset: 0;
          background: rgba(15,23,42,0.45); backdrop-filter: blur(3px); z-index: 1050;
        }
        .nb-backdrop.open { display: block; }
        .nb-drawer {
          position: fixed; top: 0; right: 0; bottom: 0;
          width: min(300px, 92vw); background: #fff; z-index: 1060;
          transform: translateX(100%);
          transition: transform 0.28s cubic-bezier(.4,0,.2,1);
          overflow-y: auto; display: flex; flex-direction: column;
        }
        .nb-drawer.open { transform: translateX(0); }
        .nb-drawer-header {
          padding: 18px 18px 14px;
          border-bottom: 1px solid #f3f4f6;
          display: flex; align-items: center; justify-content: space-between;
        }
        .nb-drawer-close {
          background: none; border: none; font-size: 18px;
          color: #9ca3af; cursor: pointer; padding: 4px;
        }
        .nb-drawer-nav { padding: 12px 10px; flex: 1; }
        .nb-drawer-link {
          width: 100%; display: flex; align-items: center; gap: 10px;
          padding: 11px 14px; border-radius: 10px;
          border: none; background: transparent;
          color: #374151; font-size: 14px; font-weight: 500;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: background 0.15s, color 0.15s; margin-bottom: 2px;
        }
        .nb-drawer-link:hover,
        .nb-drawer-link.nb-active { background: ${PRIMARY_SOFT}; color: ${PRIMARY}; font-weight: 600; }
        .nb-drawer-link .nb-dl-icon {
          width: 32px; height: 32px; border-radius: 9px;
          background: #f8f9ff; display: flex; align-items: center;
          justify-content: center; font-size: 13px; color: #6b7280;
          flex-shrink: 0;
        }
        .nb-drawer-link.nb-active .nb-dl-icon { background: ${PRIMARY_SOFT}; color: ${PRIMARY}; }
        .nb-drawer-footer {
          padding: 12px 10px 20px; border-top: 1px solid #f3f4f6;
          display: flex; flex-direction: column; gap: 8px;
        }
        .nb-drawer-btn {
          width: 100%; padding: 11px 16px; border-radius: 11px; border: none;
          font-size: 14px; font-weight: 600; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: all 0.18s;
        }
        .nb-drawer-btn--primary {
          background: linear-gradient(135deg, ${PRIMARY}, #4a3bff); color: #fff;
        }
        .nb-drawer-btn--dashboard {
          background: linear-gradient(135deg, ${PRIMARY}, #4a3bff); color: #fff;
          box-shadow: 0 4px 14px rgba(21,0,252,0.25);
        }
        .nb-drawer-btn--outline { background: #fff; border: 2px solid ${PRIMARY}; color: ${PRIMARY}; }
        .nb-drawer-btn--ghost { background: #f8f8fc; border: 1.5px solid #e8edf5; color: #374151; }
        .nb-drawer-btn--danger { background: #fff1f2; border: 1.5px solid #fecaca; color: #dc2626; }

        .nb-drawer-user {
          display: flex; align-items: center; gap: 10px;
          padding: 10px 14px; background: #f8f9ff;
          border-radius: 12px; margin: 0 10px 4px;
        }
        .nb-drawer-user-info { min-width: 0; }
        .nb-drawer-user-name { font-size: 13.5px; font-weight: 700; color: #0f172a; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .nb-drawer-user-email { font-size: 11px; color: #9ca3af; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .nb-drawer-user-role {
          display: inline-block; margin-top: 3px;
          font-size: 9px; font-weight: 700; padding: 2px 7px;
          border-radius: 100px; background: ${PRIMARY_SOFT}; color: ${PRIMARY};
          text-transform: uppercase;
        }

        /* Privacy modal */
        .nb-privacy-overlay {
          position: fixed; inset: 0; background: rgba(15,23,42,0.5);
          z-index: 2000; display: flex; align-items: center; justify-content: center;
          padding: 20px; animation: nb-fadeIn 0.18s ease;
        }
        .nb-privacy-modal {
          background: #fff; border-radius: 20px; width: 100%; max-width: 480px;
          max-height: calc(100vh - 40px); overflow-y: auto;
          box-shadow: 0 24px 64px rgba(0,0,0,0.25);
          animation: nb-modalIn 0.22s cubic-bezier(.16,1,.3,1);
          font-family: 'DM Sans', sans-serif;
        }
        .nb-privacy-hdr {
          padding: 18px 24px; border-bottom: 1px solid #f3f4f6;
          display: flex; align-items: center; justify-content: space-between;
          position: sticky; top: 0; background: #fff;
        }
        .nb-privacy-title { font-weight: 700; font-size: 15px; color: #111827; display: flex; align-items: center; gap: 8px; }
        .nb-privacy-close { background: none; border: none; cursor: pointer; font-size: 20px; color: #9ca3af; border-radius: 8px; padding: 4px; transition: background 0.15s, color 0.15s; }
        .nb-privacy-close:hover { background: #f3f4f6; color: #374151; }
        .nb-privacy-done { display: flex; align-items: center; gap: 8px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 10px 14px; margin-bottom: 16px; font-size: 13px; font-weight: 600; color: #15803d; }
        .nb-privacy-row { border: 1px solid #f3f4f6; border-radius: 12px; padding: 14px 16px; margin-bottom: 10px; }
        .nb-privacy-ico { width: 34px; height: 34px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
        .nb-privacy-confirm { padding: 5px 12px; border-radius: 7px; border: none; color: #fff; font-size: 11px; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif; }
        .nb-privacy-cancel { padding: 5px 10px; border-radius: 7px; border: 1px solid #e5e7eb; background: #fff; font-size: 11px; cursor: pointer; color: #6b7280; font-family: 'DM Sans', sans-serif; }
        .nb-privacy-trigger { padding: 5px 12px; border-radius: 7px; border: 1px solid; font-size: 11px; font-weight: 600; cursor: pointer; font-family: 'DM Sans', sans-serif; background: none; }

        @keyframes nb-fadeIn { from { opacity:0; } to { opacity:1; } }
        @keyframes nb-modalIn { from { opacity:0; transform:scale(0.96) translateY(6px); } to { opacity:1; transform:scale(1) translateY(0); } }

        @media (max-width: 1024px) {
          .nb-links { display: none; }
          .nb-hamburger { display: flex; }
        }
        @media (max-width: 640px) {
          .nb-user-name { display: none; }
          .nb-btn-outline { padding: 9px 13px; }
          .nb-btn-primary { padding: 9px 13px; }
          .nb-btn-dashboard { padding: 9px 13px; font-size: 12px; }
        }
      `}</style>

      <nav className={`nb-root${scrolled ? " nb-scrolled" : ""}`}>
        <div className="nb-inner">

          {/* Logo */}
          <div className="nb-logo" onClick={() => navigate("/")}>
            <div className="nb-logo-icon"><RiLayoutGridFill /></div>
            <div>
              <div className="nb-logo-name">GalleryPro</div>
              <div className="nb-logo-sub">Showcasing Excellence</div>
            </div>
          </div>

          {/* Desktop nav links */}
          <ul className="nb-links">
            {NAV_LINKS.map(l => (
              <li key={l.path}>
                <button
                  className={`nb-link${isActive(l.path) ? " nb-active" : ""}`}
                  onClick={() => navigate(l.path)}
                >
                  {l.label}
                </button>
              </li>
            ))}
          </ul>

          <div className="nb-actions">
            {user ? (
              <>
                {canAccessDashboard && (
                  <button
                    className="nb-btn-dashboard"
                    onClick={() => navigate("/dashboard")}
                    title={`Go to Dashboard (${user.role})`}
                  >
                    <FaTachometerAlt style={{ fontSize: 12 }} />
                    Dashboard
                  </button>
                )}

                <div className="nb-user-menu-wrap" ref={userMenuRef}>
                  <button className="nb-user-btn" onClick={() => setUserMenuOpen(v => !v)}>
                    <div className="nb-avatar">
                      {user.avatar
                        ? <img src={user.avatar} alt={user.name} />
                        : userInitial}
                    </div>
                    <span className="nb-user-name">{user.name?.split(" ")[0]}</span>
                    <FaChevronDown className={`nb-chevron${userMenuOpen ? " open" : ""}`} />
                  </button>

                  {userMenuOpen && (
                    <div className="nb-user-menu">
                      <div className="nb-menu-header">
                        <div className="nb-menu-name">{user.name}</div>
                        <div className="nb-menu-email">{user.email}</div>
                        {user.role && (
                          <span className="nb-menu-role">{user.role.replace(/_/g, " ")}</span>
                        )}
                      </div>

                      {canAccessDashboard && (
                        <button className="nb-menu-item" onClick={() => { setUserMenuOpen(false); navigate("/dashboard"); }}>
                          <span className="nb-mi-icon" style={{ background: PRIMARY_SOFT, color: PRIMARY }}><FaTachometerAlt /></span>
                          Dashboard
                        </button>
                      )}

                      <button className="nb-menu-item" onClick={() => { setUserMenuOpen(false); navigate("/profile"); }}>
                        <span className="nb-mi-icon" style={{ background: "#eff6ff", color: "#2563eb" }}><FaUser /></span>
                        My Profile
                      </button>

                      <button className="nb-menu-item" onClick={() => { setUserMenuOpen(false); setShowInterests(true); }}>
                        <span className="nb-mi-icon" style={{ background: "#eef2ff", color: PRIMARY }}><FaCompass /></span>
                        Edit Interests
                      </button>

                      <button className="nb-menu-item" onClick={() => { setUserMenuOpen(false); setShowPrivacy(true); }}>
                        <span className="nb-mi-icon" style={{ background: "#f0fdf4", color: "#16a34a" }}><FaShieldAlt /></span>
                        Privacy &amp; Data
                      </button>

                      <div className="nb-menu-divider" />

                      <button className="nb-menu-item nb-menu-item--danger" onClick={handleLogout}>
                        <span className="nb-mi-icon" style={{ background: "#fff1f2", color: "#dc2626" }}><FaSignOutAlt /></span>
                        Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </>
            ) : (
              <>
                <button className="nb-btn nb-btn-outline" onClick={() => navigate("/login")}>
                  <FaSignInAlt style={{ fontSize: 12 }} /> Sign In
                </button>
                <button className="nb-btn nb-btn-primary" onClick={() => navigate("/contact")}>
                  Get In Touch
                </button>
              </>
            )}

            <button
              className="nb-hamburger"
              onClick={() => setMobileOpen(v => !v)}
              aria-label="Open menu"
            >
              <FaBars />
            </button>
          </div>
        </div>
      </nav>

      <div className={`nb-backdrop${mobileOpen ? " open" : ""}`} onClick={() => setMobileOpen(false)} />

      <div ref={drawerRef} className={`nb-drawer${mobileOpen ? " open" : ""}`}>
        <div className="nb-drawer-header">
          <div className="nb-logo" onClick={() => { navigate("/"); setMobileOpen(false); }}>
            <div className="nb-logo-icon" style={{ width: 32, height: 32, fontSize: 14 }}><RiLayoutGridFill /></div>
            <span className="nb-logo-name" style={{ fontSize: 16 }}>GalleryPro</span>
          </div>
          <button className="nb-drawer-close" onClick={() => setMobileOpen(false)}><FaTimes /></button>
        </div>

        {user && (
          <div className="nb-drawer-user">
            <div className="nb-avatar">
              {user.avatar ? <img src={user.avatar} alt={user.name} /> : userInitial}
            </div>
            <div className="nb-drawer-user-info">
              <div className="nb-drawer-user-name">{user.name}</div>
              <div className="nb-drawer-user-email">{user.email}</div>
              {user.role && (
                <span className="nb-drawer-user-role">{user.role.replace(/_/g, " ")}</span>
              )}
            </div>
          </div>
        )}

        <nav className="nb-drawer-nav">
          {NAV_LINKS.map(l => (
            <button
              key={l.path}
              className={`nb-drawer-link${isActive(l.path) ? " nb-active" : ""}`}
              onClick={() => navigate(l.path)}
            >
              <span className="nb-dl-icon">{l.icon}</span>
              {l.label}
            </button>
          ))}

          {user && (
            <>
              <div style={{ height: 1, background: "#f3f4f6", margin: "10px 4px" }} />
              <button className="nb-drawer-link" onClick={() => { setMobileOpen(false); setShowInterests(true); }}>
                <span className="nb-dl-icon"><FaCompass /></span>
                Edit Interests
              </button>
              <button className="nb-drawer-link" onClick={() => { setMobileOpen(false); setShowPrivacy(true); }}>
                <span className="nb-dl-icon"><FaShieldAlt /></span>
                Privacy &amp; Data
              </button>
            </>
          )}
        </nav>

        <div className="nb-drawer-footer">
          {user ? (
            <>
              {canAccessDashboard && (
                <button
                  className="nb-drawer-btn nb-drawer-btn--dashboard"
                  onClick={() => { setMobileOpen(false); navigate("/dashboard"); }}
                >
                  <FaTachometerAlt /> Dashboard
                </button>
              )}
              <button className="nb-drawer-btn nb-drawer-btn--danger" onClick={handleLogout}>
                <FaSignOutAlt /> Sign Out
              </button>
            </>
          ) : (
            <>
              <button className="nb-drawer-btn nb-drawer-btn--outline" onClick={() => navigate("/login")}>
                <FaSignInAlt /> Sign In
              </button>
              <button className="nb-drawer-btn nb-drawer-btn--primary" onClick={() => navigate("/contact")}>
                Get In Touch
              </button>
            </>
          )}
        </div>
      </div>

      {showPrivacy && (
        <PrivacyDataModal
          token={token}
          onClose={() => setShowPrivacy(false)}
          onLogout={logout}
        />
      )}

      {showInterests && (
        <OnboardingModal forceOpen onClose={() => setShowInterests(false)} />
      )}
    </>
  );
}