import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { usePublicData } from "./usePublicData";
import { apiFetch } from "../utils/api";
import { FaEnvelope, FaPhone, FaMapMarkerAlt, FaArrowRight, FaCheckCircle, FaUserGraduate, FaBriefcase } from "react-icons/fa";

const PRIMARY = "#1500fc";
const SECONDARY = "#6a00ff";

const INQUIRY_TYPE_OPTIONS = [
  { value: "SERVICE",    label: "Service Inquiry" },
  { value: "GENERAL",    label: "General Question" },
  { value: "INTERNSHIP", label: "Internship Application" },
];

export default function ContactPage() {
  const navigate = useNavigate();
  const { visibleServices } = usePublicData();
  const [searchParams] = useSearchParams();

  const initialType = ["SERVICE", "GENERAL", "INTERNSHIP"].includes(searchParams.get("type"))
    ? searchParams.get("type")
    : "SERVICE";

  const [form, setForm] = useState({
    name: "",
    email: "",
    type: initialType,
    serviceId: "",
    education: "",
    resumeUrl: "",
    budgetRange: "",
    message: "",
  });
  const [sent, setSent]       = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const set = (k, v) => setForm(p => ({ ...p, [k]: v }));
  const isInternship = form.type === "INTERNSHIP";
  const isService    = form.type === "SERVICE";

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.name.trim() || !form.email.trim() || !form.message.trim()) {
      setError("Please fill in your name, email, and message.");
      return;
    }

    setLoading(true);
    try {
      await apiFetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: form.type,
          name: form.name.trim(),
          email: form.email.trim(),
          serviceId: form.serviceId || undefined,
          education: isInternship ? form.education : undefined,
          resumeUrl: isInternship ? form.resumeUrl : undefined,
          budgetRange: isService ? form.budgetRange : undefined,
          message: form.message.trim(),
        }),
      });
      setSent(true);
      setForm({ name: "", email: "", type: "SERVICE", serviceId: "", education: "", resumeUrl: "", budgetRange: "", message: "" });
      setTimeout(() => setSent(false), 6000);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }

        .ct-page {
          min-height:100vh; background:#fafbff;
          font-family:'DM Sans',sans-serif;
        }

        .ct-header {
          background:linear-gradient(160deg,#0a0025 0%,${PRIMARY} 60%,${SECONDARY} 100%);
          padding:clamp(52px,7vw,100px) clamp(20px,5vw,64px) clamp(40px,5vw,72px);
          position:relative; overflow:hidden;
        }
        .ct-header::before {
          content:''; position:absolute; inset:0;
          background:radial-gradient(ellipse 60% 70% at 90% 50%, rgba(106,0,255,0.35), transparent);
          pointer-events:none;
        }
        .ct-header-inner { max-width:1200px; margin:0 auto; position:relative; }
        .ct-header-tag {
          display:inline-flex; align-items:center; gap:8px;
          background:rgba(255,255,255,0.12); border:1px solid rgba(255,255,255,0.2);
          padding:5px 14px; border-radius:100px;
          font-size:11px; font-weight:700; color:rgba(255,255,255,0.9);
          text-transform:uppercase; letter-spacing:0.1em; margin-bottom:18px;
        }
        .ct-header-title {
          font-family:'Bricolage Grotesque',sans-serif;
          font-size:clamp(28px,5vw,54px); font-weight:800; color:#fff;
          letter-spacing:-0.02em; line-height:1.1; margin-bottom:12px;
        }
        .ct-header-sub {
          font-size:16px; color:rgba(255,255,255,0.72); max-width:520px; line-height:1.65;
        }

        .ct-main {
          max-width:1200px; margin:0 auto;
          padding:clamp(40px,5vw,72px) clamp(20px,5vw,64px);
          display:grid; grid-template-columns:1fr 1.25fr;
          gap:clamp(40px,5vw,72px); align-items:start;
        }

        .ct-info {
          background:#fff; border:1px solid #ece8ff;
          border-radius:22px; overflow:hidden;
        }
        .ct-info-top {
          padding:28px 28px 24px;
          background:linear-gradient(135deg,#0f172a,#1e1060);
          position:relative; overflow:hidden;
        }
        .ct-info-top::after {
          content:''; position:absolute; top:-40px; right:-40px;
          width:180px; height:180px; border-radius:50%;
          background:rgba(106,0,255,0.25); pointer-events:none;
        }
        .ct-info-top-title {
          font-family:'Bricolage Grotesque',sans-serif;
          font-size:20px; font-weight:800; color:#fff; margin-bottom:8px;
          position:relative; z-index:1;
        }
        .ct-info-top-desc {
          font-size:13.5px; color:rgba(255,255,255,0.65); line-height:1.6;
          position:relative; z-index:1;
        }

        .ct-info-body { padding:24px 28px 28px; }
        .ct-info-item {
          display:flex; align-items:flex-start; gap:14px; margin-bottom:20px; cursor:pointer;
          transition:all 0.2s;
        }
        .ct-info-item:last-child { margin-bottom:0; }
        .ct-info-icon {
          width:44px; height:44px; background:${PRIMARY}10; border-radius:12px;
          display:flex; align-items:center; justify-content:center;
          color:${PRIMARY}; font-size:16px; flex-shrink:0; transition:all 0.3s;
        }
        .ct-info-item:hover .ct-info-icon {
          background:linear-gradient(135deg,${PRIMARY},${SECONDARY}); color:#fff; transform:scale(1.06);
        }
        .ct-info-label { font-size:11px; color:#94a3b8; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; margin-bottom:3px; }
        .ct-info-val { font-size:14.5px; color:#0f172a; font-weight:500; }

        /* Internship / Service quick-switch inside info panel */
        .ct-quick-apply {
          margin: 22px 28px 28px; padding: 16px; border-radius: 14px;
          background: linear-gradient(135deg, ${PRIMARY}08, ${SECONDARY}08);
          border: 1.5px dashed ${PRIMARY}30;
        }
        .ct-quick-apply-title { font-size: 12.5px; font-weight: 700; color: #0f172a; margin-bottom: 4px; }
        .ct-quick-apply-desc { font-size: 12px; color: #64748b; line-height: 1.55; margin-bottom: 10px; }
        .ct-quick-apply-btn {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 12px; font-weight: 700; color: ${PRIMARY};
          background: #fff; border: 1.5px solid ${PRIMARY}30; border-radius: 9px;
          padding: 7px 12px; cursor: pointer; font-family: 'DM Sans', sans-serif;
          transition: all 0.15s;
        }
        .ct-quick-apply-btn:hover { background: ${PRIMARY}; color: #fff; }

        .ct-form-card {
          background:#fff; border:1px solid #ece8ff;
          border-radius:22px;
          box-shadow:0 16px 40px rgba(21,0,252,0.07);
          overflow:hidden;
        }
        .ct-form-top {
          padding:26px 32px 22px;
          border-bottom:1px solid #f0f0ff;
        }
        .ct-form-top-title {
          font-family:'Bricolage Grotesque',sans-serif;
          font-size:22px; font-weight:800; color:#0f172a; margin-bottom:5px;
        }
        .ct-form-top-sub { font-size:13.5px; color:#64748b; }

        .ct-type-toggle { display:flex; gap:8px; margin-top: 18px; flex-wrap: wrap; }
        .ct-type-btn {
          flex: 1; min-width: 140px; display:flex; align-items:center; justify-content:center; gap:7px;
          padding: 10px 12px; border-radius: 11px; border: 1.5px solid #e8edf5; background: #fafbff;
          color: #6b7280; font-size: 12.5px; font-weight: 600; cursor: pointer;
          font-family: 'DM Sans', sans-serif; transition: all 0.18s;
        }
        .ct-type-btn:hover { border-color: #c7d2fe; }
        .ct-type-btn.active {
          border-color: ${PRIMARY}; background: ${PRIMARY}10; color: ${PRIMARY}; font-weight: 700;
        }

        .ct-form-body { padding:26px 32px 32px; }

        /* Success / error banners */
        .ct-success {
          display:flex; align-items:center; gap:10px;
          background:#f0fdf4; border:1px solid #bbf7d0;
          border-radius:12px; padding:14px 18px;
          color:#15803d; font-size:14px; font-weight:600; margin-bottom:20px;
        }
        .ct-error-banner {
          background:#fef2f2; border:1px solid #fecaca; color:#b91c1c;
          border-radius:12px; padding:12px 18px; font-size:13.5px; font-weight:600; margin-bottom:20px;
        }

        .ct-form-row { margin-bottom:18px; }
        .ct-form-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; margin-bottom:18px; }
        .ct-form-label { display:block; font-size:13px; font-weight:600; color:#374151; margin-bottom:7px; }
        .ct-form-input {
          width:100%; padding:13px 16px;
          border:1.5px solid #e8edf5; border-radius:11px;
          font-size:14px; font-family:'DM Sans',sans-serif;
          background:#f8faff; color:#0f172a; outline:none;
          transition:all 0.25s; appearance:none;
        }
        .ct-form-input:focus { border-color:${PRIMARY}; background:#fff; box-shadow:0 0 0 3px rgba(21,0,252,0.09); }
        textarea.ct-form-input { resize:vertical; min-height:120px; }

        .ct-submit {
          width:100%; padding:15px; border:none; border-radius:12px;
          background:linear-gradient(135deg,${PRIMARY},${SECONDARY});
          color:#fff; font-size:15px; font-weight:700; cursor:pointer;
          font-family:'DM Sans',sans-serif;
          display:flex; align-items:center; justify-content:center; gap:9px;
          box-shadow:0 4px 16px rgba(21,0,252,0.3);
          transition:all 0.3s; margin-top:4px;
        }
        .ct-submit:hover:not(:disabled) { transform:translateY(-3px); box-shadow:0 12px 26px rgba(21,0,252,0.42); }
        .ct-submit:disabled { opacity:0.7; cursor:not-allowed; }

        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .ct-spin { animation:spin 1s linear infinite; display:inline-block; }

        /* ── FAQ strip below ── */
        .ct-faq { max-width:1200px; margin:0 auto; padding:0 clamp(20px,5vw,64px) clamp(40px,5vw,64px); }
        .ct-faq-title { font-family:'Bricolage Grotesque',sans-serif; font-size:22px; font-weight:800; color:#0f172a; margin-bottom:20px; }
        .ct-faq-grid { display:grid; grid-template-columns:1fr 1fr; gap:16px; }
        .ct-faq-item { background:#fff; border:1px solid #ece8ff; border-radius:14px; padding:20px 22px; }
        .ct-faq-q { font-size:14px; font-weight:700; color:#0f172a; margin-bottom:7px; }
        .ct-faq-a { font-size:13px; color:#64748b; line-height:1.6; }

        @media(max-width:900px) {
          .ct-main { grid-template-columns:1fr; }
          .ct-faq-grid { grid-template-columns:1fr; }
        }
        @media(max-width:540px) {
          .ct-form-grid { grid-template-columns:1fr; }
          .ct-form-body, .ct-form-top { padding-left:20px; padding-right:20px; }
          .ct-info-body { padding:18px 20px; }
          .ct-type-btn { min-width: calc(50% - 4px); }
        }
      `}</style>

      <div className="ct-page">
        <div className="ct-header">
          <div className="ct-header-inner">
            <div className="ct-header-tag">✉️ Contact Us</div>
            <h1 className="ct-header-title">Let's Work Together</h1>
            <p className="ct-header-sub">
              Have a project in mind, a question, or want to join our team? Fill out the form and we'll get back to you shortly.
            </p>
          </div>
        </div>

        <div className="ct-main">
          <div className="ct-info">
            <div className="ct-info-top">
              <div className="ct-info-top-title">Contact Information</div>
              <p className="ct-info-top-desc">Reach out through any channel below — we typically respond within 24 hours.</p>
            </div>
            <div className="ct-info-body">
              {[
                { icon: <FaEnvelope />, label: "Email", val: "test@gmail.com" },
                {   label: "Phone", val: "00000000" },
                { icon: <FaMapMarkerAlt />, label: "Address", val: "sample" },
              ].map(({ icon, label, val }) => (
                <div className="ct-info-item" key={label}>
                  <div className="ct-info-icon">{icon}</div>
                  <div>
                    <div className="ct-info-label">{label}</div>
                    <div className="ct-info-val">{val}</div>
                  </div>
                </div>
              ))}
            </div>

            <div className="ct-quick-apply">
              <div className="ct-quick-apply-title">🎓 Looking for an internship?</div>
              <p className="ct-quick-apply-desc">
                Select "Internship Application" in the form to apply directly — no separate page needed.
              </p>
              <button className="ct-quick-apply-btn" onClick={() => { set("type", "INTERNSHIP"); window.scrollTo({ top: document.querySelector(".ct-form-card")?.offsetTop - 100, behavior: "smooth" }); }}>
                <FaUserGraduate style={{ fontSize: 11 }} /> Apply for an Internship
              </button>
            </div>
          </div>

          <div className="ct-form-card">
            <div className="ct-form-top">
              <div className="ct-form-top-title">
                {isInternship ? "Internship Application" : "Submit an Inquiry"}
              </div>
              <div className="ct-form-top-sub">All fields marked with * are required.</div>

              <div className="ct-type-toggle">
                {INQUIRY_TYPE_OPTIONS.map(opt => (
                  <button
                    key={opt.value}
                    type="button"
                    className={`ct-type-btn${form.type === opt.value ? " active" : ""}`}
                    onClick={() => set("type", opt.value)}
                  >
                    {opt.value === "INTERNSHIP" ? <FaUserGraduate style={{ fontSize: 11 }} /> : <FaBriefcase style={{ fontSize: 11 }} />}
                    {opt.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="ct-form-body">
              {sent && (
                <div className="ct-success">
                  <FaCheckCircle style={{ fontSize: 18, flexShrink: 0 }} />
                  {isInternship ? "Application received! We'll be in touch soon." : "Message sent! We'll be in touch soon."}
                </div>
              )}
              {error && <div className="ct-error-banner">{error}</div>}

              <form onSubmit={handleSubmit}>
                <div className="ct-form-grid">
                  <div>
                    <label className="ct-form-label">Full Name *</label>
                    <input type="text" className="ct-form-input" placeholder="Your full name" value={form.name} onChange={e => set("name", e.target.value)} required />
                  </div>
                  <div>
                    <label className="ct-form-label">Email Address *</label>
                    <input type="email" className="ct-form-input" placeholder="you@example.com" value={form.email} onChange={e => set("email", e.target.value)} required />
                  </div>
                </div>

                {isInternship ? (
                  <div className="ct-form-grid">
                    <div>
                      <label className="ct-form-label">Education / Background</label>
                      <input type="text" className="ct-form-input" placeholder="B.Tech CS, XYZ University" value={form.education} onChange={e => set("education", e.target.value)} />
                    </div>
                    <div>
                      <label className="ct-form-label">Resume Link</label>
                      <input type="text" className="ct-form-input" placeholder="Link to your resume" value={form.resumeUrl} onChange={e => set("resumeUrl", e.target.value)} />
                    </div>
                  </div>
                ) : (
                  visibleServices.length > 0 && (
                    <div className="ct-form-grid">
                      <div>
                        <label className="ct-form-label">Interested In</label>
                        <select className="ct-form-input" value={form.serviceId} onChange={e => set("serviceId", e.target.value)}>
                          <option value="">— Select a service —</option>
                          {visibleServices.map(s => (
                            <option key={s.id} value={s.id}>{s.icon} {s.name}</option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="ct-form-label">Budget Range</label>
                        <select className="ct-form-input" value={form.budgetRange} onChange={e => set("budgetRange", e.target.value)}>
                          <option value="">— Select a range —</option>
                          <option value="<10k">Under ₹10,000</option>
                          <option value="10k-50k">₹10,000 – ₹50,000</option>
                          <option value="50k-200k">₹50,000 – ₹2,00,000</option>
                          <option value="200k+">₹2,00,000+</option>
                          <option value="not-sure">Not sure yet</option>
                        </select>
                      </div>
                    </div>
                  )
                )}

                <div className="ct-form-row">
                  <label className="ct-form-label">Message *</label>
                  <textarea
                    className="ct-form-input"
                    placeholder={isInternship ? "Tell us why you'd be a great fit…" : "Tell us about your project or question…"}
                    value={form.message}
                    onChange={e => set("message", e.target.value)}
                    required
                  />
                </div>

                <button type="submit" className="ct-submit" disabled={loading}>
                  {loading
                    ? <><span className="ct-spin">⟳</span> Sending…</>
                    : <><FaEnvelope style={{ fontSize: 14 }} /> {isInternship ? "Submit Application" : "Send Message"} <FaArrowRight style={{ fontSize: 12 }} /></>
                  }
                </button>
              </form>
            </div>
          </div>
        </div>

        <div className="ct-faq">
          <div className="ct-faq-title">Common Questions</div>
          <div className="ct-faq-grid">
            {[
              { q: "How soon will you respond?", a: "We typically respond to all inquiries within 24 business hours." },
              { q: "Do you work with international clients?", a: "Yes — we work with clients globally and are comfortable with remote collaboration." },
              { q: "What information should I include?", a: "A brief description of your project, timeline, and any specific requirements is a great start." },
              { q: "Can I apply for an internship here too?", a: "Yes — switch the form above to \"Internship Application\" and share your background and resume link." },
            ].map(({ q, a }) => (
              <div className="ct-faq-item" key={q}>
                <div className="ct-faq-q">{q}</div>
                <div className="ct-faq-a">{a}</div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}