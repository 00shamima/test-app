
import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import {
  FaSearch, FaFilter, FaExclamationTriangle, FaChartBar,
  FaFireAlt, FaTag, FaLayerGroup, FaEye, FaGlobe,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdBarChart } from "react-icons/md";

const PRIMARY = "#1500fc";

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

function BarRow({ label, count, maxCount, color = PRIMARY, bg = "#eceeff" }) {
  const pct = maxCount > 0 ? Math.round((count / maxCount) * 100) : 0;
  return (
    <div style={{ marginBottom: 10 }}>
      <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 4 }}>
        <span style={{ fontSize: 12, color: "#374151", fontWeight: 500, flex: 1, overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap", marginRight: 8 }}>{label}</span>
        <span style={{ fontSize: 11, color: "#6b7280", fontWeight: 600, flexShrink: 0 }}>{count.toLocaleString()}</span>
      </div>
      <div style={{ height: 6, background: "#f3f4f6", borderRadius: 3, overflow: "hidden" }}>
        <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${color}, ${color}99)`, borderRadius: 3, transition: "width 0.4s ease" }} />
      </div>
    </div>
  );
}

function QueryTable({ rows, emptyMsg, showResults = true, showZero = false }) {
  if (!rows.length) return <p style={{ fontSize: 13, color: "#9ca3af", padding: "20px 0" }}>{emptyMsg}</p>;
  return (
    <div style={{ overflowX: "auto" }}>
      <table style={{ width: "100%", borderCollapse: "collapse", fontSize: 12 }}>
        <thead>
          <tr style={{ background: "#fafafe", borderBottom: "1px solid #f3f4f6" }}>
            <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", fontSize: 10, letterSpacing: "0.06em" }}>#</th>
            <th style={{ padding: "8px 12px", textAlign: "left", fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", fontSize: 10, letterSpacing: "0.06em" }}>Query</th>
            <th style={{ padding: "8px 12px", textAlign: "right", fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", fontSize: 10, letterSpacing: "0.06em" }}>Searches</th>
            {showResults && <th style={{ padding: "8px 12px", textAlign: "right", fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", fontSize: 10, letterSpacing: "0.06em" }}>Avg Results</th>}
            {showZero && <th style={{ padding: "8px 12px", textAlign: "right", fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", fontSize: 10, letterSpacing: "0.06em" }}>Zero-Result Times</th>}
          </tr>
        </thead>
        <tbody>
          {rows.map((row, i) => (
            <tr key={row.query} style={{ borderBottom: "1px solid #f9fafb" }}
              onMouseEnter={e => e.currentTarget.style.background = "#fafafe"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}>
              <td style={{ padding: "9px 12px", color: "#9ca3af" }}>{i + 1}</td>
              <td style={{ padding: "9px 12px" }}>
                <span style={{ fontWeight: 600, color: "#111827", background: "#f3f4f6", padding: "2px 8px", borderRadius: 5, fontFamily: "monospace" }}>
                  {row.query || "(empty)"}
                </span>
              </td>
              <td style={{ padding: "9px 12px", textAlign: "right", fontWeight: 700, color: PRIMARY }}>{row.count}</td>
              {showResults && <td style={{ padding: "9px 12px", textAlign: "right", color: "#374151" }}>{row.avgResults ?? "—"}</td>}
              {showZero && <td style={{ padding: "9px 12px", textAlign: "right", color: "#dc2626", fontWeight: 600 }}>{row.count}</td>}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default function AdminAnalyticsPage() {
  const { token } = useAuth();
  const [data, setData]     = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays]     = useState(30);
  const [tab, setTab]       = useState("queries");

  const fetch_ = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/search?days=${days}&limit=100`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setData(json);
    } catch {
      setData(null);
    }
    setLoading(false);
  }, [token, days]);

  useEffect(() => { fetch_(); }, [fetch_]);

  const TAB = (id, label, icon) => (
    <button onClick={() => setTab(id)} style={{
      padding: "7px 16px", borderRadius: 8, border: "none", fontFamily: "inherit",
      fontSize: 12, fontWeight: tab === id ? 700 : 500,
      background: tab === id ? "#fff" : "transparent",
      color: tab === id ? PRIMARY : "#6b7280",
      boxShadow: tab === id ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
      cursor: "pointer", display: "flex", alignItems: "center", gap: 5,
    }}>
      {icon} {label}
    </button>
  );

  const topbarRight = (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <span style={{ fontSize: 11, color: "#9ca3af" }}>Period:</span>
      {[7, 30, 90].map(d => (
        <button key={d} onClick={() => setDays(d)} style={{
          padding: "5px 12px", borderRadius: 7, border: `1px solid ${days === d ? PRIMARY : "#e5e7eb"}`,
          background: days === d ? "#eceeff" : "#fff",
          color: days === d ? PRIMARY : "#6b7280",
          fontSize: 11, fontWeight: 600, cursor: "pointer",
        }}>{d}d</button>
      ))}
    </div>
  );

  const filterMaxCount = (obj) => Math.max(0, ...Object.values(obj || {}).map(a => a.count || 0));

  return (
    <AdminLayout topbarTitle="Search Analytics" topbarIcon={<MdBarChart />} topbarRight={topbarRight}>
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}} *{box-sizing:border-box}`}</style>

      <div style={{ marginBottom: 20 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: 0 }}>Search Analytics</h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>
          Track what users search for, which filters they use, and where searches return no results.
        </p>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <AiOutlineLoading3Quarters style={{ fontSize: 28, color: PRIMARY, animation: "spin 1s linear infinite" }} />
        </div>
      ) : !data ? (
        <div style={{ textAlign: "center", padding: 60, color: "#9ca3af", fontSize: 13 }}>
          Failed to load analytics. Make sure the SearchEvent table has been migrated.
        </div>
      ) : (
        <>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(160px, 1fr))", gap: 12, marginBottom: 24 }}>
            <StatBox label="Total Searches"          value={data.totalSearches}            color={PRIMARY}    bg="#eceeff"  icon={<FaSearch />} />
            <StatBox label="Searches With Results"   value={data.searchesWithResults}      color="#16a34a"    bg="#dcfce7"  icon={<FaChartBar />} />
            <StatBox label="Zero-Result Searches"    value={data.searchesWithoutResults}   color="#dc2626"    bg="#fee2e2"  icon={<FaExclamationTriangle />} />
            <StatBox label="Unique Queries"          value={data.topQueries?.length ?? 0}  color="#7c3aed"    bg="#ede9fe"  icon={<FaFireAlt />} />
          </div>

          <div style={{ background: "#f4f4ff", borderRadius: 12, padding: "4px", display: "inline-flex", gap: 3, marginBottom: 20 }}>
            {TAB("queries",  "Top Queries",      <FaSearch style={{ fontSize: 11 }} />)}
            {TAB("noResult", "No-Result Queries", <FaExclamationTriangle style={{ fontSize: 11 }} />)}
            {TAB("filters",  "Filter Usage",     <FaFilter style={{ fontSize: 11 }} />)}
          </div>

          {tab === "queries" && (
            <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "20px 22px" }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", marginBottom: 16, display: "flex", alignItems: "center", gap: 6 }}>
                <FaFireAlt style={{ color: "#f97316" }} /> Most Searched Queries
                <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 400 }}>— last {days} days</span>
              </div>
              <QueryTable rows={data.topQueries || []} emptyMsg="No searches recorded yet." showResults showZero />
            </div>
          )}

          {tab === "noResult" && (
            <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "20px 22px" }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", marginBottom: 8, display: "flex", alignItems: "center", gap: 6 }}>
                <FaExclamationTriangle style={{ color: "#dc2626" }} /> Searches With No Results
              </div>
              <p style={{ fontSize: 12, color: "#6b7280", marginBottom: 16 }}>
                These queries returned zero results — consider adding content or tags for these topics.
              </p>
              <QueryTable rows={data.noResultQueries || []} emptyMsg="Great! No zero-result searches recorded." showResults={false} showZero />
            </div>
          )}

          {tab === "filters" && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 16 }}>
              <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "18px 20px" }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#111827", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <FaFilter style={{ color: "#2563eb", fontSize: 12 }} /> Content Type Filters
                </div>
                {(data.topFilters?.contentType || []).length === 0
                  ? <p style={{ fontSize: 12, color: "#9ca3af" }}>No content type filters recorded.</p>
                  : (data.topFilters.contentType || []).map(f => (
                      <BarRow key={f.label} label={f.label} count={f.count} maxCount={filterMaxCount({ x: { count: (data.topFilters.contentType[0]?.count || 1) } })} color="#2563eb" bg="#dbeafe" />
                    ))
                }
              </div>

              <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "18px 20px" }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#111827", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <FaGlobe style={{ color: "#16a34a", fontSize: 12 }} /> Visibility Filters
                </div>
                {(data.topFilters?.visibility || []).length === 0
                  ? <p style={{ fontSize: 12, color: "#9ca3af" }}>No visibility filters recorded.</p>
                  : (data.topFilters.visibility || []).map(f => (
                      <BarRow key={f.label} label={f.label} count={f.count} maxCount={data.topFilters.visibility[0]?.count || 1} color="#16a34a" bg="#dcfce7" />
                    ))
                }
              </div>

              <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "18px 20px" }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#111827", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <FaLayerGroup style={{ color: PRIMARY, fontSize: 12 }} /> Service Filters
                </div>
                {(data.topFilters?.serviceId || []).length === 0
                  ? <p style={{ fontSize: 12, color: "#9ca3af" }}>No service filters recorded.</p>
                  : (data.topFilters.serviceId || []).map(f => (
                      <BarRow key={f.label} label={f.label} count={f.count} maxCount={data.topFilters.serviceId[0]?.count || 1} />
                    ))
                }
              </div>

              <div style={{ background: "#fff", border: "1px solid #e5e7eb", borderRadius: 14, padding: "18px 20px" }}>
                <div style={{ fontWeight: 700, fontSize: 13, color: "#111827", marginBottom: 14, display: "flex", alignItems: "center", gap: 6 }}>
                  <FaTag style={{ color: "#7c3aed", fontSize: 12 }} /> Tag Filters
                </div>
                {(data.topFilters?.tags || []).length === 0
                  ? <p style={{ fontSize: 12, color: "#9ca3af" }}>No tag filters recorded.</p>
                  : (data.topFilters.tags || []).map(f => (
                      <BarRow key={f.label} label={`#${f.label}`} count={f.count} maxCount={data.topFilters.tags[0]?.count || 1} color="#7c3aed" bg="#ede9fe" />
                    ))
                }
              </div>
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}