import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import GoogleSignInButton from "../components/GoogleSignInButton";
import { HiCheckCircle, HiExclamationCircle } from "react-icons/hi";
import { FaBriefcase, FaUsers, FaAward, FaUserFriends } from "react-icons/fa";
import { FiGlobe } from "react-icons/fi";

import myHeroBg from "../assets/IT.jpg"; 

const STATS = [
  { icon: <FaBriefcase />, value: "150+", label: "Projects Completed" },
  { icon: <FaUsers />, value: "75+", label: "Happy Clients" },
  { icon: <FaAward />, value: "10+", label: "Years Experience" },
  { icon: <FaUserFriends />, value: "50+", label: "Team Members" },
];

export default function LoginPage() {
  const { user, loading } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);

  const from = location.state?.from?.pathname || "/dashboard";

  useEffect(() => {
    if (!loading && user) navigate(from, { replace: true });
  }, [user, loading, navigate, from]);

  function handleSuccess(u) {
    setSuccess(true);
    setTimeout(() => navigate(from, { replace: true }), 800);
  }

  function handleError(msg) {
    setError(msg || "Sign-in failed. Please try again.");
    setTimeout(() => setError(""), 4000);
  }

  function handleContinueWithoutLogin() {
    navigate("/");
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Sora:wght@300;400;500;600;700;800&family=DM+Sans:wght@300;400;500;600&display=swap');

        * { box-sizing: border-box; margin: 0; padding: 0; }

        .gp-login-container {
          min-height: 100vh;
          font-family: 'DM Sans', sans-serif;
          background: #eef2ff;
          display: grid;
          grid-template-columns: 1.1fr 0.9fr;
          position: relative;
          overflow: hidden;
        }

        /* ── LEFT HERO PANEL ── */
        .gp-hero-panel {
          position: relative;
          padding: 60px;
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          color: #fff;
          background-color: #1a1a1a; /* Dark background base if image fails to load */
        }

        .gp-hero-panel::before {
          content: '';
          position: absolute;
          inset: 0;
          background: linear-gradient(rgba(21, 0, 252, 0.2), rgba(10, 2, 90, 0.65));
          pointer-events: none;
          z-index: 1;
        }

        .gp-hero-panel::after {
          content: '';
          position: absolute;
          inset: 0;
          background: radial-gradient(circle at 20% 30%, transparent 40%, rgba(10, 2, 90, 0.4) 90%);
          pointer-events: none;
          z-index: 1;
        }

        .gp-hero-top {
          display: flex;
          flex-direction: column;
          gap: 60px;
          position: relative;
          z-index: 2;
        }

        .gp-brand {
          display: flex;
          align-items: center;
          gap: 12px;
        }
        .gp-brand-icon {
          width: 44px;
          height: 44px;
          background: #fff;
          border-radius: 12px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .gp-brand-icon svg {
          width: 24px;
          height: 24px;
          fill: #1500fc;
        }
        .gp-brand-text { line-height: 1.2; }
        .gp-brand-name {
          font-family: 'Sora', sans-serif;
          font-weight: 700;
          font-size: 20px;
          color: #fff;
        }
        .gp-brand-sub {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.75);
        }

        .gp-hero-content {
          max-width: 520px;
        }
        .gp-hero-title {
          font-family: 'Sora', sans-serif;
          font-size: 52px;
          font-weight: 800;
          line-height: 1.15;
          margin-bottom: 24px;
          text-shadow: 0 2px 10px rgba(0, 0, 0, 0.3);
        }
        .gp-hero-title span {
          color: #fff;
          border-bottom: 4px solid #fff;
        }
        .gp-hero-desc {
          font-size: 17px;
          color: rgba(255, 255, 255, 0.95);
          line-height: 1.6;
          text-shadow: 0 1px 5px rgba(0, 0, 0, 0.3);
        }

        /* STATS OVERLAY OVER THE IMAGE */
        .gp-stats-overlay {
          background: rgba(15, 23, 42, 0.6);
          backdrop-filter: blur(16px);
          -webkit-backdrop-filter: blur(16px);
          border: 1px solid rgba(255, 255, 255, 0.18);
          border-radius: 16px;
          padding: 24px;
          display: grid;
          grid-template-columns: repeat(4, 1fr);
          gap: 16px;
          position: relative;
          z-index: 2;
        }
        .gp-stat-item {
          display: flex;
          align-items: center;
          gap: 12px;
          color: #fff;
        }
        .gp-stat-icon-box {
          width: 40px;
          height: 40px;
          background: #1500fc;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 16px;
          flex-shrink: 0;
        }
        .gp-stat-info { display: flex; flex-direction: column; }
        .gp-stat-num {
          font-family: 'Sora', sans-serif;
          font-size: 22px;
          font-weight: 700;
          line-height: 1.1;
        }
        .gp-stat-lbl {
          font-size: 12px;
          color: rgba(255, 255, 255, 0.75);
          margin-top: 2px;
        }

        /* ── RIGHT PANEL CARD PANEL ── */
        .gp-right-panel {
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 40px;
          background: #eef2ff;
        }
        .gp-login-card {
          background: #fff;
          border-radius: 28px;
          padding: 50px 44px;
          width: 100%;
          max-width: 540px;
          box-shadow: 0 10px 30px rgba(0, 0, 0, 0.04);
          display: flex;
          flex-direction: column;
          align-items: center;
          text-align: center;
        }

        .gp-card-logo-badge {
          width: 72px;
          height: 72px;
          background: #f0fdf4;
          border: 1px solid #e2e8f0;
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-bottom: 28px;
          box-shadow: 0 4px 12px rgba(0,0,0,0.03);
        }
        .gp-card-logo-badge svg {
          width: 36px;
          height: 36px;
          fill: #1500fc;
        }

        .gp-card-title {
          font-family: 'Sora', sans-serif;
          font-size: 32px;
          font-weight: 700;
          color: #1e293b;
          margin-bottom: 12px;
        }
        .gp-card-title span {
          color: #1500fc;
        }
        .gp-card-subtitle {
          font-size: 15px;
          color: #64748b;
          margin-bottom: 36px;
          max-width: 320px;
          line-height: 1.5;
        }

        /* ACTIONS SECTION */
        .gp-actions-wrapper {
          width: 100%;
          display: flex;
          flex-direction: column;
          gap: 20px;
        }

        .gp-google-btn-container {
          width: 100%;
          display: flex;
          justify-content: center;
        }
        .gp-google-btn-container > * {
          width: 100% !important;
          background: transparent !important;
          border: none !important;
          box-shadow: none !important;
          padding: 0 !important;
        }

        .gp-card-divider {
          display: flex;
          align-items: center;
          width: 100%;
          margin: 10px 0;
        }
        .gp-card-divider-line {
          flex: 1;
          height: 1px;
          background: #e2e8f0;
        }
        .gp-card-divider-text {
          padding: 0 16px;
          font-size: 13px;
          color: #94a3b8;
          font-weight: 600;
          text-transform: uppercase;
        }

        /* CONTINUE WITHOUT LOGIN BUTTON */
        .gp-card-guest-btn {
          width: 100%;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 10px;
          padding: 14px 24px;
          background: #fff;
          border: 1.5px solid #1500fc;
          border-radius: 12px;
          font-family: 'DM Sans', sans-serif;
          font-size: 15px;
          font-weight: 600;
          color: #1500fc;
          cursor: pointer;
          transition: all 0.25s ease;
        }
        .gp-card-guest-btn:hover {
          background: #1500fc;
          color: #fff;
          box-shadow: 0 4px 12px rgba(21, 0, 252, 0.15);
        }

        /* BOTTOM FOOTER INFO BOX */
        .gp-info-badge-box {
          width: 100%;
          background: #f8fafc;
          border-radius: 16px;
          padding: 16px 20px;
          display: flex;
          gap: 14px;
          text-align: left;
          align-items: flex-start;
          margin-top: 36px;
          border: 1px solid #f1f5f9;
        }
        .gp-info-badge-icon {
          color: #1500fc;
          margin-top: 2px;
          flex-shrink: 0;
        }
        .gp-info-badge-texts {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }
        .gp-info-badge-title {
          font-size: 14px;
          font-weight: 700;
          color: #1e293b;
        }
        .gp-info-badge-desc {
          font-size: 13px;
          color: #64748b;
          line-height: 1.4;
        }

        /* ALERTS */
        .gp-alert-box {
          width: 100%;
          display: flex;
          align-items: center;
          gap: 10px;
          padding: 14px 16px;
          border-radius: 12px;
          margin-bottom: 20px;
          font-size: 14px;
          text-align: left;
        }
        .gp-alert-err { background: #fef2f2; border: 1px solid #fee2e2; color: #ef4444; }
        .gp-alert-succ { background: #f0fdf4; border: 1px solid #dcfce7; color: #22c55e; }

        @media (max-width: 1024px) {
          .gp-login-container { grid-template-columns: 1fr; }
          .gp-hero-panel { display: none; }
        }
      `}</style>

      <div className="gp-login-container">
        <div 
          className="gp-hero-panel" 
          style={{ backgroundImage: `url(${myHeroBg})`, backgroundPosition: 'center', backgroundSize: 'cover', backgroundRepeat: 'no-repeat' }}
        >
          <div className="gp-hero-top">
            <div className="gp-brand">
              <div className="gp-brand-icon">
                <svg viewBox="0 0 24 24"><path d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z"/></svg>
              </div>
              <div className="gp-brand-text">
                <div className="gp-brand-name">GalleryPro</div>
                <div className="gp-brand-sub">Showcasing Excellence</div>
              </div>
            </div>

            <div className="gp-hero-content">
              <h1 className="gp-hero-title">
                Welcome <span>Back!</span>
              </h1>
              <p className="gp-hero-desc">
                Discover innovative projects, services and case studies that drive business growth.
              </p>
            </div>
          </div>

          <div className="gp-stats-overlay">
            {STATS.map((s, index) => (
              <div className="gp-stat-item" key={index}>
                <div className="gp-stat-icon-box">{s.icon}</div>
                <div className="gp-stat-info">
                  <div className="gp-stat-num">{s.value}</div>
                  <div className="gp-stat-lbl">{s.label}</div>
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className="gp-right-panel">
          <div className="gp-login-card">
            <div className="gp-card-logo-badge">
              <svg viewBox="0 0 24 24"><path d="M3 3h8v8H3zm10 0h8v8h-8zM3 13h8v8H3zm10 0h8v8h-8z"/></svg>
            </div>

            <h2 className="gp-card-title">
              Access <span>GalleryPro</span>
            </h2>
            <p className="gp-card-subtitle">
              Sign in to explore projects, services, and case studies.
            </p>

            {error && (
              <div className="gp-alert-box gp-alert-err">
                <HiExclamationCircle size={20} />
                <span>{error}</span>
              </div>
            )}
            {success && (
              <div className="gp-alert-box gp-alert-succ">
                <HiCheckCircle size={20} />
                <span>Signed in! Redirecting to dashboard…</span>
              </div>
            )}

            <div className="gp-actions-wrapper">
              <div className="gp-google-btn-container">
                <GoogleSignInButton onSuccess={handleSuccess} onError={handleError} />
              </div>

              <div className="gp-card-divider">
                <div className="gp-card-divider-line" />
                <span className="gp-card-divider-text">OR</span>
                <div className="gp-card-divider-line" />
              </div>

              <button className="gp-card-guest-btn" onClick={handleContinueWithoutLogin}>
                <FiGlobe size={18} />
                Continue Without Login
              </button>
            </div>

            <div className="gp-info-badge-box">
              <div className="gp-info-badge-icon">
                <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"></path>
                </svg>
              </div>
              <div className="gp-info-badge-texts">
                <div className="gp-info-badge-title">Explore freely, no login required.</div>
                <div className="gp-info-badge-desc">
                  Public users can browse projects, services, and case studies without signing in.
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}