
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { FaLock, FaSignInAlt, FaUserTie, FaShieldAlt } from "react-icons/fa";

const GATE_COPY = {
  MEMBERS_ONLY: {
    icon: <FaLock />,
    title: "Members Only Content",
    desc: "This content is available to registered members. Sign in or create an account to continue.",
    cta: "Sign In to View",
    color: "#2563eb",
    bg: "#dbeafe",
  },
  EMPLOYEES_ONLY: {
    icon: <FaUserTie />,
    title: "Employee Content",
    desc: "This content is restricted to company employees. Please sign in with your company email.",
    cta: "Sign In with Company Email",
    color: "#7c3aed",
    bg: "#ede9fe",
  },
  ADMINS_ONLY: {
    icon: <FaShieldAlt />,
    title: "Admin Only Content",
    desc: "This content is restricted to administrators.",
    cta: "Sign In as Admin",
    color: "#ca8a04",
    bg: "#fef9c3",
  },
};

export default function RestrictedContent({ requiredRole = "MEMBERS_ONLY", children }) {
  const { user, isAdmin, isSuperAdmin, isEmployeeOrAbove } = useAuth();
  const navigate = useNavigate();

  function hasAccess() {
    if (requiredRole === "PUBLIC") return true;
    if (!user) return false;
    if (requiredRole === "MEMBERS_ONLY") return true;
    if (requiredRole === "EMPLOYEES_ONLY") return isEmployeeOrAbove();
    if (requiredRole === "ADMINS_ONLY") return isAdmin() || isSuperAdmin();
    return false;
  }

  if (hasAccess()) return children;

  const gate = GATE_COPY[requiredRole] || GATE_COPY.MEMBERS_ONLY;

  return (
    <div style={{
      display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center",
      padding: "48px 24px", textAlign: "center",
      background: "linear-gradient(135deg, #f8faff 0%, #eff6ff 100%)",
      borderRadius: 18, border: "1px solid #e8edf5", margin: "24px 0",
    }}>
      <div style={{
        width: 64, height: 64, borderRadius: "50%",
        background: gate.bg, color: gate.color,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 26, marginBottom: 18,
        boxShadow: `0 4px 20px ${gate.bg}`,
      }}>
        {gate.icon}
      </div>

      <div style={{ fontSize: 11, fontWeight: 700, color: gate.color, textTransform: "uppercase", letterSpacing: "0.1em", marginBottom: 8 }}>
        🔒 Restricted Access
      </div>

      <h3 style={{ fontSize: 20, fontWeight: 700, color: "#111827", marginBottom: 10, fontFamily: "'Bricolage Grotesque', sans-serif" }}>
        {gate.title}
      </h3>

      <p style={{ fontSize: 14, color: "#6b7280", maxWidth: 380, lineHeight: 1.6, marginBottom: 24 }}>
        {gate.desc}
      </p>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", justifyContent: "center" }}>
        <button
          onClick={() => navigate("/login")}
          style={{
            display: "inline-flex", alignItems: "center", gap: 7,
            padding: "11px 22px", background: gate.color, color: "#fff",
            border: "none", borderRadius: 10, fontSize: 14, fontWeight: 600,
            cursor: "pointer", fontFamily: "inherit",
            transition: "all 0.18s",
          }}
          onMouseEnter={e => { e.currentTarget.style.opacity = "0.88"; e.currentTarget.style.transform = "translateY(-1px)"; }}
          onMouseLeave={e => { e.currentTarget.style.opacity = "1"; e.currentTarget.style.transform = "translateY(0)"; }}
        >
          <FaSignInAlt /> {gate.cta}
        </button>

        {!user && (
          <button
            onClick={() => navigate("/")}
            style={{
              display: "inline-flex", alignItems: "center", gap: 7,
              padding: "11px 22px", background: "#fff", color: "#374151",
              border: "1.5px solid #e5e7eb", borderRadius: 10, fontSize: 14, fontWeight: 600,
              cursor: "pointer", fontFamily: "inherit",
            }}
          >
            Browse Public Content
          </button>
        )}
      </div>
    </div>
  );
}