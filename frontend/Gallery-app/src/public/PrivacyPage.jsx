import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch, assetUrl } from "../utils/api";
import {
  FaShieldAlt, FaEraser, FaTrash, FaUserSlash, FaCheck,
  FaTimes, FaEye, FaEyeSlash, FaLock, FaHistory, FaHeart,
  FaBookmark, FaStar, FaArrowLeft, FaImage, FaFilePdf,
  FaVideo, FaLink, FaExternalLinkAlt, FaInfoCircle,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY    = "#1500fc";
const P10        = "rgba(21,0,252,0.08)";
const P20        = "rgba(21,0,252,0.16)";
const SURFACE    = "#f8f9ff";
const BORDER     = "#e8eaf2";
const TEXT_MAIN  = "#0f172a";
const TEXT_SUB   = "#64748b";
const TEXT_MUTED = "#94a3b8";

const CT_META = {
  IMAGE:         { bg: "#eff6ff", color: "#2563eb", Icon: FaImage },
  PDF:           { bg: "#fff1f2", color: "#e11d48", Icon: FaFilePdf },
  VIDEO:         { bg: "#f5f3ff", color: "#7c3aed", Icon: FaVideo },
  EXTERNAL_LINK: { bg: "#f0fdf4", color: "#16a34a", Icon: FaLink },
};

function Spinner({ size = 18, color = PRIMARY }) {
  return (
    <AiOutlineLoading3Quarters
      style={{ fontSize: size, color, animation: "pp-spin 0.8s linear infinite", flexShrink: 0 }}
    />
  );
}

function Toast({ message, type = "success", onDone }) {
  useEffect(() => {
    const t = setTimeout(onDone, 3200);
    return () => clearTimeout(t);
  }, [onDone]);

  const colors = {
    success: { bg: "#f0fdf4", border: "#bbf7d0", color: "#15803d", icon: <FaCheck /> },
    error:   { bg: "#fff1f2", border: "#fecaca", color: "#dc2626", icon: <FaTimes /> },
  };
  const c = colors[type] || colors.success;

  return (
    <div style={{
      position: "fixed", bottom: 24, left: "50%", transform: "translateX(-50%)",
      zIndex: 4000, display: "flex", alignItems: "center", gap: 10,
      background: c.bg, border: `1px solid ${c.border}`, color: c.color,
      borderRadius: 12, padding: "12px 20px",
      boxShadow: "0 8px 32px rgba(0,0,0,0.14)",
      fontSize: 13.5, fontWeight: 600, whiteSpace: "nowrap",
      animation: "pp-fadeUp 0.22s cubic-bezier(.4,0,.2,1)",
    }}>
      {c.icon} {message}
    </div>
  );
}

function ConfirmDialog({ title, description, confirmLabel, confirmColor = "#dc2626", onConfirm, onCancel, busy }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.6)",
      zIndex: 3500, display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20, backdropFilter: "blur(4px)",
    }}>
      <div style={{
        background: "#fff", borderRadius: 20, width: "100%", maxWidth: 420,
        boxShadow: "0 24px 64px rgba(0,0,0,0.2)", overflow: "hidden",
        animation: "pp-fadeUp 0.2s cubic-bezier(.4,0,.2,1)",
      }}>
        <div style={{ padding: "22px 24px 0" }}>
          <div style={{
            width: 48, height: 48, borderRadius: 14,
            background: `${confirmColor}15`, color: confirmColor,
            display: "flex", alignItems: "center", justifyContent: "center",
            fontSize: 20, marginBottom: 14,
          }}>
            <FaShieldAlt />
          </div>
          <h3 style={{ fontSize: 17, fontWeight: 700, color: TEXT_MAIN, margin: "0 0 8px" }}>{title}</h3>
          <p style={{ fontSize: 13.5, color: TEXT_SUB, lineHeight: 1.6, margin: "0 0 24px" }}>{description}</p>
        </div>
        <div style={{
          padding: "16px 24px 22px",
          display: "flex", gap: 10, justifyContent: "flex-end",
        }}>
          <button onClick={onCancel} disabled={busy} style={{
            padding: "10px 20px", borderRadius: 10,
            border: `1.5px solid ${BORDER}`, background: "#fff",
            color: TEXT_SUB, fontSize: 13.5, fontWeight: 600,
            cursor: "pointer", transition: "all 0.15s",
          }}>
            Cancel
          </button>
          <button onClick={onConfirm} disabled={busy} style={{
            padding: "10px 20px", borderRadius: 10, border: "none",
            background: confirmColor, color: "#fff",
            fontSize: 13.5, fontWeight: 700, cursor: "pointer",
            opacity: busy ? 0.65 : 1, transition: "all 0.15s",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            {busy ? <Spinner size={14} color="#fff" /> : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

function Section({ title, subtitle, icon, children, accent = PRIMARY }) {
  return (
    <div style={{
      background: "#fff", border: `1px solid ${BORDER}`,
      borderRadius: 20, overflow: "hidden", marginBottom: 24,
    }}>
      <div style={{
        padding: "18px 22px", background: SURFACE,
        borderBottom: `1px solid ${BORDER}`,
        display: "flex", alignItems: "flex-start", gap: 12,
      }}>
        <div style={{
          width: 40, height: 40, borderRadius: 11, flexShrink: 0,
          background: `${accent}15`, color: accent,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
        }}>
          {icon}
        </div>
        <div>
          <h2 style={{ fontSize: 15, fontWeight: 700, color: TEXT_MAIN, margin: 0 }}>{title}</h2>
          {subtitle && <p style={{ fontSize: 12.5, color: TEXT_SUB, margin: "3px 0 0", lineHeight: 1.5 }}>{subtitle}</p>}
        </div>
      </div>
      <div style={{ padding: "20px 22px" }}>{children}</div>
    </div>
  );
}

function ActionRow({ icon, iconBg, iconColor, label, description, buttonLabel, buttonColor, buttonBg, onClick, danger }) {
  return (
    <div style={{
      display: "flex", alignItems: "center", gap: 14,
      padding: "14px 0",
      borderBottom: `1px solid ${SURFACE}`,
    }}>
      <div style={{
        width: 42, height: 42, borderRadius: 11, flexShrink: 0,
        background: iconBg, color: iconColor,
        display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
      }}>
        {icon}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13.5, fontWeight: 700, color: TEXT_MAIN }}>{label}</div>
        <div style={{ fontSize: 12, color: TEXT_SUB, marginTop: 2, lineHeight: 1.5 }}>{description}</div>
      </div>
      <button onClick={onClick} style={{
        padding: "8px 16px", borderRadius: 9, border: "none",
        background: buttonBg || (danger ? "#fff1f2" : SURFACE),
        color: buttonColor || (danger ? "#dc2626" : TEXT_SUB),
        fontSize: 12.5, fontWeight: 600, cursor: "pointer",
        flexShrink: 0, transition: "all 0.15s",
        fontFamily: "'DM Sans', sans-serif",
      }}>
        {buttonLabel}
      </button>
    </div>
  );
}

function RecentlyViewedManager({ token }) {
  const navigate = useNavigate();
  const [items,   setItems]   = useState([]);
  const [loading, setLoading] = useState(true);
  const [removing, setRemoving] = useState(null);

  useEffect(() => {
    if (!token) return;
    setLoading(true);
    apiFetch("/api/engagement/recently-viewed?limit=50", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(d => setItems(d.contents || []))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, [token]);

  async function removeItem(e, contentId) {
    e.stopPropagation(); 
    setRemoving(contentId);
    setItems(prev => prev.filter(i => i.id !== contentId));
    try {
      await apiFetch(`/api/engagement/history/${contentId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
     
    }
    setRemoving(null);
  }

  async function clearAll() {
    setItems([]);
    try {
      await apiFetch("/api/engagement/history", {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {}
  }

  function openItem(item) {
    if (item.externalUrl) {
      window.open(item.externalUrl, "_blank", "noopener,noreferrer");
    } else if (item.fileUrl) {
      navigate(`/gallery/${item.id}`);
    } else {
      navigate(`/gallery/${item.id}`);
    }
  }

  if (loading) return (
    <div style={{ display: "flex", justifyContent: "center", padding: "32px 0" }}>
      <Spinner size={24} />
    </div>
  );

  if (items.length === 0) return (
    <div style={{ textAlign: "center", padding: "32px 0" }}>
      <FaHistory style={{ fontSize: 36, color: "#e2e8f0", display: "block", margin: "0 auto 12px" }} />
      <p style={{ fontWeight: 700, color: TEXT_MAIN, fontSize: 14, marginBottom: 4 }}>No browsing history</p>
      <p style={{ fontSize: 12.5, color: TEXT_MUTED }}>Items you view in the gallery will appear here.</p>
    </div>
  );

  return (
    <div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 16 }}>
        <span style={{ fontSize: 12.5, color: TEXT_MUTED, fontWeight: 500 }}>
          {items.length} item{items.length !== 1 ? "s" : ""} in history
        </span>
        <button onClick={clearAll} style={{
          display: "flex", alignItems: "center", gap: 5,
          padding: "6px 12px", borderRadius: 8,
          background: "#fff1f2", border: "1px solid #fecaca",
          color: "#dc2626", fontSize: 12, fontWeight: 600,
          cursor: "pointer", fontFamily: "'DM Sans', sans-serif",
          transition: "all 0.15s",
        }}>
          <FaEraser style={{ fontSize: 10 }} /> Clear all
        </button>
      </div>

      <div style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fill, minmax(min(100%, 160px), 1fr))",
        gap: 12,
      }}>
        {items.map(item => {
          const ct = CT_META[item.contentType] || CT_META.IMAGE;
          const { Icon } = ct;
          const thumbSrc = assetUrl(item.thumbnailUrl);

          return (
            <div
              key={item.id}
              onClick={() => openItem(item)}
              style={{
                borderRadius: 14, border: `1px solid ${BORDER}`,
                overflow: "hidden", cursor: "pointer",
                transition: "transform 0.2s, box-shadow 0.2s, border-color 0.2s",
                background: "#fff", position: "relative",
              }}
              onMouseEnter={e => {
                e.currentTarget.style.transform = "translateY(-3px)";
                e.currentTarget.style.boxShadow = "0 10px 28px rgba(21,0,252,0.12)";
                e.currentTarget.style.borderColor = "#c7d2fe";
              }}
              onMouseLeave={e => {
                e.currentTarget.style.transform = "";
                e.currentTarget.style.boxShadow = "";
                e.currentTarget.style.borderColor = BORDER;
              }}
            >
              <div style={{
                height: 96, background: ct.bg,
                display: "flex", alignItems: "center", justifyContent: "center",
                overflow: "hidden", position: "relative",
              }}>
                {thumbSrc
                  ? <img src={thumbSrc} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover", transition: "transform 0.3s" }} />
                  : <Icon style={{ fontSize: 30, color: ct.color, opacity: 0.4 }} />}

                <button
                  onClick={(e) => removeItem(e, item.id)}
                  title="Remove from history"
                  style={{
                    position: "absolute", top: 6, right: 6,
                    width: 26, height: 26, 
                    background: "rgba(0,0,0,0.5)", border: "none",
                    color: "#fff", fontSize: 10, cursor: "pointer",
                    display: "flex", alignItems: "center", justifyContent: "center",
                    transition: "background 0.15s, transform 0.15s",
                    opacity: removing === item.id ? 0.5 : 1,
                    backdropFilter: "blur(4px)",
                  }}
                  onMouseEnter={e => {
                    e.currentTarget.style.background = "rgba(220,38,38,0.85)";
                    e.currentTarget.style.transform = "scale(1.1)";
                  }}
                  onMouseLeave={e => {
                    e.currentTarget.style.background = "rgba(0,0,0,0.5)";
                    e.currentTarget.style.transform = "";
                  }}
                >
                  {removing === item.id ? <Spinner size={9} color="#fff" /> : <FaTimes />}
                </button>

                <span style={{
                  position: "absolute", bottom: 5, left: 5,
                  fontSize: 9, fontWeight: 700, padding: "2px 6px",
                  borderRadius: 4, background: ct.bg, color: ct.color,
                  backdropFilter: "blur(4px)", border: `1px solid ${ct.color}20`,
                }}>
                  {item.contentType?.replace("_", " ")}
                </span>
              </div>

              <div style={{ padding: "9px 11px" }}>
                <div style={{
                  fontSize: 11.5, fontWeight: 700, color: TEXT_MAIN,
                  overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
                  marginBottom: 3,
                }}>
                  {item.title}
                </div>
                <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between" }}>
                  <div style={{ fontSize: 10, color: TEXT_MUTED }}>
                    {item.viewedAt
                      ? new Date(item.viewedAt).toLocaleDateString(undefined, { month: "short", day: "numeric" })
                      : ""}
                  </div>
                  <FaExternalLinkAlt style={{ fontSize: 8, color: TEXT_MUTED, opacity: 0.5 }} />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

export default function PrivacyPage() {
  const navigate = useNavigate();
  const { user, token, logout } = useAuth();

  const [toast,       setToast]       = useState(null);  
  const [confirm,     setConfirm]     = useState(null);   
  const [busy,        setBusy]        = useState(false);
  const [stats,       setStats]       = useState(null);   
  const [statsLoading, setStatsLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    apiFetch("/api/engagement/stats", { headers: { Authorization: `Bearer ${token}` } })
      .then(d => setStats(d))
      .catch(() => {})
      .finally(() => setStatsLoading(false));
  }, [token]);

  function showToast(message, type = "success") {
    setToast({ message, type });
  }

  async function doAction(endpoint, method = "DELETE") {
    setBusy(true);
    try {
      await apiFetch(`/api/engagement/${endpoint}`, {
        method,
        headers: { Authorization: `Bearer ${token}` },
      });
      setConfirm(null);
      showToast(confirm?.successMsg || "Done");
      if (endpoint === "delete-account") {
        setTimeout(() => { logout(); navigate("/"); }, 1600);
      }
    } catch (e) {
      showToast(e.message || "Something went wrong", "error");
    }
    setBusy(false);
  }

  if (!user) {
    return (
      <div style={{
        minHeight: "60vh", display: "flex", flexDirection: "column",
        alignItems: "center", justifyContent: "center",
        padding: "40px 20px", textAlign: "center",
      }}>
        <FaLock style={{ fontSize: 48, color: "#c7d2fe", marginBottom: 16 }} />
        <h2 style={{ fontSize: 20, fontWeight: 700, color: TEXT_MAIN, marginBottom: 8 }}>Sign in required</h2>
        <p style={{ fontSize: 14, color: TEXT_SUB, marginBottom: 24 }}>
          You need to be signed in to manage your privacy settings.
        </p>
        <button
          onClick={() => navigate("/login")}
          style={{
            padding: "11px 24px", borderRadius: 11, border: "none",
            background: `linear-gradient(135deg, ${PRIMARY}, #4a3bff)`,
            color: "#fff", fontSize: 14, fontWeight: 700, cursor: "pointer",
          }}
        >
          Sign In
        </button>
      </div>
    );
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;600;700&display=swap');
        @keyframes pp-spin    { to { transform: rotate(360deg); } }
        @keyframes pp-fadeUp  { from { opacity:0; transform:translateY(12px); } to { opacity:1; transform:none; } }

        .pp-stat-card {
          flex: 1; min-width: 0; background: ${SURFACE};
          border: 1px solid ${BORDER}; border-radius: 14px;
          padding: 16px 18px; text-align: center;
        }

        @media (max-width: 640px) {
          .pp-page { padding: 20px 14px !important; }
          .pp-hero { flex-direction: column !important; gap: 12px !important; }
          .pp-stats { flex-direction: column !important; }
        }
      `}</style>

      {toast && (
        <Toast
          message={toast.message}
          type={toast.type}
          onDone={() => setToast(null)}
        />
      )}

      {confirm && (
        <ConfirmDialog
          title={confirm.title}
          description={confirm.description}
          confirmLabel={confirm.confirmLabel}
          confirmColor={confirm.confirmColor}
          busy={busy}
          onConfirm={() => doAction(confirm.endpoint)}
          onCancel={() => setConfirm(null)}
        />
      )}

      <div className="pp-page" style={{
        padding: "clamp(24px,4vw,52px) clamp(16px,4vw,48px)",
        maxWidth: 860, margin: "0 auto",
        fontFamily: "'DM Sans', sans-serif",
      }}>

        <div className="pp-hero" style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", gap: 16, marginBottom: 32, flexWrap: "wrap" }}>
          <div>
            <button
              onClick={() => navigate(-1)}
              style={{
                display: "inline-flex", alignItems: "center", gap: 6,
                background: "none", border: "none", color: TEXT_MUTED,
                fontSize: 13, fontWeight: 600, cursor: "pointer",
                marginBottom: 14, padding: 0, fontFamily: "inherit",
                transition: "color 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.color = PRIMARY}
              onMouseLeave={e => e.currentTarget.style.color = TEXT_MUTED}
            >
              <FaArrowLeft style={{ fontSize: 11 }} /> Back
            </button>
            <div style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 6 }}>
              <div style={{
                width: 48, height: 48, borderRadius: 14,
                background: `linear-gradient(135deg, ${PRIMARY}, #4a3bff)`,
                color: "#fff", display: "flex", alignItems: "center",
                justifyContent: "center", fontSize: 20, flexShrink: 0,
                boxShadow: `0 6px 20px ${P20}`,
              }}>
                <FaShieldAlt />
              </div>
              <div>
                <h1 style={{
                  fontFamily: "'Bricolage Grotesque', sans-serif",
                  fontSize: "clamp(22px,4vw,32px)", fontWeight: 800,
                  color: TEXT_MAIN, margin: 0, letterSpacing: "-0.02em",
                }}>
                  Privacy & Data
                </h1>
                <p style={{ fontSize: 13.5, color: TEXT_SUB, margin: "3px 0 0" }}>
                  Control what you share and how your data is used
                </p>
              </div>
            </div>
          </div>

          <div style={{
            display: "flex", alignItems: "center", gap: 12,
            padding: "12px 16px", background: "#fff",
            border: `1px solid ${BORDER}`, borderRadius: 14,
            flexShrink: 0,
          }}>
            <div style={{
              width: 40, height: 40, borderRadius: 11, flexShrink: 0,
              background: `linear-gradient(135deg, ${PRIMARY}, #4a3bff)`,
              color: "#fff", display: "flex", alignItems: "center",
              justifyContent: "center", fontSize: 16, fontWeight: 700,
              overflow: "hidden",
            }}>
              {user.avatar ? <img src={user.avatar} alt={user.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} /> : (user.name?.[0] || "U").toUpperCase()}
            </div>
            <div>
              <div style={{ fontSize: 13.5, fontWeight: 700, color: TEXT_MAIN }}>{user.name}</div>
              <div style={{ fontSize: 11.5, color: TEXT_MUTED }}>{user.email}</div>
            </div>
          </div>
        </div>

        <div className="pp-stats" style={{ display: "flex", gap: 12, marginBottom: 24 }}>
          {[
            { label: "Total Views",     icon: <FaEye />,      color: "#2563eb", bg: "#eff6ff", value: statsLoading ? null : (stats?.viewCount ?? "—") },
            { label: "Liked Items",     icon: <FaHeart />,    color: "#e11d48", bg: "#fff1f2", value: statsLoading ? null : (stats?.likeCount ?? "—") },
            { label: "Favourites",      icon: <FaBookmark />, color: "#f59e0b", bg: "#fffbeb", value: statsLoading ? null : (stats?.favoriteCount ?? "—") },
            { label: "Items Rated",     icon: <FaStar />,     color: "#7c3aed", bg: "#f5f3ff", value: statsLoading ? null : (stats?.ratingCount ?? "—") },
          ].map(s => (
            <div key={s.label} className="pp-stat-card">
              <div style={{
                width: 36, height: 36, borderRadius: 10, margin: "0 auto 10px",
                background: s.bg, color: s.color,
                display: "flex", alignItems: "center", justifyContent: "center", fontSize: 15,
              }}>
                {s.icon}
              </div>
              <div style={{ fontSize: 20, fontWeight: 800, color: TEXT_MAIN }}>
                {statsLoading ? <Spinner size={16} /> : s.value}
              </div>
              <div style={{ fontSize: 11, color: TEXT_MUTED, marginTop: 3 }}>{s.label}</div>
            </div>
          ))}
        </div>

        <Section
          title="Data Controls"
          subtitle="Manage the data GalleryPro stores about you"
          icon={<FaShieldAlt />}
          accent="#7c3aed"
        >
          <div>
            <ActionRow
              icon={<FaEraser />}
              iconBg="#eff6ff" iconColor="#2563eb"
              label="Clear browsing history"
              description="Remove all items from your recently-viewed history. This won't delete your likes or favourites."
              buttonLabel="Clear history"
              onClick={() => setConfirm({
                title: "Clear browsing history?",
                description: "This will permanently remove all items from your recently-viewed list. Your likes and favourites will not be affected.",
                confirmLabel: "Clear history",
                confirmColor: "#2563eb",
                endpoint: "history",
                successMsg: "Browsing history cleared",
              })}
            />
            <ActionRow
              icon={<FaTrash />}
              iconBg="#f5f3ff" iconColor="#7c3aed"
              label="Clear all interactions"
              description="Delete every like, rating, and favourite you have made across all content."
              buttonLabel="Clear interactions"
              onClick={() => setConfirm({
                title: "Clear all interactions?",
                description: "This will permanently delete all your likes, ratings, and favourites. This action cannot be undone.",
                confirmLabel: "Clear all",
                confirmColor: "#7c3aed",
                endpoint: "interactions",
                successMsg: "All interactions cleared",
              })}
            />
            <ActionRow
              icon={<FaEyeSlash />}
              iconBg="#fffbeb" iconColor="#b45309"
              label="Forget me"
              description="Wipe all personal activity data while keeping your account active. Your account login will remain."
              buttonLabel="Forget me"
              onClick={() => setConfirm({
                title: "Forget your data?",
                description: "This will erase all your activity data — history, likes, ratings, and favourites — while keeping your account. You can continue using GalleryPro afterwards.",
                confirmLabel: "Yes, forget me",
                confirmColor: "#b45309",
                endpoint: "forget-me",
                successMsg: "Your data has been wiped",
              })}
            />
            <ActionRow
              icon={<FaUserSlash />}
              iconBg="#fff1f2" iconColor="#dc2626"
              label="Delete account"
              description="Permanently delete your account and all associated data. This cannot be undone."
              buttonLabel="Delete account"
              buttonBg="#fff1f2"
              buttonColor="#dc2626"
              danger
              onClick={() => setConfirm({
                title: "Delete your account?",
                description: "This will permanently and irreversibly delete your account and every piece of data associated with it. You will be signed out immediately.",
                confirmLabel: "Delete my account",
                confirmColor: "#dc2626",
                endpoint: "delete-account",
                successMsg: "Account deleted — goodbye!",
              })}
            />
          </div>

          <div style={{
            display: "flex", gap: 10, alignItems: "flex-start",
            padding: "12px 14px", background: "#f8f9ff",
            border: `1px solid #e8eaf2`, borderRadius: 10, marginTop: 8,
          }}>
            <FaInfoCircle style={{ color: TEXT_MUTED, fontSize: 13, marginTop: 1, flexShrink: 0 }} />
            <p style={{ fontSize: 12, color: TEXT_SUB, margin: 0, lineHeight: 1.6 }}>
              All data deletions are permanent and cannot be reversed. If you have concerns, contact us before proceeding.
            </p>
          </div>
        </Section>

        <Section
          title="Recently Viewed"
          subtitle="Items you've viewed in the gallery. Click any item to open it, or remove individual items."
          icon={<FaHistory />}
          accent="#0369a1"
        >
          <RecentlyViewedManager token={token} />
        </Section>

      </div>
    </>
  );
}