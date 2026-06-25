import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePublicData } from "./usePublicData";
import { assetUrl } from "../utils/api";
import {
  FaSearch, FaTimes, FaArrowRight, FaLock,
  FaChevronDown, FaChevronUp,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY   = "#1500fc";
const SECONDARY = "#6a00ff";

const PUBLIC_FREE_LIMIT = 2;

export default function ServicesPage() {
  const navigate = useNavigate();
  const { user }  = useAuth();
  const { visibleServices, loading } = usePublicData();

  const [search, setSearch]         = useState("");
  const [expandedId, setExpandedId] = useState(null);

  const allTags = useMemo(() => {
    const set = new Set();
    visibleServices.forEach(s => {
      if (s.category) set.add(s.category);
      if (Array.isArray(s.tags)) s.tags.forEach(t => set.add(typeof t === "string" ? t : t.name));
    });
    return [...set];
  }, [visibleServices]);

  const [activeTags, setActiveTags] = useState([]);
  const toggleTag = (tag) =>
    setActiveTags(prev => prev.includes(tag) ? prev.filter(t => t !== tag) : [...prev, tag]);

  const filtered = useMemo(() => {
    let items = visibleServices;
    const q = search.toLowerCase().trim();
    if (q) {
      items = items.filter(s =>
        s.name?.toLowerCase().includes(q) ||
        s.description?.toLowerCase().includes(q) ||
        s.category?.toLowerCase().includes(q) ||
        (Array.isArray(s.tags) && s.tags.some(t => (typeof t === "string" ? t : t.name).toLowerCase().includes(q)))
      );
    }
    if (activeTags.length > 0) {
      items = items.filter(s => {
        const sCategory = s.category || "";
        const sTags = Array.isArray(s.tags) ? s.tags.map(t => typeof t === "string" ? t : t.name) : [];
        return activeTags.every(tag => sCategory === tag || sTags.includes(tag));
      });
    }
    return items;
  }, [visibleServices, search, activeTags]);

  const freeItems   = !user ? filtered.slice(0, PUBLIC_FREE_LIMIT) : filtered;
  const lockedItems = !user ? filtered.slice(PUBLIC_FREE_LIMIT)    : [];
  const hasLocked   = lockedItems.length > 0;
  const hasFilters  = search || activeTags.length > 0;

  const clearAll = () => { setSearch(""); setActiveTags([]); };

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }

        .svc-page {
          min-height: 100vh;
          background: #fff;
          font-family: 'DM Sans', sans-serif;
        }

        /* ── Hero ── */
        .svc-hero {
          background: linear-gradient(160deg, #060818 0%, #1500fc 65%, #6a00ff 100%);
          padding: clamp(56px,7vw,100px) clamp(20px,5vw,56px) clamp(48px,5vw,72px);
          position: relative; overflow: hidden;
        }
        .svc-hero::before {
          content: ''; position: absolute; inset: 0;
          background: url("data:image/svg+xml,%3Csvg width='60' height='60' viewBox='0 0 60 60' xmlns='http://www.w3.org/2000/svg'%3E%3Cg fill='none' fill-rule='evenodd'%3E%3Cg fill='%23ffffff' fill-opacity='0.03'%3E%3Cpath d='M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E");
        }
        .svc-hero-inner { max-width: 1200px; margin: 0 auto; position: relative; }
        .svc-hero-tag {
          display: inline-flex; align-items: center; gap: 6px;
          background: rgba(255,255,255,0.12); backdrop-filter: blur(6px);
          border: 1px solid rgba(255,255,255,0.2);
          padding: 5px 14px; border-radius: 100px;
          font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.9);
          text-transform: uppercase; letter-spacing: 0.1em; margin-bottom: 18px;
          font-family: 'DM Sans', sans-serif;
        }
        .svc-hero-title {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: clamp(32px,5vw,56px); font-weight: 800; color: #fff;
          letter-spacing: -0.02em; line-height: 1.1; margin-bottom: 12px;
        }
        .svc-hero-sub {
          font-size: 16px; color: rgba(255,255,255,0.72);
          max-width: 520px; line-height: 1.65;
        }

        /* ── Filter Panel ── */
        .svc-panel {
          max-width: 1200px; margin: 0 auto;
          padding: clamp(20px,3vw,32px) clamp(20px,5vw,56px);
          display: flex; gap: 16px; align-items: flex-start;
          flex-wrap: wrap;
        }

        .svc-search-wrap {
          flex: 1; min-width: 260px; max-width: 440px;
          display: flex; align-items: center; gap: 8px;
          background: #f8faff; border: 1.5px solid #e8edf5;
          border-radius: 12px; padding: 0 14px; height: 46px;
          transition: all 0.2s;
        }
        .svc-search-wrap:focus-within {
          border-color: ${PRIMARY};
          box-shadow: 0 0 0 3px rgba(21,0,252,0.08);
          background: #fff;
        }
        .svc-search-ico { color: #9ca3af; font-size: 13px; flex-shrink: 0; transition: color 0.2s; }
        .svc-search-wrap:focus-within .svc-search-ico { color: ${PRIMARY}; }
        .svc-search-input {
          flex: 1; border: none; background: transparent; outline: none;
          font-size: 14px; color: #0f172a; font-family: 'DM Sans', sans-serif;
        }
        .svc-search-input::placeholder { color: #b0b8c8; }
        .svc-search-clr {
          background: none; border: none; cursor: pointer; color: #9ca3af;
          font-size: 11px; display: flex; align-items: center; padding: 2px;
          transition: color 0.15s;
        }
        .svc-search-clr:hover { color: #ef4444; }

        .svc-tags { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; flex: 1; }
        .svc-tag {
          padding: 7px 16px; border-radius: 100px;
          border: 1.5px solid #e2e8f0; background: #fff;
          font-size: 12.5px; font-weight: 600; color: #475569;
          cursor: pointer; transition: all 0.15s;
          font-family: 'DM Sans', sans-serif;
        }
        .svc-tag:hover { border-color: ${PRIMARY}; color: ${PRIMARY}; background: #f0f0ff; }
        .svc-tag.active { border-color: ${PRIMARY}; background: ${PRIMARY}; color: #fff; }

        /* ── Meta row ── */
        .svc-meta {
          max-width: 1200px; margin: 0 auto;
          padding: 0 clamp(20px,5vw,56px) 20px;
          display: flex; align-items: center; justify-content: space-between;
          flex-wrap: wrap; gap: 10px;
        }
        .svc-count { font-size: 13px; color: #64748b; font-weight: 500; }
        .svc-count strong { color: ${PRIMARY}; font-weight: 700; }
        .svc-clear {
          background: none; border: none; cursor: pointer; color: #9ca3af;
          font-size: 12px; font-family: 'DM Sans', sans-serif;
          display: inline-flex; align-items: center; gap: 4px; transition: color 0.15s;
        }
        .svc-clear:hover { color: #ef4444; }

        /* ── Grid ── */
        .svc-grid {
          max-width: 1200px; margin: 0 auto;
          padding: 0 clamp(20px,5vw,56px) clamp(56px,6vw,80px);
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 340px), 1fr));
          gap: 28px;
          align-items: start;
        }

        /* ── Card ── */
        .svc-card {
          background: #fff;
          border-radius: 20px;
          border: 1px solid #e8ecf8;
          overflow: hidden;
          transition: all 0.35s cubic-bezier(0.4,0,0.2,1);
          animation: svcIn 0.45s ease forwards;
          opacity: 0;
        }
        @keyframes svcIn { from{opacity:0;transform:translateY(16px)} to{opacity:1;transform:translateY(0)} }
        .svc-card:hover {
          border-color: ${PRIMARY}30;
          transform: translateY(-6px);
          box-shadow: 0 20px 40px rgba(21,0,252,0.1);
        }

        /* Image */
        .svc-card-img-wrap {
          height: 200px; overflow: hidden; position: relative;
          background: linear-gradient(135deg, #eceeff, #f5f2ff);
          flex-shrink: 0;
        }
        .svc-card-img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.5s;
          display: block;
        }
        .svc-card:hover .svc-card-img { transform: scale(1.05); }
        .svc-img-placeholder {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, ${PRIMARY}10, ${SECONDARY}10);
          font-size: 48px;
        }
        .svc-card-cat {
          position: absolute; bottom: 12px; left: 12px;
          background: rgba(255,255,255,0.95); backdrop-filter: blur(6px);
          padding: 4px 12px; border-radius: 100px;
          font-size: 10.5px; font-weight: 700; color: ${PRIMARY};
          text-transform: uppercase; letter-spacing: 0.07em;
          font-family: 'DM Sans', sans-serif;
        }

        /* Body */
        .svc-card-body { padding: 20px 22px 22px; }
        .svc-card-top {
          display: flex; align-items: flex-start;
          justify-content: space-between; gap: 12px;
          margin-bottom: 10px;
        }
        .svc-card-name {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 18px; font-weight: 700; color: #0f172a;
          line-height: 1.2; flex: 1;
          transition: color 0.2s;
        }
        .svc-card:hover .svc-card-name { color: ${PRIMARY}; }
        .svc-expand-btn {
          width: 32px; height: 32px; border-radius: 50%;
          background: #f1f5f9; border: none; cursor: pointer;
          display: flex; align-items: center; justify-content: center;
          color: #64748b; transition: all 0.25s; flex-shrink: 0;
        }
        .svc-expand-btn:hover { background: ${PRIMARY}; color: #fff; }

        /* Expanded */
        .svc-expanded {
          padding-top: 14px; border-top: 1px solid #f1f5f9;
          margin-top: 12px;
          animation: expandDown 0.3s ease-out;
        }
        @keyframes expandDown { from{opacity:0;transform:translateY(-8px)} to{opacity:1;transform:translateY(0)} }
        .svc-expanded-desc {
          font-size: 13.5px; color: #64748b; line-height: 1.7;
          margin-bottom: 16px; font-family: 'DM Sans', sans-serif;
        }
        .svc-start-btn {
          width: 100%; padding: 11px; border-radius: 11px;
          background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY});
          color: #fff; border: none; font-size: 13.5px; font-weight: 700;
          cursor: pointer; font-family: 'DM Sans', sans-serif;
          display: flex; align-items: center; justify-content: center; gap: 8px;
          transition: all 0.25s;
        }
        .svc-start-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(21,0,252,0.28); }

        /* Locked */
        .svc-card.locked { position: relative; }
        .svc-card.locked .svc-card-body { filter: blur(4px); pointer-events: none; user-select: none; }
        .svc-lock-overlay {
          position: absolute; inset: 0; z-index: 10;
          display: flex; flex-direction: column; align-items: center; justify-content: center;
          background: rgba(250,251,255,0.87); backdrop-filter: blur(2px);
          border-radius: 20px; gap: 10px; padding: 20px; text-align: center;
        }
        .svc-lock-icon {
          width: 44px; height: 44px; border-radius: 12px;
          background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY});
          display: flex; align-items: center; justify-content: center;
          color: #fff; font-size: 18px;
        }
        .svc-lock-title { font-size: 14px; font-weight: 700; color: #0f172a; font-family: 'DM Sans', sans-serif; }
        .svc-lock-desc { font-size: 12px; color: #64748b; line-height: 1.5; font-family: 'DM Sans', sans-serif; }
        .svc-lock-btn {
          padding: 9px 20px; background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY});
          color: #fff; border: none; border-radius: 10px;
          font-size: 13px; font-weight: 700; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          display: inline-flex; align-items: center; gap: 6px;
          transition: transform 0.2s, box-shadow 0.2s;
        }
        .svc-lock-btn:hover { transform: translateY(-2px); box-shadow: 0 8px 20px rgba(21,0,252,0.3); }

        /* Gate */
        .svc-gate-wrap {
          max-width: 1200px; margin: 0 auto;
          padding: 0 clamp(20px,5vw,56px) clamp(56px,6vw,80px);
        }
        .svc-gate {
          background: linear-gradient(135deg, ${PRIMARY}07, ${SECONDARY}07);
          border: 1.5px dashed ${PRIMARY}35;
          border-radius: 20px; padding: 36px; text-align: center;
        }
        .svc-gate-icon { font-size: 36px; margin-bottom: 12px; }
        .svc-gate-title {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 22px; font-weight: 800; color: #0f172a; margin-bottom: 8px;
        }
        .svc-gate-count {
          display: inline-block; background: ${PRIMARY}15; color: ${PRIMARY};
          padding: 5px 14px; border-radius: 100px;
          font-size: 12px; font-weight: 700; margin-bottom: 14px;
          font-family: 'DM Sans', sans-serif;
        }
        .svc-gate-desc {
          font-size: 14px; color: #64748b; margin-bottom: 20px; line-height: 1.6;
          max-width: 480px; margin-left: auto; margin-right: auto;
          font-family: 'DM Sans', sans-serif;
        }
        .svc-gate-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 13px 28px; background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY});
          color: #fff; border: none; border-radius: 12px;
          font-size: 14px; font-weight: 700; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          box-shadow: 0 4px 14px rgba(21,0,252,0.3);
          transition: all 0.25s;
        }
        .svc-gate-btn:hover { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(21,0,252,0.4); }

        /* Loader / Empty */
        .svc-loader {
          display: flex; flex-direction: column;
          align-items: center; padding: 80px 20px; gap: 14px;
        }
        .svc-empty {
          max-width: 1200px; margin: 0 auto; text-align: center;
          padding: 56px 24px; background: #fff;
          border-radius: 20px; border: 2px dashed #e2e8f0;
          font-family: 'DM Sans', sans-serif;
        }

        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .spin { animation: spin 1s linear infinite; }

        @media (max-width: 640px) {
          .svc-grid { grid-template-columns: 1fr; padding-left: 14px; padding-right: 14px; }
          .svc-panel { padding-left: 14px; padding-right: 14px; flex-direction: column; }
          .svc-search-wrap { max-width: 100%; }
          .svc-meta { padding-left: 14px; padding-right: 14px; }
          .svc-gate-wrap { padding-left: 14px; padding-right: 14px; }
        }
      `}</style>

      <div className="svc-page">
        <div className="svc-hero">
          <div className="svc-hero-inner">
            <div className="svc-hero-tag">✦ What We Do</div>
            <h1 className="svc-hero-title">Our Services</h1>
            <p className="svc-hero-sub">
              Explore our full range of digital solutions. Filter by keyword or category to find what fits your needs.
              {!user && " Sign in to unlock the complete catalogue."}
            </p>
          </div>
        </div>
        <div className="svc-panel">
          <div className="svc-search-wrap">
            <FaSearch className="svc-search-ico" />
            <input
              type="text"
              className="svc-search-input"
              placeholder="Search by name, description, category…"
              value={search}
              onChange={e => setSearch(e.target.value)}
            />
            {search && (
              <button className="svc-search-clr" onClick={() => setSearch("")}><FaTimes /></button>
            )}
          </div>

          {allTags.length > 0 && (
            <div className="svc-tags">
              {allTags.map(tag => (
                <button
                  key={tag}
                  className={`svc-tag${activeTags.includes(tag) ? " active" : ""}`}
                  onClick={() => toggleTag(tag)}
                >
                  {tag}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Meta */}
        {!loading && (
          <div className="svc-meta">
            <span className="svc-count">
              Showing <strong>{filtered.length}</strong> of <strong>{visibleServices.length}</strong> services
              {!user && filtered.length > PUBLIC_FREE_LIMIT && (
                <> — <strong>{lockedItems.length}</strong> locked</>
              )}
            </span>
            {hasFilters && (
              <button className="svc-clear" onClick={clearAll}>
                <FaTimes style={{ fontSize: 10 }} /> Clear filters
              </button>
            )}
          </div>
        )}

        {loading ? (
          <div className="svc-loader">
            <AiOutlineLoading3Quarters className="spin" style={{ fontSize: 32, color: PRIMARY }} />
            <span style={{ fontSize: 13, color: "#9ca3af" }}>Loading services…</span>
          </div>
        ) : filtered.length === 0 ? (
          <div className="svc-empty">
            <FaSearch style={{ fontSize: 32, color: "#c7d2fe", display: "block", margin: "0 auto 14px" }} />
            <p style={{ fontWeight: 700, color: "#374151", fontSize: 15, marginBottom: 6 }}>No services found</p>
            <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 16 }}>Try different keywords or clear your filters.</p>
            {hasFilters && (
              <button onClick={clearAll} style={{ padding: "9px 20px", background: PRIMARY, color: "#fff", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 700, cursor: "pointer" }}>
                Clear All
              </button>
            )}
          </div>
        ) : (
          <>
            <div className="svc-grid">
              {freeItems.map((service, i) => {
                const isExpanded = expandedId === service.id;
                return (
                  <div
                    key={service.id}
                    className="svc-card"
                    style={{ animationDelay: `${i * 0.07}s` }}
                  >
                    <div className="svc-card-img-wrap">
                      {service.imageUrl
                        ? <img src={assetUrl(service.imageUrl)} className="svc-card-img" alt={service.name} />
                        : <div className="svc-img-placeholder">
                            <span style={{ fontSize: 48, opacity: 0.3 }}>🔧</span>
                          </div>
                      }
                      {service.category && (
                        <span className="svc-card-cat">{service.category}</span>
                      )}
                    </div>
                    <div className="svc-card-body">
                      <div className="svc-card-top">
                        <div className="svc-card-name">{service.name}</div>
                        <button
                          className="svc-expand-btn"
                          onClick={() => setExpandedId(isExpanded ? null : service.id)}
                          aria-label="Toggle details"
                        >
                          {isExpanded ? <FaChevronUp style={{ fontSize: 10 }} /> : <FaChevronDown style={{ fontSize: 10 }} />}
                        </button>
                      </div>
                      {!isExpanded && service.description && (
                        <p style={{
                          fontSize: 13, color: "#64748b", lineHeight: 1.65,
                          margin: 0, display: "-webkit-box",
                          WebkitLineClamp: 2, WebkitBoxOrient: "vertical", overflow: "hidden",
                          fontFamily: "'DM Sans',sans-serif"
                        }}>
                          {service.description}
                        </p>
                      )}
                      {isExpanded && (
                        <div className="svc-expanded">
                          <p className="svc-expanded-desc">{service.description || "No description available."}</p>
                          <button className="svc-start-btn" onClick={() => navigate("/contact")}>
                            Get Started <FaArrowRight style={{ fontSize: 11 }} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}

              {lockedItems.map((service, i) => (
                <div
                  key={service.id}
                  className="svc-card locked"
                  style={{ animationDelay: `${(freeItems.length + i) * 0.07}s` }}
                >
                  <div className="svc-card-img-wrap">
                    {service.imageUrl
                      ? <img src={assetUrl(service.imageUrl)} className="svc-card-img" alt={service.name} />
                      : <div className="svc-img-placeholder"><span style={{ fontSize: 48, opacity: 0.3 }}>🔧</span></div>
                    }
                  </div>
                  <div className="svc-card-body">
                    <div className="svc-card-name">{service.name}</div>
                    <p style={{ fontSize: 13, color: "#94a3b8", marginTop: 6, fontFamily: "'DM Sans',sans-serif" }}>
                      {service.description?.slice(0, 60)}…
                    </p>
                  </div>
                  <div className="svc-lock-overlay">
                    <div className="svc-lock-icon"><FaLock /></div>
                    <div className="svc-lock-title">Members Only</div>
                    <div className="svc-lock-desc">Sign in to view this service and unlock the full catalogue.</div>
                    <button className="svc-lock-btn" onClick={() => navigate("/login")}>
                      Sign In <FaArrowRight style={{ fontSize: 11 }} />
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {hasLocked && (
              <div className="svc-gate-wrap">
                <div className="svc-gate">
                  <div className="svc-gate-icon">🔒</div>
                  <h3 className="svc-gate-title">More Services Available</h3>
                  <div className="svc-gate-count">
                    {lockedItems.length} more service{lockedItems.length !== 1 ? "s" : ""} locked
                  </div>
                  <p className="svc-gate-desc">
                    Sign in to unlock all services, products, and gallery content available to members.
                  </p>
                  <button className="svc-gate-btn" onClick={() => navigate("/login")}>
                    Sign In to Unlock All <FaArrowRight style={{ fontSize: 12 }} />
                  </button>
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}