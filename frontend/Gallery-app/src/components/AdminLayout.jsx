
import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AdminSidebar from "./AdminSidebar";
import RoleBadge from "./RoleBadge";
import { FaBars } from "react-icons/fa";

const PRIMARY      = "#1500fc";
const PRIMARY_GLOW = "rgba(21,0,252,0.10)";
const SIDEBAR_W     = 232;
const SIDEBAR_W_COL = 64;

export default function AdminLayout({ children, topbarTitle, topbarIcon, topbarRight }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [collapsed, setCollapsed] = useState(() => {
    try { return localStorage.getItem("adm_sidebar_collapsed") === "true"; } catch { return false; }
  });

  const [mobileOpen, setMobileOpen] = useState(false);

  function toggleCollapse() {
    setCollapsed(v => {
      const next = !v;
      try { localStorage.setItem("adm_sidebar_collapsed", String(next)); } catch {}
      return next;
    });
  }

  async function handleLogout() { await logout(); navigate("/login"); }

  useEffect(() => { setMobileOpen(false); }, []);

  return (
    <div style={{
      display: "flex",
      minHeight: "100vh",
      background: "#f4f4ff",
      fontFamily: "'DM Sans', -apple-system, sans-serif",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        button { font-family: inherit; }
        input:focus, select:focus, textarea:focus {
          border-color: ${PRIMARY} !important;
          box-shadow: 0 0 0 3px ${PRIMARY_GLOW} !important;
          outline: none;
        }

        @keyframes spin      { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes fadeInUp  { from{opacity:0;transform:translateY(8px)} to{opacity:1;transform:translateY(0)} }
        @keyframes slideInLeft { from{transform:translateX(-100%)} to{transform:translateX(0)} }
        @keyframes backdropIn  { from{opacity:0} to{opacity:1} }

        .adm-layout-sidebar-desktop {
          display: flex;
          flex-shrink: 0;
          transition: width 0.28s cubic-bezier(0.4,0,0.2,1);
        }

        .adm-layout-hamburger {
          display: none !important;
          align-items: center;
          justify-content: center;
        }

        .adm-mobile-sidebar {
          position: fixed;
          top: 0; left: 0; bottom: 0;
          width: 260px;
          background: #fff;
          z-index: 1100;
          transform: translateX(-100%);
          transition: transform 0.28s cubic-bezier(0.4,0,0.2,1);
          box-shadow: 4px 0 32px rgba(21,0,252,0.14);
        }
        .adm-mobile-sidebar.open {
          transform: translateX(0);
          animation: slideInLeft 0.28s cubic-bezier(0.4,0,0.2,1);
        }

        .adm-backdrop {
          position: fixed; inset: 0;
          background: rgba(21,0,252,0.18);
          backdrop-filter: blur(2px);
          z-index: 1050;
          display: none;
          opacity: 0;
          transition: opacity 0.25s;
        }
        .adm-backdrop.open {
          display: block;
          opacity: 1;
          animation: backdropIn 0.25s ease;
        }

        .adm-topbar {
          height: 58px;
          background: #fff;
          border-bottom: 1px solid #ebe8ff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 24px;
          flex-shrink: 0;
          transition: box-shadow 0.2s;
          position: sticky;
          top: 0;
          z-index: 5;
        }
        .adm-topbar:hover {
          box-shadow: 0 2px 12px rgba(21,0,252,0.06);
        }

        .adm-page-body {
          flex: 1;
          overflow-y: auto;
          padding: 26px 30px;
          animation: fadeInUp 0.3s ease;
        }

        .adm-footer {
          padding: 10px 30px;
          border-top: 1px solid #ebe8ff;
          display: flex;
          align-items: center;
          justify-content: space-between;
          font-size: 11px;
          color: #9ca3af;
          background: #fff;
          flex-wrap: wrap;
          gap: 8px;
        }

        .adm-topbar-divider {
          width: 1px;
          height: 20px;
          background: #e0dcff;
          margin: 0 2px;
        }

        @media (max-width: 900px) {
          .adm-layout-sidebar-desktop { display: none !important; }
          .adm-layout-hamburger { display: flex !important; }
        }
        @media (max-width: 640px) {
          .adm-topbar     { padding: 0 14px !important; }
          .adm-page-body  { padding: 14px !important; }
          .adm-footer     { padding: 10px 14px !important; }
        }
        @media (max-width: 480px) {
          .adm-page-body  { padding: 10px !important; }
        }

        /* ── Scrollbars ── */
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 2px; }

        /* ── Reduced motion ── */
        @media (prefers-reduced-motion: reduce) {
          *, *::before, *::after {
            animation-duration: 0.01ms !important;
            transition-duration: 0.01ms !important;
          }
        }
      `}</style>

      <div
        className={`adm-backdrop${mobileOpen ? " open" : ""}`}
        onClick={() => setMobileOpen(false)}
      />

      <div className={`adm-mobile-sidebar${mobileOpen ? " open" : ""}`}>
        <AdminSidebar
          user={user}
          logout={handleLogout}
          collapsed={false}
          onToggle={() => setMobileOpen(false)}
        />
      </div>

      <div
        className="adm-layout-sidebar-desktop"
        style={{ width: collapsed ? SIDEBAR_W_COL : SIDEBAR_W }}
      >
        <AdminSidebar
          user={user}
          logout={handleLogout}
          collapsed={collapsed}
          onToggle={toggleCollapse}
        />
      </div>

      <div style={{
        flex: 1,
        display: "flex",
        flexDirection: "column",
        minWidth: 0,
        transition: "all 0.28s cubic-bezier(0.4,0,0.2,1)",
      }}>

        <div className="adm-topbar">
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <button
              className="adm-layout-hamburger"
              onClick={() => setMobileOpen(true)}
              style={{
                background: "none", border: "none", cursor: "pointer",
                color: "#374151", fontSize: 17, padding: "6px 8px",
                borderRadius: 8, transition: "color 0.15s, background 0.15s",
              }}
              onMouseEnter={e => { e.currentTarget.style.color = PRIMARY; e.currentTarget.style.background = PRIMARY_GLOW; }}
              onMouseLeave={e => { e.currentTarget.style.color = "#374151"; e.currentTarget.style.background = "none"; }}
              aria-label="Open menu"
            >
              <FaBars />
            </button>

            {topbarIcon && (
              <>
                <div className="adm-topbar-divider" style={{ display: topbarTitle ? "block" : "none" }} />
                <span style={{ fontSize: 14, color: PRIMARY, display: "flex", alignItems: "center" }}>
                  {topbarIcon}
                </span>
              </>
            )}
            {topbarTitle && (
              <span style={{ fontWeight: 700, fontSize: 14, color: "#111827", letterSpacing: "-0.01em" }}>
                {topbarTitle}
              </span>
            )}
          </div>

          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            {topbarRight}
            <RoleBadge role={user?.role} />
          </div>
        </div>

        <div className="adm-page-body">
          {children}
        </div>

        <div className="adm-footer">
          <span>© {new Date().getFullYear()} GalleryPro. All rights reserved.</span>
          <span>Version 2.0.0</span>
        </div>
      </div>
    </div>
  );
}