import { useState, useEffect, useCallback, useRef } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import {
  FaPlus, FaEdit, FaTrash, FaToggleOn, FaToggleOff,
  FaBoxOpen, FaSearch,
  FaGlobe, FaLock, FaUserTie, FaShieldAlt, FaCalendarAlt,
  FaSortAmountDown, FaImage, FaTimes,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY      = "#7c3aed";
const PRIMARY_SOFT = "#ede9fe";

const COLOR_OPTIONS = [
  { key: "indigo",  text: "#1500fc" },
  { key: "purple",  text: "#7c3aed" },
  { key: "green",   text: "#16a34a" },
  { key: "orange",  text: "#ea580c" },
  { key: "pink",    text: "#db2777" },
  { key: "yellow",  text: "#ca8a04" },
];

const VISIBILITY_OPTIONS = [
  { value: "PUBLIC",         label: "Public",         desc: "Visible to all visitors",   icon: <FaGlobe />,     color: "#16a34a", bg: "#dcfce7" },
  { value: "MEMBERS_ONLY",   label: "Members Only",   desc: "Any logged-in user",        icon: <FaLock />,      color: "#1500fc", bg: "#eceeff" },
  { value: "EMPLOYEES_ONLY", label: "Employees Only", desc: "Employee role and above",   icon: <FaUserTie />,   color: "#7c3aed", bg: "#ede9fe" },
  { value: "ADMINS_ONLY",    label: "Admins Only",    desc: "Admins only",               icon: <FaShieldAlt />, color: "#ca8a04", bg: "#fef9c3" },
];

const inputStyle = {
  width: "100%", padding: "9px 12px", border: "1.5px solid #e5e7eb", borderRadius: 10,
  fontSize: 13, color: "#111827", outline: "none", fontFamily: "inherit",
  transition: "border-color 0.2s, box-shadow 0.2s", boxSizing: "border-box", background: "#fff",
};

// ── Helpers ───────────────────────────────────────────────────────────────────
function formatDate(dateStr) {
  if (!dateStr) return "—";
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function Toast({ message, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3000); return () => clearTimeout(t); }, [onClose]);
  if (!message) return null;
  return (
    <div style={{
      position: "fixed", top: 20, right: 20, zIndex: 9999,
      padding: "12px 20px", borderRadius: 12, fontSize: 13, fontWeight: 600,
      display: "flex", alignItems: "center", gap: 8,
      background: type === "error" ? "#fef2f2" : "#f0fdf4",
      border: `1px solid ${type === "error" ? "#fecaca" : "#bbf7d0"}`,
      color: type === "error" ? "#b91c1c" : "#15803d",
      boxShadow: "0 4px 20px rgba(0,0,0,0.12)",
      maxWidth: "calc(100vw - 40px)",
      animation: "toastSlide 0.3s ease",
    }}>
      <style>{`@keyframes toastSlide{from{opacity:0;transform:translateY(-12px)}to{opacity:1;transform:translateY(0)}}`}</style>
      {type === "error" ? "⚠️" : "✅"} {message}
    </div>
  );
}

function Modal({ title, children, onClose }) {
  return (
    <div style={{
      position: "fixed", inset: 0, background: "rgba(124,58,237,0.12)",
      backdropFilter: "blur(3px)", zIndex: 1000,
      display: "flex", alignItems: "center", justifyContent: "center",
      padding: 16, animation: "fadeIn 0.2s ease",
    }}>
      <style>{`@keyframes fadeIn{from{opacity:0;transform:scale(0.97)}to{opacity:1;transform:scale(1)}}`}</style>
      <div style={{
        background: "#fff", borderRadius: 20, width: "100%", maxWidth: 540,
        boxShadow: "0 24px 64px rgba(124,58,237,0.18)",
        overflow: "hidden", maxHeight: "95vh", display: "flex", flexDirection: "column",
      }}>
        <div style={{ padding: "16px 24px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
          <span style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>{title}</span>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 22, color: "#9ca3af", lineHeight: 1, transition: "color 0.15s, transform 0.15s" }}
            onMouseEnter={e => { e.currentTarget.style.color = "#ef4444"; e.currentTarget.style.transform = "rotate(90deg)"; }}
            onMouseLeave={e => { e.currentTarget.style.color = "#9ca3af"; e.currentTarget.style.transform = "rotate(0deg)"; }}>×</button>
        </div>
        <div style={{ padding: 24, overflowY: "auto" }}>{children}</div>
      </div>
    </div>
  );
}

function Field({ label, children }) {
  return (
    <div style={{ marginBottom: 16 }}>
      <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>{label}</label>
      {children}
    </div>
  );
}

function VisBadge({ vis }) {
  const v = VISIBILITY_OPTIONS.find(o => o.value === vis) || VISIBILITY_OPTIONS[0];
  return (
    <span style={{ fontSize: 10, fontWeight: 600, padding: "2px 8px", borderRadius: 100, background: v.bg, color: v.color, display: "inline-flex", alignItems: "center", gap: 3 }}>
      {v.icon} {v.label}
    </span>
  );
}

function MetaRow({ icon, label, value }) {
  if (!value && value !== 0) return null;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 11, color: "#6b7280" }}>
      <span style={{ color: "#9ca3af", flexShrink: 0 }}>{icon}</span>
      <span style={{ color: "#9ca3af" }}>{label}:</span>
      <span style={{ color: "#374151", fontWeight: 500 }}>{value}</span>
    </div>
  );
}

function VisSelector({ value, onChange }) {
  return (
    <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
      {VISIBILITY_OPTIONS.map(v => (
        <button key={v.value} onClick={() => onChange(v.value)} style={{
          padding: "8px 10px", borderRadius: 9,
          border: `1.5px solid ${value === v.value ? v.color : "#e5e7eb"}`,
          background: value === v.value ? v.bg : "#fff",
          color: value === v.value ? v.color : "#6b7280",
          cursor: "pointer", fontSize: 11, fontWeight: 600,
          display: "flex", alignItems: "center", gap: 6, textAlign: "left", transition: "all 0.18s",
        }}
          onMouseEnter={e => { if (value !== v.value) e.currentTarget.style.borderColor = v.color; }}
          onMouseLeave={e => { if (value !== v.value) e.currentTarget.style.borderColor = "#e5e7eb"; }}
        >
          <span>{v.icon}</span>
          <div><div>{v.label}</div><div style={{ fontSize: 10, fontWeight: 400, opacity: 0.7 }}>{v.desc}</div></div>
        </button>
      ))}
    </div>
  );
}

function ImageUploadField({ currentImageUrl, onFileChange, onRemove }) {
  const fileRef  = useRef();
  const [preview, setPreview] = useState(currentImageUrl || null);
  const [isDragging, setIsDragging] = useState(false);

  function handleFile(file) {
    if (!file || !file.type.startsWith("image/")) return;
    setPreview(URL.createObjectURL(file));
    onFileChange(file);
  }

  function handleRemove() {
    setPreview(null);
    onFileChange(null);
    onRemove?.();
    if (fileRef.current) fileRef.current.value = "";
  }

  return (
    <div>
      {preview ? (
        <div style={{ position: "relative", display: "inline-block", width: "100%" }}>
          <img src={preview} alt="preview"
            style={{ width: "100%", height: 140, objectFit: "cover", borderRadius: 10, border: "1.5px solid #e5e7eb", display: "block" }} />
          <button onClick={handleRemove} style={{
            position: "absolute", top: 6, right: 6, background: "#ef4444", border: "none", borderRadius: "50%",
            width: 24, height: 24, cursor: "pointer", color: "#fff",
            display: "flex", alignItems: "center", justifyContent: "center", fontSize: 11,
          }}><FaTimes /></button>
          <button onClick={() => fileRef.current?.click()} style={{
            position: "absolute", bottom: 8, right: 8, background: "rgba(0,0,0,0.6)", border: "none",
            borderRadius: 6, padding: "4px 10px", color: "#fff", fontSize: 11, cursor: "pointer", fontWeight: 600,
          }}>Change</button>
        </div>
      ) : (
        <div
          onClick={() => fileRef.current?.click()}
          onDragOver={e => { e.preventDefault(); setIsDragging(true); }}
          onDragLeave={() => setIsDragging(false)}
          onDrop={e => { e.preventDefault(); setIsDragging(false); handleFile(e.dataTransfer.files[0]); }}
          style={{
            border: `2px dashed ${isDragging ? PRIMARY : "#d1d5db"}`,
            borderRadius: 10, padding: "20px 16px", textAlign: "center",
            cursor: "pointer", background: isDragging ? PRIMARY_SOFT : "#fafafa", transition: "all 0.18s",
          }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = PRIMARY; e.currentTarget.style.background = PRIMARY_SOFT; }}
          onMouseLeave={e => { if (!isDragging) { e.currentTarget.style.borderColor = "#d1d5db"; e.currentTarget.style.background = "#fafafa"; } }}
        >
          <FaImage style={{ fontSize: 22, color: "#9ca3af", marginBottom: 6, display: "block", margin: "0 auto 8px" }} />
          <div style={{ fontSize: 12, color: "#6b7280" }}>
            <span style={{ color: PRIMARY, fontWeight: 600 }}>Click to upload</span> or drag & drop
          </div>
          <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 3 }}>PNG, JPG, WebP · max 5 MB · optional</div>
        </div>
      )}
      <input ref={fileRef} type="file" accept="image/*" style={{ display: "none" }} onChange={e => handleFile(e.target.files[0])} />
    </div>
  );
}

function ProductForm({ initial = {}, onSave, onClose, loading }) {
  const [form, setForm] = useState({
    name:        initial.name        || "",
    description: initial.description || "",
    color:       initial.color       || "#7c3aed",
    sortOrder:   initial.sortOrder   ?? 0,
    visibility:  initial.visibility  || "PUBLIC",
  });
  const [imageFile,   setImageFile]   = useState(null);
  const [removeImage, setRemoveImage] = useState(false);
  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));

  return (
    <>
      <Field label="Product Name *">
        <input style={inputStyle} value={form.name} onChange={e => set("name", e.target.value)}
          placeholder="e.g. E-Commerce Platform"
          onFocus={e => { e.target.style.borderColor = PRIMARY; e.target.style.boxShadow = `0 0 0 3px rgba(124,58,237,0.10)`; }}
          onBlur={e => { e.target.style.borderColor = "#e5e7eb"; e.target.style.boxShadow = "none"; }} />
      </Field>
      <Field label="Description">
        <textarea style={{ ...inputStyle, minHeight: 72, resize: "vertical" }} value={form.description}
          onChange={e => set("description", e.target.value)} placeholder="Describe this product…"
          onFocus={e => { e.target.style.borderColor = PRIMARY; e.target.style.boxShadow = `0 0 0 3px rgba(124,58,237,0.10)`; }}
          onBlur={e => { e.target.style.borderColor = "#e5e7eb"; e.target.style.boxShadow = "none"; }} />
      </Field>
      <Field label="Image (optional)">
        <ImageUploadField
          currentImageUrl={initial.imageUrl}
          onFileChange={f => { setImageFile(f); if (!f) setRemoveImage(true); else setRemoveImage(false); }}
          onRemove={() => setRemoveImage(true)}
        />
      </Field>
      <Field label="Accent Color">
        <select style={inputStyle} value={form.color} onChange={e => set("color", e.target.value)}>
          {COLOR_OPTIONS.map(c => <option key={c.key} value={c.text}>{c.key.charAt(0).toUpperCase() + c.key.slice(1)}</option>)}
        </select>
      </Field>
      <Field label="Visibility">
        <VisSelector value={form.visibility} onChange={v => set("visibility", v)} />
      </Field>
      <Field label="Sort Order">
        <input type="number" style={inputStyle} value={form.sortOrder} onChange={e => set("sortOrder", parseInt(e.target.value) || 0)}
          onFocus={e => { e.target.style.borderColor = PRIMARY; e.target.style.boxShadow = `0 0 0 3px rgba(124,58,237,0.10)`; }}
          onBlur={e => { e.target.style.borderColor = "#e5e7eb"; e.target.style.boxShadow = "none"; }} />
      </Field>
      {initial.id && (
        <div style={{ background: "#f9fafb", borderRadius: 10, padding: "12px 14px", marginBottom: 16, fontSize: 12, color: "#6b7280" }}>
          <div style={{ fontWeight: 600, color: "#374151", marginBottom: 8 }}>Metadata</div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
            <MetaRow icon={<FaCalendarAlt />} label="Created" value={formatDate(initial.createdAt)} />
            <MetaRow icon={<FaCalendarAlt />} label="Updated" value={formatDate(initial.updatedAt)} />
            <MetaRow icon={<FaSortAmountDown />} label="Sort" value={initial.sortOrder ?? 0} />
            <MetaRow icon={<FaBoxOpen />} label="Gallery Items" value={initial._count?.contents ?? "—"} />
          </div>
        </div>
      )}
      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", marginTop: 8 }}>
        <button onClick={onClose} style={{ padding: "9px 18px", borderRadius: 10, border: "1.5px solid #e5e7eb", background: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#6b7280", transition: "all 0.18s" }}
          onMouseEnter={e => { e.currentTarget.style.borderColor = "#9ca3af"; e.currentTarget.style.color = "#374151"; }}
          onMouseLeave={e => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.color = "#6b7280"; }}>Cancel</button>
        <button onClick={() => onSave(form, imageFile, removeImage)} disabled={loading || !form.name.trim()}
          style={{ padding: "9px 20px", borderRadius: 10, border: "none", background: PRIMARY, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, opacity: loading ? 0.7 : 1, transition: "all 0.2s" }}
          onMouseEnter={e => { if (!loading && form.name.trim()) { e.currentTarget.style.background = "#6d28d9"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(124,58,237,0.35)"; } }}
          onMouseLeave={e => { e.currentTarget.style.background = PRIMARY; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
          {loading && <AiOutlineLoading3Quarters style={{ animation: "spin 1s linear infinite" }} />}
          {initial.id ? "Save Changes" : "Create Product"}
        </button>
      </div>
    </>
  );
}

export default function AdminProductsPage() {
  const { token } = useAuth();

  const [products,  setProducts]  = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [saving,    setSaving]    = useState(false);
  const [toast,     setToast]     = useState({ text: "", type: "success" });
  const [search,    setSearch]    = useState("");
  const [modal,     setModal]     = useState(null);

  const showToast  = useCallback((text, type = "success") => setToast({ text, type }), []);
  const clearToast = useCallback(() => setToast({ text: "", type: "success" }), []);
  const authHdr    = useCallback(() => ({ Authorization: `Bearer ${token}` }), [token]);

  const fetchAll = useCallback(async () => {
    setLoading(true);
    try {
      const res  = await fetch("/api/products/all", { headers: authHdr() });
      const data = await res.json();
      if (res.ok) setProducts(data.products);
    } finally { setLoading(false); }
  }, [authHdr]);

  useEffect(() => { fetchAll(); }, [fetchAll]);

  function buildFormData(form, imageFile, removeImage) {
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => { if (v !== undefined && v !== null) fd.append(k, v); });
    if (imageFile) fd.append("image", imageFile);
    if (removeImage && !imageFile) fd.append("removeImage", "true");
    return fd;
  }

  async function saveProduct(form, imageFile, removeImage) {
    setSaving(true);
    const isEdit = !!modal?.id;
    const url    = isEdit ? `/api/products/${modal.id}` : "/api/products";
    try {
      const fd  = buildFormData(form, imageFile, removeImage);
      const res = await fetch(url, { method: isEdit ? "PUT" : "POST", headers: authHdr(), body: fd });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Failed", "error");
      showToast(data.message);
      setModal(null);
      fetchAll();
    } finally { setSaving(false); }
  }

  async function deleteProduct(id) {
    if (!confirm("Delete this product? This is permanent.")) return;
    const res  = await fetch(`/api/products/${id}`, { method: "DELETE", headers: authHdr() });
    const data = await res.json();
    if (!res.ok) return showToast(data.error, "error");
    showToast(data.message);
    fetchAll();
  }

  async function toggleProduct(id, isActive) {
    const fd = new FormData();
    fd.append("isActive", String(!isActive));
    const res  = await fetch(`/api/products/${id}`, { method: "PUT", headers: authHdr(), body: fd });
    const data = await res.json();
    if (!res.ok) return showToast(data.error, "error");
    showToast(data.message);
    setProducts(prev => prev.map(p => p.id === id ? { ...p, isActive: !isActive } : p));
  }

  const filtered = products.filter(p => !search || p.name.toLowerCase().includes(search.toLowerCase()));

  const topbarRight = (
    <span style={{ fontSize: 11, color: "#9ca3af", whiteSpace: "nowrap" }}>
      {products.length} products
    </span>
  );

  return (
    <AdminLayout topbarTitle="Products" topbarIcon={<FaBoxOpen />} topbarRight={topbarRight}>
      <style>{`
        @keyframes spin   { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes rowIn  { from{opacity:0;transform:translateY(6px)} to{opacity:1;transform:translateY(0)} }
        .prd-row          { animation:rowIn 0.25s ease; }
        .prd-btn          { padding:5px 10px; border-radius:7px; cursor:pointer; font-size:11px; display:flex; align-items:center; gap:3px; transition:all 0.18s; font-family:inherit; }
        .prd-btn:hover    { transform:translateY(-1px); box-shadow:0 2px 8px rgba(0,0,0,0.12); }
        .prd-search       { flex:1; min-width:180px; display:flex; align-items:center; gap:8px; background:#fff; border:1.5px solid #e5e7eb; border-radius:10px; padding:8px 14px; transition:border-color 0.18s,box-shadow 0.18s; }
        .prd-search:focus-within { border-color:${PRIMARY}; box-shadow:0 0 0 3px rgba(124,58,237,0.10); }
        @media(max-width:640px){
          .prd-stats   { grid-template-columns:1fr 1fr !important; }
          .prd-toolbar { flex-direction:column !important; align-items:stretch !important; }
        }
      `}</style>

      {toast.text && <Toast message={toast.text} type={toast.type} onClose={clearToast} />}

      {modal !== null && (
        <Modal title={modal?.id ? "Edit Product" : "New Product"} onClose={() => setModal(null)}>
          <ProductForm initial={modal} onSave={saveProduct} onClose={() => setModal(null)} loading={saving} />
        </Modal>
      )}

      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: 0 }}>Products</h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>Manage products independently from services.</p>
      </div>

      <div className="prd-toolbar" style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 18, flexWrap: "wrap" }}>
        <div className="prd-search">
          <FaSearch style={{ color: "#9ca3af", fontSize: 12, flexShrink: 0 }} />
          <input placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)}
            style={{ border: "none", background: "transparent", outline: "none", fontSize: 13, color: "#374151", width: "100%", fontFamily: "inherit" }} />
        </div>
        <button onClick={() => setModal({})} style={{ display: "flex", alignItems: "center", gap: 6, padding: "9px 16px", background: PRIMARY, border: "none", borderRadius: 10, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap", transition: "all 0.2s" }}
          onMouseEnter={e => { e.currentTarget.style.background = "#6d28d9"; e.currentTarget.style.transform = "translateY(-1px)"; e.currentTarget.style.boxShadow = `0 6px 20px rgba(124,58,237,0.30)`; }}
          onMouseLeave={e => { e.currentTarget.style.background = PRIMARY; e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
          <FaPlus style={{ fontSize: 10 }} /> New Product
        </button>
      </div>

      {/* Stats */}
      <div className="prd-stats" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit,minmax(140px,1fr))", gap: 12, marginBottom: 22 }}>
        {[
          { label: "Total Products",  value: products.length,                          color: "#7c3aed", bg: "#ede9fe" },
          { label: "Active Products", value: products.filter(p => p.isActive).length,  color: "#16a34a", bg: "#dcfce7" },
          { label: "Inactive",        value: products.filter(p => !p.isActive).length, color: "#dc2626", bg: "#fee2e2" },
          { label: "Showing",         value: filtered.length,                           color: "#1500fc", bg: "#eceeff" },
        ].map(stat => (
          <div key={stat.label} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12, padding: "14px 16px", display: "flex", alignItems: "center", gap: 12, transition: "transform 0.2s,box-shadow 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.transform = "translateY(-2px)"; e.currentTarget.style.boxShadow = "0 6px 20px rgba(0,0,0,0.08)"; }}
            onMouseLeave={e => { e.currentTarget.style.transform = "translateY(0)"; e.currentTarget.style.boxShadow = "none"; }}>
            <div style={{ width: 38, height: 38, borderRadius: 9, background: stat.bg, color: stat.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16, fontWeight: 700 }}>{stat.value}</div>
            <div style={{ fontSize: 12, color: "#6b7280" }}>{stat.label}</div>
          </div>
        ))}
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <AiOutlineLoading3Quarters style={{ fontSize: 28, color: PRIMARY, animation: "spin 1s linear infinite" }} />
        </div>
      ) : filtered.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "56px 32px", textAlign: "center", color: "#9ca3af" }}>
          <FaBoxOpen style={{ fontSize: 36, display: "block", margin: "0 auto 12px", color: PRIMARY, opacity: 0.3 }} />
          <p style={{ fontWeight: 600, fontSize: 15, color: "#374151" }}>No products yet</p>
          <p style={{ fontSize: 13, marginTop: 4, marginBottom: 20 }}>Create your first product to get started</p>
          <button onClick={() => setModal({})} style={{ padding: "10px 22px", background: PRIMARY, border: "none", borderRadius: 10, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer", transition: "all 0.2s" }}
            onMouseEnter={e => { e.currentTarget.style.background = "#6d28d9"; e.currentTarget.style.transform = "translateY(-1px)"; }}
            onMouseLeave={e => { e.currentTarget.style.background = PRIMARY; e.currentTarget.style.transform = "translateY(0)"; }}>
            New Product
          </button>
        </div>
      ) : (
        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {filtered.map((product, idx) => (
            <div key={product.id} className="prd-row" style={{
              background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, overflow: "hidden",
              transition: "box-shadow 0.2s,border-color 0.2s", animationDelay: `${idx * 40}ms`,
              opacity: product.isActive ? 1 : 0.6,
            }}
              onMouseEnter={e => { e.currentTarget.style.borderColor = "#c4b5fd"; e.currentTarget.style.boxShadow = "0 4px 16px rgba(124,58,237,0.07)"; }}
              onMouseLeave={e => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.boxShadow = "none"; }}>
              <div style={{ display: "flex", alignItems: "center", gap: 12, padding: "14px 16px", flexWrap: "wrap" }}>
                <div style={{ width: 48, height: 48, borderRadius: 10, overflow: "hidden", flexShrink: 0, background: "#ede9fe", display: "flex", alignItems: "center", justifyContent: "center" }}>
                  {product.imageUrl
                    ? <img src={product.imageUrl} alt={product.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                    : <FaBoxOpen style={{ color: PRIMARY, fontSize: 20 }} />}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ display: "flex", alignItems: "center", gap: 6, flexWrap: "wrap", marginBottom: 4 }}>
                    <span style={{ fontSize: 14, fontWeight: 700, color: "#111827" }}>{product.name}</span>
                    {!product.isActive && <span style={{ fontSize: 10, background: "#fee2e2", color: "#dc2626", padding: "1px 7px", borderRadius: 6, fontWeight: 600 }}>Inactive</span>}
                    <VisBadge vis={product.visibility || "PUBLIC"} />
                  </div>
                  {product.description && (
                    <div style={{ fontSize: 12, color: "#9ca3af", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 400, marginBottom: 4 }}>
                      {product.description}
                    </div>
                  )}
                  <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
                    <MetaRow icon={<FaCalendarAlt style={{ fontSize: 9 }} />} label="Created" value={formatDate(product.createdAt)} />
                    <MetaRow icon={<FaSortAmountDown style={{ fontSize: 9 }} />} label="Sort" value={product.sortOrder ?? 0} />
                    <MetaRow icon={<FaBoxOpen style={{ fontSize: 9 }} />} label="Gallery Items" value={product._count?.contents ?? 0} />
                  </div>
                </div>
                <div style={{ display: "flex", gap: 5, flexShrink: 0, flexWrap: "wrap" }}>
                  <button className="prd-btn" onClick={() => setModal(product)} style={{ border: "1px solid #e5e7eb", background: "#fff", color: "#6b7280" }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = PRIMARY; e.currentTarget.style.color = PRIMARY; e.currentTarget.style.background = "#ede9fe"; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = "#e5e7eb"; e.currentTarget.style.color = "#6b7280"; e.currentTarget.style.background = "#fff"; }}>
                    <FaEdit style={{ fontSize: 10 }} /> Edit
                  </button>
                  <button className="prd-btn" onClick={() => toggleProduct(product.id, product.isActive)} style={{ border: "none", background: product.isActive ? "#fef9c3" : "#dcfce7", color: product.isActive ? "#ca8a04" : "#16a34a" }}>
                    {product.isActive ? <FaToggleOff style={{ fontSize: 12 }} /> : <FaToggleOn style={{ fontSize: 12 }} />}
                    {product.isActive ? "Disable" : "Enable"}
                  </button>
                  <button className="prd-btn" onClick={() => deleteProduct(product.id)} style={{ border: "none", background: "#fee2e2", color: "#dc2626" }}
                    onMouseEnter={e => { e.currentTarget.style.background = "#fecaca"; }}
                    onMouseLeave={e => { e.currentTarget.style.background = "#fee2e2"; }}>
                    <FaTrash style={{ fontSize: 10 }} /> Delete
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </AdminLayout>
  );
}