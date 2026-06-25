import { useState, useEffect } from "react";
import { Outlet, useNavigate } from "react-router-dom";
import Navbar from "./Navbar";
import OnboardingModal from "../components/OnboardingModal";
import { FaChevronUp, FaShieldAlt, FaHeart } from "react-icons/fa";
import { RiLayoutGridFill } from "react-icons/ri";

const PRIMARY = "#1500fc";

const FOOTER_LINKS = [
  { label: "Home",     path: "/" },
  { label: "Services", path: "/services" },
  { label: "Products", path: "/products" },
  { label: "Gallery",  path: "/gallery" },
  { label: "About",    path: "/about" },
  { label: "Contact",  path: "/contact" },
];

const LEGAL_LINKS = [
  { label: "Privacy Policy", path: "/privacy" },
  { label: "Terms of Use",   path: "#" },
];

export default function PublicLayout() {
  const navigate = useNavigate();
  const [showTop, setShowTop] = useState(false);

  useEffect(() => {
    const onScroll = () => setShowTop(window.scrollY > 400);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <div style={{
      display: "flex", flexDirection: "column", minHeight: "100vh",
      fontFamily: "'DM Sans', -apple-system, sans-serif",
      background: "#fff",
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; margin: 0; padding: 0; }
        a { text-decoration: none; color: inherit; }
        button { font-family: inherit; cursor: pointer; }
        ::-webkit-scrollbar { width: 4px; height: 4px; }
        ::-webkit-scrollbar-thumb { background: #c7d2fe; border-radius: 2px; }

        /* ── Footer ── */
        .pf-footer {
          background: #0c0b1e;
          border-top: 1px solid rgba(255,255,255,0.05);
        }
        .pf-footer-inner {
          max-width: 1280px; margin: 0 auto;
          padding: 0 clamp(16px, 4vw, 56px);
        }

        .pf-footer-row {
          height: 56px;
          display: flex; align-items: center;
          justify-content: space-between;
          gap: 16px;
          border-bottom: 1px solid rgba(255,255,255,0.04);
        }
        .pf-left {
          display: flex; align-items: center; gap: 14px; flex-shrink: 0;
        }
        .pf-logo {
          display: flex; align-items: center; gap: 8px; cursor: pointer;
          transition: opacity 0.15s;
        }
        .pf-logo:hover { opacity: 0.85; }
        .pf-logo-icon {
          width: 26px; height: 26px;
          background: linear-gradient(135deg, ${PRIMARY}, #4a3bff);
          border-radius: 7px; display: flex; align-items: center;
          justify-content: center; color: #fff; font-size: 13px;
        }
        .pf-logo-name {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 13.5px; font-weight: 800; color: #fff; letter-spacing: -0.01em;
        }
        .pf-sep { width: 1px; height: 16px; background: rgba(255,255,255,0.08); }
        .pf-copy { font-size: 11.5px; color: #3d3b5e; }

        /* Centre nav */
        .pf-links {
          display: flex; align-items: center; gap: 0; flex-wrap: wrap; justify-content: center;
        }
        .pf-link {
          background: none; border: none; cursor: pointer;
          font-size: 12px; color: #3d3b5e; padding: 5px 11px;
          border-radius: 6px; font-family: 'DM Sans', sans-serif;
          transition: color 0.15s, background 0.15s; white-space: nowrap;
        }
        .pf-link:hover { color: #fff; background: rgba(255,255,255,0.05); }

        .pf-bottom-bar {
          height: 40px;
          display: flex; align-items: center; justify-content: space-between;
          gap: 12px;
        }
        .pf-made {
          font-size: 11px; color: #2a2840;
          display: flex; align-items: center; gap: 5px;
        }
        .pf-made-heart { color: #4a3bff; font-size: 10px; }
        .pf-legal {
          display: flex; align-items: center; gap: 16px;
        }
        .pf-legal-link {
          font-size: 11px; color: #2a2840;
          transition: color 0.15s; cursor: pointer;
          background: none; border: none; font-family: 'DM Sans', sans-serif;
        }
        .pf-legal-link:hover { color: rgba(255,255,255,0.7); }

        .pf-privacy-btn {
          display: flex; align-items: center; gap: 5px;
          padding: 4px 12px; border-radius: 100px;
          border: 1px solid rgba(255,255,255,0.08);
          background: rgba(255,255,255,0.03);
          font-size: 11px; color: #3d3b5e; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.15s; flex-shrink: 0; white-space: nowrap;
        }
        .pf-privacy-btn:hover { color: #fff; border-color: rgba(255,255,255,0.2); background: rgba(255,255,255,0.07); }

        .pub-back-top {
          position: fixed; bottom: 22px; right: 22px; z-index: 800;
          width: 38px; height: 38px;
          background: linear-gradient(135deg, ${PRIMARY}, #4a3bff);
          color: #fff; border: none; border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 12px; cursor: pointer;
          opacity: 0; transform: translateY(12px);
          transition: opacity 0.25s, transform 0.25s, box-shadow 0.25s;
          pointer-events: none;
          box-shadow: 0 4px 16px rgba(21,0,252,0.35);
        }
        .pub-back-top.visible {
          opacity: 1; transform: translateY(0); pointer-events: auto;
        }
        .pub-back-top:hover {
          transform: translateY(-3px);
          box-shadow: 0 8px 24px rgba(21,0,252,0.45);
        }

        @media (max-width: 768px) {
          .pf-footer-row { height: auto; padding: 14px 0; flex-wrap: wrap; gap: 10px; }
          .pf-links { display: none; }
          .pf-bottom-bar { flex-direction: column; height: auto; padding: 10px 0; gap: 8px; align-items: flex-start; }
        }
        @media (max-width: 480px) {
          .pf-legal { display: none; }
        }

        @media (prefers-reduced-motion: reduce) {
          * { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
        }
      `}</style>

      <Navbar />

      <main style={{ flex: 1 }}>
        <Outlet />
      </main>

      <footer className="pf-footer">
        <div className="pf-footer-inner">
          <div className="pf-footer-row">
            <div className="pf-left">
              <div className="pf-logo" onClick={() => navigate("/")}>
                <div className="pf-logo-icon"><RiLayoutGridFill /></div>
                <span className="pf-logo-name">GalleryPro</span>
              </div>
              <div className="pf-sep" />
              <span className="pf-copy">© {new Date().getFullYear()} GalleryPro. All rights reserved.</span>
            </div>

            <nav className="pf-links">
              {FOOTER_LINKS.map(l => (
                <button key={l.path} className="pf-link" onClick={() => navigate(l.path)}>
                  {l.label}
                </button>
              ))}
            </nav>

            <button className="pf-privacy-btn" onClick={() => navigate("/privacy")}>
              <FaShieldAlt style={{ fontSize: 9 }} /> Privacy
            </button>
          </div>

          <div className="pf-bottom-bar">
            <span className="pf-made">
            
            </span>
            <div className="pf-legal">
              {LEGAL_LINKS.map(l => (
                <button
                  key={l.label}
                  className="pf-legal-link"
                  onClick={() => l.path !== "#" ? navigate(l.path) : undefined}
                >
                  {l.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </footer>

      <button
        className={`pub-back-top${showTop ? " visible" : ""}`}
        onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
        aria-label="Back to top"
      >
        <FaChevronUp />
      </button>

      <OnboardingModal />
    </div>
  );
}