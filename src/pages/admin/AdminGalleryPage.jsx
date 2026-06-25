
import { useState, useEffect, useCallback, useRef } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";
import { apiFetch, assetUrl, API_BASE } from "../../utils/api";
import AdminLayout from "../../components/AdminLayout";
import RoleBadge from "../../components/RoleBadge";
import {
  FaPlus, FaEdit, FaTrash, FaSearch,
  FaImage, FaFilePdf, FaVideo, FaLink, FaEye, FaHeart,
  FaTags, FaUpload, FaTimes, FaGlobe, FaLock, FaUserTie, FaShieldAlt,
  FaCalendarAlt, FaUser, FaLayerGroup, FaBoxOpen, FaInfoCircle,
  FaSortAmountDown, FaFilter, FaChevronLeft, FaFireAlt,
} from "react-icons/fa";
import { MdPhotoLibrary } from "react-icons/md";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

// ── Constants ─────────────────────────────────────────────────────────────────

const PRIMARY = "#1500fc";

const CONTENT_TYPES = [
  { value: "IMAGE",         label: "Image",         icon: <FaImage />,   color: "#2563eb", bg: "#dbeafe" },
  { value: "PDF",           label: "PDF",           icon: <FaFilePdf />, color: "#dc2626", bg: "#fee2e2" },
  { value: "VIDEO",         label: "Video",         icon: <FaVideo />,   color: "#7c3aed", bg: "#ede9fe" },
  { value: "EXTERNAL_LINK", label: "External Link", icon: <FaLink />,    color: "#16a34a", bg: "#dcfce7" },
];

const VISIBILITY_OPTIONS = [
  { value: "PUBLIC",         label: "Public",              icon: <FaGlobe />,     color: "#16a34a", bg: "#dcfce7", desc: "Visible to everyone including visitors" },
  { value: "MEMBERS_ONLY",   label: "Members Only",        icon: <FaLock />,      color: "#2563eb", bg: "#dbeafe", desc: "Any logged-in user" },
  { value: "EMPLOYEES_ONLY", label: "Employees Only",      icon: <FaUserTie />,   color: "#7c3aed", bg: "#ede9fe", desc: "Employee role and above" },
  { value: "ADMINS_ONLY",    label: "Admins Only",         icon: <FaShieldAlt />, color: "#ca8a04", bg: "#fef9c3", desc: "Admins only" },
];

const inputStyle = {
  width: "100%", padding: "9px 12px", border: "1.5px solid #e5e7eb", borderRadius: 10,
  fontSize: 13, color: "#111827", outline: "none", fontFamily: "inherit",
  transition: "border-color 0.15s", boxSizing: "border-box", background: "#fff",
};


function formatDate(dateStr) {
  if (!dateStr) return null;
  return new Date(dateStr).toLocaleDateString("en-IN", { day: "numeric", month: "short", year: "numeric" });
}

function formatFileSize(bytes) {
  if (!bytes) return null;
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function Toast({ message, type, onClose }) {
  useEffect(() => { const t = setTimeout(onClose, 3500); return () => clearTimeout(t); }, [onClose]);
  if (!message) return null;
  return (
    <div style={{ position: "fixed", top: 20, right: 20, zIndex: 9999, padding: "12px 20px", borderRadius: 12, fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 8, background: type === "error" ? "#fef2f2" : "#f0fdf4", border: `1px solid ${type === "error" ? "#fecaca" : "#bbf7d0"}`, color: type === "error" ? "#b91c1c" : "#15803d", boxShadow: "0 4px 20px rgba(0,0,0,0.12)", maxWidth: "calc(100vw - 40px)" }}>
      {type === "error" ? "⚠️" : "✅"} {message}
    </div>
  );
}

function ContentTypeBadge({ type }) {
  const ct = CONTENT_TYPES.find(c => c.value === type) || CONTENT_TYPES[0];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, padding: "2px 8px", borderRadius: 100, background: ct.bg, color: ct.color, whiteSpace: "nowrap" }}>
      {ct.icon} {ct.label}
    </span>
  );
}

function VisibilityBadge({ vis }) {
  const v = VISIBILITY_OPTIONS.find(o => o.value === vis) || VISIBILITY_OPTIONS[0];
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4, fontSize: 10, fontWeight: 700, padding: "2px 7px", borderRadius: 100, background: v.bg, color: v.color, whiteSpace: "nowrap" }}>
      {v.icon} {v.label}
    </span>
  );
}


function TagSelector({ allTags, selectedIds, onChange }) {
  const [input, setInput] = useState("");
  const filtered = allTags.filter(t => !selectedIds.includes(t.id) && t.name.toLowerCase().includes(input.toLowerCase()));
  const selected = allTags.filter(t => selectedIds.includes(t.id));
  return (
    <div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 6, marginBottom: 8 }}>
        {selected.map(t => (
          <span key={t.id} style={{ display: "inline-flex", alignItems: "center", gap: 5, background: "#dbeafe", color: "#2563eb", padding: "3px 10px", borderRadius: 100, fontSize: 12, fontWeight: 600 }}>
            #{t.name}
            <button onClick={() => onChange(selectedIds.filter(id => id !== t.id))} style={{ background: "none", border: "none", cursor: "pointer", color: "#2563eb", lineHeight: 1, padding: 0, fontSize: 12 }}>×</button>
          </span>
        ))}
        {selected.length === 0 && <span style={{ fontSize: 12, color: "#9ca3af" }}>No tags selected</span>}
      </div>
      <input style={inputStyle} value={input} onChange={e => setInput(e.target.value)} placeholder="Search and add tags…" />
      {input && filtered.length > 0 && (
        <div style={{ border: "1px solid #e5e7eb", borderRadius: 10, marginTop: 4, maxHeight: 160, overflowY: "auto", background: "#fff", zIndex: 50, position: "relative" }}>
          {filtered.map(t => (
            <div key={t.id} onClick={() => { onChange([...selectedIds, t.id]); setInput(""); }}
              style={{ padding: "8px 12px", cursor: "pointer", fontSize: 12, color: "#374151" }}
              onMouseEnter={e => e.currentTarget.style.background = "#f9fafb"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              #{t.name} <span style={{ color: "#9ca3af" }}>({t.usageCount} uses)</span>
            </div>
          ))}
        </div>
      )}
      {input && filtered.length === 0 && (
        <div style={{ border: "1px solid #e5e7eb", borderRadius: 10, marginTop: 4, padding: "10px 14px", background: "#f9fafb", fontSize: 12, color: "#9ca3af" }}>
          No matching tags — create one in the Tags Manager
        </div>
      )}
    </div>
  );
}

function AdminTagFilter({ allTags, selectedTagIds, onChange }) {
  const [search, setSearch] = useState("");
  const [expanded, setExpanded] = useState(false);

  const visible = allTags.filter(t =>
    t.usageCount > 0 && (!search || t.name.toLowerCase().includes(search.toLowerCase()))
  );
  const maxInline = 8;
  const showMore = !expanded && visible.length > maxInline;

  return (
    <div style={{ background: "#f9fafb", border: "1px solid #e5e7eb", borderRadius: 10, padding: "12px 14px" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 10 }}>
        <span style={{ fontSize: 11, fontWeight: 700, color: "#6b7280", textTransform: "uppercase", letterSpacing: "0.06em", display: "flex", alignItems: "center", gap: 5 }}>
          <FaFireAlt style={{ color: "#f97316", fontSize: 11 }} />
          Filter by Tag
          {selectedTagIds.length > 0 && (
            <span style={{ fontSize: 10, background: PRIMARY, color: "#fff", padding: "1px 6px", borderRadius: 100 }}>
              {selectedTagIds.length}
            </span>
          )}
        </span>
        <div style={{ display: "flex", gap: 6 }}>
          {selectedTagIds.length > 0 && (
            <button onClick={() => onChange([])} style={{ fontSize: 11, color: "#dc2626", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 3 }}>
              <FaTimes style={{ fontSize: 9 }} /> Clear
            </button>
          )}
        </div>
      </div>
      <div style={{ marginBottom: 8 }}>
        <div style={{ position: "relative" }}>
          <FaSearch style={{ position: "absolute", left: 9, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 11 }} />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tags…"
            style={{ ...inputStyle, paddingLeft: 28, padding: "6px 10px 6px 28px", fontSize: 12 }}
          />
        </div>
      </div>
      <div style={{ display: "flex", flexWrap: "wrap", gap: 5 }}>
        {(expanded ? visible : visible.slice(0, maxInline)).map(tag => {
          const isSelected = selectedTagIds.includes(tag.id);
          return (
            <button
              key={tag.id}
              onClick={() => onChange(isSelected ? selectedTagIds.filter(id => id !== tag.id) : [...selectedTagIds, tag.id])}
              style={{
                padding: "3px 10px", borderRadius: 100,
                border: `1.5px solid ${isSelected ? PRIMARY : "#e5e7eb"}`,
                background: isSelected ? "#eceeff" : "#fff",
                color: isSelected ? PRIMARY : "#6b7280",
                fontSize: 11, fontWeight: isSelected ? 700 : 500,
                cursor: "pointer", display: "inline-flex", alignItems: "center", gap: 4,
                fontFamily: "inherit", transition: "all 0.12s",
              }}
            >
              <span style={{ opacity: 0.6, fontSize: "0.85em" }}>#</span>
              {tag.name}
              <span style={{ fontSize: 9, opacity: 0.6 }}>({tag.usageCount})</span>
            </button>
          );
        })}
        {showMore && (
          <button
            onClick={() => setExpanded(true)}
            style={{ padding: "3px 10px", borderRadius: 100, border: "1.5px dashed #d1d5db", background: "transparent", color: "#9ca3af", fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}
          >
            +{visible.length - maxInline} more
          </button>
        )}
        {expanded && visible.length > maxInline && (
          <button
            onClick={() => setExpanded(false)}
            style={{ padding: "3px 10px", borderRadius: 100, border: "1.5px dashed #d1d5db", background: "transparent", color: "#9ca3af", fontSize: 11, cursor: "pointer", fontFamily: "inherit" }}
          >
            Show less
          </button>
        )}
        {visible.length === 0 && (
          <span style={{ fontSize: 12, color: "#9ca3af" }}>No tags found</span>
        )}
      </div>
    </div>
  );
}


function ContentForm({ initial = {}, services, products, allTags, onSave, onClose, saving }) {
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    title:       initial.title || "",
    description: initial.description || "",
    contentType: initial.contentType || "IMAGE",
    externalUrl: initial.externalUrl || "",
    visibility:  initial.visibility || "PUBLIC",
    credits:     initial.credits || "",
    contentDate: initial.contentDate ? initial.contentDate.split("T")[0] : "",
    serviceId:   initial.serviceId || "",
    productId:   initial.productId || "",
    sortOrder:   initial.sortOrder ?? 0,
    tagIds:      initial.tags?.map(t => t.tagId || t.tag?.id).filter(Boolean) || [],
  });
  const [file, setFile]       = useState(null);
  const [preview, setPreview] = useState(assetUrl(initial.fileUrl || initial.thumbnailUrl) || "");

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const needsFile = ["IMAGE", "PDF"].includes(form.contentType);
  const needsUrl  = ["VIDEO", "EXTERNAL_LINK"].includes(form.contentType);
  const filteredProducts = products.filter(p => !form.serviceId || p.serviceId === parseInt(form.serviceId));

  function handleFile(e) {
    const f = e.target.files?.[0];
    if (!f) return;
    setFile(f);
    if (f.type.startsWith("image/")) setPreview(URL.createObjectURL(f));
    else setPreview("");
  }

  function handleSubmit() {
    if (!form.title.trim()) return;
    const fd = new FormData();
    Object.entries(form).forEach(([k, v]) => {
      if (k === "tagIds") fd.append("tagIds", JSON.stringify(v));
      else if (v !== "" && v !== null && v !== undefined) fd.append(k, v);
    });
    if (file) fd.append("file", file);
    onSave(fd);
  }

  const ct = CONTENT_TYPES.find(c => c.value === form.contentType);

  return (
    <div style={{ overflowY: "auto", flex: 1, padding: "20px 24px" }}>
      {/* Content Type */}
      <div style={{ marginBottom: 18 }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Content Type *</label>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2,1fr)", gap: 8 }}>
          {CONTENT_TYPES.map(t => (
            <button key={t.value} onClick={() => set("contentType", t.value)} style={{ padding: "10px 8px", borderRadius: 10, border: `1.5px solid ${form.contentType === t.value ? t.color : "#e5e7eb"}`, background: form.contentType === t.value ? t.bg : "#fff", color: form.contentType === t.value ? t.color : "#6b7280", cursor: "pointer", fontSize: 12, fontWeight: 600, display: "flex", alignItems: "center", gap: 6 }}>
              <span style={{ fontSize: 15 }}>{t.icon}</span>{t.label}
            </button>
          ))}
        </div>
      </div>

      {needsFile && (
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
            {form.contentType === "IMAGE" ? "Image File" : "PDF File"} {initial.id && <span style={{ fontWeight: 400, color: "#9ca3af" }}>(leave empty to keep current)</span>}
          </label>
          <div onClick={() => fileRef.current?.click()} style={{ border: `2px dashed ${file ? ct.color : "#d1d5db"}`, borderRadius: 12, padding: "18px 14px", cursor: "pointer", textAlign: "center", background: file ? ct.bg : "#f9fafb" }}>
            {preview && form.contentType === "IMAGE"
              ? <img src={preview} alt="preview" style={{ maxHeight: 90, maxWidth: "100%", borderRadius: 8, marginBottom: 8 }} />
              : <FaUpload style={{ fontSize: 22, color: "#d1d5db", marginBottom: 8 }} />
            }
            <div style={{ fontSize: 12, color: "#9ca3af" }}>{file ? file.name : "Click to browse or drag & drop"}</div>
            <div style={{ fontSize: 11, color: "#d1d5db", marginTop: 2 }}>{form.contentType === "IMAGE" ? "JPG, PNG, GIF, WEBP, SVG — max 20 MB" : "PDF — max 20 MB"}</div>
          </div>
          <input ref={fileRef} type="file" accept={form.contentType === "IMAGE" ? "image/*" : ".pdf"} onChange={handleFile} style={{ display: "none" }} />
        </div>
      )}

      {needsUrl && (
        <div style={{ marginBottom: 16 }}>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
            URL * {form.contentType === "VIDEO" && <span style={{ fontWeight: 400, color: "#9ca3af" }}>(YouTube / Vimeo)</span>}
          </label>
          <input style={inputStyle} value={form.externalUrl} onChange={e => set("externalUrl", e.target.value)} placeholder={form.contentType === "VIDEO" ? "https://youtube.com/watch?v=..." : "https://example.com"} />
        </div>
      )}

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Title *</label>
        <input style={inputStyle} value={form.title} onChange={e => set("title", e.target.value)} placeholder="Enter a descriptive title" />
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Description</label>
        <textarea style={{ ...inputStyle, minHeight: 80, resize: "vertical" }} value={form.description} onChange={e => set("description", e.target.value)} placeholder="Describe this content…" />
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Service</label>
          <select style={inputStyle} value={form.serviceId} onChange={e => { set("serviceId", e.target.value); set("productId", ""); }}>
            <option value="">— None —</option>
            {services.filter(s => s.isActive).map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
          </select>
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Product</label>
          <select style={inputStyle} value={form.productId} onChange={e => set("productId", e.target.value)} disabled={!form.serviceId}>
            <option value="">— None —</option>
            {filteredProducts.filter(p => p.isActive).map(p => <option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}
          </select>
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 8 }}>Visibility</label>
        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 8 }}>
          {VISIBILITY_OPTIONS.map(v => (
            <button key={v.value} onClick={() => set("visibility", v.value)} style={{ padding: "9px 10px", borderRadius: 10, border: `1.5px solid ${form.visibility === v.value ? v.color : "#e5e7eb"}`, background: form.visibility === v.value ? v.bg : "#fff", color: form.visibility === v.value ? v.color : "#6b7280", cursor: "pointer", fontSize: 11, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, textAlign: "left" }}>
              <span style={{ fontSize: 13 }}>{v.icon}</span>
              <div>
                <div>{v.label}</div>
                <div style={{ fontSize: 10, fontWeight: 400, opacity: 0.75 }}>{v.desc}</div>
              </div>
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 14, marginBottom: 16 }}>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Content Date</label>
          <input type="date" style={inputStyle} value={form.contentDate} onChange={e => set("contentDate", e.target.value)} />
        </div>
        <div>
          <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Sort Order</label>
          <input type="number" style={inputStyle} value={form.sortOrder} onChange={e => set("sortOrder", parseInt(e.target.value) || 0)} />
        </div>
      </div>

      <div style={{ marginBottom: 16 }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>Credits / Contributors</label>
        <input style={inputStyle} value={form.credits} onChange={e => set("credits", e.target.value)} placeholder="e.g. yourname" />
      </div>

      <div style={{ marginBottom: 20 }}>
        <label style={{ display: "block", fontSize: 12, fontWeight: 600, color: "#374151", marginBottom: 6 }}>
          Tags
          <span style={{ fontWeight: 400, color: "#9ca3af", marginLeft: 6 }}>— associate searchable tags</span>
        </label>
        <TagSelector allTags={allTags} selectedIds={form.tagIds} onChange={ids => set("tagIds", ids)} />
      </div>

      <div style={{ display: "flex", gap: 10, justifyContent: "flex-end", paddingTop: 14, borderTop: "1px solid #f3f4f6" }}>
        <button onClick={onClose} style={{ padding: "9px 18px", borderRadius: 10, border: "1.5px solid #e5e7eb", background: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, color: "#6b7280" }}>Cancel</button>
        <button onClick={handleSubmit} disabled={saving || !form.title.trim()} style={{ padding: "9px 20px", borderRadius: 10, border: "none", background: PRIMARY, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, display: "flex", alignItems: "center", gap: 6, opacity: saving ? 0.7 : 1 }}>
          {saving && <AiOutlineLoading3Quarters style={{ animation: "spin 1s linear infinite" }} />}
          {initial.id ? "Save Changes" : "Upload Content"}
        </button>
      </div>
    </div>
  );
}


function ContentCard({ item, onEdit, onDelete, onToggle, onTagFilter }) {
  const ct = CONTENT_TYPES.find(c => c.value === item.contentType) || CONTENT_TYPES[0];
  const thumbSrc = assetUrl(item.thumbnailUrl);
  const [expanded, setExpanded] = useState(false);

  return (
    <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, overflow: "hidden", transition: "box-shadow 0.2s", opacity: item.isActive ? 1 : 0.6 }}
      onMouseEnter={e => e.currentTarget.style.boxShadow = "0 4px 20px rgba(0,0,0,0.08)"}
      onMouseLeave={e => e.currentTarget.style.boxShadow = "none"}>

      <div style={{ height: 140, background: ct.bg, display: "flex", alignItems: "center", justifyContent: "center", position: "relative", overflow: "hidden" }}>
        {thumbSrc
          ? <img src={thumbSrc} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
          : <span style={{ fontSize: 40, color: ct.color, opacity: 0.5 }}>{ct.icon}</span>
        }
        <div style={{ position: "absolute", top: 8, left: 8 }}>
          <ContentTypeBadge type={item.contentType} />
        </div>
        <div style={{ position: "absolute", top: 8, right: 8 }}>
          <VisibilityBadge vis={item.visibility} />
        </div>
        {!item.isActive && (
          <div style={{ position: "absolute", inset: 0, background: "rgba(0,0,0,0.4)", display: "flex", alignItems: "center", justifyContent: "center" }}>
            <span style={{ fontSize: 11, background: "#fee2e2", color: "#dc2626", padding: "3px 10px", borderRadius: 6, fontWeight: 700, letterSpacing: "0.05em" }}>INACTIVE</span>
          </div>
        )}
      </div>

      <div style={{ padding: "12px 14px 0" }}>
        {(item.service || item.product) && (
          <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 5, display: "flex", alignItems: "center", gap: 4, flexWrap: "wrap" }}>
            {item.service && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3, background: "#f1f5f9", padding: "1px 7px", borderRadius: 4, fontWeight: 500 }}>
                <FaLayerGroup style={{ fontSize: 9 }} /> {item.service.icon} {item.service.name}
              </span>
            )}
            {item.service && item.product && <span>›</span>}
            {item.product && (
              <span style={{ display: "inline-flex", alignItems: "center", gap: 3, background: "#f1f5f9", padding: "1px 7px", borderRadius: 4, fontWeight: 500 }}>
                <FaBoxOpen style={{ fontSize: 9 }} /> {item.product.name}
              </span>
            )}
          </div>
        )}

        <div style={{ fontSize: 13, fontWeight: 700, color: "#111827", marginBottom: 4, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }} title={item.title}>
          {item.title}
        </div>

        {item.description && (
          <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 6, overflow: "hidden", display: "-webkit-box", WebkitLineClamp: 2, WebkitBoxOrient: "vertical", lineHeight: 1.5 }}>
            {item.description}
          </div>
        )}

        {item.credits && (
          <div style={{ fontSize: 11, color: "#9ca3af", display: "flex", alignItems: "center", gap: 4, marginBottom: 6 }}>
            <FaUser style={{ fontSize: 9 }} />
            <span style={{ fontStyle: "italic" }}>{item.credits}</span>
          </div>
        )}

        {item.tags?.length > 0 && (
          <div style={{ display: "flex", flexWrap: "wrap", gap: 4, marginBottom: 8 }}>
            {item.tags.slice(0, 4).map(t => {
              const tagId = t.tagId || t.tag?.id;
              return (
                <button
                  key={tagId}
                  onClick={() => onTagFilter && onTagFilter(tagId)}
                  style={{
                    fontSize: 10, padding: "2px 8px", borderRadius: 100,
                    background: "#eff6ff", color: "#2563eb",
                    border: "1px solid #bfdbfe", cursor: "pointer",
                    fontWeight: 600, fontFamily: "inherit",
                    transition: "all 0.12s",
                  }}
                  title={`Filter by #${t.tag?.name}`}
                >
                  #{t.tag?.name}
                </button>
              );
            })}
            {item.tags.length > 4 && (
              <span style={{ fontSize: 10, background: "#f1f5f9", color: "#9ca3af", padding: "2px 7px", borderRadius: 100 }}>+{item.tags.length - 4} more</span>
            )}
          </div>
        )}

        <button onClick={() => setExpanded(v => !v)} style={{ width: "100%", background: "none", border: "none", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontSize: 10, color: "#9ca3af", padding: "6px 0", fontFamily: "inherit" }}>
          <FaInfoCircle style={{ fontSize: 10 }} />
          {expanded ? "Hide details" : "Show details"}
        </button>

        {expanded && (
          <div style={{ borderTop: "1px solid #f3f4f6", paddingTop: 8, marginBottom: 6 }}>
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 6 }}>
              {item.contentDate && (
                <div style={{ fontSize: 11, color: "#374151", display: "flex", alignItems: "flex-start", gap: 5 }}>
                  <FaCalendarAlt style={{ fontSize: 10, color: "#9ca3af", flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 1 }}>Date</div>
                    {formatDate(item.contentDate)}
                  </div>
                </div>
              )}
              {item.fileSize && (
                <div style={{ fontSize: 11, color: "#374151", display: "flex", alignItems: "flex-start", gap: 5 }}>
                  <FaImage style={{ fontSize: 10, color: "#9ca3af", flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 1 }}>Size</div>
                    {formatFileSize(item.fileSize)}
                  </div>
                </div>
              )}
              {item.mimeType && (
                <div style={{ fontSize: 11, color: "#374151", display: "flex", alignItems: "flex-start", gap: 5 }}>
                  <FaFilePdf style={{ fontSize: 10, color: "#9ca3af", flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 1 }}>Format</div>
                    <div style={{ overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 90 }}>{item.mimeType.split("/")[1]?.toUpperCase() || item.mimeType}</div>
                  </div>
                </div>
              )}
              <div style={{ fontSize: 11, color: "#374151", display: "flex", alignItems: "flex-start", gap: 5 }}>
                <FaSortAmountDown style={{ fontSize: 10, color: "#9ca3af", flexShrink: 0, marginTop: 1 }} />
                <div>
                  <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 1 }}>Sort</div>
                  {item.sortOrder ?? 0}
                </div>
              </div>
              {item.createdAt && (
                <div style={{ fontSize: 11, color: "#374151", display: "flex", alignItems: "flex-start", gap: 5 }}>
                  <FaCalendarAlt style={{ fontSize: 10, color: "#9ca3af", flexShrink: 0, marginTop: 1 }} />
                  <div>
                    <div style={{ fontSize: 10, color: "#9ca3af", marginBottom: 1 }}>Uploaded</div>
                    {formatDate(item.createdAt)}
                  </div>
                </div>
              )}
            </div>
            {item.externalUrl && (
              <div style={{ marginTop: 6, fontSize: 11, color: "#2563eb", display: "flex", alignItems: "center", gap: 5 }}>
                <FaLink style={{ fontSize: 10, flexShrink: 0 }} />
                <a href={item.externalUrl} target="_blank" rel="noopener noreferrer" style={{ color: "#2563eb", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", maxWidth: 180 }}>
                  {item.externalUrl}
                </a>
              </div>
            )}
          </div>
        )}
      </div>

      <div style={{ padding: "8px 14px 12px", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
        <div style={{ display: "flex", gap: 12 }}>
          <span style={{ fontSize: 11, color: "#9ca3af", display: "flex", alignItems: "center", gap: 3 }}>
            <FaEye style={{ fontSize: 10 }} /> {item.viewCount ?? 0}
          </span>
          <span style={{ fontSize: 11, color: "#9ca3af", display: "flex", alignItems: "center", gap: 3 }}>
            <FaHeart style={{ fontSize: 10 }} /> {item.likeCount ?? 0}
          </span>
        </div>
        <div style={{ display: "flex", gap: 5 }}>
          <button onClick={() => onToggle(item.id, item.isActive)} title={item.isActive ? "Hide" : "Show"} style={{ padding: "4px 9px", borderRadius: 6, border: "none", background: item.isActive ? "#fef9c3" : "#dcfce7", color: item.isActive ? "#ca8a04" : "#16a34a", cursor: "pointer", fontSize: 10, fontWeight: 600 }}>
            {item.isActive ? "Hide" : "Show"}
          </button>
          <button onClick={() => onEdit(item)} title="Edit" style={{ padding: "4px 9px", borderRadius: 6, border: "1px solid #e5e7eb", background: "#fff", cursor: "pointer", fontSize: 10, color: "#6b7280", display: "flex", alignItems: "center" }}>
            <FaEdit />
          </button>
          <button onClick={() => onDelete(item.id)} title="Delete" style={{ padding: "4px 9px", borderRadius: 6, border: "none", background: "#fee2e2", color: "#dc2626", cursor: "pointer", fontSize: 10, display: "flex", alignItems: "center" }}>
            <FaTrash />
          </button>
        </div>
      </div>
    </div>
  );
}


function TagsPanel({ tags, token, onRefresh }) {
  const [newName, setNewName]   = useState("");
  const [saving, setSaving]     = useState(false);
  const [search, setSearch]     = useState("");
  const hdrs = { Authorization: `Bearer ${token}` };

  const filtered = tags.filter(t => !search || t.name.toLowerCase().includes(search.toLowerCase()));

  async function createTag() {
    if (!newName.trim()) return;
    setSaving(true);
    try {
      await apiFetch("/api/tags", { method: "POST", headers: { ...hdrs, "Content-Type": "application/json" }, body: JSON.stringify({ name: newName.trim() }) });
      setNewName("");
      onRefresh();
    } catch {}
    setSaving(false);
  }

  async function deleteTag(id) {
    if (!confirm("Delete this tag? It will be removed from all content.")) return;
    try { await apiFetch(`/api/tags/${id}`, { method: "DELETE", headers: hdrs }); onRefresh(); } catch {}
  }

  return (
    <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: 20, marginBottom: 20 }}>
      <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", marginBottom: 14, display: "flex", alignItems: "center", gap: 8 }}>
        <FaTags style={{ color: PRIMARY }} /> Tags Manager
        <span style={{ fontSize: 12, fontWeight: 500, color: "#9ca3af" }}>({tags.length} total)</span>
      </div>

      <div style={{ display: "flex", gap: 8, marginBottom: 14 }}>
        <input
          style={{ ...inputStyle, flex: 1 }}
          value={newName}
          onChange={e => setNewName(e.target.value)}
          onKeyDown={e => e.key === "Enter" && createTag()}
          placeholder="New tag name…"
        />
        <button
          onClick={createTag}
          disabled={saving || !newName.trim()}
          style={{ padding: "9px 16px", background: PRIMARY, border: "none", borderRadius: 10, color: "#fff", cursor: "pointer", fontSize: 13, fontWeight: 600, whiteSpace: "nowrap", opacity: saving || !newName.trim() ? 0.6 : 1 }}
        >
          {saving ? "…" : "+ Add"}
        </button>
      </div>

      {tags.length > 8 && (
        <div style={{ position: "relative", marginBottom: 10 }}>
          <FaSearch style={{ position: "absolute", left: 10, top: "50%", transform: "translateY(-50%)", color: "#9ca3af", fontSize: 11 }} />
          <input
            style={{ ...inputStyle, paddingLeft: 30 }}
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search tags…"
          />
        </div>
      )}

      <div style={{ display: "flex", flexWrap: "wrap", gap: 7 }}>
        {filtered.length === 0 && (
          <div style={{ fontSize: 12, color: "#9ca3af" }}>
            {search ? `No tags match "${search}"` : "No tags yet — create your first tag above."}
          </div>
        )}
        {filtered.map(tag => (
          <div
            key={tag.id}
            style={{
              display: "inline-flex", alignItems: "center", gap: 6,
              background: "#f1f5f9", borderRadius: 100, padding: "5px 12px",
              fontSize: 12, color: "#374151",
              border: "1px solid #e2e8f0",
            }}
          >
            <span style={{ opacity: 0.6, fontSize: "0.85em" }}>#</span>
            <span style={{ fontWeight: 600 }}>{tag.name}</span>
            <span style={{ fontSize: 10, color: "#9ca3af", background: "#e2e8f0", padding: "0 4px", borderRadius: 3, fontWeight: 600 }}>{tag.usageCount ?? 0}</span>
            <button
              onClick={() => deleteTag(tag.id)}
              style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: 12, lineHeight: 1, padding: 0 }}
              onMouseEnter={e => e.currentTarget.style.color = "#dc2626"}
              onMouseLeave={e => e.currentTarget.style.color = "#9ca3af"}
            >
              ×
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}


export default function AdminGalleryPage() {
  const { token } = useAuth();

  const [contents, setContents]     = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, pages: 1 });
  const [services, setServices]     = useState([]);
  const [products, setProducts]     = useState([]);
  const [tags, setTags]             = useState([]);
  const [loading, setLoading]       = useState(true);
  const [saving, setSaving]         = useState(false);
  const [toast, setToast]           = useState({ text: "", type: "success" });
  const [showForm, setShowForm]     = useState(false);
  const [editItem, setEditItem]     = useState(null);
  const [showTagsPanel, setShowTagsPanel] = useState(false);
  const [showTagFilter, setShowTagFilter] = useState(false);

  const [filters, setFilters] = useState({
    search: "", serviceId: "", productId: "", contentType: "", visibility: "",
    sortBy: "createdAt", sortDir: "desc", page: 1,
    tagIds: [], 
  });

  const hdrs = useCallback(() => ({ Authorization: `Bearer ${token}` }), [token]);
  const showToast  = useCallback((text, type = "success") => setToast({ text, type }), []);
  const clearToast = useCallback(() => setToast({ text: "", type: "success" }), []);

  const fetchMeta = useCallback(async () => {
    try {
      const [sd, pd, td] = await Promise.all([
        apiFetch("/api/services/all", { headers: hdrs() }),
        apiFetch("/api/products/all", { headers: hdrs() }),
        apiFetch("/api/tags",         { headers: hdrs() }),
      ]);
      setServices(sd.services || []);
      setProducts(pd.products || []);
      setTags(td.tags || []);
    } catch {}
  }, [hdrs]);

  const fetchContents = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (filters.search)      params.set("search",      filters.search);
    if (filters.serviceId)   params.set("serviceId",   filters.serviceId);
    if (filters.productId)   params.set("productId",   filters.productId);
    if (filters.contentType) params.set("contentType", filters.contentType);
    if (filters.visibility)  params.set("visibility",  filters.visibility);
    if (filters.sortBy)      params.set("sortBy",      filters.sortBy);
    if (filters.sortDir)     params.set("sortDir",     filters.sortDir);
    params.set("page",  filters.page);
    params.set("limit", "20");
    if (filters.tagIds && filters.tagIds.length > 0) {
      params.set("tagIds", filters.tagIds.join(","));
    }
    try {
      const data = await apiFetch(`/api/gallery/admin?${params}`, { headers: hdrs() });
      setContents(data.contents || []);
      setPagination(data.pagination || { total: 0, page: 1, pages: 1 });
    } catch {}
    finally { setLoading(false); }
  }, [filters, hdrs]);

  useEffect(() => { fetchMeta(); }, [fetchMeta]);
  useEffect(() => { fetchContents(); }, [fetchContents]);

  async function saveContent(formData) {
    setSaving(true);
    const isEdit = !!editItem?.id;
    const url    = isEdit ? `/api/gallery/${editItem.id}` : "/api/gallery";
    try {
      const res  = await fetch(`${API_BASE}${url}`, { method: isEdit ? "PUT" : "POST", headers: hdrs(), body: formData });
      const data = await res.json();
      if (!res.ok) return showToast(data.error || "Failed to save", "error");
      showToast(data.message);
      setShowForm(false); setEditItem(null);
      fetchContents();
      fetchMeta(); 
    } finally { setSaving(false); }
  }

  async function deleteContent(id) {
    if (!confirm("Delete this content permanently?")) return;
    try {
      const data = await apiFetch(`/api/gallery/${id}`, { method: "DELETE", headers: hdrs() });
      showToast(data.message);
      fetchContents();
    } catch (e) { showToast(e.message, "error"); }
  }

  async function toggleContent(id, isActive) {
    const fd = new FormData();
    fd.append("isActive", !isActive);
    try {
      const res  = await fetch(`${API_BASE}/api/gallery/${id}`, { method: "PUT", headers: hdrs(), body: fd });
      const data = await res.json();
      if (!res.ok) return showToast(data.error, "error");
      setContents(prev => prev.map(c => c.id === id ? { ...c, isActive: !isActive } : c));
      showToast(data.message);
    } catch (e) { showToast(e.message, "error"); }
  }

  const setFilter = (k, v) => setFilters(p => ({ ...p, [k]: v, page: 1 }));
  const setTagIds = (ids) => setFilters(p => ({ ...p, tagIds: ids, page: 1 }));

  function handleTagFilterFromCard(tagId) {
    setShowTagFilter(true);
    setFilter("tagIds", filters.tagIds.includes(tagId)
      ? filters.tagIds.filter(id => id !== tagId)
      : [...filters.tagIds, tagId]
    );
  }

  const typeCounts = CONTENT_TYPES.map(ct => ({
    ...ct,
    count: contents.filter(c => c.contentType === ct.value).length,
  }));

  const activeFilterCount =
    (filters.search ? 1 : 0) +
    (filters.serviceId ? 1 : 0) +
    (filters.contentType ? 1 : 0) +
    (filters.visibility ? 1 : 0) +
    filters.tagIds.length;

  const topbarRight = (
    <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
      <span style={{ fontSize: 11, color: "#9ca3af", whiteSpace: "nowrap" }}>{pagination.total} items</span>
      <button
        onClick={() => setShowTagsPanel(v => !v)}
        style={{ display: "flex", alignItems: "center", gap: 5, padding: "7px 12px", background: showTagsPanel ? "#eceeff" : "#fff", border: `1px solid ${showTagsPanel ? PRIMARY : "#e5e7eb"}`, borderRadius: 9, color: showTagsPanel ? PRIMARY : "#6b7280", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}
      >
        <FaTags style={{ fontSize: 11 }} /> Tags
      </button>
      <button
        onClick={() => { setEditItem(null); setShowForm(true); }}
        style={{ display: "flex", alignItems: "center", gap: 5, padding: "8px 14px", background: PRIMARY, border: "none", borderRadius: 9, color: "#fff", fontSize: 12, fontWeight: 600, cursor: "pointer", whiteSpace: "nowrap" }}
      >
        <FaPlus style={{ fontSize: 10 }} /> Upload
      </button>
    </div>
  );

  return (
    <AdminLayout topbarTitle="Gallery Content" topbarIcon={<MdPhotoLibrary />} topbarRight={topbarRight}>
      <style>{`
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        input:focus, select:focus, textarea:focus { border-color: ${PRIMARY} !important; }
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; }
        ::-webkit-scrollbar-track { background: transparent; }
        ::-webkit-scrollbar-thumb { background: #d1d5db; border-radius: 2px; }
        button { font-family: inherit; }
        @media (max-width: 768px) {
          .content-grid { grid-template-columns: 1fr 1fr !important; }
          .stats-grid { grid-template-columns: repeat(2,1fr) !important; }
          .filter-bar { flex-direction: column !important; }
          .filter-bar > * { width: 100% !important; flex: unset !important; }
        }
        @media (max-width: 480px) {
          .content-grid { grid-template-columns: 1fr !important; }
          .stats-grid { grid-template-columns: repeat(2,1fr) !important; }
        }
      `}</style>

      {toast.text && <Toast message={toast.text} type={toast.type} onClose={clearToast} />}

      {showForm && (
        <div style={{ position: "fixed", inset: 0, background: "rgba(0,0,0,0.45)", zIndex: 1000, display: "flex", justifyContent: "flex-end" }}>
          <div style={{ width: "100%", maxWidth: 560, background: "#fff", height: "100%", boxShadow: "-8px 0 40px rgba(0,0,0,0.15)", display: "flex", flexDirection: "column" }}>
            <div style={{ padding: "16px 24px", borderBottom: "1px solid #f3f4f6", display: "flex", alignItems: "center", justifyContent: "space-between", flexShrink: 0 }}>
              <span style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>{editItem?.id ? "Edit Content" : "Upload New Content"}</span>
              <button onClick={() => { setShowForm(false); setEditItem(null); }} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 20, color: "#9ca3af" }}><FaTimes /></button>
            </div>
            <ContentForm
              initial={editItem || {}}
              services={services}
              products={products}
              allTags={tags}
              onSave={saveContent}
              onClose={() => { setShowForm(false); setEditItem(null); }}
              saving={saving}
            />
          </div>
        </div>
      )}

      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: 0 }}>Gallery Content</h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>
          Manage all uploaded content. Search by title, description, tags, contributor name, or category.
        </p>
      </div>

      {showTagsPanel && <TagsPanel tags={tags} token={token} onRefresh={fetchMeta} />}

      <div className="stats-grid" style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 10, marginBottom: 20 }}>
        {[
          { label: "Total", value: pagination.total, color: PRIMARY, bg: "#eceeff" },
          ...typeCounts.map(ct => ({ label: ct.label, value: ct.count, color: ct.color, bg: ct.bg })),
        ].map(s => (
          <div key={s.label} style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 10, padding: "12px 14px", display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 32, height: 32, borderRadius: 8, background: s.bg, color: s.color, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14, fontWeight: 700 }}>{s.value}</div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>{s.label}</div>
          </div>
        ))}
      </div>

      <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "14px 16px", marginBottom: 16 }}>
        <div className="filter-bar" style={{ display: "flex", gap: 10, flexWrap: "wrap", alignItems: "center", marginBottom: showTagFilter ? 12 : 0 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 7, background: "#f9fafb", border: "1.5px solid #e5e7eb", borderRadius: 9, padding: "7px 12px", flex: "1 1 200px", minWidth: 200 }}>
            <FaSearch style={{ color: "#9ca3af", fontSize: 11, flexShrink: 0 }} />
            <input
              value={filters.search}
              onChange={e => setFilter("search", e.target.value)}
              placeholder="Title, description, tags, contributor, category…"
              style={{ border: "none", background: "transparent", outline: "none", fontSize: 12, color: "#374151", width: "100%", fontFamily: "inherit" }}
            />
            {filters.search && (
              <button onClick={() => setFilter("search", "")} style={{ background: "none", border: "none", cursor: "pointer", color: "#9ca3af", fontSize: 12, padding: 0 }}>
                <FaTimes />
              </button>
            )}
          </div>

          <select style={{ ...inputStyle, flex: "0 0 auto", width: "auto", minWidth: 120, padding: "7px 10px", fontSize: 12 }} value={filters.serviceId} onChange={e => setFilter("serviceId", e.target.value)}>
            <option value="">All Services</option>
            {services.map(s => <option key={s.id} value={s.id}>{s.icon} {s.name}</option>)}
          </select>

          <select style={{ ...inputStyle, flex: "0 0 auto", width: "auto", minWidth: 110, padding: "7px 10px", fontSize: 12 }} value={filters.contentType} onChange={e => setFilter("contentType", e.target.value)}>
            <option value="">All Types</option>
            {CONTENT_TYPES.map(ct => <option key={ct.value} value={ct.value}>{ct.label}</option>)}
          </select>

          <select style={{ ...inputStyle, flex: "0 0 auto", width: "auto", minWidth: 120, padding: "7px 10px", fontSize: 12 }} value={filters.visibility} onChange={e => setFilter("visibility", e.target.value)}>
            <option value="">All Visibility</option>
            {VISIBILITY_OPTIONS.map(v => <option key={v.value} value={v.value}>{v.label}</option>)}
          </select>

          <select
            style={{ ...inputStyle, flex: "0 0 auto", width: "auto", minWidth: 140, padding: "7px 10px", fontSize: 12 }}
            value={`${filters.sortBy}_${filters.sortDir}`}
            onChange={e => {
              const [k, d] = e.target.value.split("_");
              setFilters(p => ({ ...p, sortBy: k, sortDir: d, page: 1 }));
            }}
          >
            <option value="createdAt_desc">Newest First</option>
            <option value="createdAt_asc">Oldest First</option>
            <option value="viewCount_desc">Most Viewed</option>
            <option value="likeCount_desc">Most Liked</option>
            <option value="title_asc">Title A→Z</option>
          </select>

          <button
            onClick={() => setShowTagFilter(v => !v)}
            style={{
              display: "flex", alignItems: "center", gap: 5,
              padding: "7px 12px", borderRadius: 9,
              border: `1.5px solid ${(showTagFilter || filters.tagIds.length > 0) ? PRIMARY : "#e5e7eb"}`,
              background: (showTagFilter || filters.tagIds.length > 0) ? "#eceeff" : "#fff",
              color: (showTagFilter || filters.tagIds.length > 0) ? PRIMARY : "#6b7280",
              fontSize: 12, fontWeight: 600, cursor: "pointer",
              whiteSpace: "nowrap", fontFamily: "inherit",
            }}
          >
            <FaTags style={{ fontSize: 10 }} />
            Tags
            {filters.tagIds.length > 0 && (
              <span style={{ minWidth: 16, height: 16, background: PRIMARY, color: "#fff", borderRadius: "50%", fontSize: 10, fontWeight: 700, display: "inline-flex", alignItems: "center", justifyContent: "center" }}>
                {filters.tagIds.length}
              </span>
            )}
          </button>

          {activeFilterCount > 0 && (
            <button
              onClick={() => setFilters(p => ({ ...p, search: "", serviceId: "", contentType: "", visibility: "", tagIds: [], page: 1 }))}
              style={{ fontSize: 11, color: "#dc2626", background: "#fee2e2", border: "none", borderRadius: 7, padding: "7px 10px", cursor: "pointer", display: "flex", alignItems: "center", gap: 4, fontFamily: "inherit", whiteSpace: "nowrap" }}
            >
              <FaTimes style={{ fontSize: 9 }} /> Clear ({activeFilterCount})
            </button>
          )}
        </div>

        {showTagFilter && (
          <AdminTagFilter
            allTags={tags}
            selectedTagIds={filters.tagIds}
            onChange={setTagIds}
          />
        )}
      </div>

      {/* Content grid */}
      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <AiOutlineLoading3Quarters style={{ fontSize: 28, color: PRIMARY, animation: "spin 1s linear infinite" }} />
        </div>
      ) : contents.length === 0 ? (
        <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "56px 32px", textAlign: "center", color: "#9ca3af" }}>
          <MdPhotoLibrary style={{ fontSize: 44, marginBottom: 12, display: "block", margin: "0 auto 12px" }} />
          <p style={{ fontWeight: 600, fontSize: 15, color: "#374151" }}>
            {activeFilterCount > 0 ? "No content matches your filters" : "No content yet"}
          </p>
          <p style={{ fontSize: 13, marginTop: 4, marginBottom: 20 }}>
            {activeFilterCount > 0 ? "Try adjusting your search or filters" : "Upload your first gallery item to get started"}
          </p>
          {activeFilterCount > 0 ? (
            <button
              onClick={() => setFilters(p => ({ ...p, search: "", serviceId: "", contentType: "", visibility: "", tagIds: [], page: 1 }))}
              style={{ padding: "10px 22px", background: "#f3f4f6", border: "none", borderRadius: 10, color: "#374151", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
            >
              Clear filters
            </button>
          ) : (
            <button
              onClick={() => { setEditItem(null); setShowForm(true); }}
              style={{ padding: "10px 22px", background: PRIMARY, border: "none", borderRadius: 10, color: "#fff", fontSize: 13, fontWeight: 600, cursor: "pointer" }}
            >
              Upload Content
            </button>
          )}
        </div>
      ) : (
        <>
          <div style={{ fontSize: 12, color: "#9ca3af", marginBottom: 14 }}>
            Showing {contents.length} of {pagination.total} items
            {activeFilterCount > 0 && (
              <span style={{ color: PRIMARY, fontWeight: 600 }}> (filtered)</span>
            )}
          </div>

          <div className="content-grid" style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(260px, 1fr))", gap: 16 }}>
            {contents.map(item => (
              <ContentCard
                key={item.id}
                item={item}
                onEdit={i => { setEditItem(i); setShowForm(true); }}
                onDelete={deleteContent}
                onToggle={toggleContent}
                onTagFilter={handleTagFilterFromCard}
              />
            ))}
          </div>

          {pagination.pages > 1 && (
            <div style={{ display: "flex", justifyContent: "center", alignItems: "center", gap: 6, marginTop: 24, flexWrap: "wrap" }}>
              <button
                onClick={() => setFilters(p => ({ ...p, page: Math.max(1, p.page - 1) }))}
                disabled={filters.page <= 1}
                style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", color: "#374151", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4, opacity: filters.page <= 1 ? 0.4 : 1 }}
              >
                <FaChevronLeft style={{ fontSize: 10 }} /> Prev
              </button>
              {Array.from({ length: Math.min(pagination.pages, 7) }, (_, i) => i + 1).map(p => (
                <button
                  key={p}
                  onClick={() => setFilters(prev => ({ ...prev, page: p }))}
                  style={{ width: 34, height: 34, borderRadius: 8, border: filters.page === p ? "none" : "1px solid #e5e7eb", background: filters.page === p ? PRIMARY : "#fff", color: filters.page === p ? "#fff" : "#374151", cursor: "pointer", fontSize: 13, fontWeight: 600 }}
                >
                  {p}
                </button>
              ))}
              <button
                onClick={() => setFilters(p => ({ ...p, page: Math.min(pagination.pages, p.page + 1) }))}
                disabled={filters.page >= pagination.pages}
                style={{ padding: "7px 12px", borderRadius: 8, border: "1px solid #e5e7eb", background: "#fff", color: "#374151", cursor: "pointer", fontSize: 12, display: "flex", alignItems: "center", gap: 4, opacity: filters.page >= pagination.pages ? 0.4 : 1 }}
              >
                Next <FaChevronLeft style={{ fontSize: 10, transform: "rotate(180deg)" }} />
              </button>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}