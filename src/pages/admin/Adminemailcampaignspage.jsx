import { useState, useEffect, useCallback } from "react";
import { useAuth } from "../../context/AuthContext";
import AdminLayout from "../../components/AdminLayout";
import {
  FaEnvelope, FaPlus, FaPaperPlane, FaClock, FaPause,
  FaPlay, FaTrash, FaEye, FaCheck,
  FaExclamationCircle, FaFilter,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { MdEmail } from "react-icons/md";

const PRIMARY = "#1500fc";
const GREEN = "#16a34a";
const ORANGE = "#f97316";
const RED = "#dc2626";
const BLUE = "#2563eb";

function CampaignCard({ campaign, onAction }) {
  const openRate = campaign.metrics?.openRate || 0;
  const clickRate = campaign.metrics?.clickRate || 0;
  const conversionRate = campaign.metrics?.conversionRate || 0;

  const statusColors = {
    DRAFT: { bg: "#f3f4f6", color: "#6b7280", label: "Draft" },
    SCHEDULED: { bg: "#fef3c7", color: "#d97706", label: "Scheduled" },
    SENT: { bg: "#dbeafe", color: BLUE, label: "Sent" },
    PAUSED: { bg: "#fee2e2", color: RED, label: "Paused" },
    CANCELLED: { bg: "#e5e7eb", color: "#6b7280", label: "Cancelled" },
  };

  const status = statusColors[campaign.status] || statusColors.DRAFT;

  return (
    <div
      style={{
        background: "#fff",
        border: "1px solid #e5e7eb",
        borderRadius: 12,
        padding: "16px 18px",
        marginBottom: 12,
        transition: "all 0.2s",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(0,0,0,0.08)";
        e.currentTarget.style.transform = "translateY(-2px)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.boxShadow = "none";
        e.currentTarget.style.transform = "translateY(0)";
      }}
    >
      <div style={{ display: "flex", gap: 12, alignItems: "flex-start" }}>
        <div
          style={{
            width: 44,
            height: 44,
            borderRadius: 10,
            background: `${PRIMARY}20`,
            color: PRIMARY,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            fontSize: 18,
            flexShrink: 0,
          }}
        >
          <FaEnvelope />
        </div>

        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
              marginBottom: 4,
            }}
          >
            <div
              style={{
                fontSize: 13,
                fontWeight: 700,
                color: "#111827",
                flex: 1,
                overflow: "hidden",
                textOverflow: "ellipsis",
                whiteSpace: "nowrap",
              }}
            >
              {campaign.name}
            </div>
            <div
              style={{
                padding: "3px 10px",
                borderRadius: 5,
                background: status.bg,
                color: status.color,
                fontSize: 10,
                fontWeight: 600,
                whiteSpace: "nowrap",
              }}
            >
              {status.label}
            </div>
          </div>

          <div
            style={{
              fontSize: 11,
              color: "#6b7280",
              marginBottom: 8,
              overflow: "hidden",
              textOverflow: "ellipsis",
              whiteSpace: "nowrap",
            }}
          >
            {campaign.subject}
          </div>

          <div
            style={{
              display: "grid",
              gridTemplateColumns: "repeat(auto-fit, minmax(80px, 1fr))",
              gap: 10,
              marginBottom: 8,
            }}
          >
            <div>
              <div style={{ fontSize: 10, color: "#9ca3af" }}>Sent</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: "#111827", marginTop: 2 }}>
                {campaign.metrics?.sent || 0}
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "#9ca3af" }}>Opens</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: GREEN, marginTop: 2 }}>
                {openRate}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "#9ca3af" }}>Clicks</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: BLUE, marginTop: 2 }}>
                {clickRate}%
              </div>
            </div>
            <div>
              <div style={{ fontSize: 10, color: "#9ca3af" }}>Conversions</div>
              <div style={{ fontSize: 12, fontWeight: 700, color: PRIMARY, marginTop: 2 }}>
                {conversionRate}%
              </div>
            </div>
          </div>

          <div style={{ fontSize: 10, color: "#9ca3af" }}>
            Created {new Date(campaign.createdAt).toLocaleDateString()}
            {campaign.sentAt && ` • Sent ${new Date(campaign.sentAt).toLocaleDateString()}`}
          </div>
        </div>

        <div style={{ display: "flex", gap: 6, flexShrink: 0, flexDirection: "column" }}>
          {campaign.status === "DRAFT" && (
            <>
              <button
                onClick={() => onAction("send", campaign.id)}
                style={{
                  padding: "6px 10px",
                  borderRadius: 6,
                  border: "none",
                  background: GREEN,
                  color: "#fff",
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  whiteSpace: "nowrap",
                  transition: "all 0.2s",
                }}
                onMouseEnter={e => {
                  e.currentTarget.style.background = "#15803d";
                  e.currentTarget.style.transform = "scale(1.05)";
                }}
                onMouseLeave={e => {
                  e.currentTarget.style.background = GREEN;
                  e.currentTarget.style.transform = "scale(1)";
                }}
              >
                <FaPaperPlane /> Send
              </button>
              <button
                onClick={() => onAction("delete", campaign.id)}
                style={{
                  padding: "6px 10px",
                  borderRadius: 6,
                  border: "1px solid #f3f4f6",
                  background: "#fff",
                  color: RED,
                  fontSize: 10,
                  fontWeight: 600,
                  cursor: "pointer",
                  display: "flex",
                  alignItems: "center",
                  gap: 4,
                  whiteSpace: "nowrap",
                }}
              >
                <FaTrash /> Delete
              </button>
            </>
          )}
          {campaign.status === "SENT" && (
            <button
              onClick={() => onAction("pause", campaign.id)}
              style={{
                padding: "6px 10px",
                borderRadius: 6,
                border: "1px solid #f3f4f6",
                background: "#fff",
                color: ORANGE,
                fontSize: 10,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <FaPause /> Pause
            </button>
          )}
          {campaign.status === "PAUSED" && (
            <button
              onClick={() => onAction("resume", campaign.id)}
              style={{
                padding: "6px 10px",
                borderRadius: 6,
                border: "1px solid #f3f4f6",
                background: "#fff",
                color: GREEN,
                fontSize: 10,
                fontWeight: 600,
                cursor: "pointer",
                display: "flex",
                alignItems: "center",
                gap: 4,
              }}
            >
              <FaPlay /> Resume
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

function Modal({ isOpen, title, children, onClose, actions }) {
  if (!isOpen) return null;
  return (
    <>
      <div
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(21,0,252,0.18)",
          backdropFilter: "blur(2px)",
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          zIndex: 1000,
        }}
        onClick={onClose}
      />
      <div
        style={{
          position: "fixed",
          top: "50%",
          left: "50%",
          transform: "translate(-50%, -50%)",
          background: "#fff",
          borderRadius: 14,
          boxShadow: "0 20px 40px rgba(21,0,252,0.16)",
          zIndex: 1001,
          maxWidth: 600,
          width: "90%",
          maxHeight: "80vh",
          overflowY: "auto",
          animation: "modalSlideIn 0.25s ease",
        }}
        onClick={e => e.stopPropagation()}
      >
        <style>{`
          @keyframes modalSlideIn {
            from { opacity: 0; transform: translate(-50%, -48%); }
            to { opacity: 1; transform: translate(-50%, -50%); }
          }
        `}</style>

        <div
          style={{
            padding: "20px 24px",
            borderBottom: "1px solid #e5e7eb",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
          }}
        >
          <h2 style={{ fontSize: 16, fontWeight: 700, color: "#111827", margin: 0 }}>
            {title}
          </h2>
          <button
            onClick={onClose}
            style={{
              background: "none",
              border: "none",
              fontSize: 20,
              color: "#9ca3af",
              cursor: "pointer",
              padding: 4,
            }}
          >
            ✕
          </button>
        </div>

        <div style={{ padding: "20px 24px" }}>{children}</div>

        {actions && (
          <div
            style={{
              padding: "16px 24px",
              borderTop: "1px solid #e5e7eb",
              display: "flex",
              gap: 10,
              justifyContent: "flex-end",
            }}
          >
            {actions}
          </div>
        )}
      </div>
    </>
  );
}

export default function AdminEmailCampaignsPage() {
  const { token } = useAuth();
  const [campaigns, setCampaigns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    subject: "",
    content: "",
    type: "PROMOTIONAL",
  });

  const fetchCampaigns = useCallback(async () => {
    setLoading(true);
    try {
      const res = await fetch("/api/email-campaigns", {
        headers: { Authorization: `Bearer ${token}` },
      });
      const json = await res.json();
      setCampaigns(json.campaigns || []);
    } catch (e) {
      console.error("Failed to fetch campaigns:", e);
    }
    setLoading(false);
  }, [token]);

  useEffect(() => {
    fetchCampaigns();
  }, [fetchCampaigns]);

  async function handleCreateCampaign() {
    if (!formData.name || !formData.subject || !formData.content) {
      alert("Please fill in all fields");
      return;
    }
    try {
      const res = await fetch("/api/email-campaigns", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formData),
      });
      if (res.ok) {
        setShowCreateModal(false);
        setFormData({ name: "", subject: "", content: "", type: "PROMOTIONAL" });
        await fetchCampaigns();
      }
    } catch (e) {
      alert("Failed to create campaign");
    }
  }

  async function handleAction(action, campaignId) {
    try {
      const res = await fetch(`/api/email-campaigns/${campaignId}/${action}`, {
        method: action === "delete" ? "DELETE" : "POST",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) await fetchCampaigns();
    } catch (e) {
      alert(`Failed to ${action} campaign`);
    }
  }

  const filteredCampaigns = campaigns.filter(c =>
    filter === "all" ? true : c.status.toLowerCase() === filter.toLowerCase()
  );

  const topbarRight = (
    <button
      onClick={() => setShowCreateModal(true)}
      style={{
        padding: "8px 16px",
        borderRadius: 8,
        border: "none",
        background: PRIMARY,
        color: "#fff",
        fontSize: 12,
        fontWeight: 600,
        cursor: "pointer",
        display: "flex",
        alignItems: "center",
        gap: 6,
        transition: "all 0.2s",
      }}
      onMouseEnter={e => {
        e.currentTarget.style.background = "#1400dc";
        e.currentTarget.style.transform = "translateY(-2px)";
        e.currentTarget.style.boxShadow = "0 4px 12px rgba(21,0,252,0.3)";
      }}
      onMouseLeave={e => {
        e.currentTarget.style.background = PRIMARY;
        e.currentTarget.style.transform = "translateY(0)";
        e.currentTarget.style.boxShadow = "none";
      }}
    >
      <FaPlus /> New Campaign
    </button>
  );

  return (
    <AdminLayout
      topbarTitle="Email Campaigns"
      topbarIcon={<MdEmail />}
      topbarRight={topbarRight}
    >
      <style>{`@keyframes spin{from{transform:rotate(0deg)}to{transform:rotate(360deg)}}`}</style>

      <div style={{ marginBottom: 24 }}>
        <h1 style={{ fontSize: 20, fontWeight: 700, color: "#111827", margin: 0 }}>
          Email Campaigns
        </h1>
        <p style={{ fontSize: 13, color: "#6b7280", margin: "4px 0 0" }}>
          Create, send, and monitor email campaigns with real-time engagement tracking.
        </p>
      </div>

      {/* Filters */}
      <div
        style={{
          background: "#f4f4ff",
          borderRadius: 10,
          padding: "6px",
          display: "inline-flex",
          gap: 3,
          marginBottom: 20,
        }}
      >
        {["all", "draft", "sent", "paused"].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            style={{
              padding: "7px 16px",
              borderRadius: 7,
              border: "none",
              fontFamily: "inherit",
              fontSize: 12,
              fontWeight: filter === f ? 700 : 500,
              background: filter === f ? "#fff" : "transparent",
              color: filter === f ? PRIMARY : "#6b7280",
              boxShadow: filter === f ? "0 1px 3px rgba(0,0,0,0.06)" : "none",
              cursor: "pointer",
              textTransform: "capitalize",
              transition: "all 0.15s",
            }}
          >
            {f === "all" ? "All Campaigns" : f.charAt(0).toUpperCase() + f.slice(1)}
          </button>
        ))}
      </div>

      {loading ? (
        <div style={{ display: "flex", justifyContent: "center", padding: 80 }}>
          <AiOutlineLoading3Quarters
            style={{ fontSize: 32, color: PRIMARY, animation: "spin 1s linear infinite" }}
          />
        </div>
      ) : filteredCampaigns.length === 0 ? (
        <div
          style={{
            textAlign: "center",
            padding: 60,
            background: "#fff",
            borderRadius: 12,
            border: "1px solid #e5e7eb",
          }}
        >
          <MdEmail style={{ fontSize: 40, color: "#d1d5db", marginBottom: 12 }} />
          <p style={{ fontSize: 13, color: "#9ca3af", margin: 0 }}>
            No campaigns found. Create your first email campaign!
          </p>
        </div>
      ) : (
        <div>
          {filteredCampaigns.map(campaign => (
            <CampaignCard
              key={campaign.id}
              campaign={campaign}
              onAction={handleAction}
            />
          ))}
        </div>
      )}

      {/* Create Campaign Modal */}
      <Modal
        isOpen={showCreateModal}
        title="Create New Campaign"
        onClose={() => setShowCreateModal(false)}
        actions={
          <>
            <button
              onClick={() => setShowCreateModal(false)}
              style={{
                padding: "8px 16px",
                borderRadius: 7,
                border: "1px solid #e5e7eb",
                background: "#fff",
                color: "#6b7280",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              Cancel
            </button>
            <button
              onClick={handleCreateCampaign}
              style={{
                padding: "8px 16px",
                borderRadius: 7,
                border: "none",
                background: PRIMARY,
                color: "#fff",
                fontSize: 12,
                fontWeight: 600,
                cursor: "pointer",
              }}
            >
              <FaCheck style={{ marginRight: 6 }} /> Create Campaign
            </button>
          </>
        }
      >
        <div style={{ display: "flex", flexDirection: "column", gap: 14 }}>
          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>
              Campaign Name
            </label>
            <input
              type="text"
              placeholder="e.g., Spring Newsletter"
              value={formData.name}
              onChange={e => setFormData({ ...formData, name: e.target.value })}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                fontSize: 12,
                fontFamily: "inherit",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>
              Email Subject
            </label>
            <input
              type="text"
              placeholder="e.g., Check out our latest updates!"
              value={formData.subject}
              onChange={e => setFormData({ ...formData, subject: e.target.value })}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                fontSize: 12,
                fontFamily: "inherit",
                boxSizing: "border-box",
              }}
            />
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>
              Campaign Type
            </label>
            <select
              value={formData.type}
              onChange={e => setFormData({ ...formData, type: e.target.value })}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                fontSize: 12,
                fontFamily: "inherit",
                boxSizing: "border-box",
              }}
            >
              <option value="PROMOTIONAL">Promotional</option>
              <option value="EDUCATIONAL">Educational</option>
              <option value="EVENT">Event</option>
              <option value="ANNOUNCEMENT">Announcement</option>
              <option value="INVITATION">Invitation</option>
            </select>
          </div>

          <div>
            <label style={{ fontSize: 12, fontWeight: 600, color: "#374151", display: "block", marginBottom: 4 }}>
              Email Content (HTML)
            </label>
            <textarea
              placeholder="<h1>Welcome!</h1><p>Your content here...</p>"
              value={formData.content}
              onChange={e => setFormData({ ...formData, content: e.target.value })}
              style={{
                width: "100%",
                padding: "10px 12px",
                borderRadius: 8,
                border: "1px solid #e5e7eb",
                fontSize: 12,
                fontFamily: "inherit",
                minHeight: 120,
                boxSizing: "border-box",
              }}
            />
          </div>
        </div>
      </Modal>
    </AdminLayout>
  );
}