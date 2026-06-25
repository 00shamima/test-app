import { useState, useEffect } from "react";
import { FaChartBar, FaSearch, FaTimes, FaExternalLinkAlt, FaChevronDown, FaChevronUp } from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { usePublicData } from "./usePublicData";

const PRIMARY   = "#1500fc";
const SECONDARY = "#6a00ff";
const COLORS    = ["#1500fc","#6a00ff","#06b6d4","#10b981","#f59e0b","#ef4444","#8b5cf6","#ec4899"];

function BarChart({ items }) {
  if (!items?.length) return null;
  const max = Math.max(...items.map(i => Number(i.value) || 0));
  return (
    <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
      {items.map((item, i) => (
        <div key={i}>
          <div style={{ display:"flex", justifyContent:"space-between", fontSize:12, marginBottom:4 }}>
            <span style={{ color:"#374151", fontWeight:500 }}>{item.label}</span>
            <span style={{ color:PRIMARY, fontWeight:700 }}>{item.value}{typeof item.value === "number" && item.value <= 100 ? "%" : ""}</span>
          </div>
          <div style={{ height:8, background:"#f1f5f9", borderRadius:100, overflow:"hidden" }}>
            <div style={{
              height:"100%", borderRadius:100,
              background: item.color || `linear-gradient(90deg, ${COLORS[i % COLORS.length]}, ${COLORS[(i+1) % COLORS.length]})`,
              width:`${max ? (Number(item.value) / max) * 100 : 0}%`,
              transition:"width 0.8s cubic-bezier(.4,0,.2,1)",
            }} />
          </div>
        </div>
      ))}
    </div>
  );
}

function PieChart({ items }) {
  if (!items?.length) return null;
  const total = items.reduce((s, i) => s + Number(i.value), 0);
  let offset = 0;

  return (
    <div style={{ display:"flex", gap:20, alignItems:"center", flexWrap:"wrap" }}>
      <svg width={120} height={120} viewBox="0 0 36 36" style={{ flexShrink:0 }}>
        {items.map((item, i) => {
          const pct = total ? (Number(item.value) / total) * 100 : 0;
          const color = item.color || COLORS[i % COLORS.length];
          const el = (
            <circle key={i} cx="18" cy="18" r="15.9155"
              fill="transparent" stroke={color} strokeWidth="4"
              strokeDasharray={`${pct} ${100 - pct}`}
              strokeDashoffset={-offset}
              style={{ transform:"rotate(-90deg)", transformOrigin:"50% 50%" }}
            />
          );
          offset += pct;
          return el;
        })}
        <circle cx="18" cy="18" r="12" fill="#fff" />
        <text x="18" y="20" textAnchor="middle" fontSize="4.5" fontWeight="700" fill={PRIMARY}>
          {total}%
        </text>
      </svg>
      <div style={{ display:"flex", flexDirection:"column", gap:6, flex:1 }}>
        {items.map((item, i) => (
          <div key={i} style={{ display:"flex", alignItems:"center", gap:7, fontSize:12 }}>
            <span style={{ width:10, height:10, borderRadius:"50%", background: item.color || COLORS[i % COLORS.length], flexShrink:0 }} />
            <span style={{ color:"#374151", flex:1 }}>{item.label}</span>
            <span style={{ color:PRIMARY, fontWeight:700 }}>{item.value}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function NumberChart({ items }) {
  if (!items?.length) return null;
  return (
    <div style={{ display:"flex", gap:12, flexWrap:"wrap" }}>
      {items.map((item, i) => (
        <div key={i} style={{
          flex:"1 1 100px", textAlign:"center",
          background:"linear-gradient(135deg, #eceeff, #f5f2ff)",
          borderRadius:14, padding:"16px 12px",
        }}>
          <div style={{ fontSize:28, fontWeight:800, color:PRIMARY, lineHeight:1, fontFamily:"'Bricolage Grotesque',sans-serif" }}>
            {item.value}
          </div>
          <div style={{ fontSize:11, color:"#6b7280", marginTop:5, fontWeight:500 }}>{item.label}</div>
        </div>
      ))}
    </div>
  );
}

function Chart({ chartType, data }) {
  let items = [];
  try { items = typeof data === "string" ? JSON.parse(data) : data; } catch { return <p style={{ color:"#9ca3af", fontSize:12 }}>Invalid chart data.</p>; }
  if (!items?.length) return null;
  if (chartType === "pie")    return <PieChart items={items} />;
  if (chartType === "number") return <NumberChart items={items} />;
  return <BarChart items={items} />;
}

function SurveyCard({ survey, index }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="sv-card" style={{ animationDelay:`${index * 60}ms` }}>
      <div className="sv-card-header">
        <div style={{ flex:1 }}>
          <div style={{ display:"flex", alignItems:"center", gap:8, flexWrap:"wrap", marginBottom:6 }}>
            <div className="sv-card-icon"><FaChartBar /></div>
            <h3 className="sv-card-title">{survey.title}</h3>
          </div>
          {survey.description && (
            <p className="sv-card-desc">{survey.description}</p>
          )}
          <div style={{ display:"flex", gap:6, flexWrap:"wrap", marginTop:8 }}>
            {survey.service && (
              <span className="sv-chip sv-chip-service">{survey.service.icon} {survey.service.name}</span>
            )}
            {survey.product && (
              <span className="sv-chip sv-chip-product">{survey.product.icon} {survey.product.name}</span>
            )}
            {survey.publishedAt && (
              <span className="sv-chip sv-chip-date">
                📅 {new Date(survey.publishedAt).toLocaleDateString("en-US", { month:"short", day:"numeric", year:"numeric" })}
              </span>
            )}
            <span className="sv-chip sv-chip-count">
              {survey.results?.length ?? 0} question{(survey.results?.length ?? 0) !== 1 ? "s" : ""}
            </span>
          </div>
        </div>
        <button className="sv-toggle-btn" onClick={() => setOpen(v => !v)}>
          {open ? <FaChevronUp style={{ fontSize:11 }} /> : <FaChevronDown style={{ fontSize:11 }} />}
          {open ? "Hide" : "View Results"}
        </button>
      </div>

      {open && survey.results?.length > 0 && (
        <div className="sv-results">
          {survey.results.map((result, i) => (
            <div key={result.id} className="sv-result-block">
              <div className="sv-result-q">
                <span className="sv-result-num">{i + 1}</span>
                {result.question}
              </div>
              <div className="sv-result-chart">
                <Chart chartType={result.chartType} data={result.data} />
              </div>
            </div>
          ))}
        </div>
      )}

      {open && (!survey.results || survey.results.length === 0) && (
        <div className="sv-no-results">No results data available yet.</div>
      )}
    </div>
  );
}

export default function SurveysPage() {
  const { visibleServices, visibleProducts } = usePublicData();

  const [surveys,   setSurveys]   = useState([]);
  const [loading,   setLoading]   = useState(true);
  const [search,    setSearch]    = useState("");
  const [filterSvc, setFilterSvc] = useState("");
  const [filterPrd, setFilterPrd] = useState("");

  useEffect(() => {
    setLoading(true);
    fetch("/api/surveys?limit=50")
      .then(r => r.json())
      .then(d => setSurveys(d.surveys || []))
      .catch(() => setSurveys([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = surveys.filter(s => {
    if (filterSvc && String(s.serviceId) !== filterSvc) return false;
    if (filterPrd && String(s.productId) !== filterPrd) return false;
    if (search.trim()) {
      const q = search.toLowerCase();
      if (!s.title?.toLowerCase().includes(q) && !s.description?.toLowerCase().includes(q)) return false;
    }
    return true;
  });

  const hasFilters = search || filterSvc || filterPrd;
  function clearAll() { setSearch(""); setFilterSvc(""); setFilterPrd(""); }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes svIn { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }

        .sv-page { min-height:100vh; background:#f8f9ff; font-family:'DM Sans',sans-serif; }

        /* Hero */
        .sv-hero {
          background: linear-gradient(160deg, #060818 0%, ${PRIMARY} 65%, ${SECONDARY} 100%);
          padding: clamp(56px,7vw,100px) clamp(20px,5vw,56px) clamp(48px,5vw,72px);
          position: relative; overflow: hidden;
        }
        .sv-hero::before {
          content:''; position:absolute; inset:0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
        }
        .sv-hero-inner { max-width:1200px; margin:0 auto; position:relative; }
        .sv-hero-tag {
          display:inline-flex; align-items:center; gap:6px;
          background:rgba(255,255,255,0.12); backdrop-filter:blur(6px);
          border:1px solid rgba(255,255,255,0.2);
          padding:5px 14px; border-radius:100px;
          font-size:11px; font-weight:700; color:rgba(255,255,255,0.9);
          text-transform:uppercase; letter-spacing:0.1em; margin-bottom:18px;
        }
        .sv-hero-title {
          font-family:'Bricolage Grotesque',sans-serif;
          font-size:clamp(32px,5vw,56px); font-weight:800; color:#fff;
          letter-spacing:-0.02em; line-height:1.1; margin-bottom:12px;
        }
        .sv-hero-sub { font-size:16px; color:rgba(255,255,255,0.72); max-width:520px; line-height:1.65; }

        /* Controls */
        .sv-controls {
          max-width:1200px; margin:0 auto;
          padding:24px clamp(20px,5vw,56px) 0;
          display:flex; gap:10px; flex-wrap:wrap; align-items:center;
        }
        .sv-search-wrap {
          flex:1; min-width:220px; max-width:360px;
          display:flex; align-items:center; gap:8px;
          background:#fff; border:1.5px solid #e5e7eb; border-radius:12px;
          padding:0 14px; height:44px; transition:all 0.2s;
        }
        .sv-search-wrap:focus-within { border-color:${PRIMARY}; box-shadow:0 0 0 3px rgba(21,0,252,0.08); }
        .sv-search-ico { color:#9ca3af; font-size:13px; }
        .sv-search-wrap:focus-within .sv-search-ico { color:${PRIMARY}; }
        .sv-search-input { flex:1; border:none; background:transparent; outline:none; font-size:13.5px; color:#0f172a; font-family:'DM Sans',sans-serif; }
        .sv-select {
          padding:0 14px; height:44px; border:1.5px solid #e5e7eb;
          border-radius:12px; font-size:13px; color:#374151; background:#fff;
          cursor:pointer; outline:none; font-family:'DM Sans',sans-serif;
        }
        .sv-select:focus { border-color:${PRIMARY}; }
        .sv-clear-btn {
          display:inline-flex; align-items:center; gap:5px;
          padding:0 14px; height:44px; border-radius:12px; cursor:pointer;
          font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif;
          border:1.5px solid #fecaca; background:#fff; color:#dc2626;
        }

        /* Meta */
        .sv-meta {
          max-width:1200px; margin:0 auto;
          padding:14px clamp(20px,5vw,56px) 16px;
          font-size:13px; color:#6b7280;
        }
        .sv-meta strong { color:${PRIMARY}; font-weight:700; }

        /* Cards list */
        .sv-list {
          max-width:1200px; margin:0 auto;
          padding:0 clamp(20px,5vw,56px) clamp(56px,6vw,80px);
          display:flex; flex-direction:column; gap:20px;
        }

        /* Survey card */
        .sv-card {
          background:#fff; border:1px solid #e8ecf8; border-radius:20px;
          overflow:hidden;
          animation:svIn 0.45s cubic-bezier(.16,1,.3,1) both;
          transition:border-color 0.2s, box-shadow 0.2s;
        }
        .sv-card:hover { border-color:#c7d2fe; box-shadow:0 8px 30px rgba(21,0,252,0.08); }
        .sv-card-header { display:flex; align-items:flex-start; gap:16px; padding:22px 24px; }
        .sv-card-icon {
          width:38px; height:38px; border-radius:10px;
          background:#eceeff; color:${PRIMARY};
          display:flex; align-items:center; justify-content:center;
          font-size:15px; flex-shrink:0;
        }
        .sv-card-title {
          font-family:'Bricolage Grotesque',sans-serif;
          font-size:18px; font-weight:700; color:#0f172a; margin:0;
        }
        .sv-card-desc { font-size:13px; color:#6b7280; margin:0; line-height:1.6; }
        .sv-chip {
          display:inline-flex; align-items:center; gap:3px;
          font-size:11px; font-weight:600; padding:3px 9px; border-radius:100px;
        }
        .sv-chip-service { background:#eceeff; color:${PRIMARY}; }
        .sv-chip-product { background:#ede9fe; color:#7c3aed; }
        .sv-chip-date    { background:#f1f5f9; color:#64748b; }
        .sv-chip-count   { background:#dcfce7; color:#16a34a; }
        .sv-toggle-btn {
          display:inline-flex; align-items:center; gap:6px;
          padding:8px 16px; border-radius:10px; cursor:pointer;
          font-size:12.5px; font-weight:700; font-family:'DM Sans',sans-serif;
          border:1.5px solid #e2e8f0; background:#fafafe; color:#374151;
          white-space:nowrap; transition:all 0.18s; flex-shrink:0;
        }
        .sv-toggle-btn:hover { border-color:${PRIMARY}; background:#eceeff; color:${PRIMARY}; }

        /* Results */
        .sv-results { border-top:1px solid #f1f5f9; padding:0 24px 24px; }
        .sv-result-block {
          padding:20px 0; border-bottom:1px solid #f8fafc;
        }
        .sv-result-block:last-child { border-bottom:none; padding-bottom:0; }
        .sv-result-q {
          display:flex; align-items:center; gap:10px;
          font-size:14px; font-weight:700; color:#0f172a;
          margin-bottom:14px;
        }
        .sv-result-num {
          width:24px; height:24px; border-radius:50%;
          background:${PRIMARY}; color:#fff;
          display:flex; align-items:center; justify-content:center;
          font-size:11px; font-weight:800; flex-shrink:0;
        }
        .sv-result-chart { padding-left:34px; }
        .sv-no-results {
          border-top:1px solid #f1f5f9; padding:24px;
          text-align:center; font-size:13px; color:#9ca3af;
        }

        /* Empty / loader */
        .sv-empty { text-align:center; padding:64px 24px; color:#9ca3af; }
        .sv-loader { display:flex; justify-content:center; padding:80px; }

        @media(max-width:640px) {
          .sv-list { padding-left:14px; padding-right:14px; }
          .sv-controls { padding-left:14px; padding-right:14px; flex-direction:column; }
          .sv-search-wrap { max-width:100%; }
          .sv-card-header { flex-direction:column; }
          .sv-result-chart { padding-left:0; }
        }
      `}</style>

      <div className="sv-page">
        {/* Hero */}
        <div className="sv-hero">
          <div className="sv-hero-inner">
            <div className="sv-hero-tag">📊 Feedback & Data</div>
            <h1 className="sv-hero-title">Survey Results</h1>
            <p className="sv-hero-sub">
              Transparent feedback and data from our clients, published across our services and products.
            </p>
          </div>
        </div>

        {/* Controls */}
        <div className="sv-controls">
          <div className="sv-search-wrap">
            <FaSearch className="sv-search-ico" />
            <input
              className="sv-search-input"
              placeholder="Search surveys…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button onClick={() => setSearch("")} style={{ background:"none", border:"none", cursor:"pointer", color:"#9ca3af", fontSize:12, display:"flex", alignItems:"center" }}>
                <FaTimes />
              </button>
            )}
          </div>

          {visibleServices.length > 0 && (
            <select className="sv-select" value={filterSvc} onChange={e => setFilterSvc(e.target.value)}>
              <option value="">All Services</option>
              {visibleServices.map(s => (
                <option key={s.id} value={String(s.id)}>{s.icon} {s.name}</option>
              ))}
            </select>
          )}

          {visibleProducts.length > 0 && (
            <select className="sv-select" value={filterPrd} onChange={e => setFilterPrd(e.target.value)}>
              <option value="">All Products</option>
              {visibleProducts.map(p => (
                <option key={p.id} value={String(p.id)}>{p.icon} {p.name}</option>
              ))}
            </select>
          )}

          {hasFilters && (
            <button className="sv-clear-btn" onClick={clearAll}>
              <FaTimes style={{ fontSize:10 }} /> Clear
            </button>
          )}
        </div>

        {!loading && (
          <div className="sv-meta">
            Showing <strong>{filtered.length}</strong> of <strong>{surveys.length}</strong> published surveys
          </div>
        )}

        {loading ? (
          <div className="sv-loader">
            <AiOutlineLoading3Quarters style={{ fontSize:32, color:PRIMARY, animation:"spin 1s linear infinite" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="sv-empty">
            <FaChartBar style={{ fontSize:48, color:"#c7d2fe", display:"block", margin:"0 auto 16px" }} />
            <p style={{ fontWeight:700, fontSize:16, color:"#374151", margin:"0 0 6px" }}>No surveys found</p>
            <p style={{ fontSize:13, margin:"0 0 20px" }}>
              {hasFilters ? "Try adjusting your filters." : "No survey results have been published yet."}
            </p>
            {hasFilters && (
              <button onClick={clearAll} style={{ padding:"9px 20px", background:PRIMARY, color:"#fff", border:"none", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer" }}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="sv-list">
            {filtered.map((survey, i) => (
              <SurveyCard key={survey.id} survey={survey} index={i} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}