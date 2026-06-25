import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import {
  FaSearch, FaUserGraduate, FaBriefcase, FaEnvelope, FaPhone,
  FaChevronLeft, FaChevronRight, FaTimes, FaExternalLinkAlt,
  FaInbox, FaCheckCircle, FaClock, FaArchive,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY = "#1500fc";

const STATUS_META = {
  NEW:       { label: "New",       color: "#2563eb", bg: "#dbeafe", icon: <FaInbox /> },
  REVIEWED:  { label: "Reviewed",  color: "#ca8a04", bg: "#fef9c3", icon: <FaClock /> },
  CONTACTED: { label: "Contacted", color: "#16a34a", bg: "#dcfce7", icon: <FaCheckCircle /> },
  CLOSED:    { label: "Closed",    color: "#6b7280", bg: "#f3f4f6", icon: <FaArchive /> },
};
const STATUS_ORDER = ["NEW", "REVIEWED", "CONTACTED", "CLOSED"];

const TYPE_META = {
  INTERNSHIP: { label: "Internship", color: "#7c3aed", bg: "#ede9fe", icon: <FaUserGraduate /> },
  SERVICE:    { label: "Service",    color: "#1500fc", bg: "#eceeff", icon: <FaBriefcase /> },
  GENERAL:    { label: "General",    color: "#6b7280", bg: "#f3f4f6", icon: <FaEnvelope /> },
};

function formatDate(iso) {
  if (!iso) return "—";
  return new Date(iso).toLocaleString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "numeric", minute: "2-digit" });
}

function StatBox({ label, value, color = PRIMARY, bg = "#eceeff", icon }) {
  return (
    <div style={{
      background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12,
      padding: "16px 18px", display: "flex", alignItems: "center", gap: 12,
    }}>
      <div style={{ width: 40, height: 40, borderRadius: 10, background: bg, color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, flexShrink: 0 }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 22, fontWeight: 700, color: "#111827", lineHeight: 1 }}>{value?.toLocaleString() ?? 0}</div>
        <div style={{ fontSize: 11, color: "#6b7280", marginTop: 3 }}>{label}</div>
      </div>
    </div>
  );
}

function DetailDrawer({ inquiry, onClose, onUpdate }) {
  const [status, setStatus] = useState(inquiry.status);
  const [notes, setNotes]   = useState(inquiry.adminNotes || "");
  const [saving, setSaving] = useState(false);

  async function handleSave() {
    setSaving(true);
    await onUpdate(inquiry.id, { status, adminNotes: notes });
    setSaving(false);
  }

  const type = TYPE_META[inquiry.type] || TYPE_META.GENERAL;

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)", zIndex: 1000, display: "flex", justifyContent: "flex-end" }} onClick={onClose}>
      <div style={{ width: "100%", maxWidth: 480, background: "#fff", height: "100%", boxShadow: "-8px 0 40px rgba(0,0,0,0.15)", display: "flex", flexDirection: "column" }} onClick={e => e.stopPropagation()}>
        <div style={{ padding: "16px 22px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <span style={{ display: "inline-flex", alignItems: "center", gap: 6, fontSize: 11, fontWeight: 700, padding: "3px 10px", borderRadius: 100, background: type.bg, color: type.color }}>
            {type.icon} {type.label}
          </span>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#9ca3af" }}><FaTimes /></button>
        </div>

        <div style={{ padding: "20px 22px", overflowY: "auto", flex: 1 }}>
          <h3 style={{ fontSize: 18, fontWeight: 700, color: "#111827", margin: "0 0 4px" }}>{inquiry.name}</h3>
          <div style={{ display: "flex", flexDirection: "column", gap: 4, marginBottom: 18 }}>
            <a href={`mailto:${inquiry.email}`} style={{ fontSize: 13, color: PRIMARY, display: "flex", alignItems: "center", gap: 6 }}>
              <FaEnvelope style={{ fontSize: 11 }} /> {inquiry.email}
            </a>
            {inquiry.phone && (
              <a href={`tel:${inquiry.phone}`} style={{ fontSize: 13, color: "#374151", display: "flex", alignItems: "center", gap: 6 }}>
                <FaPhone style={{ fontSize: 11 }} /> {inquiry.phone}
              </a>
            )}
          </div>

          {inquiry.type === "INTERNSHIP" && (
            <div style={{ background: "#f9fafb", borderRadius: 10, padding: "12px 14px", marginBottom: 16, fontSize: 12 }}>
              {inquiry.education && <div style={{ marginBottom: 6 }}><strong>Education:</strong> {inquiry.education}</div>}
              {inquiry.resumeUrl && (
                <a href={inquiry.resumeUrl} target="_blank" rel="noopener noreferrer" style={{ color: PRIMARY, display: "inline-flex", alignItems: "center", gap: 5 }}>
                  View Resume <FaExternalLinkAlt style={{ fontSize: 9 }} />
                </a>
              )}
            </div>
          )}

          {(inquiry.type === "SERVICE" || inquiry.service) && (
            <div style={{ background: "#f9fafb", borderRadius: 10, padding: "12px 14px", marginBottom: 16, fontSize: 12 }}>
              {inquiry.service && (
                <div style={{ marginBottom: 6 }}>
                  <strong>Service:</strong> {inquiry.service.icon} {inquiry.service.name}
                  <span style={{ color: "#9ca3af", marginLeft: 6 }}>({inquiry.service.slug})</span>
                </div>
              )}
              {inquiry.budgetRange && <div><strong>Budget:</strong> {inquiry.budgetRange}</div>}
            </div>
          )}

          {inquiry.message && (
            <div style={{ marginBottom: 18 }}>
              <div style={{ fontSize: 11, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", marginBottom: 6 }}>Message</div>
              <p style={{ fontSize: 13, color: "#374151", lineHeight: 1.6, whiteSpace: "pre-wrap" }}>{inquiry.message}</p>
            </div>
          )}

          <div style={{ fontSize: 11, color: "#9ca3af", marginBottom: 20 }}>Submitted {formatDate(inquiry.createdAt)}</div>

          <div style={{ marginBottom: 16 }}>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Status</label>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
              {STATUS_ORDER.map(s => {
                const meta = STATUS_META[s];
                return (
                  <button key={s} onClick={() => setStatus(s)} style={{
                    padding: "8px 10px", borderRadius: 9, border: `1.5px solid ${status === s ? meta.color : "#e5e7eb"}`,
                    background: status === s ? meta.bg : "#fff", color: status === s ? meta.color : "#6b7280",
                    fontSize: 12, fontWeight: 600, cursor: "pointer", display: "flex", alignItems: "center", gap: 6,
                  }}>
                    {meta.icon} {meta.label}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Admin Notes</label>
            <textarea
              value={notes}
              onChange={e => setNotes(e.target.value)}
              placeholder="Internal notes — not visible to the applicant…"
              style={{ width: "100%", minHeight: 90, padding: "10px 12px", border: "1.5px solid #e5e7eb", borderRadius: 10, fontSize: 13, fontFamily: "inherit", resize: "vertical", boxSizing: "border-box" }}
            />
          </div>
        </div>

        <div style={{ padding: "14px 22px", borderTop: "1px solid #f3f4f6" }}>
          <button onClick={handleSave} disabled={saving} style={{ width: "100%", padding: "10px", background: PRIMARY, border: "none", borderRadius: 10, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", opacity: saving ? 0.7 : 1 }}>
            {saving ? "Saving…" : "Save Changes"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminInquiriesPage() {
  const { token } = useAuth();
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [filters, setFilters] = useState({ type: "", status: "", search: "", page: 1 });
  const [selected, setSelected] = useState(null);

  const hdrs = useCallback(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.type) params.set("type", filters.type);
    if (filters.status) params.set("status", filters.status);
    if (filters.search) params.set("search", filters.search);
    params.set("page", filters.page);
    params.set("limit", "20");
    try {
      const res = await fetch(`/api/inquiries?${params}`, { headers: hdrs() });
      setData(await res.json());
    } catch { setData(null); }
    setLoading(false);
  }, [filters, hdrs]);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function updateInquiry(id, payload) {
    try {
      const res = await fetch(`/api/inquiries/${id}`, {
        method: "PATCH",
        headers: { ...hdrs(), "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const json = await res.json();
      if (res.ok) {
        setSelected(json.inquiry);
        fetchData();
      }
    } catch {}
  }

  const inquiries = data?.inquiries || [];
  const counts = data?.counts || {};
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0 };

  return (
    <AdminLayout topbarTitle="Inquiries" topbarIcon={<FaInbox />}
      topbarRight={<span style={{ fontSize: 11, color: "#9ca3af" }}>{pagination.total} total</span>}>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} *{box-sizing:border-box}`}</style>

      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: 0 }}>Inquiries</h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>
          Internship applications and service inquiries from prospects.
        </p>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10, marginBottom: 20 }}>
        {STATUS_ORDER.map(s => (
          <StatBox key={s} label={STATUS_META[s].label} value={counts[s] ?? 0} color={STATUS_META[s].color} bg={STATUS_META[s].bg} icon={STATUS_META[s].icon} />
        ))}
      </div>

      <div style={{ display: "flex", gap: 10, flexWrap: "wrap", marginBottom: 16 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 7, background: "#fff", border: "1.5px solid #e5e7eb", borderRadius: 9, padding: "7px 12px", flex: "1 1 220px" }}>
          <FaSearch style={{ color: "#9ca3af", fontSize: 11 }} />
          <input value={filters.search} onChange={e => setFilters(p => ({ ...p, search: e.target.value, page: 1 }))}
            placeholder="Search name, email, message…"
            style={{ border: "none", background: "transparent", outline: "none", fontSize: 12, width: "100%", fontFamily: "inherit" }} />
        </div>
        <select value={filters.type} onChange={e => setFilters(p => ({ ...p, type: e.target.value, page: 1 }))}
          style={{ padding: "7px 12px", borderRadius: 9, border: "1.5px solid #e5e7eb", fontSize: 12, fontFamily: "inherit" }}>
          <option value="">All Types</option>
          <option value="SERVICE">Service</option>
          <option value="INTERNSHIP">Internship</option>
          <option value="GENERAL">General</option>
        </select>
        <select value={filters.status} onChange={e => setFilters(p => ({ ...p, status: e.target.value, page: 1 }))}
          style={{ padding: "7px 12px", borderRadius: 9, border: "1.5px solid #e5e7eb", fontSize: 12, fontFamily: "inherit" }}>
          <option value="">All Statuses</option>
          {STATUS_ORDER.map(s => <option key={s} value={s}>{STATUS_META[s].label}</option>)}
        </select>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <AiOutlineLoading3Quarters style={{ fontSize: 26, color: PRIMARY, animation: "spin 1s linear infinite" }} />
        </div>
      ) : inquiries.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "56px 32px", textAlign: "center", color: "#9ca3af" }}>
          <FaInbox style={{ fontSize: 36, marginBottom: 12 }} />
          <p style={{ fontWeight: 600, fontSize: 15, color: "#374151" }}>No inquiries yet</p>
        </div>
      ) : (
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, overflow: "hidden" }}>
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12, minWidth: 700 }}>
              <thead>
                <tr style={{ background: "#fafafe", borderBottom: "1px solid #f3f4f6" }}>
                  {["Name", "Type", "Email", "Status", "Submitted", ""].map(h => (
                    <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", fontSize: 10 }}>{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {inquiries.map(inq => {
                  const type = TYPE_META[inq.type] || TYPE_META.GENERAL;
                  const status = STATUS_META[inq.status] || STATUS_META.NEW;
                  return (
                    <tr key={inq.id} style={{ borderBottom: "1px solid #f9fafb", cursor: "pointer" }}
                      onClick={() => setSelected(inq)}
                      onMouseEnter={e => e.currentTarget.style.background = "#fafafe"}
                      onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
                      <td style={{ padding: "11px 14px", fontWeight: 600, color: "#111827" }}>{inq.name}</td>
                      <td style={{ padding: "11px 14px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 100, background: type.bg, color: type.color }}>
                          {type.icon} {type.label}
                        </span>
                      </td>
                      <td style={{ padding: "11px 14px", color: "#6b7280" }}>{inq.email}</td>
                      <td style={{ padding: "11px 14px" }}>
                        <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 100, background: status.bg, color: status.color }}>
                          {status.icon} {status.label}
                        </span>
                      </td>
                      <td style={{ padding: "11px 14px", color: "#9ca3af" }}>{formatDate(inq.createdAt)}</td>
                      <td style={{ padding: "11px 14px", color: PRIMARY, fontWeight: 600 }}>View →</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {pagination.pages > 1 && (
        <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 12, marginTop: 16 }}>
          <button disabled={pagination.page <= 1} onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}
            style={{ width: 30, height: 30, borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", cursor: pagination.page <= 1 ? "not-allowed" : "pointer", opacity: pagination.page <= 1 ? 0.4 : 1 }}>
            <FaChevronLeft style={{ fontSize: 10 }} />
          </button>
          <span style={{ fontSize: 12, color: "#6b7280" }}>Page {pagination.page} of {pagination.pages}</span>
          <button disabled={pagination.page >= pagination.pages} onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}
            style={{ width: 30, height: 30, borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", cursor: pagination.page >= pagination.pages ? "not-allowed" : "pointer", opacity: pagination.page >= pagination.pages ? 0.4 : 1 }}>
            <FaChevronRight style={{ fontSize: 10 }} />
          </button>
        </div>
      )}

      {selected && (
        <DetailDrawer inquiry={selected} onClose={() => setSelected(null)} onUpdate={updateInquiry} />
      )}
    </AdminLayout>
  );
}