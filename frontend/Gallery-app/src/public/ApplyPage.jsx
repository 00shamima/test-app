import { useNavigate } from "react-router-dom";
import { FaUserGraduate, FaArrowRight, FaBriefcase } from "react-icons/fa";

const PRIMARY = "#1500fc";
const SECONDARY = "#6a00ff";

export default function ApplyPage() {
  const navigate = useNavigate();

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }

        .ap-page { min-height: 70vh; background: #fafbff; font-family: 'DM Sans', sans-serif; }

        .ap-header {
          background: linear-gradient(160deg, #0a0025 0%, ${PRIMARY} 60%, ${SECONDARY} 100%);
          padding: clamp(56px,7vw,96px) clamp(20px,5vw,64px) clamp(64px,7vw,100px);
          position: relative; overflow: hidden; text-align: center;
        }
        .ap-header::before {
          content: ''; position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 70% at 50% 100%, rgba(106,0,255,0.35), transparent);
        }
        .ap-header-inner { max-width: 640px; margin: 0 auto; position: relative; }
        .ap-tag {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(255,255,255,0.12); border: 1px solid rgba(255,255,255,0.2);
          padding: 5px 14px; border-radius: 100px; font-size: 11px; font-weight: 700;
          color: rgba(255,255,255,0.9); text-transform: uppercase; letter-spacing: 0.1em;
          margin-bottom: 18px;
        }
        .ap-title {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: clamp(30px,5vw,52px); font-weight: 800; color: #fff;
          letter-spacing: -0.02em; line-height: 1.1; margin-bottom: 14px;
        }
        .ap-sub { font-size: 15.5px; color: rgba(255,255,255,0.72); line-height: 1.65; }

        .ap-cards {
          max-width: 900px; margin: -48px auto 0; padding: 0 clamp(20px,5vw,64px) 80px;
          position: relative; display: grid; grid-template-columns: 1fr 1fr; gap: 22px;
        }
        .ap-card {
          background: #fff; border-radius: 22px; border: 1px solid #ece8ff;
          box-shadow: 0 16px 40px rgba(21,0,252,0.1);
          padding: 30px 28px; display: flex; flex-direction: column;
          transition: transform 0.25s, box-shadow 0.25s; cursor: pointer;
        }
        .ap-card:hover { transform: translateY(-5px); box-shadow: 0 24px 56px rgba(21,0,252,0.16); }
        .ap-card-icon {
          width: 50px; height: 50px; border-radius: 14px;
          display: flex; align-items: center; justify-content: center; font-size: 20px;
          color: #fff; margin-bottom: 18px;
        }
        .ap-card-title { font-family: 'Bricolage Grotesque', sans-serif; font-size: 19px; font-weight: 800; color: #0f172a; margin-bottom: 8px; }
        .ap-card-desc { font-size: 13.5px; color: #64748b; line-height: 1.65; margin-bottom: 22px; flex: 1; }
        .ap-card-btn {
          display: inline-flex; align-items: center; justify-content: center; gap: 8px;
          padding: 12px 20px; border-radius: 11px; border: none; color: #fff;
          font-size: 13.5px; font-weight: 700; cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.2s;
        }
        .ap-card-btn:hover { transform: translateY(-2px); }

        @media (max-width: 700px) {
          .ap-cards { grid-template-columns: 1fr; margin-top: -32px; }
        }
      `}</style>

      <div className="ap-page">
        <div className="ap-header">
          <div className="ap-header-inner">
            <div className="ap-tag">🚀 Work With Us</div>
            <h1 className="ap-title">Bring Us a Project, or Join the Team</h1>
            <p className="ap-sub">
              Whether you need a digital partner or want to grow your career with us, we'd love to hear from you.
            </p>
          </div>
        </div>

        <div className="ap-cards">
          <div className="ap-card" onClick={() => navigate("/contact?type=SERVICE")}>
            <div className="ap-card-icon" style={{ background: `linear-gradient(135deg, ${PRIMARY}, ${SECONDARY})` }}>
              <FaBriefcase />
            </div>
            <div className="ap-card-title">Service Inquiry</div>
            <p className="ap-card-desc">
              Have a project in mind? Tell us what you need and we'll get back to you with next steps and a quote.
            </p>
            <button className="ap-card-btn" style={{ background: `linear-gradient(135deg, ${PRIMARY}, ${SECONDARY})` }}>
              Start an Inquiry <FaArrowRight style={{ fontSize: 11 }} />
            </button>
          </div>

          <div className="ap-card" onClick={() => navigate("/contact?type=INTERNSHIP")}>
            <div className="ap-card-icon" style={{ background: "linear-gradient(135deg, #16a34a, #22d3ee)" }}>
              <FaUserGraduate />
            </div>
            <div className="ap-card-title">Internship Application</div>
            <p className="ap-card-desc">
              Looking to grow your career with us? Share your background and resume — we review every application.
            </p>
            <button className="ap-card-btn" style={{ background: "linear-gradient(135deg, #16a34a, #22d3ee)" }}>
              Apply Now <FaArrowRight style={{ fontSize: 11 }} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}