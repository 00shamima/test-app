import { useState, useEffect, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import AdminLayout from "../components/AdminLayout";
import {
  FaUsers, FaEye, FaHeart, FaLayerGroup, FaImages,
  FaCalendarAlt, FaChevronDown, FaImage, FaFilePdf,
  FaVideo, FaLink, FaArrowUp, FaBoxOpen,
  FaSearch, FaExclamationTriangle, FaChartBar,
  FaFireAlt, FaUserPlus, FaSignInAlt, FaClipboardList,
  FaCheckCircle, FaHourglassHalf, FaTimesCircle,
  FaUserCheck, FaEnvelope, FaRoute,
} from "react-icons/fa";
import { MdPhotoLibrary, MdBarChart, MdTimeline } from "react-icons/md";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY       = "#1500fc";
const PRIMARY_SOFT  = "#eceeff";
const PRIMARY_GLOW  = "rgba(21,0,252,0.10)";

const CONTENT_TYPE_COLORS = {
  IMAGE:         { color: "#2563eb", bg: "#dbeafe" },
  PDF:           { color: "#dc2626", bg: "#fee2e2" },
  VIDEO:         { color: "#7c3aed", bg: "#ede9fe" },
  EXTERNAL_LINK: { color: "#16a34a", bg: "#dcfce7" },
};
const CONTENT_TYPE_ICONS = {
  IMAGE:         <FaImage />,
  PDF:           <FaFilePdf />,
  VIDEO:         <FaVideo />,
  EXTERNAL_LINK: <FaLink />,
};

function formatNumber(n) {
  if (!n && n !== 0) return "0";
  if (n >= 1_000_000) return (n / 1_000_000).toFixed(1) + "M";
  if (n >= 1000) return (n / 1000).toFixed(1) + "k";
  return String(n);
}

function StatCard({ label, value, icon, iconBg, iconColor, growth }) {
  return (
    <div
      style={{
        background: "#fff", border: "1px solid #ebe8ff",
        borderRadius: 16, padding: "20px 22px",
        transition: "transform 0.2s, box-shadow 0.2s",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 8px 24px rgba(21,0,252,0.09)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", marginBottom: 14 }}>
        <div style={{ fontSize: 11, color: "#6b7280", fontWeight: 600, textTransform: "uppercase", letterSpacing: "0.06em" }}>
          {label}
        </div>
        <div style={{
          width: 38, height: 38, borderRadius: 10,
          background: iconBg, color: iconColor,
          display: "flex", alignItems: "center", justifyContent: "center", fontSize: 16,
        }}>
          {icon}
        </div>
      </div>
      <div style={{ fontSize: 28, fontWeight: 700, color: "#111827", marginBottom: 8, letterSpacing: "-0.02em" }}>
        {value}
      </div>
      {growth != null && (
        <div style={{ display: "flex", alignItems: "center", gap: 5, fontSize: 12 }}>
          <FaArrowUp style={{ color: "#16a34a", fontSize: 10 }} />
          <span style={{ color: "#16a34a", fontWeight: 600 }}>{growth}%</span>
          <span style={{ color: "#9ca3af" }}>vs last 30 days</span>
        </div>
      )}
    </div>
  );
}

function MiniStatBox({ label, value, color = PRIMARY, bg = PRIMARY_SOFT, icon }) {
  return (
    <div style={{
      background: "#fff", border: "1px solid #e5e7eb", borderRadius: 12,
      padding: "14px 16px", display: "flex", alignItems: "center", gap: 10,
    }}>
      <div style={{
        width: 36, height: 36, borderRadius: 9, background: bg, color,
        display: "flex", alignItems: "center", justifyContent: "center",
        fontSize: 14, flexShrink: 0,
      }}>
        {icon}
      </div>
      <div>
        <div style={{ fontSize: 20, fontWeight: 700, color: "#111827", lineHeight: 1 }}>
          {typeof value === "number" ? value.toLocaleString() : (value ?? 0)}
        </div>
        <div style={{ fontSize: 10, color: "#6b7280", marginTop: 2 }}>{label}</div>
      </div>
    </div>
  );
}

function SearchAnalyticsSection({ token }) {
  const [data, setData]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays]       = useState(30);
  const navigate              = useNavigate();

  useEffect(() => {
    setLoading(true);
    fetch(`/api/analytics/search?days=${days}&limit=10`, {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => { setData(d); setLoading(false); })
      .catch(() => { setData(null); setLoading(false); });
  }, [token, days]);

  return (
    <div style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 16, padding: "20px 22px", marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <MdBarChart style={{ color: PRIMARY, fontSize: 18 }} />
          <span style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>Search Analytics</span>
          <span style={{ fontSize: 11, color: "#9ca3af" }}>— last {days} days</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {[7, 30, 90].map(d => (
            <button
              key={d}
              onClick={() => setDays(d)}
              style={{
                padding: "4px 10px", borderRadius: 6, cursor: "pointer",
                border: `1px solid ${days === d ? PRIMARY : "#e5e7eb"}`,
                background: days === d ? PRIMARY_SOFT : "#fff",
                color: days === d ? PRIMARY : "#6b7280",
                fontSize: 10, fontWeight: 600,
              }}
            >
              {d}d
            </button>
          ))}
          <button
            onClick={() => navigate("/admin/analytics")}
            style={{
              fontSize: 11, color: PRIMARY, background: PRIMARY_SOFT, border: "none",
              borderRadius: 7, padding: "5px 12px", cursor: "pointer", fontWeight: 600, marginLeft: 4,
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#ddd5ff"}
            onMouseLeave={e => e.currentTarget.style.background = PRIMARY_SOFT}
          >
            Full Report →
          </button>
        </div>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 40 }}>
          <AiOutlineLoading3Quarters style={{ fontSize: 24, color: PRIMARY, animation: "spin 1s linear infinite" }} />
        </div>
      ) : !data ? (
        <p style={{ fontSize: 12, color: "#9ca3af", textAlign: "center", padding: "20px 0" }}>
          Analytics unavailable — ensure the SearchEvent table has been migrated.
        </p>
      ) : (
        <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))", gap: 10 }}>
          <MiniStatBox label="Total Searches"       value={data.totalSearches}          color={PRIMARY}   bg={PRIMARY_SOFT}  icon={<FaSearch />} />
          <MiniStatBox label="With Results"         value={data.searchesWithResults}     color="#16a34a"   bg="#dcfce7"        icon={<FaChartBar />} />
          <MiniStatBox label="Zero-Result Searches" value={data.searchesWithoutResults}  color="#dc2626"   bg="#fee2e2"        icon={<FaExclamationTriangle />} />
          <MiniStatBox label="Success Rate"         value={`${data.successRate ?? 0}%`}  color="#7c3aed"   bg="#ede9fe"        icon={<FaFireAlt />} />
        </div>
      )}
    </div>
  );
}

function JourneyAnalyticsSection({ token, allUsers, inquiries }) {
  const navigate = useNavigate();
  const [activeTab, setActiveTab] = useState("funnel");
  const [journeyData, setJourneyData] = useState(null);

  useEffect(() => {
    fetch("/api/analytics/journey", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then(r => r.json())
      .then(d => setJourneyData(d))
      .catch(() => {});
  }, [token]);

  const totalUsers     = allUsers.length;
  const activeUsers    = allUsers.filter(u => u.isActive !== false).length;
  const staffUsers     = allUsers.filter(u =>
    ["EMPLOYEE_USER", "ADMIN", "SUPER_ADMIN"].includes(u.role)
  ).length;

  const totalInquiries  = journeyData?.inquiries?.total   || inquiries.length;
  const newInquiries    = journeyData?.inquiries?.new     || inquiries.filter(i => i.status === "NEW").length;
  const closedInquiries = journeyData?.inquiries?.closed  || inquiries.filter(i => i.status === "CLOSED").length;

  const funnelStages = [
    { label: "Registered Users", value: totalUsers,    color: PRIMARY,   bg: PRIMARY_SOFT,  pct: 100,          icon: <FaUserPlus /> },
    { label: "Active Users",     value: activeUsers,   color: "#2563eb",  bg: "#dbeafe",    pct: totalUsers ? Math.round((activeUsers   / totalUsers)   * 100) : 0, icon: <FaSignInAlt /> },
    { label: "Staff / Admins",   value: staffUsers,    color: "#7c3aed",  bg: "#ede9fe",    pct: totalUsers ? Math.round((staffUsers    / totalUsers)   * 100) : 0, icon: <FaUserCheck /> },
    { label: "Inquiries",        value: totalInquiries, color: "#ca8a04", bg: "#fef9c3",    pct: totalUsers ? Math.round((totalInquiries / totalUsers)  * 100) : 0, icon: <FaClipboardList /> },
    { label: "Closed / Resolved", value: closedInquiries, color: "#16a34a", bg: "#dcfce7", pct: totalInquiries ? Math.round((closedInquiries / totalInquiries) * 100) : 0, icon: <FaCheckCircle /> },
  ];

  const pendingInq   = journeyData?.inquiries?.new      || newInquiries;
  const reviewedInq  = journeyData?.inquiries?.reviewed || 0;
  const contactedInq = journeyData?.inquiries?.contacted || 0;

  const recentInquiries = [...inquiries]
    .sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
    .slice(0, 5);

  const INQ_STATUS_STYLE = {
    NEW:       { bg: "#fee2e2", color: "#dc2626" },
    REVIEWED:  { bg: "#fef9c3", color: "#ca8a04" },
    CONTACTED: { bg: "#dbeafe", color: "#2563eb" },
    CLOSED:    { bg: "#dcfce7", color: "#16a34a" },
  };

  const inviteStats = journeyData?.invitations || null;

  return (
    <div style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 16, padding: "20px 22px", marginBottom: 20 }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16, flexWrap: "wrap", gap: 10 }}>
        <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
          <MdTimeline style={{ color: PRIMARY, fontSize: 18 }} />
          <span style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>User Journey Analytics</span>
        </div>
        <div style={{ display: "flex", gap: 6, alignItems: "center" }}>
          {["funnel", "inquiries", "invitations"].map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                padding: "4px 10px", borderRadius: 6, cursor: "pointer",
                border: `1px solid ${activeTab === tab ? PRIMARY : "#e5e7eb"}`,
                background: activeTab === tab ? PRIMARY_SOFT : "#fff",
                color: activeTab === tab ? PRIMARY : "#6b7280",
                fontSize: 10, fontWeight: 600, textTransform: "capitalize",
              }}
            >
              {tab}
            </button>
          ))}
          <button
            onClick={() => navigate("/admin/analytics")}
            style={{
              fontSize: 11, color: PRIMARY, background: PRIMARY_SOFT, border: "none",
              borderRadius: 7, padding: "5px 12px", cursor: "pointer", fontWeight: 600, marginLeft: 4,
            }}
            onMouseEnter={e => e.currentTarget.style.background = "#ddd5ff"}
            onMouseLeave={e => e.currentTarget.style.background = PRIMARY_SOFT}
          >
            Full Report →
          </button>
        </div>
      </div>

      {/* Funnel Tab */}
      {activeTab === "funnel" && (
        <div>
          <p style={{ fontSize: 12, color: "#6b7280", margin: "0 0 16px" }}>
            Lifecycle funnel — from registration to inquiry resolution.
          </p>
          <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
            {funnelStages.map((stage, i) => (
              <div key={stage.label} style={{ display: "flex", alignItems: "center", gap: 12 }}>
                <div style={{
                  width: 22, height: 22, borderRadius: "50%",
                  background: stage.bg, color: stage.color,
                  display: "flex", alignItems: "center", justifyContent: "center",
                  fontSize: 10, fontWeight: 700, flexShrink: 0,
                }}>
                  {i + 1}
                </div>
                <div style={{ display: "flex", alignItems: "center", gap: 6, width: 170, flexShrink: 0 }}>
                  <span style={{ color: stage.color, fontSize: 12 }}>{stage.icon}</span>
                  <span style={{ fontSize: 12, color: "#374151", fontWeight: 500 }}>{stage.label}</span>
                </div>
                <div style={{ flex: 1, height: 8, background: "#f3f4f6", borderRadius: 4, overflow: "hidden" }}>
                  <div style={{
                    width: `${stage.pct}%`, height: "100%",
                    background: `linear-gradient(90deg, ${stage.color}, ${stage.color}88)`,
                    borderRadius: 4, transition: "width 0.6s ease",
                  }} />
                </div>
                <span style={{ fontSize: 13, fontWeight: 700, color: "#111827", width: 44, textAlign: "right" }}>
                  {stage.value.toLocaleString()}
                </span>
                <span style={{ fontSize: 10, color: "#9ca3af", width: 36 }}>{stage.pct}%</span>
              </div>
            ))}
          </div>
          <div style={{ marginTop: 18, padding: "12px 16px", background: "#fafafe", borderRadius: 10, border: "1px solid #ebe8ff", display: "flex", gap: 20, flexWrap: "wrap" }}>
            <div style={{ fontSize: 11, color: "#6b7280" }}>
              <span style={{ fontWeight: 700, color: "#111827" }}>
                {totalUsers ? ((activeUsers / totalUsers) * 100).toFixed(1) : 0}%
              </span>{" "}activation rate
            </div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>
              <span style={{ fontWeight: 700, color: "#111827" }}>
                {totalUsers ? ((totalInquiries / totalUsers) * 100).toFixed(1) : 0}%
              </span>{" "}inquiry rate
            </div>
            <div style={{ fontSize: 11, color: "#6b7280" }}>
              <span style={{ fontWeight: 700, color: "#111827" }}>
                {totalInquiries ? ((closedInquiries / totalInquiries) * 100).toFixed(1) : 0}%
              </span>{" "}resolution rate
            </div>
          </div>
        </div>
      )}

      {activeTab === "inquiries" && (
        <div>
          <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10, marginBottom: 18 }}>
            <MiniStatBox label="Total"     value={totalInquiries}  color={PRIMARY}   bg={PRIMARY_SOFT}  icon={<FaClipboardList />} />
            <MiniStatBox label="New"       value={pendingInq}      color="#dc2626"   bg="#fee2e2"        icon={<FaHourglassHalf />} />
            <MiniStatBox label="Reviewed"  value={reviewedInq}     color="#ca8a04"   bg="#fef9c3"        icon={<FaChartBar />} />
            <MiniStatBox label="Contacted" value={contactedInq}    color="#2563eb"   bg="#dbeafe"        icon={<FaEnvelope />} />
            <MiniStatBox label="Closed"    value={closedInquiries} color="#16a34a"   bg="#dcfce7"        icon={<FaCheckCircle />} />
          </div>
          <div style={{ fontSize: 11, color: "#6b7280", marginBottom: 8 }}>Recent inquiries</div>
          {recentInquiries.length === 0 ? (
            <p style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: "20px 0" }}>No inquiries yet.</p>
          ) : (
            recentInquiries.map((inq, idx) => {
              const st = INQ_STATUS_STYLE[inq.status] || INQ_STATUS_STYLE.NEW;
              return (
                <div
                  key={inq.id || idx}
                  style={{
                    display: "flex", alignItems: "center", gap: 12,
                    padding: "10px 0",
                    borderBottom: idx < recentInquiries.length - 1 ? "1px solid #f3f4f6" : "none",
                  }}
                >
                  <div style={{
                    width: 34, height: 34, borderRadius: "50%",
                    background: PRIMARY_SOFT, color: PRIMARY,
                    display: "flex", alignItems: "center", justifyContent: "center",
                    fontSize: 13, fontWeight: 700, flexShrink: 0,
                  }}>
                    {(inq.name || "?")[0].toUpperCase()}
                  </div>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                      {inq.name || "Anonymous"}
                    </div>
                    <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 1 }}>
                      {inq.email || "—"}
                      {inq.createdAt && (
                        <> · {new Date(inq.createdAt).toLocaleDateString("en-US", { month: "short", day: "numeric" })}</>
                      )}
                    </div>
                  </div>
                  <span style={{
                    fontSize: 9, fontWeight: 700, padding: "3px 8px",
                    borderRadius: 100, background: st.bg, color: st.color, flexShrink: 0,
                  }}>
                    {inq.type || "GENERAL"}
                  </span>
                  <span style={{
                    fontSize: 9, fontWeight: 700, padding: "3px 8px",
                    borderRadius: 100, background: st.bg, color: st.color, flexShrink: 0,
                  }}>
                    {inq.status || "NEW"}
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Invitations Tab */}
      {activeTab === "invitations" && (
        <div>
          {!inviteStats ? (
            <p style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: "20px 0" }}>
              Loading invitation stats…
            </p>
          ) : (
            <>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(130px, 1fr))", gap: 10, marginBottom: 18 }}>
                <MiniStatBox label="Total"    value={inviteStats.total}    color={PRIMARY}   bg={PRIMARY_SOFT}  icon={<FaEnvelope />} />
                <MiniStatBox label="Pending"  value={inviteStats.pending}  color="#ca8a04"   bg="#fef9c3"        icon={<FaHourglassHalf />} />
                <MiniStatBox label="Sent"     value={inviteStats.sent}     color="#2563eb"   bg="#dbeafe"        icon={<FaCheckCircle />} />
                <MiniStatBox label="Accepted" value={inviteStats.accepted} color="#16a34a"   bg="#dcfce7"        icon={<FaUserPlus />} />
                <MiniStatBox label="Failed"   value={inviteStats.failed}   color="#dc2626"   bg="#fee2e2"        icon={<FaTimesCircle />} />
              </div>
              {inviteStats.total > 0 && (
                <div style={{ padding: "12px 16px", background: "#fafafe", borderRadius: 10, border: "1px solid #ebe8ff", fontSize: 12, color: "#6b7280" }}>
                  Acceptance rate:{" "}
                  <strong style={{ color: "#111827" }}>
                    {inviteStats.sent
                      ? `${Math.round((inviteStats.accepted / inviteStats.sent) * 100)}%`
                      : "—"}
                  </strong>
                  &nbsp;·&nbsp;
                  Navigate to{" "}
                  <button
                    onClick={() => navigate("/admin/invitations")}
                    style={{ background: "none", border: "none", color: PRIMARY, cursor: "pointer", fontWeight: 600, padding: 0, fontSize: 12 }}
                  >
                    Invitations →
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      )}
    </div>
  );
}

function DonutChart({ segments, total, label }) {
  const R             = 70;
  const cx            = 90;
  const cy            = 90;
  const stroke        = 28;
  const circumference = 2 * Math.PI * R;
  const colors        = [PRIMARY, "#dc2626", "#7c3aed", "#16a34a"];
  let offset          = 0;
  return (
    <div style={{ display: "flex", alignItems: "center", gap: 24 }}>
      <svg width="180" height="180" viewBox="0 0 180 180">
        <circle cx={cx} cy={cy} r={R} fill="none" stroke="#f3f4f6" strokeWidth={stroke} />
        {segments.map((seg, i) => {
          const dash = (seg.pct / 100) * circumference;
          const gap  = circumference - dash;
          const el   = (
            <circle
              key={i} cx={cx} cy={cy} r={R} fill="none"
              stroke={colors[i % colors.length]} strokeWidth={stroke}
              strokeDasharray={`${dash} ${gap}`} strokeDashoffset={-offset}
              transform={`rotate(-90 ${cx} ${cy})`} strokeLinecap="butt"
            />
          );
          offset += dash;
          return el;
        })}
        <text x={cx} y={cy - 6}  textAnchor="middle" fontSize="20" fontWeight="700" fill="#111827">{formatNumber(total)}</text>
        <text x={cx} y={cy + 14} textAnchor="middle" fontSize="11" fill="#9ca3af">{label}</text>
      </svg>
      <div style={{ display: "flex", flexDirection: "column", gap: 10 }}>
        {segments.map((seg, i) => (
          <div key={seg.label} style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <div style={{ width: 10, height: 10, borderRadius: "50%", background: colors[i % colors.length], flexShrink: 0 }} />
            <span style={{ fontSize: 12, color: "#374151", fontWeight: 500 }}>{seg.label}</span>
            <span style={{ fontSize: 12, color: "#9ca3af", marginLeft: "auto", paddingLeft: 16 }}>
              {seg.count?.toLocaleString()} ({seg.pct}%)
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}

function PopularTags({ tags }) {
  const max = tags[0]?.usageCount || 1;
  return (
    <div>
      {tags.map(tag => (
        <div key={tag.id} style={{ display: "flex", alignItems: "center", gap: 12, marginBottom: 14 }}>
          <div style={{
            fontSize: 12, color: "#374151", width: 120,
            overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap",
          }}>
            <span style={{ color: "#b0a8f8", marginRight: 2 }}>#</span>{tag.name}
          </div>
          <div style={{ flex: 1, height: 6, background: "#f3f4f6", borderRadius: 3, overflow: "hidden" }}>
            <div style={{
              width: `${(tag.usageCount / max) * 100}%`, height: "100%",
              background: `linear-gradient(90deg, ${PRIMARY}, #7c3aed)`,
              borderRadius: 3, transition: "width 0.4s ease",
            }} />
          </div>
          <div style={{ fontSize: 12, color: "#374151", width: 32, textAlign: "right", fontWeight: 600 }}>
            {tag.usageCount?.toLocaleString()}
          </div>
        </div>
      ))}
    </div>
  );
}

function PopularContentList({ items }) {
  return (
    <div>
      {items.map((item, idx) => {
        const ct   = CONTENT_TYPE_COLORS[item.contentType] || CONTENT_TYPE_COLORS.IMAGE;
        const icon = CONTENT_TYPE_ICONS[item.contentType] || <FaImage />;
        return (
          <div
            key={item.id}
            style={{
              display: "flex", alignItems: "center", gap: 12,
              padding: "10px 0",
              borderBottom: idx < items.length - 1 ? "1px solid #f3f4f6" : "none",
            }}
          >
            <div style={{
              width: 48, height: 40, borderRadius: 8, flexShrink: 0,
              overflow: "hidden", display: "flex", alignItems: "center", justifyContent: "center",
              background: item.thumbnailUrl ? "transparent" : ct.bg,
            }}>
              {item.thumbnailUrl
                ? <img src={item.thumbnailUrl} alt={item.title} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
                : <span style={{ color: ct.color, fontSize: 16 }}>{icon}</span>
              }
            </div>
            <div style={{ flex: 1, minWidth: 0 }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {idx + 1}. {item.title}
              </div>
              <div style={{ fontSize: 11, color: "#9ca3af", marginTop: 2, display: "flex", gap: 6 }}>
                <span><FaEye style={{ fontSize: 9, marginRight: 3 }} />{item.viewCount?.toLocaleString()}</span>
                <span><FaHeart style={{ fontSize: 9, marginRight: 3 }} />{item.likeCount?.toLocaleString()}</span>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function RecentGalleryTable({ items, navigate }) {
  const STATUS_STYLE = {
    true:  { bg: "#dcfce7", color: "#15803d", label: "Active" },
    false: { bg: "#fee2e2", color: "#dc2626", label: "Inactive" },
  };
  const VIS_STYLE = {
    PUBLIC:         { bg: PRIMARY_SOFT,  color: PRIMARY    },
    MEMBERS_ONLY:   { bg: "#ede9fe",     color: "#7c3aed"  },
    EMPLOYEES_ONLY: { bg: "#fef9c3",     color: "#ca8a04"  },
    ADMINS_ONLY:    { bg: "#fef2f2",     color: "#dc2626"  },
  };

  return (
    <div style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 16, overflow: "hidden" }}>
      <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", padding: "16px 22px", borderBottom: "1px solid #f3f4f6" }}>
        <span style={{ fontWeight: 700, fontSize: 15, color: "#111827" }}>Recent Gallery Content</span>
        <button
          onClick={() => navigate("/admin/gallery")}
          style={{
            fontSize: 12, color: PRIMARY, background: PRIMARY_SOFT, border: "none",
            borderRadius: 7, padding: "5px 12px", cursor: "pointer", fontWeight: 600, transition: "all 0.15s",
          }}
          onMouseEnter={e => e.currentTarget.style.background = "#ddd5ff"}
          onMouseLeave={e => e.currentTarget.style.background = PRIMARY_SOFT}
        >
          View All →
        </button>
      </div>
      <div style={{ overflowX: "auto" }}>
        <div style={{
          display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr",
          gap: 12, padding: "10px 22px",
          background: "#fafafe", borderBottom: "1px solid #f3f4f6", minWidth: 640,
        }}>
          {["Title", "Type", "Service", "Visibility", "Views", "Status"].map(h => (
            <div key={h} style={{ fontSize: 10, fontWeight: 700, color: "#b0a8f8", textTransform: "uppercase", letterSpacing: "0.07em" }}>
              {h}
            </div>
          ))}
        </div>
        {items.length === 0 && (
          <div style={{ padding: "28px 22px", textAlign: "center", color: "#9ca3af", fontSize: 13 }}>No content yet.</div>
        )}
        {items.map((item, idx) => {
          const ct     = CONTENT_TYPE_COLORS[item.contentType] || CONTENT_TYPE_COLORS.IMAGE;
          const icon   = CONTENT_TYPE_ICONS[item.contentType] || <FaImage />;
          const status = STATUS_STYLE[item.isActive] || STATUS_STYLE[false];
          const vis    = VIS_STYLE[item.visibility]  || VIS_STYLE.PUBLIC;
          return (
            <div
              key={item.id}
              style={{
                display: "grid", gridTemplateColumns: "2fr 1fr 1fr 1fr 1fr 1fr",
                gap: 12, padding: "12px 22px",
                borderBottom: idx < items.length - 1 ? "1px solid #f9fafb" : "none",
                alignItems: "center", minWidth: 640, transition: "background 0.15s",
              }}
              onMouseEnter={e => e.currentTarget.style.background = "#fafafe"}
              onMouseLeave={e => e.currentTarget.style.background = "transparent"}
            >
              <div style={{ display: "flex", alignItems: "center", gap: 10, minWidth: 0 }}>
                <div style={{ width: 36, height: 30, borderRadius: 7, background: ct.bg, display: "flex", alignItems: "center", justifyContent: "center", flexShrink: 0 }}>
                  <span style={{ color: ct.color, fontSize: 13 }}>{icon}</span>
                </div>
                <span style={{ fontSize: 13, fontWeight: 600, color: "#111827", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                  {item.title}
                </span>
              </div>
              <div>
                <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 100, background: ct.bg, color: ct.color }}>
                  {item.contentType?.replace("_", " ")}
                </span>
              </div>
              <div style={{ fontSize: 12, color: "#6b7280", overflow: "hidden", textOverflow: "ellipsis", whiteSpace: "nowrap" }}>
                {item.service?.name || "—"}
              </div>
              <div>
                <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 100, background: vis.bg, color: vis.color }}>
                  {item.visibility?.replace(/_/g, " ")}
                </span>
              </div>
              <div style={{ fontSize: 13, color: "#374151", display: "flex", alignItems: "center", gap: 4 }}>
                <FaEye style={{ fontSize: 10, color: "#9ca3af" }} /> {item.viewCount?.toLocaleString()}
              </div>
              <div>
                <span style={{ fontSize: 10, fontWeight: 700, padding: "3px 8px", borderRadius: 100, background: status.bg, color: status.color }}>
                  {status.label}
                </span>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

// ── Main dashboard page ───────────────────────────────────────────────────────
export default function DashboardPage() {
  const { user, token } = useAuth();
  const navigate        = useNavigate();

  const [stats,          setStats]          = useState(null);
  const [contents,       setContents]       = useState([]);
  const [popularTags,    setPopularTags]    = useState([]);
  const [popularContent, setPopularContent] = useState([]);
  const [allUsers,       setAllUsers]       = useState([]);
  const [inquiries,      setInquiries]      = useState([]);
  const [loading,        setLoading]        = useState(true);

  const hdrs = useCallback(() => ({
    Authorization:  `Bearer ${token}`,
    "Content-Type": "application/json",
  }), [token]);

  useEffect(() => {
    async function loadAll() {
      setLoading(true);
      try {
        const results = await Promise.allSettled([
          fetch("/api/users",                                                              { headers: hdrs() }).then(r => r.json()),
          fetch("/api/gallery/admin?limit=10&sortBy=viewCount&sortDir=desc",              { headers: hdrs() }).then(r => r.json()),
          fetch("/api/gallery/admin?limit=8&sortBy=createdAt&sortDir=desc",               { headers: hdrs() }).then(r => r.json()),
          fetch("/api/tags",                                                               { headers: hdrs() }).then(r => r.json()),
          fetch("/api/services/all",                                                       { headers: hdrs() }).then(r => r.json()),
          fetch("/api/products/all",                                                       { headers: hdrs() }).then(r => r.json()),
          fetch("/api/inquiries?limit=100",                                               { headers: hdrs() }).then(r => r.json()).catch(() => ({})),
        ]);

        const [usersR, popularR, recentR, tagsR, servicesR, , inquiriesR] =
          results.map(r => r.status === "fulfilled" ? r.value : {});

        const allUsersData  = usersR?.users      || [];
        const popularItems  = popularR?.contents || [];
        const recentItems   = recentR?.contents  || [];
        const allTags       = tagsR?.tags        || [];
        const allServices   = servicesR?.services || [];
        const allInquiries  = inquiriesR?.inquiries || inquiriesR?.data || [];

        const totalViews = recentItems.reduce((s, c) => s + (c.viewCount || 0), 0);
        const totalLikes = recentItems.reduce((s, c) => s + (c.likeCount || 0), 0);

        const typeCounts = {};
        [...popularItems, ...recentItems].forEach(c => {
          typeCounts[c.contentType] = (typeCounts[c.contentType] || 0) + 1;
        });
        const totalCounted   = Object.values(typeCounts).reduce((s, v) => s + v, 0) || 1;
        const typeSegments   = Object.entries(typeCounts).map(([type, count]) => ({
          label: type.replace("_", " "),
          count,
          pct: Math.round((count / totalCounted) * 100),
        }));

        setStats({
          totalUsers:    allUsersData.length,
          contentViews:  (popularR?.pagination?.total || 0) * 5 + totalViews,
          totalLikes,
          totalServices: allServices.length,
          totalContent:  popularR?.pagination?.total || 0,
          typeSegments,
        });
        setAllUsers(allUsersData);
        setInquiries(allInquiries);
        setPopularContent(popularItems.slice(0, 5));
        setContents(recentItems);
        setPopularTags(allTags.sort((a, b) => (b.usageCount || 0) - (a.usageCount || 0)).slice(0, 7));
      } finally {
        setLoading(false);
      }
    }
    loadAll();
  }, [hdrs]);

  const statCards = stats ? [
    { label: "Total Users",    value: stats.totalUsers.toLocaleString(),    icon: <FaUsers />,      iconBg: PRIMARY_SOFT,  iconColor: PRIMARY    },
    { label: "Content Views",  value: formatNumber(stats.contentViews),     icon: <FaEye />,        iconBg: "#dcfce7",     iconColor: "#16a34a"  },
    { label: "Likes",          value: stats.totalLikes.toLocaleString(),    icon: <FaHeart />,      iconBg: "#ede9fe",     iconColor: "#7c3aed"  },
    { label: "Total Services", value: stats.totalServices.toLocaleString(), icon: <FaLayerGroup />, iconBg: "#fef9c3",     iconColor: "#ca8a04"  },
    { label: "Total Content",  value: stats.totalContent.toLocaleString(),  icon: <FaImages />,     iconBg: "#fce7f3",     iconColor: "#db2777"  },
  ] : [];

  const topbarRight = (
    <div style={{
      display: "flex", alignItems: "center", gap: 8,
      background: "#fff", border: "1px solid #ebe8ff",
      borderRadius: 9, padding: "6px 14px", fontSize: 12, color: "#374151",
    }}>
      <FaCalendarAlt style={{ color: "#9ca3af", fontSize: 11 }} />
      <span style={{ color: "#6b7280" }}>
        {new Date(Date.now() - 30 * 86400000).toLocaleDateString("en-US", { month: "short", day: "numeric" })}
        {" – "}
        {new Date().toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}
      </span>
      <FaChevronDown style={{ color: "#9ca3af", fontSize: 10 }} />
    </div>
  );

  return (
    <AdminLayout topbarTitle="Dashboard" topbarIcon={<MdPhotoLibrary />} topbarRight={topbarRight}>
      <style>{`
        @keyframes spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        * { box-sizing: border-box; }
        @media (max-width: 1100px) { .dash-stat-grid { grid-template-columns: repeat(3,1fr) !important; } }
        @media (max-width: 768px)  { .dash-stat-grid { grid-template-columns: repeat(2,1fr) !important; } .dash-mid-grid { grid-template-columns: 1fr !important; } }
        @media (max-width: 480px)  { .dash-stat-grid { grid-template-columns: 1fr !important; } }
      `}</style>

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 22, fontWeight: 700, color: "#111827", margin: 0, letterSpacing: "-0.02em" }}>
          Dashboard
        </h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>
          Welcome back, {user?.name?.split(" ")[0] || "Admin"}! Here's what's happening.
        </p>
      </div>

      {loading ? (
        <div style={{ display: "flex", alignItems: "center", justifyContent: "center", minHeight: 300 }}>
          <AiOutlineLoading3Quarters style={{ fontSize: 32, color: PRIMARY, animation: "spin 1s linear infinite" }} />
        </div>
      ) : (
        <>
          <div
            className="dash-stat-grid"
            style={{ display: "grid", gridTemplateColumns: "repeat(5, 1fr)", gap: 14, marginBottom: 24 }}
          >
            {statCards.map(card => <StatCard key={card.label} {...card} />)}
          </div>

          <JourneyAnalyticsSection
            token={token}
            allUsers={allUsers}
            inquiries={inquiries}
          />

          <SearchAnalyticsSection token={token} />

          <div
            className="dash-mid-grid"
            style={{ display: "grid", gridTemplateColumns: "1fr 1fr 1fr", gap: 16, marginBottom: 20 }}
          >
            <div style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 16, padding: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: "#111827" }}>Popular Content</span>
                <button
                  onClick={() => navigate("/admin/gallery")}
                  style={{ fontSize: 12, color: PRIMARY, background: PRIMARY_SOFT, border: "none", borderRadius: 7, padding: "4px 10px", cursor: "pointer", fontWeight: 600 }}
                  onMouseEnter={e => e.currentTarget.style.background = "#ddd5ff"}
                  onMouseLeave={e => e.currentTarget.style.background = PRIMARY_SOFT}
                >
                  View All
                </button>
              </div>
              {popularContent.length === 0
                ? <div style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: "24px 0" }}>No content yet</div>
                : <PopularContentList items={popularContent} />
              }
            </div>

            <div style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 16, padding: "20px" }}>
              <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: 16 }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: "#111827" }}>Popular Tags</span>
                <button
                  onClick={() => navigate("/admin/gallery")}
                  style={{ fontSize: 12, color: PRIMARY, background: PRIMARY_SOFT, border: "none", borderRadius: 7, padding: "4px 10px", cursor: "pointer", fontWeight: 600 }}
                  onMouseEnter={e => e.currentTarget.style.background = "#ddd5ff"}
                  onMouseLeave={e => e.currentTarget.style.background = PRIMARY_SOFT}
                >
                  View All
                </button>
              </div>
              {popularTags.length === 0
                ? <div style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: "24px 0" }}>No tags yet</div>
                : <PopularTags tags={popularTags} />
              }
            </div>

            {/* Content breakdown donut */}
            <div style={{ background: "#fff", border: "1px solid #ebe8ff", borderRadius: 16, padding: "20px" }}>
              <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", marginBottom: 16 }}>Content Breakdown</div>
              {stats?.typeSegments?.length
                ? <DonutChart segments={stats.typeSegments} total={stats.totalContent} label="Total Items" />
                : <div style={{ fontSize: 13, color: "#9ca3af", textAlign: "center", padding: "24px 0" }}>No data yet</div>
              }
            </div>
          </div>

          {/* ── Recent gallery table ── */}
          <RecentGalleryTable items={contents} navigate={navigate} />
        </>
      )}
    </AdminLayout>
  );
}