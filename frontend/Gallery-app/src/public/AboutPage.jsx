export default function AboutPage() {
  return (
    <>
      <style>{`
        .pub-alt-bg { background:#f8faff; min-height:60vh; }
        .pub-section { padding:80px 48px; max-width:1160px; margin:0 auto; }
        .pub-eyebrow { display:flex; align-items:center; gap:10px; margin-bottom:8px; }
        .pub-eyebrow-line { width:32px; height:3px; background:#2563eb; border-radius:2px; }
        .pub-eyebrow-tag { font-size:11px; font-weight:700; color:#2563eb; text-transform:uppercase; letter-spacing:0.1em; }
        .pub-section-title { font-family:'Bricolage Grotesque',sans-serif; font-size:34px; font-weight:800; color:#0f172a; margin-bottom:28px; letter-spacing:-0.01em; }
        .pub-about-card { background:#fff; border:1px solid #e8edf5; border-radius:18px; padding:40px; }
        .pub-about-text { font-size:15px; color:#374151; line-height:1.85; }
        @media(max-width:768px) { .pub-section { padding:48px 20px; } .pub-section-title { font-size:26px; } .pub-about-card { padding:24px; } }
      `}</style>
      <div className="pub-alt-bg">
        <div className="pub-section">
          <div className="pub-eyebrow"><div className="pub-eyebrow-line" /><div className="pub-eyebrow-tag">Who We Are</div></div>
          <h2 className="pub-section-title">About GalleryPro</h2>
          <div className="pub-about-card">
            <p className="pub-about-text">
              GalleryPro is a digital portfolio platform built to help innovative teams showcase their work. We believe great work deserves to be seen — our platform makes it effortless to organize, share, and track engagement with your portfolio content across every channel.
            </p>
            <p className="pub-about-text" style={{ marginTop: 20 }}>
              Our team is dedicated to providing the best digital solutions for businesses of all sizes. From startups to enterprise companies, we help you present your work in the most compelling way possible.
            </p>
          </div>
        </div>
      </div>
    </>
  );
}