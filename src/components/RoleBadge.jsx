import { FaCrown, FaShieldAlt, FaUserTie, FaUser, FaGlobe } from "react-icons/fa";

const ROLE_CONFIG = {
  SUPER_ADMIN:     { label: "Super Admin",    bg: "#ede9fe", color: "#7c3aed", Icon: FaCrown },
  ADMIN:           { label: "Admin",          bg: "#dbeafe", color: "#2563eb", Icon: FaShieldAlt },
  EMPLOYEE_USER:   { label: "Employee",       bg: "#dcfce7", color: "#16a34a", Icon: FaUserTie },
  REGISTERED_USER: { label: "Member",         bg: "#f3f4f6", color: "#374151", Icon: FaUser },
  PUBLIC_VISITOR:  { label: "Visitor",        bg: "#f1f5f9", color: "#64748b", Icon: FaGlobe },
};

export default function RoleBadge({ role, showIcon = true }) {
  const config = ROLE_CONFIG[role] || ROLE_CONFIG.PUBLIC_VISITOR;
  const { Icon } = config;
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 5, padding: "3px 10px", borderRadius: 100, fontSize: 11, fontWeight: 700, background: config.bg, color: config.color, whiteSpace: "nowrap" }}>
      {showIcon && <Icon style={{ fontSize: 10 }} />}
      {config.label}
    </span>
  );
}