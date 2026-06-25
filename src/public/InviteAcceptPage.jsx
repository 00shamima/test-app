import { useState, useEffect } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../utils/api";
import { FaCheckCircle, FaExclamationTriangle, FaSignInAlt, FaMagic } from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY = "#1500fc";
const SECONDARY = "#6a00ff";

export default function InviteAcceptPage() {
  const { token: inviteToken } = useParams();
  const { user, token: authToken } = useAuth();
  const navigate = useNavigate();

  const [invite, setInvite] = useState(null);
  const [loading, setLoading] = useState(true);
  const [accepting, setAccepting] = useState(false);
  const [error, setError] = useState("");
  const [accepted, setAccepted] = useState(false);

  useEffect(() => {
    apiFetch(`/api/invitations/by-token/${inviteToken}`)
      .then(setInvite)
      .catch(err => setError(err.message || "Invitation not found"))
      .finally(() => setLoading(false));
  }, [inviteToken]);

  async function handleAccept() {
    setAccepting(true);
    setError("");
    try {
      await apiFetch(`/api/invitations/by-token/${inviteToken}/accept`, {
        method: "POST",
        headers: { Authorization: `Bearer ${authToken}` },
      });
      setAccepted(true);
      setTimeout(() => navigate("/"), 2000);
    } catch (err) {
      setError(err.message || "Couldn't accept this invitation.");
    } finally {
      setAccepting(false);
    }
  }

  const interestLabels = invite
    ? [...(invite.interests?.services || []), ...(invite.interests?.products || [])].map(i => `${i.icon || ""} ${i.name}`.trim())
    : [];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;600;700&display=swap');
        .ia-page { min-height: 70vh; display: flex; align-items: center; justify-content: center; padding: 24px; background: linear-gradient(160deg,#fafbff,#f0f0ff); font-family: 'DM Sans', sans-serif; }
        .ia-card { background: #fff; border: 1px solid #ece8ff; border-radius: 22px; padding: 40px 36px; max-width: 460px; width: 100%; text-align: center; box-shadow: 0 16px 40px rgba(21,0,252,0.08); }
        .ia-icon-wrap { width: 56px; height: 56px; border-radius: 16px; display: flex; align-items: center; justify-content: center; font-size: 22px; margin: 0 auto 18px; }
        .ia-title { font-family: 'Bricolage Grotesque', sans-serif; font-size: 21px; font-weight: 800; color: #0f172a; margin-bottom: 10px; }
        .ia-desc { font-size: 13.5px; color: #64748b; line-height: 1.65; margin-bottom: 22px; }
        .ia-interests { display: flex; flex-wrap: wrap; gap: 6px; justify-content: center; margin-bottom: 22px; }
        .ia-interest-chip { font-size: 11.5px; font-weight: 600; padding: 4px 12px; border-radius: 100px; background: #eceeff; color: ${PRIMARY}; }
        .ia-error { background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c; border-radius: 10px; padding: 10px 14px; font-size: 12.5px; margin-bottom: 16px; }
        .ia-btn { width: 100%; padding: 13px; border: none; border-radius: 12px; background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY}); color: #fff; font-size: 14px; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif; box-shadow: 0 4px 16px rgba(21,0,252,0.3); transition: all 0.25s; display: flex; align-items: center; justify-content: center; gap: 8px; }
        .ia-btn:hover:not(:disabled) { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(21,0,252,0.4); }
        .ia-btn:disabled { opacity: 0.7; cursor: default; }
        @keyframes ia-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .ia-spin { animation: ia-spin 1s linear infinite; }
      `}</style>

      <div className="ia-page">
        <div className="ia-card">
          {loading ? (
            <AiOutlineLoading3Quarters className="ia-spin" style={{ fontSize: 30, color: PRIMARY }} />
          ) : error && !invite ? (
            <>
              <div className="ia-icon-wrap" style={{ background: "#fee2e2", color: "#dc2626" }}><FaExclamationTriangle /></div>
              <h2 className="ia-title">Invitation not found</h2>
              <p className="ia-desc">This invitation link may be invalid or has expired.</p>
            </>
          ) : accepted ? (
            <>
              <div className="ia-icon-wrap" style={{ background: "#dcfce7", color: "#16a34a" }}><FaCheckCircle /></div>
              <h2 className="ia-title">You're in!</h2>
              <p className="ia-desc">Redirecting you to your personalized homepage…</p>
            </>
          ) : (
            <>
              <div className="ia-icon-wrap" style={{ background: "#eceeff", color: PRIMARY }}><FaMagic /></div>
              <h2 className="ia-title">You've been invited{invite?.name ? `, ${invite.name}` : ""}!</h2>
              <p className="ia-desc">
                This invitation was sent to <strong>{invite?.email}</strong>.
                {!user
                  ? " Sign in with this email to accept and unlock your personalized experience."
                  : " Click below to accept and personalize your account."}
              </p>

              {interestLabels.length > 0 && (
                <div className="ia-interests">
                  {interestLabels.map(label => <span key={label} className="ia-interest-chip">{label}</span>)}
                </div>
              )}

              {error && <div className="ia-error">{error}</div>}

              {!user ? (
                <button className="ia-btn" onClick={() => navigate("/login")}>
                  <FaSignInAlt style={{ fontSize: 12 }} /> Sign In to Continue
                </button>
              ) : (
                <button className="ia-btn" onClick={handleAccept} disabled={accepting}>
                  {accepting ? <AiOutlineLoading3Quarters className="ia-spin" /> : null}
                  {accepting ? "Accepting…" : "Accept Invitation"}
                </button>
              )}
            </>
          )}
        </div>
      </div>
    </>
  );
}