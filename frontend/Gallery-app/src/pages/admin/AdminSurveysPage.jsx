import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import {
  FaChartBar, FaPlus, FaTrash, FaEdit, FaTimes,
  FaChevronLeft, FaChevronRight, FaChevronDown, FaChevronUp,
  FaGlobe, FaLock, FaArchive, FaGripVertical,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY   = "#1500fc";
const SECONDARY = "#6a00ff";

const STATUS_META = {
  DRAFT:     { label: "Draft",     color: "#64748b", bg: "#f1f5f9", icon: <FaLock /> },
  PUBLISHED: { label: "Published", color: "#16a34a", bg: "#dcfce7", icon: <FaGlobe /> },
  CLOSED:    { label: "Closed",    color: "#9ca3af", bg: "#f3f4f6", icon: <FaArchive /> },
};

const CHART_TYPES = ["bar", "pie", "number"];

const DEFAULT_COLORS = ["#1500fc", "#6a00ff", "#06b6d4", "#10b981", "#f59e0b", "#ef4444"];

function rowsToJson(rows) {
  return JSON.stringify(
    rows.map(r => ({
      label: r.label,
      value: Number(r.value) || 0,
      ...(r.color ? { color: r.color } : {}),
    }))
  );
}

function jsonToRows(jsonStr) {
  try {
    const parsed = JSON.parse(jsonStr);
    if (!Array.isArray(parsed)) return defaultRows();
    return parsed.map((item, i) => ({
      id:    Date.now() + i,
      label: item.label || "",
      value: String(item.value ?? ""),
      color: item.color || "",
    }));
  } catch {
    return defaultRows();
  }
}

function defaultRows() {
  return [
    { id: Date.now(),     label: "Yes", value: "75", color: "" },
    { id: Date.now() + 1, label: "No",  value: "25", color: "" },
  ];
}

function StatusBadge({ status }) {
  const m = STATUS_META[status] || STATUS_META.DRAFT;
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

function DataRowEditor({ rows, onChange, chartType }) {
  function updateRow(id, field, value) {
    onChange(rows.map(r => r.id === id ? { ...r, [field]: value } : r));
  }
  function addRow() {
    onChange([...rows, { id: Date.now(), label: "", value: "", color: "" }]);
  }
  function removeRow(id) {
    if (rows.length <= 1) return;
    onChange(rows.filter(r => r.id !== id));
  }

  const showColor = chartType === "pie";
  const unit      = chartType === "number" ? "" : "%";

  return (
    <div>
      {/* Column headers */}
      <div style={{
        display: "grid",
        gridTemplateColumns: showColor ? "1fr 80px 36px 28px" : "1fr 80px 28px",
        gap: 6, marginBottom: 6, padding: "0 4px",
      }}>
        <span style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em" }}>Label</span>
        <span style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em" }}>
          Value{unit ? ` (${unit})` : ""}
        </span>
        {showColor && (
          <span style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.05em" }}>Color</span>
        )}
      </div>

      <div style={{ display: "flex", flexDirection: "column", gap: 5 }}>
        {rows.map((row, i) => (
          <div key={row.id} style={{
            display: "grid",
            gridTemplateColumns: showColor ? "1fr 80px 36px 28px" : "1fr 80px 28px",
            gap: 6, alignItems: "center",
          }}>
            <input
              value={row.label}
              onChange={e => updateRow(row.id, "label", e.target.value)}
              placeholder={`Option ${i + 1}`}
              style={rowInputStyle}
            />
            <div style={{ position: "relative" }}>
              <input
                type="number"
                min="0"
                value={row.value}
                onChange={e => updateRow(row.id, "value", e.target.value)}
                placeholder="0"
                style={{ ...rowInputStyle, paddingRight: unit ? 20 : 12 }}
              />
              {unit && (
                <span style={{
                  position: "absolute", right: 8, top: "50%", transform: "translateY(-50%)",
                  fontSize: 11, color: "#9ca3af", pointerEvents: "none",
                }}>
                  {unit}
                </span>
              )}
            </div>
            {showColor && (
              <div style={{ position: "relative", width: 36, height: 32 }}>
                <input
                  type="color"
                  value={row.color || DEFAULT_COLORS[i % DEFAULT_COLORS.length]}
                  onChange={e => updateRow(row.id, "color", e.target.value)}
                  style={{
                    width: "100%", height: "100%", border: "1.5px solid #e2e8f0",
                    borderRadius: 7, cursor: "pointer", padding: 2, background: "#fff",
                  }}
                  title="Pick color"
                />
              </div>
            )}
            <button
              onClick={() => removeRow(row.id)}
              disabled={rows.length <= 1}
              title="Remove row"
              style={{
                width: 28, height: 28, borderRadius: 7,
                border: "1.5px solid #fecaca", background: "#fff1f2",
                color: "#dc2626", cursor: rows.length <= 1 ? "not-allowed" : "pointer",
                display: "flex", alignItems: "center", justifyContent: "center",
                fontSize: 10, opacity: rows.length <= 1 ? 0.35 : 1,
                transition: "opacity 0.15s",
              }}
            >
              <FaTrash />
            </button>
          </div>
        ))}
      </div>

      <button
        onClick={addRow}
        style={{
          marginTop: 8, display: "inline-flex", alignItems: "center", gap: 5,
          padding: "5px 12px", borderRadius: 8,
          border: "1.5px dashed #c7d2fe", background: "#fafafe",
          color: PRIMARY, fontSize: 11.5, fontWeight: 600,
          cursor: "pointer", fontFamily: "inherit", transition: "background 0.15s",
        }}
      >
        <FaPlus style={{ fontSize: 9 }} /> Add row
      </button>
    </div>
  );
}

const rowInputStyle = {
  width: "100%", padding: "7px 10px",
  border: "1.5px solid #e2e8f0", borderRadius: 8,
  fontSize: 12.5, fontFamily: "inherit", outline: "none",
  boxSizing: "border-box", background: "#fff",
};

function MiniChart({ result }) {
  let items = [];
  try { items = JSON.parse(result.data); } catch { return null; }
  if (!items.length) return null;

  const max = Math.max(...items.map(i => Number(i.value) || 0));

  if (result.chartType === "number") {
    return (
      <div style={{ display: "flex", gap: 10, flexWrap: "wrap" }}>
        {items.map((item, i) => (
          <div key={i} style={{ textAlign: "center", padding: "8px 14px", background: "#eceeff", borderRadius: 10 }}>
            <div style={{ fontSize: 22, fontWeight: 800, color: PRIMARY }}>{item.value}</div>
            <div style={{ fontSize: 10, color: "#64748b", marginTop: 2 }}>{item.label}</div>
          </div>
        ))}
      </div>
    );
  }

  if (result.chartType === "pie") {
    const total = items.reduce((s, i) => s + Number(i.value), 0);
    return (
      <div style={{ display: "flex", gap: 12, alignItems: "center", flexWrap: "wrap" }}>
        <svg width={80} height={80} viewBox="0 0 36 36">
          {(() => {
            let offset = 0;
            return items.map((item, i) => {
              const pct   = total ? (Number(item.value) / total) * 100 : 0;
              const color = item.color || DEFAULT_COLORS[i % DEFAULT_COLORS.length];
              const el = (
                <circle key={i} cx="18" cy="18" r="15.9155"
                  fill="transparent" stroke={color} strokeWidth="3.5"
                  strokeDasharray={`${pct} ${100 - pct}`}
                  strokeDashoffset={-offset}
                  style={{ transform: "rotate(-90deg)", transformOrigin: "50% 50%" }}
                />
              );
              offset += pct;
              return el;
            });
          })()}
        </svg>
        <div style={{ display: "flex", flexDirection: "column", gap: 4 }}>
          {items.map((item, i) => (
            <div key={i} style={{ display: "flex", alignItems: "center", gap: 6, fontSize: 11 }}>
              <span style={{ width: 8, height: 8, borderRadius: "50%", background: item.color || DEFAULT_COLORS[i % DEFAULT_COLORS.length], flexShrink: 0 }} />
              <span style={{ color: "#374151" }}>{item.label}</span>
              <span style={{ color: "#9ca3af", fontWeight: 600 }}>{item.value}%</span>
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
      {items.map((item, i) => (
        <div key={i}>
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 11, marginBottom: 3 }}>
            <span style={{ color: "#374151", fontWeight: 500 }}>{item.label}</span>
            <span style={{ color: PRIMARY, fontWeight: 700 }}>{item.value}%</span>
          </div>
          <div style={{ height: 7, background: "#f1f5f9", borderRadius: 100, overflow: "hidden" }}>
            <div style={{
              height: "100%", borderRadius: 100,
              background: item.color || `linear-gradient(90deg, ${PRIMARY}, ${SECONDARY})`,
              width: `${max ? (Number(item.value) / max) * 100 : 0}%`,
              transition: "width 0.6s cubic-bezier(.4,0,.2,1)",
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function ResultEditor({ result, onUpdate, onDelete }) {
  const [open,   setOpen]   = useState(false);
  const [saving, setSaving] = useState(false);

  const [question,  setQuestion]  = useState(result.question);
  const [chartType, setChartType] = useState(result.chartType || "bar");
  const [rows,      setRows]      = useState(() => jsonToRows(result.data));

  async function save() {
    setSaving(true);
    await onUpdate(result.id, {
      question,
      chartType,
      data: rowsToJson(rows),
    });
    setSaving(false);
    setOpen(false);
  }

  const previewResult = { ...result, question, chartType, data: rowsToJson(rows) };

  const inputStyle = {
    width: "100%", padding: "8px 12px",
    border: "1.5px solid #e2e8f0", borderRadius: 8,
    fontSize: 12.5, fontFamily: "inherit", outline: "none",
    boxSizing: "border-box", background: "#fff",
  };

  return (
    <div style={{ border: "1px solid #e8eaf2", borderRadius: 12, overflow: "hidden", marginBottom: 8 }}>
      <div style={{
        display: "flex", alignItems: "center", justifyContent: "space-between",
        padding: "11px 14px", background: "#fafafe", cursor: "pointer",
      }} onClick={() => setOpen(o => !o)}>
        <div>
          <div style={{ fontSize: 12.5, fontWeight: 600, color: "#0f172a" }}>{result.question}</div>
          <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>
            Chart: {result.chartType} · {rows.length} data points
          </div>
        </div>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <button
            onClick={e => { e.stopPropagation(); onDelete(result.id); }}
            style={{ background: "none", border: "none", cursor: "pointer", color: "#dc2626", padding: "3px 6px", borderRadius: 6, fontSize: 11 }}
          >
            <FaTrash />
          </button>
          {open
            ? <FaChevronUp   style={{ fontSize: 10, color: "#9ca3af" }} />
            : <FaChevronDown style={{ fontSize: 10, color: "#9ca3af" }} />
          }
        </div>
      </div>

      {open && (
        <div style={{ padding: 14, borderTop: "1px solid #e8eaf2" }}>
          <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 10, marginBottom: 12 }}>
            <input
              style={inputStyle}
              value={question}
              onChange={e => setQuestion(e.target.value)}
              placeholder="Question"
            />
            <select
              style={{ ...inputStyle, width: "auto" }}
              value={chartType}
              onChange={e => {
                setChartType(e.target.value);
              }}
            >
              {CHART_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
            </select>
          </div>

          <label style={{ fontSize: 11, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 8 }}>
            Data
          </label>
          <DataRowEditor rows={rows} onChange={setRows} chartType={chartType} />

          <div style={{ marginTop: 14, padding: "12px 14px", background: "#fafafe", borderRadius: 9 }}>
            <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", marginBottom: 10 }}>Preview</div>
            <MiniChart result={previewResult} />
          </div>

          <div style={{ marginTop: 12, display: "flex", justifyContent: "flex-end", gap: 8 }}>
            <button
              onClick={() => setOpen(false)}
              style={{ padding: "7px 14px", borderRadius: 8, border: "1.5px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
            >
              Cancel
            </button>
            <button
              onClick={save}
              disabled={saving}
              style={{ padding: "7px 14px", borderRadius: 8, border: "none", background: `linear-gradient(135deg, ${PRIMARY}, ${SECONDARY})`, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 6 }}
            >
              {saving && <AiOutlineLoading3Quarters style={{ animation: "spin 1s linear infinite", fontSize: 11 }} />}
              Save
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

function SurveyModal({ survey, services, products, onClose, onSave }) {
  const isEdit = Boolean(survey?.id);
  const [form, setForm] = useState({
    title:       survey?.title       || "",
    description: survey?.description || "",
    status:      survey?.status      || "DRAFT",
    serviceId:   survey?.serviceId   || "",
    productId:   survey?.productId   || "",
    sortOrder:   survey?.sortOrder   || 0,
  });

  const [results,      setResults]      = useState(survey?.results || []);
  const [addingResult, setAddingResult] = useState(false);

  const [newQuestion,  setNewQuestion]  = useState("");
  const [newChartType, setNewChartType] = useState("bar");
  const [newRows,      setNewRows]      = useState(defaultRows());

  const [saving, setSaving] = useState(false);
  const [error,  setError]  = useState("");

  const { token } = useAuth();
  const hdrs = () => ({ Authorization: `Bearer ${token}`, "Content-Type": "application/json" });

  function set(k, v) { setForm(p => ({ ...p, [k]: v })); }

  async function handleSave() {
    if (!form.title.trim()) { setError("Title is required."); return; }
    setSaving(true); setError("");
    try {
      await onSave(form, survey?.id);
      onClose();
    } catch (e) { setError(e.message); }
    setSaving(false);
  }

  async function handleAddResult() {
    if (!newQuestion.trim()) return;
    try {
      const res  = await fetch(`/api/surveys/${survey.id}/results`, {
        method: "POST", headers: hdrs(),
        body: JSON.stringify({
          question:  newQuestion,
          chartType: newChartType,
          data:      rowsToJson(newRows),
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setResults(p => [...p, data.result]);
      // Reset form
      setNewQuestion("");
      setNewChartType("bar");
      setNewRows(defaultRows());
      setAddingResult(false);
    } catch (e) { setError(e.message); }
  }

  async function handleUpdateResult(resultId, form) {
    const res  = await fetch(`/api/surveys/results/${resultId}`, {
      method: "PATCH", headers: hdrs(), body: JSON.stringify(form),
    });
    const data = await res.json();
    if (!res.ok) throw new Error(data.error);
    setResults(p => p.map(r => r.id === resultId ? data.result : r));
  }

  async function handleDeleteResult(resultId) {
    if (!confirm("Delete this result?")) return;
    await fetch(`/api/surveys/results/${resultId}`, { method: "DELETE", headers: hdrs() });
    setResults(p => p.filter(r => r.id !== resultId));
  }

  const inputStyle = {
    width: "100%", padding: "9px 13px",
    border: "1.5px solid #e2e8f0", borderRadius: 9,
    fontSize: 13, fontFamily: "inherit", outline: "none",
    boxSizing: "border-box", background: "#fff",
  };

  const addPreviewResult = {
    chartType: newChartType,
    data: rowsToJson(newRows),
  };

  return (
    <div style={{ position: "fixed", inset: 0, background: "rgba(15,23,42,0.55)", zIndex: 2000, display: "flex", alignItems: "center", justifyContent: "center", padding: 20, backdropFilter: "blur(4px)" }}>
      <div style={{ background: "#fff", borderRadius: 20, width: "100%", maxWidth: 640, maxHeight: "92vh", overflow: "hidden", display: "flex", flexDirection: "column", boxShadow: "0 24px 64px rgba(0,0,0,0.18)", animation: "tmFadeUp 0.22s cubic-bezier(.4,0,.2,1)" }}>

        <div style={{ padding: "18px 22px", borderBottom: "1px solid #f1f5f9", display: "flex", alignItems: "center", justifyContent: "space-between" }}>
          <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
            <div style={{ width: 34, height: 34, borderRadius: 9, background: "#eceeff", color: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 14 }}>
              <FaChartBar />
            </div>
            <span style={{ fontSize: 15, fontWeight: 700, color: "#0f172a" }}>
              {isEdit ? "Edit Survey" : "Create Survey"}
            </span>
          </div>
          <button onClick={onClose} style={{ background: "none", border: "none", cursor: "pointer", fontSize: 18, color: "#9ca3af" }}><FaTimes /></button>
        </div>

        <div style={{ padding: "20px 22px", overflowY: "auto", flex: 1, display: "flex", flexDirection: "column", gap: 12 }}>
          {error && (
            <div style={{ background: "#fef2f2", border: "1px solid #fecaca", color: "#b91c1c", borderRadius: 9, padding: "9px 13px", fontSize: 12.5 }}>{error}</div>
          )}

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Survey Title *</label>
            <input style={inputStyle} value={form.title} onChange={e => set("title", e.target.value)} placeholder="e.g. Customer Satisfaction Q1 2025" />
          </div>

          <div>
            <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Description</label>
            <textarea style={{ ...inputStyle, resize: "vertical", minHeight: 70 }} value={form.description} onChange={e => set("description", e.target.value)} placeholder="Brief summary of this survey…" />
          </div>

          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 10 }}>
            <div>
              <label style={{ fontSize: 11.5, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 5 }}>Status</label>
              <select style={inputStyle} value={form.status} onChange={e => set("status", e.target.value)}>
                <option value="DRAFT">Draft</option>
                <option value="PUBLISHED">Published</option>
                <option value="CLOSED">Closed</option>
              </select>
            </div>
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

          {isEdit && (
            <div style={{ marginTop: 4 }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 12 }}>
                <div>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#0f172a" }}>Survey Results</div>
                  <div style={{ fontSize: 11.5, color: "#64748b" }}>{results.length} question{results.length !== 1 ? "s" : ""}</div>
                </div>
                <button
                  onClick={() => setAddingResult(true)}
                  style={{ display: "inline-flex", alignItems: "center", gap: 6, padding: "6px 13px", borderRadius: 8, border: "none", background: "#eceeff", color: PRIMARY, fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
                >
                  <FaPlus style={{ fontSize: 9 }} /> Add Question
                </button>
              </div>

              {results.map(r => (
                <ResultEditor key={r.id} result={r} onUpdate={handleUpdateResult} onDelete={handleDeleteResult} />
              ))}

              {addingResult && (
                <div style={{ border: "1.5px solid #c7d2fe", borderRadius: 12, padding: 16, background: "#fafafe" }}>
                  <div style={{ fontSize: 12, fontWeight: 700, color: PRIMARY, marginBottom: 12 }}>New Question</div>

                  <div style={{ display: "grid", gridTemplateColumns: "1fr auto", gap: 8, marginBottom: 12 }}>
                    <input
                      style={{ ...inputStyle, fontSize: 12.5 }}
                      placeholder="e.g. How satisfied are you with our service?"
                      value={newQuestion}
                      onChange={e => setNewQuestion(e.target.value)}
                    />
                    <select
                      style={{ ...inputStyle, width: "auto", fontSize: 12.5 }}
                      value={newChartType}
                      onChange={e => setNewChartType(e.target.value)}
                    >
                      {CHART_TYPES.map(c => <option key={c} value={c}>{c}</option>)}
                    </select>
                  </div>

                  <label style={{ fontSize: 11, fontWeight: 600, color: "#64748b", display: "block", marginBottom: 8 }}>
                    Data
                  </label>
                  <DataRowEditor rows={newRows} onChange={setNewRows} chartType={newChartType} />

                  {newRows.some(r => r.label && r.value) && (
                    <div style={{ marginTop: 12, padding: "10px 12px", background: "#fff", border: "1px solid #e8eaf2", borderRadius: 9 }}>
                      <div style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", marginBottom: 8 }}>Preview</div>
                      <MiniChart result={addPreviewResult} />
                    </div>
                  )}

                  <div style={{ marginTop: 12, display: "flex", gap: 8, justifyContent: "flex-end" }}>
                    <button
                      onClick={() => { setAddingResult(false); setNewQuestion(""); setNewChartType("bar"); setNewRows(defaultRows()); }}
                      style={{ padding: "6px 13px", borderRadius: 8, border: "1.5px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: 12, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}
                    >
                      Cancel
                    </button>
                    <button
                      onClick={handleAddResult}
                      style={{ padding: "6px 13px", borderRadius: 8, border: "none", background: `linear-gradient(135deg, ${PRIMARY}, ${SECONDARY})`, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit" }}
                    >
                      Add Question
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}

          {!isEdit && (
            <div style={{ background: "#f8f9ff", border: "1px solid #e8eaf2", borderRadius: 10, padding: "10px 14px", fontSize: 12, color: "#64748b" }}>
              💡 Save the survey first, then you can add individual question results.
            </div>
          )}
        </div>

        <div style={{ padding: "14px 22px", borderTop: "1px solid #f1f5f9", display: "flex", gap: 10, justifyContent: "flex-end" }}>
          <button onClick={onClose} style={{ padding: "9px 18px", borderRadius: 9, border: "1.5px solid #e2e8f0", background: "#fff", color: "#64748b", fontSize: 13, fontWeight: 600, cursor: "pointer", fontFamily: "inherit" }}>
            Cancel
          </button>
          <button onClick={handleSave} disabled={saving} style={{ padding: "9px 20px", borderRadius: 9, border: "none", background: `linear-gradient(135deg, ${PRIMARY}, ${SECONDARY})`, color: "#fff", fontSize: 13, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", display: "flex", alignItems: "center", gap: 7, opacity: saving ? 0.7 : 1, boxShadow: "0 4px 14px rgba(21,0,252,0.25)" }}>
            {saving && <AiOutlineLoading3Quarters style={{ animation: "spin 1s linear infinite", fontSize: 13 }} />}
            {saving ? "Saving…" : isEdit ? "Save Changes" : "Create Survey"}
          </button>
        </div>
      </div>
    </div>
  );
}

export default function AdminSurveysPage() {
  const { token } = useAuth();

  const [data,     setData]     = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [filters,  setFilters]  = useState({ status: "", page: 1 });
  const [modal,    setModal]    = useState(null);

  const hdrs = useCallback(() => ({
    Authorization: `Bearer ${token}`,
    "Content-Type": "application/json",
  }), [token]);

  useEffect(() => {
    Promise.all([
      fetch("/api/services", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
      fetch("/api/products", { headers: { Authorization: `Bearer ${token}` } }).then(r => r.json()),
    ]).then(([s, p]) => {
      setServices(s.services || s || []);
      setProducts(p.products || p || []);
    }).catch(() => {});
  }, [token]);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams({ page: filters.page, limit: 20 });
    if (filters.status) params.set("status", filters.status);
    try {
      const res = await fetch(`/api/surveys/admin?${params}`, { headers: hdrs() });
      setData(await res.json());
    } catch { setData(null); }
    setLoading(false);
  }, [filters, hdrs]);

  useEffect(() => { fetchData(); }, [fetchData]);

  async function handleSave(form, id) {
    const url    = id ? `/api/surveys/${id}` : "/api/surveys";
    const method = id ? "PATCH" : "POST";
    const res    = await fetch(url, { method, headers: hdrs(), body: JSON.stringify(form) });
    const json   = await res.json();
    if (!res.ok) throw new Error(json.error || "Save failed");
    fetchData();
  }

  async function handleQuickStatus(id, status) {
    await fetch(`/api/surveys/${id}`, { method: "PATCH", headers: hdrs(), body: JSON.stringify({ status }) });
    fetchData();
  }

  async function handleDelete(id) {
    if (!confirm("Delete this survey and all its results?")) return;
    await fetch(`/api/surveys/${id}`, { method: "DELETE", headers: hdrs() });
    fetchData();
  }

  async function openEdit(survey) {
    const res  = await fetch(`/api/surveys/${survey.id}`, { headers: hdrs() });
    const data = await res.json();
    setModal({ survey: data.survey });
  }

  const surveys    = data?.surveys    || [];
  const pagination = data?.pagination || { page: 1, pages: 1, total: 0 };

  return (
    <AdminLayout
      topbarTitle="Surveys"
      topbarIcon={<FaChartBar />}
      topbarRight={<span style={{ fontSize: 11, color: "#9ca3af" }}>{pagination.total} total</span>}
    >
      <style>{`
        @keyframes spin     { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes tmFadeUp { from{opacity:0;transform:translateY(12px)} to{opacity:1;transform:none} }
        * { box-sizing: border-box; }
        .sv-row:hover td { background: #fafafe; }
        .sv-action-btn { background: none; border: none; cursor: pointer; padding: 5px 8px; border-radius: 7px; font-size: 12px; font-family: inherit; font-weight: 600; display: inline-flex; align-items: center; gap: 4px; transition: background 0.15s; }
        .sv-action-btn.publish { color: #16a34a; } .sv-action-btn.publish:hover { background: #dcfce7; }
        .sv-action-btn.close   { color: #64748b; } .sv-action-btn.close:hover   { background: #f1f5f9; }
        .sv-action-btn.edit    { color: #2563eb; } .sv-action-btn.edit:hover    { background: #eff6ff; }
        .sv-action-btn.del     { color: #dc2626; } .sv-action-btn.del:hover     { background: #fef2f2; }
      `}</style>

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: "0 0 4px", fontFamily: "'Bricolage Grotesque', sans-serif" }}>
          Surveys & Results
        </h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: 0 }}>
          Publish survey results and feedback data linked to services or products.
        </p>
      </div>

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
              fontSize: 11.5, fontWeight: 600, cursor: "pointer", fontFamily: "inherit", transition: "all 0.15s",
            }}
          >
            {v.icon} {v.label}
          </button>
        ))}
        <button
          onClick={() => setModal({})}
          style={{ marginLeft: "auto", display: "inline-flex", alignItems: "center", gap: 7, padding: "6px 16px", borderRadius: 100, border: "none", background: `linear-gradient(135deg, ${PRIMARY}, ${SECONDARY})`, color: "#fff", fontSize: 12, fontWeight: 700, cursor: "pointer", fontFamily: "inherit", boxShadow: "0 3px 10px rgba(21,0,252,0.25)" }}
        >
          <FaPlus style={{ fontSize: 10 }} /> Create Survey
        </button>
      </div>

      <div style={{ background: "#fff", border: "1px solid #ece8ff", borderRadius: 18, boxShadow: "0 4px 20px rgba(21,0,252,0.06)", overflow: "hidden" }}>
        {loading ? (
          <div style={{ display: "flex", justifyContent: "center", padding: 56 }}>
            <AiOutlineLoading3Quarters style={{ fontSize: 28, color: PRIMARY, animation: "spin 1s linear infinite" }} />
          </div>
        ) : surveys.length === 0 ? (
          <div style={{ textAlign: "center", padding: "48px 32px", color: "#94a3b8" }}>
            <div style={{ width: 56, height: 56, borderRadius: 16, background: "#eceeff", color: PRIMARY, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 22, margin: "0 auto 14px" }}>
              <FaChartBar />
            </div>
            <p style={{ fontWeight: 700, fontSize: 14, color: "#374151", margin: "0 0 4px" }}>No surveys yet</p>
            <p style={{ fontSize: 12.5, margin: 0 }}>Create your first survey to publish results.</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 13 }}>
              <thead>
                <tr style={{ background: "#fafafe", borderBottom: "1px solid #f1f5f9" }}>
                  {["Title", "Linked To", "Questions", "Status", "Published", ""].map(h => (
                    <th key={h} style={{ padding: "9px 14px", textAlign: "left", fontWeight: 700, color: "#9ca3af", fontSize: 10, textTransform: "uppercase", letterSpacing: "0.06em", whiteSpace: "nowrap" }}>
                      {h}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {surveys.map(s => (
                  <tr key={s.id} className="sv-row" style={{ borderBottom: "1px solid #f8fafc" }}>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ fontWeight: 600, color: "#0f172a", fontSize: 13 }}>{s.title}</div>
                      {s.description && <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2 }}>{s.description.slice(0, 60)}{s.description.length > 60 ? "…" : ""}</div>}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      {s.service && <span style={{ fontSize: 11, color: PRIMARY, background: "#eceeff", padding: "2px 8px", borderRadius: 100, fontWeight: 600 }}>{s.service.icon} {s.service.name}</span>}
                      {s.product && <span style={{ fontSize: 11, color: "#7c3aed", background: "#ede9fe", padding: "2px 8px", borderRadius: 100, fontWeight: 600 }}>{s.product.icon} {s.product.name}</span>}
                      {!s.service && !s.product && <span style={{ color: "#d1d5db", fontSize: 12 }}>—</span>}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <span style={{ fontSize: 12, fontWeight: 700, color: PRIMARY, background: "#eceeff", padding: "2px 9px", borderRadius: 100 }}>
                        {s._count?.results ?? s.results?.length ?? 0}
                      </span>
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <StatusBadge status={s.status} />
                    </td>
                    <td style={{ padding: "12px 14px", color: "#94a3b8", fontSize: 12, whiteSpace: "nowrap" }}>
                      {s.publishedAt ? new Date(s.publishedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" }) : "—"}
                    </td>
                    <td style={{ padding: "12px 14px" }}>
                      <div style={{ display: "flex", alignItems: "center", gap: 2 }}>
                        {s.status === "DRAFT"     && <button className="sv-action-btn publish" onClick={() => handleQuickStatus(s.id, "PUBLISHED")}><FaGlobe style={{ fontSize: 10 }} /> Publish</button>}
                        {s.status === "PUBLISHED" && <button className="sv-action-btn close"   onClick={() => handleQuickStatus(s.id, "CLOSED")}><FaArchive style={{ fontSize: 10 }} /> Close</button>}
                        <button className="sv-action-btn edit" onClick={() => openEdit(s)}><FaEdit style={{ fontSize: 10 }} /></button>
                        <button className="sv-action-btn del"  onClick={() => handleDelete(s.id)}><FaTrash style={{ fontSize: 10 }} /></button>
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
        <SurveyModal
          survey={modal.survey}
          services={services}
          products={products}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}
    </AdminLayout>
  );
}