import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import {
  FaStar, FaQuoteLeft, FaPlus, FaTrash, FaEdit,
  FaCheck, FaTimes, FaClock, FaToggleOn, FaToggleOff,
  FaChevronLeft, FaChevronRight, FaSearch,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY   = "#1500fc";
const SECONDARY = "#6a00ff";

const STATUS_META = {
  PENDING:  { label: "Pending",  color: "#f59e0b", bg: "#fffbeb", icon: <FaClock /> },
  APPROVED: { label: "Approved", color: "#16a34a", bg: "#dcfce7", icon: <FaCheck /> },
  REJECTED: { label: "Rejected", color: "#dc2626", bg: "#fef2f2", icon: <FaTimes /> },
};

function Stars({ rating, size = 11 }) {
  if (!rating) return null;
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1,2,3,4,5].map(i => (
        <FaStar key={i} style={{ fontSize: size, color: i <= rating ? "#f59e0b" : "#e5e7eb" }} />
      ))}
    </span>
  );
}

function StatusBadge({ status }) {
  const m = STATUS_META[status] || STATUS_META.PENDING;
  return (
    <span style={{
      display: "inline-flex", alignItems: "center", gap: 4,
      fontSize: 10, fontWeight: 700, padding: "3px 9px",
      borderRadius: 100, background: m.bg, color: m.color,
    }}>
      {m.icon} {m.label}
    </span>
  );
}

function TestimonialModal({ testimonial, services, products, onClose, onSave }) {
  const isEdit = Boolean(testimonial?.id);
  const [form, setForm] = useState({
    authorName:   testimonial?.authorName   || "",
    authorTitle:  testimonial?.authorTitle  || "",
    authorAvatar: testimonial?.authorAvatar || "",
    content:      testimonial?.content      || "",
    rating:       testimonial?.rating       || "",
    status:       testimonial?.status       || "APPROVED",
    featured:     testimonial?.featured     || false,
    sortOrder:    testimonial?.sortOrder    || 0,
    serviceId:    testimonial?.serviceId    || "",
    productId:    testimonial?.productId    || "",
  });
  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");

  function set(k, v) { setForm(p => ({ ...p, [k]: v })); }

  async function handleSave() {
    if (!form.authorName.trim() || !form.content.trim()) {
      setError("Name and content are required."); return;
    }
    setSaving(true); setError("");
    try {
      await onSave(form, testimonial?.id);
      onClose();
    } catch (e) {
      setError(e.message);
    }
    setSaving(false);
  }

  const inputStyle = {
    width: "100%", padding: "9px 13px",
    border: "1.5px solid #e2e8f0", borderRadius: 9,
    fontSize: 13, fontFamily: "inherit", outline: "none",
    boxSizing: "border-box", background: "#fff", color: "#0f172a",
  };

  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)",
      zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center",
      padding: 20, backdropFilter: "blur(4px)",
    }}>
      <div style={{
        background: "#fff", borderRadius: 20, width: "100%", maxWidth: 560,
        maxHeight: "90vh", overflow: "hidden", display: "flex", flexDirection: "column",
        boxShadow: "0 24px 64px rgba(0,0,0,0.18)",
        animation: "tmFadeUp 0.22s cubic-bezier(.4,0,.2,1)",
      }}>
        <style>{`@keyframes tmFadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }`}</style>

        <div style={{
          padding: "18px 22px", borderBottom: "1px solid #f1f5f9",
          display: "flex", alignItems: "center", justifyContent: "space-between",
        }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{
              width: 34, height: 34, borderRadius: 9,
              background: "#eceeff", color: PRIMARY,
              display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14,
            }}>
              <FaQuoteLeft />
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
              {isEdit ? "Edit Testimonial" : "Add Testimonial"}
            </span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#9ca3af" }}>
            <FaTimes />
          </button>
        </div>

        <div style={{ padding: "20px 22px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 9, padding: "9px 13px", fontSize: 12.5 }}>
              {error}
            </div>
          )}

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Author Name *</label>
              <input style={inputStyle} value={form.authorName} onChange={e => set("authorName", e.target.value)} placeholder="e.g. Jane Smith" />
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Title / Company</label>
              <input style={inputStyle} value={form.authorTitle} onChange={e => set("authorTitle", e.target.value)} placeholder="e.g. CEO at Acme" />
            </div>
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Avatar URL</label>
            <input style={inputStyle} value={form.authorAvatar} onChange={e => set("authorAvatar", e.target.value)} placeholder="https://..." />
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Content *</label>
            <textarea
              style={{ ...inputStyle, resize: "vertical", minHeight: 90 }}
              value={form.content}
              onChange={e => set("content", e.target.value)}
              placeholder="What did they say?"
            />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Rating</label>
              <select style={inputStyle} value={form.rating} onChange={e => set("rating", e.target.value)}>
                <option value="">No rating</option>
                {[5,4,3,2,1].map(n => <option key={n} value={n}>{n} star{n !== 1 ? "s" : ""}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Status</label>
              <select style={inputStyle} value={form.status} onChange={e => set("status", e.target.value)}>
                <option value="PENDING">Pending</option>
                <option value="APPROVED">Approved</option>
                <option value="REJECTED">Rejected</option>
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Sort Order</label>
              <input style={inputStyle} type="number" value={form.sortOrder} onChange={e => set("sortOrder", e.target.value)} />
            </div>
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 10 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Linked Service</label>
              <select style={inputStyle} value={form.serviceId} onChange={e => set("serviceId", e.target.value)}>
                <option value="">None</option>
                {services.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
              </select>
            </div>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Linked Product</label>
              <select style={inputStyle} value={form.productId} onChange={e => set("productId", e.target.value)}>
                <option value="">None</option>
                {products.map(p => <option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}
              </select>
            </div>
          </div>

          {/* Featured toggle */}
          <div style={{
            display: "flex", alignItems: "center", justifyContent: "space-between",
            padding: "10px 13px", background: "#fafafe", borderRadius: 9,
            border: "1px solid #e8eaf2",
          }}>
            <div>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#0f172a" }}>Featured</div>
              <div style={{ fontSize: 11.5, color: "#64748b" }}>Show prominently on public pages</div>
            </div>
            <button
              onClick={() => set("featured", !form.featured)}
              style={{ background: "none", border: "none", cursor: "pointer", fontSize: 26, color: form.featured ? PRIMARY : "#cbd5e1" }}
            >
              {form.featured ? <FaToggleOn /> : <FaToggleOff />}
            </button>
          </div>
        </div>

        <div style={{ padding: "14px 22px", borderTop: "1px solid #f1f5f9", display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{
            padding: "9px 18px", borderRadius: 9,
            border: "1.5px solid #e2e8f0", background: "#fff",
            color: "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit",
          }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving} style={{
            padding: "9px 20px", borderRadius: 9, border: "none",
            background: `linear-gradient(135deg, ${PRIMARY}, ${SECONDARY})`,
            color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer",
            fontFamily: "inherit", display: "flex", alignItems: "center", gap: 7,
            opacity: saving ? 0.7 : 1,
            boxShadow: "0 4px 14px rgba(21,0,252,0.25)",
          }}>
            {saving && <AiOutlineLoading3Quarters style={{ animation: "spin 1s linear infinite", fontSize: 13 }} />}
            {saving ? "Saving…" : isEdit ? "Save Changes" : "Add Testimonial"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminTestimonialsPage() {
  const { token } = useAuth();

  const [data,       setData]       = useState(null);
  const [loading,    setLoading]    = useState(true);
  const [services,   setServices]   = useState([]);
  const [products,   setProducts]   = useState([]);
  const [filters,    setFilters]    = useState({ status: "", search: "", page: 1 });
  const [modal,      setModal]      = useState(null); 
  const [globalErr,  setGlobalErr]  = useState("");

  const hdrs = useCallback(() => ({
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  }), [token]);

  useEffect(() => {
    Promise.all([
      fetch("/api/services",  { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      fetch("/api/products",  { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    ]).then(([s, p]) => {
      setServices(s.services || s || []);
      setProducts(p.products || p || []);
    }).catch(() => {});
  }, [token]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: filters.page, limit: 20 });
    if (filters.status) params.set("status", filters.status);
    if (filters.search) params.set("search", filters.search);
    try {
      const res = await fetch(`/api/testimonials/admin?${params}`, { headers: hdrs() });
      setData(await res.json());
    } catch { setData(null); }
    setLoading(false);
  }, [filters, hdrs]);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function handleSave(form, id) {
    const url    = id ? `/api/testimonials/${id}` : "/api/testimonials";
    const method = id ? "PATCH" : "POST";
    const res    = await fetch(url, { method, headers: hdrs(), body: JSON.stringify(form) });
    const json   = await res.json();
    if (!res.ok) throw new Error(json.error || "Save failed");
    fetchData();
  }

  async function handleQuickStatus(id, status) {
    await fetch(`/api/testimonials/${id}`, {
      method: "PATCH", headers: hdrs(), body: JSON.stringify({ status }),
    });
    fetchData();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this testimonial?")) return;
    await fetch(`/api/testimonials/${id}`, { method: "DELETE", headers: hdrs() });
    fetchData();
  }

  const testimonials = data?.testimonials || [];
  const counts       = data?.counts       || {};
  const pagination   = data?.pagination   || { page: 1, pages: 1, total: 0 };

  return (
    <AdminLayout
      topbarTitle="Testimonials"
      topbarIcon={<FaQuoteLeft />}
      topbarRight={<span style={{ fontSize: 11, color: "#9ca3af" }}>{pagination.total} total</span>}
    >
      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        * { box-sizing: border-box; }
        .tm-row:hover td { background: #fafafe; }
        .tm-action-btn { background: none; border: none; cursor: pointer; padding: 5px 8px; border-radius: 7px; font-size: 12px; font-family: inherit; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; transition: background 0.15s; }
        .tm-action-btn.approve { color: #16a34a; } .tm-action-btn.approve:hover { background: #dcfce7; }
        .tm-action-btn.reject  { color: #dc2626; } .tm-action-btn.reject:hover  { background: #fef2f2; }
        .tm-action-btn.edit    { color: #2563eb; } .tm-action-btn.edit:hover    { background: #eff6ff; }
        .tm-action-btn.del     { color: #dc2626; } .tm-action-btn.del:hover     { background: #fef2f2; }
      `}</style>

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: "0 0 4px", fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Testimonials
        </h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: 0 }}>
          Manage customer testimonials and social proof content.
        </p>
      </div>

      {globalErr && (
        <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 10, padding: "10px 14px", fontSize: 12.5, marginBottom: 20 }}>
          {globalErr} <button onClick={() => setGlobalErr("")} style={{ background: "none", border: "none", cursor: "pointer", color: "#b91c1c", marginLeft: 8 }}><FaTimes style={{ fontSize: 10 }} /></button>
        </div>
      )}

      <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 20 }}>
        {Object.entries(STATUS_META).map(([k, v]) => (
          <button
            key={k}
            onClick={() => setFilters(p => ({ ...p, status: p.status === k ? "" : k, page: 1 }))}
            style={{
              display: "inline-flex", alignItems: "center", gap: 5,
              padding: "5px 12px", borderRadius: 100,
              border: `1.5px solid ${filters.status === k ? v.color : "#e2e8f0"}`,
              background: filters.status === k ? v.bg : "#fafafa",
              color: filters.status === k ? v.color : "#64748b",
              fontSize: 11.5, fontWeight: 600, cursor: "pointer",
              fontFamily: "inherit", transition: "all 0.15s",
            }}
          >
            {v.icon} {v.label}
            <span style={{
              fontSize: 10, padding: "1px 6px", borderRadius: 100,
              background: filters.status === k ? v.color + "22" : "#e2e8f0",
              color: filters.status === k ? v.color : "#9ca3af", fontWeight: 700,
            }}>
              {counts[k] ?? 0}
            </span>
          </button>
        ))}
        <button
          onClick={() => setModal({})}
          style={{
            marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 7,
            padding: "6px 16px", borderRadius: 100, border: "none",
            background: `linear-gradient(135deg, ${PRIMARY}, ${SECONDARY})`,
            color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer",
            fontFamily: "inherit", boxShadow: "0 3px 10px rgba(21,0,252,0.25)",
          }}
        >
          <FaPlus style={{ fontSize: 10 }} /> Add Testimonial
        </button>
      </div>

      <div style={{
        display: "flex", alignItems: "center", gap: 8,
        background: "#fff", border: "1.5px solid #e2e8f0", borderRadius: 10,
        padding: "8px 14px", marginBottom: 16,
      }}>
        <FaSearch style={{ color: "#9ca3af", fontSize: 12 }} />
        <input
          value={filters.search}
          onChange={e => setFilters(p => ({ ...p, search: e.target.value, page: 1 }))}
          placeholder="Search by author or content…"
          style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, width: "100%", fontFamily: "inherit" }}
        />
      </div>

      <div style={{
        background: "#fff", border: "1px solid #ece8ff", borderRadius: 18,
        boxShadow: "0 4px 20px rgba(21,0,252,0.06)", overflow: "hidden",
      }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 56 }}>
            <AiOutlineLoading3Quarters style={{ fontSize: 28, color: PRIMARY, animation: "spin 1s linear infinite" }} />
          </div>
        ) : testimonials.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 32px", color: "#94a3b8" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "#eceeff", color: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, margin: "0 auto 14px" }}>
              <FaQuoteLeft />
            </div>
            <p style={{ fontWeight: 700, fontSize: 14, color: "#374151", margin: "0 0 4px" }}>No testimonials found</p>
            <p style={{ fontSize: 12.5, margin: 0 }}>Add your first testimonial using the button above.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#fafafe", borderBottom: "1px solid #f1f5f9" }}>
                  {["Author", "Content", "Rating", "Linked To", "Status", "Featured", ""].map(h => (
                    <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontWeight: 700, color: "#9ca3af", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {testimonials.map(t => (
                  <tr key={t.id} className="tm-row" style={{ borderBottom: "1px solid #f8fafc" }}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 9 }}>
                        {t.authorAvatar ? (
                          <img src={t.authorAvatar} alt={t.authorName} style={{ width: 34, height: 34, borderRadius: "50%", objectFit: "cover", flexShrink: 0 }} />
                        ) : (
                          <div style={{ width: 34, height: 34, borderRadius: "50%", background: "#eceeff", color: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 13, fontWeight: 700, flexShrink: 0 }}>
                            {t.authorName?.[0]?.toUpperCase()}
                          </div>
                        )}
                        <div>
                          <div style={{ fontWeight: 600, color: "#0f172a", fontSize: 13 }}>{t.authorName}</div>
                          {t.authorTitle && <div style={{ fontSize: 11, color: "#9ca3af" }}>{t.authorTitle}</div>}
                        </div>
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px", maxWidth: 260 }}>
                      <div style={{ fontSize: 12.5, color: "#374151", lineHeight: 1.5, display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden" }}>
                        "{t.content}"
                      </div>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <Stars rating={t.rating} />
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      {t.service && (
                        <span style={{ fontSize: 11, color: PRIMARY, background: "#eceeff", padding: "2px 8px", borderRadius: 100, fontWeight: 600 }}>
                          {t.service.icon} {t.service.name}
                        </span>
                      )}
                      {t.product && (
                        <span style={{ fontSize: 11, color: "#7c3aed", background: "#ede9fe", padding: "2px 8px", borderRadius: 100, fontWeight: 600 }}>
                          {t.product.icon} {t.product.name}
                        </span>
                      )}
                      {!t.service && !t.product && <span style={{ color: "#d1d5db", fontSize: 12 }}>—</span>}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <StatusBadge status={t.status} />
                    </td>
                    <td style={{ padding: "12px 14px", textAlign: "center" }}>
                      <button
                        onClick={() => handleQuickStatus(t.id, t.featured ? undefined : undefined) || fetch(`/api/testimonials/${t.id}`, { method: "PATCH", headers: hdrs(), body: JSON.stringify({ featured: !t.featured }) }).then(() => fetchData())}
                        style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: t.featured ? "#f59e0b" : "#e5e7eb" }}
                      >
                        <FaStar />
                      </button>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        {t.status === "PENDING" && (
                          <>
                            <button className="tm-action-btn approve" onClick={() => handleQuickStatus(t.id, "APPROVED")} title="Approve">
                              <FaCheck style={{ fontSize: 10 }} />
                            </button>
                            <button className="tm-action-btn reject" onClick={() => handleQuickStatus(t.id, "REJECTED")} title="Reject">
                              <FaTimes style={{ fontSize: 10 }} />
                            </button>
                          </>
                        )}
                        <button className="tm-action-btn edit" onClick={() => setModal({ testimonial: t })} title="Edit">
                          <FaEdit style={{ fontSize: 10 }} />
                        </button>
                        <button className="tm-action-btn del" onClick={() => handleDelete(t.id)} title="Delete">
                          <FaTrash style={{ fontSize: 10 }} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {pagination.pages > 1 && (
          <div style={{ padding: "14px 22px", borderTop: "1px solid #f1f5f9", display: "flex", justifyContent: "center", alignItems: "center", gap: 12 }}>
            <button disabled={filters.page <= 1} onClick={() => setFilters(p => ({ ...p, page: p.page - 1 }))}
              style={{ width: 32, height: 32, borderRadius: 8, border: "1.5px solid #e2e8f0", background: "#fff", cursor: filters.page <= 1 ? "not-allowed" : "pointer", opacity: filters.page <= 1 ? 0.4 : 1, display: "flex", alignItems: "center", justifyContent: "center", color: PRIMARY }}>
              <FaChevronLeft style={{ fontSize: 10 }} />
            </button>
            <span style={{ fontSize: 12, color: "#6b7280", fontWeight: 600 }}>Page {filters.page} of {pagination.pages}</span>
            <button disabled={filters.page >= pagination.pages} onClick={() => setFilters(p => ({ ...p, page: p.page + 1 }))}
              style={{ width: 32, height: 32, borderRadius: 8, border: "1.5px solid #e2e8f0", background: "#fff", cursor: filters.page >= pagination.pages ? "not-allowed" : "pointer", opacity: filters.page >= pagination.pages ? 0.4 : 1, display: "flex", alignItems: "center", justifyContent: "center", color: PRIMARY }}>
              <FaChevronRight style={{ fontSize: 10 }} />
            </button>
          </div>
        )}
      </div>

      {modal && (
        <TestimonialModal
          testimonial={modal.testimonial}
          services={services}
          products={products}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </AdminLayout>
  );
}