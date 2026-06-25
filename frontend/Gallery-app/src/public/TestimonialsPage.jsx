import { useState, useEffect, useMemo } from "react";
import { usePublicData } from "./usePublicData";
import { FaStar, FaQuoteLeft, FaSearch, FaTimes, FaFilter } from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY   = "#1500fc";
const SECONDARY = "#6a00ff";

function Stars({ rating, size = 13 }) {
  if (!rating) return null;
  return (
    <span style={{ display: "inline-flex", gap: 2 }}>
      {[1,2,3,4,5].map(i => (
        <FaStar key={i} style={{ fontSize: size, color: i <= rating ? "#f59e0b" : "#e5e7eb" }} />
      ))}
    </span>
  );
}

function TestimonialCard({ t, index }) {
  return (
    <div className="tm-card" style={{ animationDelay: `${index * 60}ms` }}>
      {t.featured && (
        <div className="tm-featured-badge">⭐ Featured</div>
      )}
      <div className="tm-quote-icon">
        <FaQuoteLeft />
      </div>
      <p className="tm-content">"{t.content}"</p>
      {t.rating && (
        <div style={{ margin: "14px 0 10px" }}>
          <Stars rating={t.rating} size={14} />
        </div>
      )}
      <div className="tm-author-row">
        {t.authorAvatar ? (
          <img src={t.authorAvatar} alt={t.authorName} className="tm-avatar" />
        ) : (
          <div className="tm-avatar-ph">
            {t.authorName?.[0]?.toUpperCase()}
          </div>
        )}
        <div>
          <div className="tm-author-name">{t.authorName}</div>
          {t.authorTitle && <div className="tm-author-title">{t.authorTitle}</div>}
        </div>
      </div>
      {(t.service || t.product) && (
        <div className="tm-linked">
          {t.service && <span className="tm-linked-chip tm-linked-service">{t.service.icon} {t.service.name}</span>}
          {t.product && <span className="tm-linked-chip tm-linked-product">{t.product.icon} {t.product.name}</span>}
        </div>
      )}
    </div>
  );
}

export default function TestimonialsPage() {
  const { visibleServices, visibleProducts } = usePublicData();

  const [testimonials, setTestimonials] = useState([]);
  const [loading,      setLoading]      = useState(true);
  const [search,       setSearch]       = useState("");
  const [filterSvc,    setFilterSvc]    = useState("");
  const [filterPrd,    setFilterPrd]    = useState("");
  const [featuredOnly, setFeaturedOnly] = useState(false);

  useEffect(() => {
    setLoading(true);
    fetch("/api/testimonials?limit=100")
      .then(r => r.json())
      .then(d => setTestimonials(d.testimonials || []))
      .catch(() => setTestimonials([]))
      .finally(() => setLoading(false));
  }, []);

  const filtered = useMemo(() => {
    let items = testimonials;
    if (featuredOnly) items = items.filter(t => t.featured);
    if (filterSvc)    items = items.filter(t => String(t.serviceId) === filterSvc);
    if (filterPrd)    items = items.filter(t => String(t.productId) === filterPrd);
    if (search.trim()) {
      const q = search.toLowerCase();
      items = items.filter(t =>
        t.authorName?.toLowerCase().includes(q) ||
        t.content?.toLowerCase().includes(q) ||
        t.authorTitle?.toLowerCase().includes(q)
      );
    }
    return items;
  }, [testimonials, search, filterSvc, filterPrd, featuredOnly]);

  const featured  = testimonials.filter(t => t.featured);
  const avgRating = testimonials.filter(t => t.rating).length
    ? (testimonials.filter(t => t.rating).reduce((s, t) => s + t.rating, 0) / testimonials.filter(t => t.rating).length).toFixed(1)
    : null;

  const hasFilters = search || filterSvc || filterPrd || featuredOnly;
  function clearAll() { setSearch(""); setFilterSvc(""); setFilterPrd(""); setFeaturedOnly(false); }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes tmIn { from{opacity:0;transform:translateY(18px)} to{opacity:1;transform:translateY(0)} }

        .tm-page { min-height:100vh; background:#f8f9ff; font-family:'DM Sans',sans-serif; }

        /* Hero */
        .tm-hero {
          background: linear-gradient(160deg, #060818 0%, ${PRIMARY} 65%, ${SECONDARY} 100%);
          padding: clamp(56px,7vw,100px) clamp(20px,5vw,56px) clamp(48px,5vw,72px);
          position: relative; overflow: hidden;
        }
        .tm-hero::before {
          content:''; position:absolute; inset:0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
        }
        .tm-hero-inner { max-width:1200px; margin:0 auto; position:relative; }
        .tm-hero-tag {
          display:inline-flex; align-items:center; gap:6px;
          background:rgba(255,255,255,0.12); backdrop-filter:blur(6px);
          border:1px solid rgba(255,255,255,0.2);
          padding:5px 14px; border-radius:100px;
          font-size:11px; font-weight:700; color:rgba(255,255,255,0.9);
          text-transform:uppercase; letter-spacing:0.1em; margin-bottom:18px;
        }
        .tm-hero-title {
          font-family:'Bricolage Grotesque',sans-serif;
          font-size:clamp(32px,5vw,56px); font-weight:800; color:#fff;
          letter-spacing:-0.02em; line-height:1.1; margin-bottom:12px;
        }
        .tm-hero-sub { font-size:16px; color:rgba(255,255,255,0.72); max-width:520px; line-height:1.65; }

        /* Stats bar */
        .tm-stats-bar {
          background:#fff; border-bottom:1px solid #eeeeff;
          box-shadow:0 2px 12px rgba(21,0,252,0.05);
        }
        .tm-stats-inner {
          max-width:1200px; margin:0 auto;
          padding:20px clamp(20px,5vw,56px);
          display:flex; gap:32px; flex-wrap:wrap; align-items:center;
        }
        .tm-stat { display:flex; flex-direction:column; align-items:center; gap:2px; }
        .tm-stat-val { font-family:'Bricolage Grotesque',sans-serif; font-size:28px; font-weight:800; color:${PRIMARY}; line-height:1; }
        .tm-stat-label { font-size:11px; color:#6b7280; font-weight:500; text-transform:uppercase; letter-spacing:0.06em; }
        .tm-stat-divider { width:1px; height:40px; background:#e5e7eb; }

        /* Controls */
        .tm-controls {
          max-width:1200px; margin:0 auto;
          padding:24px clamp(20px,5vw,56px) 16px;
          display:flex; gap:10px; flex-wrap:wrap; align-items:center;
        }
        .tm-search-wrap {
          flex:1; min-width:220px; max-width:360px;
          display:flex; align-items:center; gap:8px;
          background:#fff; border:1.5px solid #e5e7eb; border-radius:12px;
          padding:0 14px; height:44px; transition:all 0.2s;
        }
        .tm-search-wrap:focus-within { border-color:${PRIMARY}; box-shadow:0 0 0 3px rgba(21,0,252,0.08); }
        .tm-search-ico { color:#9ca3af; font-size:13px; transition:color 0.2s; }
        .tm-search-wrap:focus-within .tm-search-ico { color:${PRIMARY}; }
        .tm-search-input { flex:1; border:none; background:transparent; outline:none; font-size:13.5px; color:#0f172a; font-family:'DM Sans',sans-serif; }
        .tm-select {
          padding:0 14px; height:44px; border:1.5px solid #e5e7eb;
          border-radius:12px; font-size:13px; color:#374151; background:#fff;
          cursor:pointer; outline:none; font-family:'DM Sans',sans-serif;
          transition:border-color 0.2s;
        }
        .tm-select:focus { border-color:${PRIMARY}; }
        .tm-featured-toggle {
          display:inline-flex; align-items:center; gap:7px;
          padding:0 16px; height:44px; border-radius:12px; cursor:pointer;
          font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif;
          border:1.5px solid #e5e7eb; background:#fff; color:#6b7280;
          transition:all 0.2s;
        }
        .tm-featured-toggle.active { border-color:#f59e0b; background:#fffbeb; color:#ca8a04; }
        .tm-clear-btn {
          display:inline-flex; align-items:center; gap:5px;
          padding:0 14px; height:44px; border-radius:12px; cursor:pointer;
          font-size:13px; font-weight:600; font-family:'DM Sans',sans-serif;
          border:1.5px solid #fecaca; background:#fff; color:#dc2626;
          transition:all 0.2s;
        }
        .tm-clear-btn:hover { background:#fef2f2; }

        /* Results meta */
        .tm-meta {
          max-width:1200px; margin:0 auto;
          padding:0 clamp(20px,5vw,56px) 20px;
          font-size:13px; color:#6b7280;
        }
        .tm-meta strong { color:${PRIMARY}; font-weight:700; }

        /* Grid */
        .tm-grid {
          max-width:1200px; margin:0 auto;
          padding:0 clamp(20px,5vw,56px) clamp(56px,6vw,80px);
          columns:3 280px; gap:20px;
        }

        /* Card */
        .tm-card {
          break-inside:avoid; background:#fff;
          border:1px solid #e8ecf8; border-radius:18px;
          padding:22px; margin-bottom:20px; position:relative;
          animation:tmIn 0.45s cubic-bezier(.16,1,.3,1) both;
          transition:transform 0.22s, box-shadow 0.22s, border-color 0.22s;
        }
        .tm-card:hover { transform:translateY(-4px); border-color:#c7d2fe; box-shadow:0 16px 40px rgba(21,0,252,0.10); }
        .tm-featured-badge {
          display:inline-flex; align-items:center; gap:4px;
          font-size:10px; font-weight:700; color:#ca8a04;
          background:#fffbeb; border:1px solid #fde68a;
          padding:3px 10px; border-radius:100px; margin-bottom:12px;
        }
        .tm-quote-icon { color:${PRIMARY}; opacity:0.15; font-size:28px; margin-bottom:10px; }
        .tm-content { font-size:14px; color:#374151; line-height:1.7; margin:0; font-style:italic; }
        .tm-author-row { display:flex; align-items:center; gap:10px; margin-top:16px; }
        .tm-avatar { width:40px; height:40px; border-radius:50%; object-fit:cover; flex-shrink:0; border:2px solid #eceeff; }
        .tm-avatar-ph {
          width:40px; height:40px; border-radius:50%; background:linear-gradient(135deg,${PRIMARY},${SECONDARY});
          color:#fff; display:flex; align-items:center; justify-content:center;
          font-size:16px; font-weight:700; flex-shrink:0;
        }
        .tm-author-name { font-size:13.5px; font-weight:700; color:#0f172a; }
        .tm-author-title { font-size:11.5px; color:#6b7280; margin-top:1px; }
        .tm-linked { display:flex; flex-wrap:wrap; gap:5px; margin-top:12px; padding-top:12px; border-top:1px solid #f1f5f9; }
        .tm-linked-chip { display:inline-flex; align-items:center; gap:3px; font-size:11px; font-weight:600; padding:3px 9px; border-radius:100px; }
        .tm-linked-service { background:#eceeff; color:${PRIMARY}; }
        .tm-linked-product { background:#ede9fe; color:#7c3aed; }

        /* Empty */
        .tm-empty { text-align:center; padding:64px 24px; color:#9ca3af; }
        .tm-empty-icon { font-size:48px; margin-bottom:16px; display:block; }

        /* Loader */
        .tm-loader { display:flex; justify-content:center; padding:80px; }

        @media(max-width:640px) {
          .tm-grid { columns:1; padding-left:14px; padding-right:14px; }
          .tm-controls { padding-left:14px; padding-right:14px; flex-direction:column; }
          .tm-search-wrap { max-width:100%; }
          .tm-stats-inner { gap:20px; }
        }
      `}</style>

      <div className="tm-page">
        {/* Hero */}
        <div className="tm-hero">
          <div className="tm-hero-inner">
            <div className="tm-hero-tag">⭐ Social Proof</div>
            <h1 className="tm-hero-title">What Our Clients Say</h1>
            <p className="tm-hero-sub">
              Real feedback from the people we've worked with — unfiltered and honest.
            </p>
          </div>
        </div>

        {/* Stats bar */}
        {!loading && testimonials.length > 0 && (
          <div className="tm-stats-bar">
            <div className="tm-stats-inner">
              <div className="tm-stat">
                <div className="tm-stat-val">{testimonials.length}</div>
                <div className="tm-stat-label">Testimonials</div>
              </div>
              {avgRating && (
                <>
                  <div className="tm-stat-divider" />
                  <div className="tm-stat">
                    <div className="tm-stat-val">{avgRating}</div>
                    <div className="tm-stat-label">Avg Rating</div>
                  </div>
                </>
              )}
              {featured.length > 0 && (
                <>
                  <div className="tm-stat-divider" />
                  <div className="tm-stat">
                    <div className="tm-stat-val">{featured.length}</div>
                    <div className="tm-stat-label">Featured</div>
                  </div>
                </>
              )}
              {visibleServices.length > 0 && (
                <>
                  <div className="tm-stat-divider" />
                  <div className="tm-stat">
                    <div className="tm-stat-val">{visibleServices.length}</div>
                    <div className="tm-stat-label">Services</div>
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="tm-controls">
          <div className="tm-search-wrap">
            <FaSearch className="tm-search-ico" />
            <input
              className="tm-search-input"
              placeholder="Search testimonials…"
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
            <select className="tm-select" value={filterSvc} onChange={e => setFilterSvc(e.target.value)}>
              <option value="">All Services</option>
              {visibleServices.map(s => (
                <option key={s.id} value={String(s.id)}>{s.icon} {s.name}</option>
              ))}
            </select>
          )}

          {visibleProducts.length > 0 && (
            <select className="tm-select" value={filterPrd} onChange={e => setFilterPrd(e.target.value)}>
              <option value="">All Products</option>
              {visibleProducts.map(p => (
                <option key={p.id} value={String(p.id)}>{p.icon} {p.name}</option>
              ))}
            </select>
          )}

          <button
            className={`tm-featured-toggle${featuredOnly ? " active" : ""}`}
            onClick={() => setFeaturedOnly(v => !v)}
          >
            <FaStar style={{ fontSize:11 }} /> Featured Only
          </button>

          {hasFilters && (
            <button className="tm-clear-btn" onClick={clearAll}>
              <FaTimes style={{ fontSize:10 }} /> Clear
            </button>
          )}
        </div>

        {!loading && (
          <div className="tm-meta">
            Showing <strong>{filtered.length}</strong> of <strong>{testimonials.length}</strong> testimonials
          </div>
        )}

        {loading ? (
          <div className="tm-loader">
            <AiOutlineLoading3Quarters style={{ fontSize:32, color:PRIMARY, animation:"spin 1s linear infinite" }} />
          </div>
        ) : filtered.length === 0 ? (
          <div className="tm-empty">
            <span className="tm-empty-icon">💬</span>
            <p style={{ fontWeight:700, fontSize:16, color:"#374151", margin:"0 0 6px" }}>No testimonials found</p>
            <p style={{ fontSize:13, margin:"0 0 20px" }}>
              {hasFilters ? "Try adjusting your filters." : "No testimonials have been approved yet."}
            </p>
            {hasFilters && (
              <button onClick={clearAll} style={{ padding:"9px 20px", background:PRIMARY, color:"#fff", border:"none", borderRadius:10, fontSize:13, fontWeight:700, cursor:"pointer" }}>
                Clear Filters
              </button>
            )}
          </div>
        ) : (
          <div className="tm-grid">
            {filtered.map((t, i) => (
              <TestimonialCard key={t.id} t={t} index={i} />
            ))}
          </div>
        )}
      </div>
    </>
  );
}