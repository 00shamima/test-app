import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import {
  FaChartBar, FaUsers, FaEye, FaHeart, FaTrophy, FaFire,
  FaExclamationCircle, FaDownload, FaCalendarAlt, FaArrowUp,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdBarChart, MdTrendingUp } from "react-icons/md";

const PRIMARY = "#1500fc";
const GREEN = "#16a34a";
const ORANGE = "#f97316";
const RED = "#dc2626";

function StatCard({ label, value, subtext, icon, color = PRIMARY, trend, onClick }) {
  return (
    <div
      onClick={onClick}
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: "18px 20px",
        display: "flex",
        alignItems: "center",
        gap: 14,
        cursor: onClick ? "pointer" : "default",
        transition: "all 0.2s",
        boxShadow: "0 1px 2px rgba(0,0,0,0.04)",
      }}
      onMouseEnter={e => {
        if (onClick) {
          e.currentTarget.style.boxShadow = `0 4px 12px rgba(21,0,252,0.1)`;
          e.currentTarget.style.transform = "translateY(-2px)";
        }
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = "0 1px 2px rgba(0,0,0,0.04)";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <div
        style={{
          width: 48,
          height: 48,
          borderRadius: 12,
          background: `${color}20`,
          color,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 20,
          flexShrink: 0,
        }}
      >
        {icon}
      </div>
      <div style={{ flex: 1 }}>
        <div style={{ fontSize: 24, fontWeight: 700, color: "#111827" }}>
          {typeof value === "number" ? value.toLocaleString() : value}
        </div>
        <div style={{ fontSize: 12, color: "#6b7280", marginTop: 2 }}>{label}</div>
        {subtext && <div style={{ fontSize: 10, color: "#9ca3af", marginTop: 2 }}>{subtext}</div>}
      </div>
      {trend && (
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 4,
            color: trend > 0 ? GREEN : RED,
            fontWeight: 600,
            fontSize: 12,
          }}
        >
          <FaArrowUp style={{ transform: trend < 0 ? "rotate(180deg)" : "none" }} />
          {Math.abs(trend)}%
        </div>
      )}
    </div>
  );
}

function ContentCard({ content, engagementRate, conversions }) {
  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 10,
        padding: "14px 16px",
        marginBottom: 10,
        display: "flex",
        alignItems: "center",
        gap: 12,
        transition: "all 0.2s",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <div
        style={{
          width: 36,
          height: 36,
          borderRadius: 8,
          background: "#f3f4f6",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontSize: 14,
          color: PRIMARY,
          flexShrink: 0,
        }}
      >
        {content.contentType === "IMAGE" && "🖼"}
        {content.contentType === "PDF" && "📄"}
        {content.contentType === "VIDEO" && "🎥"}
        {content.contentType === "EXTERNAL_LINK" && "🔗"}
      </div>
      <div style={{ flex: 1, minWidth: 0 }}>
        <div
          style={{
            fontSize: 13,
            fontWeight: 600,
            color: "#111827",
            overflow: "hidden",
            textOverflow: "ellipsis",
            whiteSpace: "nowrap",
          }}
        >
          {content.title}
        </div>
        <div
          style={{
            fontSize: 11,
            color: "#9ca3af",
            marginTop: 2,
            display: "flex",
            gap: 8,
          }}
        >
          <span>👁 {content.views?.toLocaleString() || 0} views</span>
          <span>❤️ {content.likes || 0} likes</span>
          {conversions > 0 && <span style={{ color: GREEN }}>✓ {conversions} conversions</span>}
        </div>
      </div>
      <div
        style={{
          textAlign: "right",
          flexShrink: 0,
        }}
      >
        <div style={{ fontSize: 14, fontWeight: 700, color: PRIMARY }}>
          {engagementRate}%
        </div>
        <div style={{ fontSize: 10, color: "#9ca3af" }}>engagement</div>
      </div>
    </div>
  );
}

export default function AdminEngagementPage() {
  const { token } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [days, setDays] = useState(30);
  const [tab, setTab] = useState("overview");

  const fetchDashboard = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch(`/api/analytics/dashboard?days=${days}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setData(json);
    } catch (e) {
      console.error("Failed to fetch dashboard:", e);
      setData(null);
    }
    setLoading(false);
  }, [token, days]);

  useEffect(() => {
    fetchDashboard();
  }, [fetchDashboard]);

  const topbarRight = (
    <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
      <span style={{ fontSize: 11, color: "#9ca3af" }}>Period:</span>
      {[7, 30, 90].map(d => (
        <button
          key={d}
          onClick={() => setDays(d)}
          style={{
            padding: "6px 14px",
            borderRadius: 7,
            border: `1px solid ${days === d ? PRIMARY : "#e5e7eb"}`,
            background: days === d ? "#eceeff" : "#fff",
            color: days === d ? PRIMARY : "#6b7280",
            fontSize: 11,
            fontWeight: 600,
            cursor: "pointer",
            transition: "all 0.2s",
          }}
        >
          {d}d
        </button>
      ))}
    </div>
  );

  const TabButton = ({ id, label, icon }) => (
    <button
      onClick={() => setTab(id)}
      style={{
        padding: "8px 16px",
        borderRadius: 8,
        border: "none",
        fontFamily: "inherit",
        fontSize: 12,
        fontWeight: tab === id ? 700 : 500,
        background: tab === id ? "#fff" : "transparent",
        color: tab === id ? PRIMARY : "#6b7280",
        boxShadow: tab === id ? "0 1px 4px rgba(0,0,0,0.08)" : "none",
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 6,
        transition: "all 0.2s",
      }}
    >
      {icon} {label}
    </button>
  );

  return (
    <AdminLayout
      topbarTitle="Engagement Analytics"
      topbarIcon={<MdBarChart />}
      topbarRight={topbarRight}
    >
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: 0 }}>
          Engagement Analytics
        </h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>
          Track content performance, user engagement, and conversion metrics across your platform.
        </p>
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <AiOutlineLoading3Quarters
            style={{ fontSize: 32, color: PRIMARY, animation: "spin 1s linear infinite" }}
          />
        </div>
      ) : !data ? (
        <div
          style={{
            textAlign: "center",
            padding: 60,
            color: "#9ca3af",
            fontSize: 13,
            background: "#fff",
            borderRadius: 12,
            border: "1px solid #e5e7eb",
          }}
        >
          <FaExclamationCircle style={{ fontSize: 32, marginBottom: 12, opacity: 0.5 }} />
          Failed to load analytics data. Please try again.
        </div>
      ) : (
        <>
          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
              gap: 14,
              marginBottom: 28,
            }}
          >
            <StatCard
              label="Active Users"
              value={data.overview?.activeUsers || 0}
              icon={<FaUsers />}
              color={PRIMARY}
              subtext={`of ${data.overview?.totalUsers || 0} total`}
            />
            <StatCard
              label="Total Views"
              value={data.overview?.totalViews || 0}
              icon={<FaEye />}
              color={ORANGE}
              subtext="across all content"
            />
            <StatCard
              label="Total Engagements"
              value={(data.overview?.totalLikes || 0) + (data.overview?.totalConversions || 0)}
              icon={<FaHeart />}
              color={RED}
              subtext="likes + conversions"
            />
            <StatCard
              label="Total Content"
              value={data.overview?.totalContent || 0}
              icon={<FaTrophy />}
              color={GREEN}
              subtext="active items"
            />
          </div>

          {data.email && data.email.totalSent > 0 && (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 14,
                padding: "18px 20px",
                marginBottom: 28,
              }}
            >
              <h3 style={{ fontSize: 14, fontWeight: 700, color: "#111827", margin: "0 0 14px" }}>
                📧 Email Campaign Performance ({days}d)
              </h3>
              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(140px, 1fr))",
                  gap: 12,
                }}
              >
                <div style={{ padding: "10px 12px", background: "#f9fafb", borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>Emails Sent</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#111827", marginTop: 4 }}>
                    {data.email.totalSent.toLocaleString()}
                  </div>
                </div>
                <div style={{ padding: "10px 12px", background: "#f0fdf4", borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>Open Rate</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: GREEN, marginTop: 4 }}>
                    {data.email.totalSent > 0
                      ? ((data.email.totalOpens / data.email.totalSent) * 100).toFixed(1)
                      : 0}
                    %
                  </div>
                </div>
                <div style={{ padding: "10px 12px", background: "#f0fdf4", borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>Click Rate</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: GREEN, marginTop: 4 }}>
                    {data.email.totalSent > 0
                      ? ((data.email.totalClicks / data.email.totalSent) * 100).toFixed(1)
                      : 0}
                    %
                  </div>
                </div>
                <div style={{ padding: "10px 12px", background: "#dbeafe", borderRadius: 8 }}>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>Conversions</div>
                  <div style={{ fontSize: 18, fontWeight: 700, color: "#2563eb", marginTop: 4 }}>
                    {data.email.totalConversions.toLocaleString()}
                  </div>
                </div>
              </div>
            </div>
          )}

          <div
            style={{
              background: "#f4f4ff",
              borderRadius: 10,
              padding: "4px",
              display: "inline-flex",
              gap: 3,
              marginBottom: 20,
            }}
          >
            <TabButton id="overview" label="Content" icon={<FaChartBar />} />
            <TabButton id="services" label="By Service" icon={<FaTrophy />} />
            <TabButton id="top" label="Top Performers" icon={<FaFire />} />
          </div>

          {tab === "overview" && (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 14,
                padding: "20px 22px",
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#111827",
                  marginBottom: 16,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <FaChartBar style={{ color: PRIMARY }} /> Content Performance
                <span style={{ fontSize: 11, color: "#9ca3af", fontWeight: 400 }}>
                  — last {days} days
                </span>
              </div>

              {!data.contentEngagement || data.contentEngagement.length === 0 ? (
                <p style={{ fontSize: 13, color: "#9ca3af", padding: "20px 0" }}>
                  No content data available yet.
                </p>
              ) : (
                <div>
                  {data.contentEngagement.map((content, i) => (
                    <ContentCard
                      key={content.id}
                      content={content}
                      engagementRate={
                        content.viewCount > 0
                          ? ((content.likeCount / content.viewCount) * 100).toFixed(1)
                          : 0
                      }
                      conversions={0}
                    />
                  ))}
                </div>
              )}
            </div>
          )}

          {tab === "services" && (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 14,
                padding: "20px 22px",
              }}
            >
              <div style={{ fontWeight: 700, fontSize: 14, color: "#111827", marginBottom: 16 }}>
                📊 Performance by Service
              </div>

              {!data.serviceStats || data.serviceStats.length === 0 ? (
                <p style={{ fontSize: 13, color: "#9ca3af", padding: "20px 0" }}>
                  No service data available.
                </p>
              ) : (
                <div>
                  {data.serviceStats.map((service, i) => {
                    const maxViews = Math.max(...data.serviceStats.map(s => s.totalViews));
                    const pct = maxViews > 0 ? (service.totalViews / maxViews) * 100 : 0;
                    return (
                      <div key={service.id} style={{ marginBottom: 14 }}>
                        <div
                          style={{
                            display: "flex",
                            justifyContent: "space-between",
                            marginBottom: 6,
                          }}
                        >
                          <span
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: "#111827",
                            }}
                          >
                            {service.name}
                          </span>
                          <span
                            style={{
                              fontSize: 11,
                              color: "#6b7280",
                            }}
                          >
                            {service.totalViews.toLocaleString()} views • {service.contentCount} items
                          </span>
                        </div>
                        <div
                          style={{
                            height: 6,
                            background: "#f3f4f6",
                            borderRadius: 3,
                            overflow: "hidden",
                          }}
                        >
                          <div
                            style={{
                              width: `${pct}%`,
                              height: "100%",
                              background: `linear-gradient(90deg, ${PRIMARY}, ${PRIMARY}99)`,
                              borderRadius: 3,
                              transition: "width 0.4s ease",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {/* Top Performers Tab */}
          {tab === "top" && (
            <div
              style={{
                background: "#fff",
                border: "1px solid #e5e7eb",
                borderRadius: 14,
                padding: "20px 22px",
              }}
            >
              <div
                style={{
                  fontWeight: 700,
                  fontSize: 14,
                  color: "#111827",
                  marginBottom: 16,
                  display: "flex",
                  alignItems: "center",
                  gap: 8,
                }}
              >
                <FaFire style={{ color: ORANGE }} /> Top Performing Content
              </div>

              {!data.contentEngagement || data.contentEngagement.length === 0 ? (
                <p style={{ fontSize: 13, color: "#9ca3af", padding: "20px 0" }}>
                  No data available.
                </p>
              ) : (
                <div>
                  {[...data.contentEngagement]
                    .sort((a, b) => b.viewCount - a.viewCount)
                    .slice(0, 5)
                    .map((content, i) => (
                      <div
                        key={content.id}
                        style={{
                          display: "flex",
                          alignItems: "center",
                          gap: 12,
                          padding: "12px 0",
                          borderBottom:
                            i < 4 ? "1px solid #f3f4f6" : "none",
                        }}
                      >
                        <div
                          style={{
                            width: 28,
                            height: 28,
                            borderRadius: 50,
                            background: ORANGE + "20",
                            color: ORANGE,
                            display: "flex",
                            alignItems: "center",
                            justifyContent: "center",
                            fontSize: 12,
                            fontWeight: 700,
                            flexShrink: 0,
                          }}
                        >
                          {i + 1}
                        </div>
                        <div style={{ flex: 1, minWidth: 0 }}>
                          <div
                            style={{
                              fontSize: 12,
                              fontWeight: 600,
                              color: "#111827",
                              overflow: "hidden",
                              textOverflow: "ellipsis",
                              whiteSpace: "nowrap",
                            }}
                          >
                            {content.title}
                          </div>
                          <div
                            style={{
                              fontSize: 10,
                              color: "#9ca3af",
                              marginTop: 2,
                            }}
                          >
                            {content.viewCount} views • {content.likeCount} likes
                          </div>
                        </div>
                        <div
                          style={{
                            textAlign: "right",
                            flexShrink: 0,
                          }}
                        >
                          <div
                            style={{
                              fontSize: 13,
                              fontWeight: 700,
                              color: PRIMARY,
                            }}
                          >
                            {content.viewCount > 0
                              ? ((content.likeCount / content.viewCount) * 100).toFixed(1)
                              : 0}
                            %
                          </div>
                          <div
                            style={{
                              fontSize: 9,
                              color: "#9ca3af",
                            }}
                          >
                            engagement
                          </div>
                        </div>
                      </div>
                    ))}
                </div>
              )}
            </div>
          )}
        </>
      )}
    </AdminLayout>
  );
}