import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import {
  FaEnvelope, FaPlus, FaTrash, FaPaperPlane, FaRedo,
  FaChevronLeft, FaChevronRight, FaTimes,
  FaCheckCircle, FaClock, FaExclamationCircle, FaInbox,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY   = "#1500fc";
const SECONDARY = "#6a00ff";

const STATUS_META = {
  PENDING:  { label: "Pending",  color: "#f59e0b", bg: "#fffbeb", icon: <FaClock /> },
  SENT:     { label: "Sent",     color: "#3b82f6", bg: "#eff6ff", icon: <FaEnvelope /> },
  ACCEPTED: { label: "Accepted", color: "#16a34a", bg: "#dcfce7", icon: <FaCheckCircle /> },
  FAILED:   { label: "Failed",   color: "#dc2626", bg: "#fef2f2", icon: <FaExclamationCircle /> },
};

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleDateString("en-US", {
    month: "short", day: "numeric", year: "numeric",
  });
}

function StatusBadge({ status }) {
  const meta = STATUS_META[status] || STATUS_META.PENDING;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 10, fontWeight: 700, padding: "3px 9px",
      borderRadius: 100, background: meta.bg, color: meta.color,
    }}>
      {meta.icon} {meta.label}
    </span>
  );
}

export default function AdminInvitationsPage() {
  const { token } = useAuth();

  const [invitations,  setInvitations]  = useState([]);
  const [pagination,   setPagination]   = useState({ page: 1, pages: 1, total: 0 });
  const [loading,      setLoading]      = useState(true);
  const [statusFilter, setStatusFilter] = useState("");
  const [page,         setPage]         = useState(1);

  const [email,       setEmail]       = useState("");
  const [name,        setName]        = useState("");
  const [message,     setMessage]     = useState("");
  const [sending,     setSending]     = useState(false);
  const [formError,   setFormError]   = useState("");
  const [formSuccess, setFormSuccess] = useState("");

  const [resending,    setResending]    = useState(null);
  const [deleting,     setDeleting]     = useState(null);
  const [globalError,  setGlobalError]  = useState("");

  const hdrs = useCallback(() => ({
    Authorization:  `Bearer ${token}`,
    "Content-Type": "application/json",
  }), [token]);

  const fetchInvitations = useCallback(async () => {
    setLoading(true);
    setGlobalError("");
    const params = new URLSearchParams({ page, limit: 20 });
    if (statusFilter) params.set("status", statusFilter);
    try {
      const res  = await fetch(`/api/invitations?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to load invitations.");
      setInvitations(Array.isArray(data.invitations) ? data.invitations : []);
      setPagination(data.pagination || { page: 1, pages: 1, total: 0 });
    } catch (e) {
      setInvitations([]);
      setGlobalError(e.message || "Failed to load invitations.");
    }
    setLoading(false);
  }, [token, page, statusFilter]);

  useEffect(() => { fetchInvitations(); }, [fetchInvitations]);

  async function handleSend() {
    if (!email.trim()) { setFormError("Email is required."); return; }
    setSending(true);
    setFormError(""); setFormSuccess("");
    try {
      const res  = await fetch("/api/invitations", {
        method:  "POST",
        headers: hdrs(),
        body:    JSON.stringify({
          email:         email.trim(),
          name:          name.trim(),
          customMessage: message.trim(),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Failed to send");
      setFormSuccess(
        `Invitation ${data.invitation?.status === "SENT" ? "sent" : "created"} for ${email}!`
      );
      setEmail(""); setName(""); setMessage("");
      fetchInvitations();
    } catch (e) {
      setFormError(e.message);
    }
    setSending(false);
  }

  async function handleResend(id) {
    setResending(id); setGlobalError("");
    try {
      const res  = await fetch(`/api/invitations/${id}/resend`, {
        method: "POST", headers: hdrs(),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Resend failed");
      fetchInvitations();
    } catch (e) {
      setGlobalError(e.message);
    }
    setResending(null);
  }

  async function handleDelete(id) {
    if (!confirm("Delete this invitation?")) return;
    setDeleting(id); setGlobalError("");
    try {
      const res = await fetch(`/api/invitations/${id}`, {
        method: "DELETE", headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Delete failed");
      setInvitations(prev => (Array.isArray(prev) ? prev.filter(i => i.id !== id) : []));
    } catch (e) {
      setGlobalError(e.message);
    }
    setDeleting(null);
  }

  const safeInvitations = Array.isArray(invitations) ? invitations : [];

  return (
    <AdminLayout
      topbarTitle="Invitations"
      topbarIcon={<FaEnvelope />}
      topbarRight={
        <span style={{ fontSize: 11, color: "#9ca3af" }}>
          {pagination.total} total
        </span>
      }
    >
      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .spin { animation: spin 1s linear infinite; }
        * { box-sizing: border-box; }

        .inv-input {
          width: 100%; padding: 10px 14px;
          border: 1.5px solid #e2e8f0; border-radius: 10px;
          font-size: 13.5px; font-family: 'DM Sans', sans-serif;
          outline: none; margin-bottom: 10px;
          transition: border-color 0.2s;
          background: #fff; color: #0f172a;
        }
        .inv-input:focus { border-color: ${PRIMARY}; }

        .inv-send-btn {
          padding: 11px 22px; border: none; border-radius: 10px;
          background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY});
          color: #fff; font-size: 13.5px; font-weight: 700;
          cursor: pointer; font-family: inherit;
          display: inline-flex; align-items: center; gap: 8px;
          box-shadow: 0 4px 14px rgba(21,0,252,0.25);
          transition: all 0.2s;
        }
        .inv-send-btn:hover:not(:disabled) { transform: translateY(-1px); box-shadow: 0 8px 20px rgba(21,0,252,0.35); }
        .inv-send-btn:disabled { opacity: 0.65; cursor: not-allowed; }

        .inv-row-btn {
          background: none; border: none; cursor: pointer;
          padding: 5px 9px; border-radius: 7px;
          font-size: 12px; font-family: inherit; font-weight: 600;
          display: inline-flex; align-items: center; gap: 5px;
          transition: background 0.15s, color 0.15s;
        }
        .inv-row-btn:disabled { opacity: 0.5; cursor: not-allowed; }
        .inv-row-btn.resend { color: #2563eb; }
        .inv-row-btn.resend:hover:not(:disabled) { background: #eff6ff; }
        .inv-row-btn.del    { color: #dc2626; }
        .inv-row-btn.del:hover:not(:disabled)    { background: #fef2f2; }

        .inv-tr:hover td { background: #fafafe; }

        @media (max-width: 640px) {
          .inv-grid { grid-template-columns: 1fr !important; }
          .inv-filters { flex-direction: column !important; }
        }
      `}</style>

      <div style={{ marginBottom: 24 }}>
        <h1 style={{
          fontSize: 20, fontWeight: 700, color: "#111827", margin: "0 0 4px",
          fontFamily: "'Bricolage Grotesque', sans-serif",
        }}>
          Invitations
        </h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: 0 }}>
          Send and manage email invitations to prospective users.
        </p>
      </div>

      {globalError && (
        <div style={{
          background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c",
          borderRadius: 10, padding: "10px 14px", fontSize: 12.5, marginBottom: 20,
          display: "flex", alignItems: "center", justifyContent: "space-between", gap: 10,
        }}>
          <span>{globalError}</span>
          <button
            onClick={() => setGlobalError("")}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#b91c1c", padding: 0 }}
          >
            <FaTimes style={{ fontSize: 11 }} />
          </button>
        </div>
      )}

      {/* ── Send form ── */}
      <div style={{
        background: "#fff", border: "1px solid #ece8ff", borderRadius: 18,
        padding: 24, marginBottom: 24,
        boxShadow: "0 4px 20px rgba(21,0,252,0.06)",
      }}>
        <div style={{
          fontSize: 14, fontWeight: 700, color: "#0f172a",
          marginBottom: 18, display: "flex", alignItems: "center", gap: 8,
        }}>
          <div style={{
            width: 30, height: 30, borderRadius: 8,
            background: "#eceeff", color: PRIMARY,
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
          }}>
            <FaPlus />
          </div>
          Send New Invitation
        </div>

        {formSuccess && (
          <div style={{
            background: "#f0fdf4", border: "1px solid #bbf7d0", color: "#15803d",
            borderRadius: 10, padding: "10px 14px", fontSize: 12.5, marginBottom: 14,
          }}>
            ✓ {formSuccess}
          </div>
        )}
        {formError && (
          <div style={{
            background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c",
            borderRadius: 10, padding: "10px 14px", fontSize: 12.5, marginBottom: 14,
          }}>
            {formError}
          </div>
        )}

        <div className="inv-grid" style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 14px" }}>
          <input
            className="inv-input"
            type="email"
            placeholder="Email address *"
            value={email}
            onChange={e => setEmail(e.target.value)}
            onKeyDown={e => e.key === "Enter" && handleSend()}
          />
          <input
            className="inv-input"
            placeholder="Name (optional)"
            value={name}
            onChange={e => setName(e.target.value)}
          />
        </div>

        <textarea
          className="inv-input"
          placeholder="Custom message (optional) — included in the invitation email"
          rows={3}
          value={message}
          onChange={e => setMessage(e.target.value)}
          style={{ resize: "vertical" }}
        />

        <button
          className="inv-send-btn"
          onClick={handleSend}
          disabled={sending || !email.trim()}
        >
          {sending
            ? <AiOutlineLoading3Quarters className="spin" style={{ fontSize: 14 }} />
            : <FaPaperPlane style={{ fontSize: 12 }} />}
          {sending ? "Sending…" : "Send Invitation"}
        </button>
      </div>

      <div style={{
        background: "#fff", border: "1px solid #ece8ff", borderRadius: 18,
        boxShadow: "0 4px 20px rgba(21,0,252,0.06)", overflow: "hidden",
      }}>

        <div style={{
          padding: "16px 22px", borderBottom: "1px solid #f1f5f9",
          display: "flex", alignItems: "center",
          justifyContent: "space-between", flexWrap: "wrap", gap: 10,
        }}>
          <div style={{
            fontSize: 14, fontWeight: 700, color: "#0f172a",
            display: "flex", alignItems: "center", gap: 8,
          }}>
            <div style={{
              width: 30, height: 30, borderRadius: 8,
              background: "#eceeff", color: PRIMARY,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13,
            }}>
              <FaEnvelope />
            </div>
            All Invitations
            <span style={{
              fontSize: 11, fontWeight: 700, padding: "2px 8px",
              borderRadius: 100, background: "#eceeff", color: PRIMARY,
            }}>
              {pagination.total}
            </span>
          </div>

          {/* Status filter */}
          <div className="inv-filters" style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <select
              value={statusFilter}
              onChange={e => { setStatusFilter(e.target.value); setPage(1); }}
              style={{
                padding: "7px 12px", borderRadius: 9,
                border: "1.5px solid #e2e8f0", fontSize: 12,
                fontFamily: "inherit", background: "#fff", color: "#374151",
                outline: "none", cursor: "pointer",
              }}
            >
              <option value="">All Statuses</option>
              {Object.entries(STATUS_META).map(([k, v]) => (
                <option key={k} value={k}>{v.label}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Status summary chips */}
        <div style={{
          padding: "12px 22px", borderBottom: "1px solid #f8fafc",
          display: "flex", gap: 8, flexWrap: "wrap",
        }}>
          {Object.entries(STATUS_META).map(([k, v]) => {
            const count = safeInvitations.filter(i => i.status === k).length;
            return (
              <button
                key={k}
                onClick={() => { setStatusFilter(statusFilter === k ? "" : k); setPage(1); }}
                style={{
                  display: "inline-flex", alignItems: "center", gap: 5,
                  padding: "4px 10px", borderRadius: 100,
                  border: `1.5px solid ${statusFilter === k ? v.color : "#e2e8f0"}`,
                  background: statusFilter === k ? v.bg : "#fafafa",
                  color: statusFilter === k ? v.color : "#64748b",
                  fontSize: 11, fontWeight: 600, cursor: "pointer",
                  fontFamily: "inherit", transition: "all 0.15s",
                }}
              >
                {v.icon}
                {v.label}
                <span style={{
                  fontSize: 10, fontWeight: 700,
                  background: statusFilter === k ? v.color + "22" : "#e2e8f0",
                  color: statusFilter === k ? v.color : "#9ca3af",
                  padding: "1px 5px", borderRadius: 100,
                }}>
                  {count}
                </span>
              </button>
            );
          })}
        </div>

        {/* Table */}
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 56 }}>
            <AiOutlineLoading3Quarters
              className="spin"
              style={{ fontSize: 28, color: PRIMARY }}
            />
          </div>
        ) : safeInvitations.length === 0 ? (
          <div style={{
            textAlign: "center", padding: "48px 32px", color: "#94a3b8",
          }}>
            <div style={{
              width: 56, height: 56, borderRadius: 16,
              background: "#eceeff", color: PRIMARY,
              display: "flex", alignItems: "center", justifyContent: "center",
              fontSize: 22, margin: "0 auto 14px",
            }}>
              <FaInbox />
            </div>
            <p style={{ fontWeight: 700, fontSize: 14, color: "#374151", margin: "0 0 4px" }}>
              No invitations found
            </p>
            <p style={{ fontSize: 12.5, margin: 0 }}>
              {statusFilter
                ? "No invitations with this status."
                : "Use the form above to send your first invitation."}
            </p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#fafafe", borderBottom: "1px solid #f1f5f9" }}>
                  {["Email", "Name", "Status", "Sent", "Accepted", "Invited By", ""].map(h => (
                    <th key={h} style={{
                      padding: "9px 14px", textAlign: "left",
                      fontWeight: 700, color: "#9ca3af",
                      fontSize: 10, textTransform: "uppercase",
                      letterSpacing: "0.06em", whiteSpace: "nowrap",
                    }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {safeInvitations.map(inv => (
                  <tr
                    key={inv.id}
                    className="inv-tr"
                    style={{ borderBottom: "1px solid #f8fafc" }}
                  >
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontWeight: 600, color: "#0f172a", fontSize: 13 }}>
                        {inv.email}
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px", color: "#64748b", fontSize: 12.5 }}>
                      {inv.name || "—"}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <StatusBadge status={inv.status} />
                    </td>
                    <td style={{ padding: "12px 14px", color: "#94a3b8", fontSize: 12, whiteSpace: "nowrap" }}>
                      {formatDate(inv.sentAt)}
                    </td>
                    <td style={{ padding: "12px 14px", color: "#94a3b8", fontSize: 12, whiteSpace: "nowrap" }}>
                      {formatDate(inv.acceptedAt)}
                    </td>
                    <td style={{ padding: "12px 14px", color: "#64748b", fontSize: 12 }}>
                      {inv.invitedBy?.name || "—"}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        {inv.status !== "ACCEPTED" && (
                          <button
                            className="inv-row-btn resend"
                            onClick={() => handleResend(inv.id)}
                            disabled={resending === inv.id}
                            title="Resend invitation"
                          >
                            {resending === inv.id
                              ? <AiOutlineLoading3Quarters className="spin" style={{ fontSize: 11 }} />
                              : <FaRedo style={{ fontSize: 10 }} />}
                            Resend
                          </button>
                        )}
                        <button
                          className="inv-row-btn del"
                          onClick={() => handleDelete(inv.id)}
                          disabled={deleting === inv.id}
                          title="Delete invitation"
                        >
                          {deleting === inv.id
                            ? <AiOutlineLoading3Quarters className="spin" style={{ fontSize: 11 }} />
                            : <FaTrash style={{ fontSize: 10 }} />}
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        {pagination.pages > 1 && (
          <div style={{
            padding: "14px 22px", borderTop: "1px solid #f1f5f9",
            display: "flex", justifyContent: "center",
            alignItems: "center", gap: 12,
          }}>
            <button
              disabled={page <= 1}
              onClick={() => setPage(p => p - 1)}
              style={{
                width: 32, height: 32, borderRadius: 8,
                border: "1.5px solid #e2e8f0", background: "#fff",
                cursor: page <= 1 ? "not-allowed" : "pointer",
                opacity: page <= 1 ? 0.4 : 1,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: PRIMARY, transition: "all 0.15s",
              }}
            >
              <FaChevronLeft style={{ fontSize: 10 }} />
            </button>
            <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>
              Page {page} of {pagination.pages}
            </span>
            <button
              disabled={page >= pagination.pages}
              onClick={() => setPage(p => p + 1)}
              style={{
                width: 32, height: 32, borderRadius: 8,
                border: "1.5px solid #e2e8f0", background: "#fff",
                cursor: page >= pagination.pages ? "not-allowed" : "pointer",
                opacity: page >= pagination.pages ? 0.4 : 1,
                display: "flex", alignItems: "center", justifyContent: "center",
                color: PRIMARY, transition: "all 0.15s",
              }}
            >
              <FaChevronRight style={{ fontSize: 10 }} />
            </button>
          </div>
        )}
      </div>
    </AdminLayout>
  );
}