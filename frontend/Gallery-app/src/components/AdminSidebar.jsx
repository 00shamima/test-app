import { useState } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import {
  FaLayerGroup, FaUsers, FaGlobe, FaAngleRight,
  FaSignOutAlt, FaChevronLeft, FaChevronRight, FaBoxOpen,
  FaInbox, FaEnvelope, FaQuoteLeft, FaChartBar,
} from "react-icons/fa";
import { MdDashboard, MdPhotoLibrary, MdBarChart, MdEmail } from "react-icons/md";
import { RiLayoutGridFill } from "react-icons/ri";

const PRIMARY       = "#1500fc";
const PRIMARY_SOFT  = "#eceeff";
const PRIMARY_GLOW  = "rgba(21,0,252,0.18)";
const SIDEBAR_W     = 232;
const SIDEBAR_W_COL = 64;

const NAV_SECTIONS = [
  {
    label: "Content",
    items: [
      { icon: FaLayerGroup,   label: "Services",        path: "/admin/services"    },
      { icon: FaBoxOpen,      label: "Products",        path: "/admin/products"    },
      { icon: MdPhotoLibrary, label: "Gallery Content", path: "/admin/gallery"     },
    ],
  },
  {
    label: "Insights",
    items: [
      { icon: MdBarChart, label: "Search Analytics",  path: "/admin/analytics"      },
      { icon: FaChartBar, label: "Engagement",        path: "/admin/engagement"     },
      { icon: MdEmail,    label: "Email Campaigns",   path: "/admin/email-campaigns" },
    ],
  },
  {
    label: "Social Proof",
    items: [
      { icon: FaQuoteLeft, label: "Testimonials", path: "/admin/testimonials" },
      { icon: FaChartBar,  label: "Surveys",      path: "/admin/surveys"      },
    ],
  },
  {
    label: "Access",
    items: [
      { icon: FaUsers,    label: "Users",       path: "/admin/users"        },
      { icon: FaInbox,    label: "Inquiries",   path: "/admin/inquiries"    },
      { icon: FaEnvelope, label: "Invitations", path: "/admin/invitations"  },
    ],
  },
];

function initials(name = "") {
  return name.split(" ").map(w => w[0]).join("").slice(0, 2).toUpperCase();
}

function avatarColor(name = "") {
  const palette = [
    { bg: "#eceeff", color: PRIMARY },
    { bg: "#dcfce7", color: "#16a34a" },
    { bg: "#ede9fe", color: "#7c3aed" },
    { bg: "#fef9c3", color: "#ca8a04" },
    { bg: "#fee2e2", color: "#dc2626" },
  ];
  return palette[(name.charCodeAt(0) || 0) % palette.length];
}

export function Avatar({ name = "", size = 32, src }) {
  const { bg, color } = avatarColor(name);
  if (src) return (
    <img src={src} alt={name}
      style={{ width: size, height: size, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
  );
  return (
    <div style={{
      width: size, height: size, borderRadius: "50%", background: bg, color,
      display: "flex", alignItems: "center", justifyContent: "center",
      fontSize: size * 0.36, fontWeight: 700, flexShrink: 0, letterSpacing: "0.02em",
    }}>
      {initials(name)}
    </div>
  );
}

function Tip({ label, children }) {
  const [show, setShow] = useState(false);
  return (
    <div
      style={{ position: "relative" }}
      onMouseEnter={() => setShow(true)}
      onMouseLeave={() => setShow(false)}
    >
      {children}
      {show && (
        <div style={{
          position: "absolute", left: "calc(100% + 10px)", top: "50%",
          transform: "translateY(-50%)",
          background: "#1e1e2e", color: "#fff",
          fontSize: 11, fontWeight: 600, whiteSpace: "nowrap",
          padding: "5px 10px", borderRadius: 7,
          boxShadow: "0 4px 16px rgba(0,0,0,0.25)",
          pointerEvents: "none", zIndex: 9999,
          animation: "tipFade 0.12s ease",
        }}>
          {label}
          <div style={{
            position: "absolute", right: "100%", top: "50%",
            transform: "translateY(-50%)",
            borderWidth: "5px 5px 5px 0", borderStyle: "solid",
            borderColor: "transparent #1e1e2e transparent transparent",
          }} />
        </div>
      )}
    </div>
  );
}

export default function AdminSidebar({ user, logout, collapsed, onToggle }) {
  const navigate = useNavigate();
  const location = useLocation();
  const col      = collapsed;

  return (
    <>
      <style>{`
        @keyframes tipFade {
          from { opacity:0; transform:translateY(-50%) translateX(-4px); }
          to   { opacity:1; transform:translateY(-50%) translateX(0); }
        }
        @keyframes sidebarReveal {
          from { opacity:0; transform:translateX(-8px); }
          to   { opacity:1; transform:translateX(0); }
        }

        .adm-nav-btn {
          width: 100%; display: flex; align-items: center; border: none;
          cursor: pointer; font-family: 'DM Sans', inherit;
          transition: background 0.18s, color 0.18s, transform 0.15s, box-shadow 0.18s;
          text-align: left; position: relative;
        }
        .adm-nav-btn.expanded {
          gap: 10px; padding: 9px 13px; border-radius: 10px;
          font-size: 13px; margin-bottom: 2px;
        }
        .adm-nav-btn.collapsed-mode {
          gap: 0; padding: 10px; border-radius: 10px;
          font-size: 16px; justify-content: center; margin-bottom: 3px;
        }
        .adm-nav-btn.active {
          background: ${PRIMARY_SOFT}; color: ${PRIMARY}; font-weight: 600;
        }
        .adm-nav-btn.active.expanded {
          box-shadow: inset 3px 0 0 ${PRIMARY};
        }
        .adm-nav-btn.inactive {
          background: transparent; color: #6b7280; font-weight: 400;
        }
        .adm-nav-btn.inactive:hover {
          background: #f4f4ff; color: #374151;
        }

        .adm-site-btn {
          width: 100%; display: flex; align-items: center;
          border: 1.5px solid #c7d2fe;
          background: linear-gradient(135deg, #f0f4ff, #eceeff);
          cursor: pointer; color: ${PRIMARY}; font-weight: 600;
          font-family: 'DM Sans', inherit; transition: all 0.2s;
        }
        .adm-site-btn.expanded {
          gap: 9px; padding: 8px 12px; border-radius: 10px;
          font-size: 13px; justify-content: flex-start;
        }
        .adm-site-btn.collapsed-mode {
          padding: 9px; border-radius: 10px; font-size: 15px; justify-content: center;
        }
        .adm-site-btn:hover {
          background: linear-gradient(135deg, ${PRIMARY_SOFT}, #ddd5ff);
          transform: translateY(-1px);
          box-shadow: 0 4px 14px ${PRIMARY_GLOW};
        }

        .adm-logout-btn {
          background: none; border: none; cursor: pointer; color: #9ca3af;
          padding: 6px; border-radius: 7px; font-size: 14px;
          transition: color 0.18s, background 0.18s, transform 0.15s; flex-shrink: 0;
        }
        .adm-logout-btn:hover {
          color: #ef4444; background: #fee2e2; transform: scale(1.15);
        }

        .adm-logo-icon {
          width: 36px; height: 36px; background: ${PRIMARY}; border-radius: 10px;
          display: flex; align-items: center; justify-content: center; flex-shrink: 0;
          transition: transform 0.2s, box-shadow 0.2s;
          box-shadow: 0 2px 8px ${PRIMARY_GLOW};
        }
        .adm-logo-icon:hover {
          transform: rotate(-5deg) scale(1.08);
          box-shadow: 0 6px 20px ${PRIMARY_GLOW};
        }

        .adm-toggle-btn {
          width: 26px; height: 26px; border-radius: 50%; background: #fff;
          border: 1.5px solid #e0e0f8; color: ${PRIMARY}; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          font-size: 11px; transition: all 0.2s; flex-shrink: 0;
          box-shadow: 0 2px 8px rgba(21,0,252,0.12);
        }
        .adm-toggle-btn:hover {
          background: ${PRIMARY}; color: #fff;
          box-shadow: 0 4px 14px ${PRIMARY_GLOW}; transform: scale(1.1);
        }

        .adm-active-dot {
          width: 5px; height: 5px; border-radius: 50%;
          background: ${PRIMARY}; flex-shrink: 0;
        }

        .adm-badge-new {
          display: inline-block;
          background: #dc2626;
          color: #fff;
          font-size: 8px;
          fontWeight: 700;
          padding: 2px 5px;
          borderRadius: 3px;
          marginLeft: 4px;
        }

        @media (prefers-reduced-motion: reduce) {
          .adm-nav-btn, .adm-site-btn, .adm-logout-btn,
          .adm-logo-icon, .adm-toggle-btn {
            transition: none !important; animation: none !important;
          }
        }
      `}</style>

      <div style={{
        width: col ? SIDEBAR_W_COL : SIDEBAR_W,
        flexShrink: 0, background: "#fff",
        display: "flex", flexDirection: "column",
        height: "100vh", position: "sticky", top: 0,
        borderRight: "1px solid #ebe8ff", zIndex: 10,
        overflowY: "auto", overflowX: "hidden",
        transition: "width 0.28s cubic-bezier(0.4,0,0.2,1)",
      }}>

        <div style={{
          padding: col ? "14px 0" : "14px 16px",
          borderBottom: "1px solid #ebe8ff",
          display: "flex", alignItems: "center",
          justifyContent: col ? "center" : "space-between",
          gap: 10, flexShrink: 0, minHeight: 58,
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10, overflow: "hidden" }}>
            <div className="adm-logo-icon">
              <RiLayoutGridFill style={{ color: "#fff", fontSize: 18 }} />
            </div>
            {!col && (
              <div style={{ animation: "sidebarReveal 0.2s ease", overflow: "hidden" }}>
                <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", whiteSpace: "nowrap" }}>
                  GalleryPro
                </div>
                <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 1 }}>Admin Panel</div>
              </div>
            )}
          </div>
          {!col && (
            <button className="adm-toggle-btn" onClick={onToggle} title="Collapse sidebar" aria-label="Collapse sidebar">
              <FaChevronLeft />
            </button>
          )}
        </div>

        <div style={{
          flex: 1, overflowY: "auto", overflowX: "hidden",
          padding: col ? "10px 6px" : "10px 0",
        }}>

          <div style={{ padding: col ? 0 : "0 10px", marginBottom: 8 }}>
            {col ? (
              <Tip label="View Public Site">
                <button className="adm-site-btn collapsed-mode" onClick={() => navigate("/")}>
                  <FaGlobe style={{ fontSize: 15 }} />
                </button>
              </Tip>
            ) : (
              <button className="adm-site-btn expanded" onClick={() => navigate("/")}>
                <FaGlobe style={{ fontSize: 13 }} />
                <span style={{ flex: 1 }}>View Public Site</span>
                <FaAngleRight style={{ fontSize: 10, opacity: 0.5 }} />
              </button>
            )}
          </div>

          <div style={{ padding: col ? 0 : "0 10px", marginBottom: 4 }}>
            {col ? (
              <Tip label="Dashboard">
                <button
                  className={`adm-nav-btn collapsed-mode ${location.pathname === "/dashboard" ? "active" : "inactive"}`}
                  onClick={() => navigate("/dashboard")}
                >
                  <MdDashboard style={{ fontSize: 18 }} />
                </button>
              </Tip>
            ) : (
              <button
                className={`adm-nav-btn expanded ${location.pathname === "/dashboard" ? "active" : "inactive"}`}
                onClick={() => navigate("/dashboard")}
              >
                <MdDashboard style={{ fontSize: 15, flexShrink: 0 }} />
                <span style={{ flex: 1 }}>Dashboard</span>
                {location.pathname === "/dashboard" && <div className="adm-active-dot" />}
              </button>
            )}
          </div>

          {NAV_SECTIONS.map(section => (
            <div key={section.label} style={{ marginBottom: 4 }}>
              {!col && (
                <div style={{
                  fontSize: 10, fontWeight: 700, color: "#b0a8f8",
                  letterSpacing: "0.09em", padding: "8px 22px 4px",
                  textTransform: "uppercase", whiteSpace: "nowrap",
                  animation: "sidebarReveal 0.18s ease",
                }}>
                  {section.label}
                </div>
              )}
              {col && (
                <div style={{ width: "100%", height: 1, background: "#f0eeff", margin: "6px 0" }} />
              )}

              <div style={{ padding: col ? 0 : "0 10px" }}>
                {section.items.map(item => {
                  const isActive =
                    location.pathname === item.path ||
                    location.pathname.startsWith(item.path + "/");
                  const Icon = item.icon;

                  return col ? (
                    <Tip key={item.label} label={item.label}>
                      <button
                        className={`adm-nav-btn collapsed-mode ${isActive ? "active" : "inactive"}`}
                        onClick={() => navigate(item.path)}
                      >
                        <Icon style={{ fontSize: 17 }} />
                      </button>
                    </Tip>
                  ) : (
                    <button
                      key={item.label}
                      className={`adm-nav-btn expanded ${isActive ? "active" : "inactive"}`}
                      onClick={() => navigate(item.path)}
                    >
                      <Icon style={{ fontSize: 14, flexShrink: 0 }} />
                      <span style={{ flex: 1 }}>{item.label}</span>
                      {isActive && <div className="adm-active-dot" />}
                    </button>
                  );
                })}
              </div>
            </div>
          ))}
        </div>

        <div style={{
          padding: col ? "12px 6px" : "12px 12px",
          borderTop: "1px solid #ebe8ff",
          display: "flex", alignItems: "center",
          gap: col ? 0 : 9, flexShrink: 0,
          background: "#fafafe",
          justifyContent: col ? "center" : "flex-start",
          flexDirection: col ? "column" : "row",
          transition: "padding 0.28s",
        }}>
          <Avatar name={user?.name || "Admin"} size={32} src={user?.avatar} />
          {!col && (
            <>
              <div style={{ flex: 1, minWidth: 0, animation: "sidebarReveal 0.2s ease" }}>
                <div style={{
                  fontSize: 12, fontWeight: 600, color: "#111827",
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                }}>
                  {user?.name || "Admin"}
                </div>
                <div style={{ fontSize: 10, color: "#9ca3af" }}>
                  {user?.role?.replace(/_/g, " ")}
                </div>
              </div>
              <button className="adm-logout-btn" onClick={logout} title="Sign out">
                <FaSignOutAlt />
              </button>
            </>
          )}
          {col && (
            <Tip label="Sign out">
              <button className="adm-logout-btn" onClick={logout} style={{ marginTop: 6 }}>
                <FaSignOutAlt />
              </button>
            </Tip>
          )}
        </div>

        {col && (
          <div style={{
            padding: "8px 6px", borderTop: "1px solid #ebe8ff",
            display: "flex", justifyContent: "center", background: "#fafafe",
          }}>
            <Tip label="Expand sidebar">
              <button className="adm-toggle-btn" onClick={onToggle} aria-label="Expand sidebar">
                <FaChevronRight />
              </button>
            </Tip>
          </div>
        )}
      </div>
    </>
  );
}