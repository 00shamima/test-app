import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePublicData } from "./usePublicData";
import { useSearch } from "../context/SearchContext";
import { usePersonalizedFeed } from "../hooks/usePersonalizedFeed";
import {
  FaArrowRight, FaChevronRight, FaEnvelope, FaPhone,
  FaMapMarkerAlt, FaLock, FaEye, FaImage, FaFilePdf, FaVideo, FaLink,
  FaMagic,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useMemo, useState } from "react";
import { assetUrl, apiFetch } from "../utils/api";

const PRIMARY = "#1500fc";
const SECONDARY = "#6a00ff";

const PUBLIC_SERVICES_LIMIT = 2;
const PUBLIC_PRODUCTS_LIMIT = 2;
const PUBLIC_GALLERY_LIMIT  = 4;

const CT_META = {
  IMAGE:         { bg: "#f0f4ff", color: "#2563eb", label: "Image",  Icon: FaImage },
  PDF:           { bg: "#fef2f2", color: "#dc2626", label: "PDF",    Icon: FaFilePdf },
  VIDEO:         { bg: "#f5f3ff", color: "#7c3aed", label: "Video",  Icon: FaVideo },
  EXTERNAL_LINK: { bg: "#f0fdf4", color: "#16a34a", label: "Link",   Icon: FaLink },
};

export default function HomePage() {
  const { user } = useAuth();
  const navigate  = useNavigate();
  const { visibleServices, visibleProducts, visibleContents, loading } = usePublicData();
  const { query } = useSearch();

  const { contents: personalizedContents, personalized, loading: personalizing } = usePersonalizedFeed(PUBLIC_GALLERY_LIMIT * 3);

  const [contactForm, setContactForm] = useState({ name: "", email: "", subject: "", message: "" });
  const [contactStatus, setContactStatus] = useState({ sending: false, sent: false, error: "" });

  const filteredProducts = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return visibleProducts;
    return visibleProducts.filter(p =>
      p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q)
    );
  }, [visibleProducts, query]);

  const filteredServices = useMemo(() => {
    const q = query.toLowerCase().trim();
    if (!q) return visibleServices;
    return visibleServices.filter(s =>
      s.name?.toLowerCase().includes(q) || s.description?.toLowerCase().includes(q)
    );
  }, [visibleServices, query]);

  const filteredGallery = useMemo(() => {
    const q = query.toLowerCase().trim();
    const source = q ? visibleContents : (personalizedContents.length ? personalizedContents : visibleContents);
    if (!q) return source;
    return source.filter(c =>
      c.title?.toLowerCase().includes(q) || c.description?.toLowerCase().includes(q)
    );
  }, [visibleContents, personalizedContents, query]);

  const previewServices = filteredServices.slice(0, PUBLIC_SERVICES_LIMIT);
  const previewProducts = filteredProducts.slice(0, PUBLIC_PRODUCTS_LIMIT);
  const galleryItems    = filteredGallery.slice(0, PUBLIC_GALLERY_LIMIT);
  const showPersonalizedBadge = !query && user && personalized && galleryItems.length > 0;

  async function handleContactSubmit(e) {
    e.preventDefault();
    setContactStatus({ sending: true, sent: false, error: "" });
    try {
      await apiFetch("/api/inquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          type: "GENERAL",
          name: contactForm.name,
          email: contactForm.email,
          message: `${contactForm.subject ? `[${contactForm.subject}] ` : ""}${contactForm.message}`,
        }),
      });
      setContactStatus({ sending: false, sent: true, error: "" });
      setContactForm({ name: "", email: "", subject: "", message: "" });
      setTimeout(() => setContactStatus(s => ({ ...s, sent: false })), 5000);
    } catch (err) {
      setContactStatus({ sending: false, sent: false, error: err.message || "Couldn't send. Please try again." });
    }
  }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,400;12..96,700;12..96,800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }

        @keyframes fadeInUp {
          from { opacity:0; transform:translateY(28px); }
          to   { opacity:1; transform:translateY(0); }
        }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes pulse { 0%,100%{opacity:1} 50%{opacity:0.5} }

        .hp-afu { animation:fadeInUp 0.9s cubic-bezier(0.16,1,0.3,1) forwards; opacity:0; }
        .hp-d1  { animation-delay:0.05s; }
        .hp-d2  { animation-delay:0.2s; }
        .hp-d3  { animation-delay:0.35s; }
        .hp-d4  { animation-delay:0.5s; }
        .spin   { animation:spin 1s linear infinite; }

        /* ─── HERO ─── */
        .hp-hero {
          position: relative;
          height: 100vh;
          min-height: 620px;
          max-height: 900px;
          overflow: hidden;
          background: #060818;
          display: flex;
          align-items: flex-end;
        }
        .hp-hero-video {
          position: absolute; inset: 0;
          width: 100%; height: 100%;
          object-fit: cover;
          opacity: 0.55;
        }
        .hp-hero-overlay {
          position: absolute; inset: 0;
          background: linear-gradient(
            to bottom,
            rgba(6,8,24,0.3) 0%,
            rgba(6,8,24,0.15) 30%,
            rgba(6,8,24,0.7) 70%,
            rgba(6,8,24,0.95) 100%
          );
        }
        .hp-hero-side-gradient {
          position: absolute; inset: 0;
          background: radial-gradient(ellipse 60% 80% at 100% 50%, rgba(106,0,255,0.25), transparent);
        }
        .hp-hero-content {
          position: relative; z-index: 2;
          width: 100%; max-width: 1280px;
          margin: 0 auto;
          padding: 0 clamp(20px,5vw,64px) clamp(48px,6vw,80px);
        }
        .hp-hero-badge {
          display: inline-flex; align-items: center; gap: 8px;
          background: rgba(255,255,255,0.1);
          border: 1px solid rgba(255,255,255,0.18);
          backdrop-filter: blur(8px);
          padding: 6px 16px; border-radius: 100px;
          font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.85);
          text-transform: uppercase; letter-spacing: 0.12em;
          margin-bottom: 24px; font-family: 'DM Sans', sans-serif;
        }
        .hp-badge-dot {
          width: 7px; height: 7px; border-radius: 50%;
          background: #6a00ff;
          box-shadow: 0 0 8px #6a00ff;
          animation: pulse 2s infinite;
        }
        .hp-hero h1 {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: clamp(40px, 6.5vw, 80px);
          font-weight: 800; color: #fff;
          line-height: 1.0; letter-spacing: -0.03em;
          margin-bottom: 24px; max-width: 700px;
        }
        .hp-highlight {
          background: linear-gradient(135deg, #a78bfa, #60a5fa);
          -webkit-background-clip: text; -webkit-text-fill-color: transparent; background-clip: text;
        }
        .hp-hero-desc {
          font-size: clamp(15px, 1.5vw, 18px);
          color: rgba(255,255,255,0.65);
          line-height: 1.7; margin-bottom: 40px;
          max-width: 480px;
          font-family: 'DM Sans', sans-serif;
        }
        .hp-hero-btns { display: flex; gap: 14px; flex-wrap: wrap; }
        .hp-btn {
          display: inline-flex; align-items: center; gap: 8px;
          padding: 14px 30px; border-radius: 12px;
          font-size: 15px; font-weight: 600; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.3s cubic-bezier(0.4,0,0.2,1);
          border: none;
        }
        .hp-btn-primary {
          background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY});
          color: #fff;
          box-shadow: 0 4px 20px rgba(106,0,255,0.45);
        }
        .hp-btn-primary:hover { transform: translateY(-3px); box-shadow: 0 12px 32px rgba(106,0,255,0.55); }
        .hp-btn-ghost {
          background: rgba(255,255,255,0.08);
          border: 1.5px solid rgba(255,255,255,0.2);
          color: #fff;
        }
        .hp-btn-ghost:hover { background: rgba(255,255,255,0.18); transform: translateY(-3px); }

        /* Hero scroll indicator */
        .hp-hero-scroll {
          position: absolute; bottom: 32px; right: clamp(20px,5vw,64px);
          z-index: 2;
          display: flex; align-items: center; gap: 10px;
          font-size: 11px; font-weight: 700; color: rgba(255,255,255,0.45);
          letter-spacing: 0.1em; text-transform: uppercase;
          font-family: 'DM Sans', sans-serif;
        }
        .hp-hero-scroll-line {
          width: 40px; height: 1px;
          background: linear-gradient(90deg, transparent, rgba(255,255,255,0.4));
        }

        /* ─── SHARED SECTION ─── */
        .hp-section {
          padding: clamp(72px,8vw,112px) clamp(20px,5vw,64px);
        }
        .hp-section-inner { max-width: 1280px; margin: 0 auto; }
        .hp-sec-hdr {
          display: flex; align-items: flex-end;
          justify-content: space-between;
          flex-wrap: wrap; gap: 16px;
          margin-bottom: clamp(36px,4vw,52px);
        }
        .hp-eyebrow {
          display: inline-flex; align-items: center; gap: 8px;
          margin-bottom: 10px;
        }
        .hp-eyebrow-line { width: 22px; height: 2.5px; background: ${PRIMARY}; border-radius: 2px; }
        .hp-eyebrow-text {
          font-size: 11px; font-weight: 700; color: ${PRIMARY};
          text-transform: uppercase; letter-spacing: 0.13em;
          font-family: 'DM Sans', sans-serif;
        }
        .hp-section-title {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: clamp(26px,3vw,38px); font-weight: 800;
          color: #0f172a; letter-spacing: -0.02em; margin: 0;
        }
        .hp-personalized-pill {
          display: inline-flex; align-items: center; gap: 6px;
          background: linear-gradient(135deg, ${PRIMARY}12, ${SECONDARY}12);
          border: 1px solid ${PRIMARY}30; color: ${PRIMARY};
          padding: 4px 12px; border-radius: 100px; font-size: 11px; font-weight: 700;
          margin-top: 8px; font-family: 'DM Sans', sans-serif;
        }
        .hp-view-all {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 13.5px; font-weight: 600; color: ${PRIMARY};
          background: ${PRIMARY}10; border: none; border-radius: 100px;
          padding: 9px 20px; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          transition: all 0.25s; white-space: nowrap;
        }
        .hp-view-all:hover { background: ${PRIMARY}; color: #fff; }

        /* ─── SERVICES ─── */
        .hp-services { background: #fafbff; }
        .hp-svc-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
          gap: 20px;
        }
        .hp-svc-card {
          background: #fff;
          border-radius: 20px;
          overflow: hidden;
          border: 1px solid #e8ecf8;
          transition: all 0.35s cubic-bezier(0.4,0,0.2,1);
          cursor: pointer;
          display: flex; flex-direction: column;
        }
        .hp-svc-card:hover {
          border-color: ${PRIMARY}40;
          transform: translateY(-6px);
          box-shadow: 0 20px 40px rgba(21,0,252,0.1);
        }
        .hp-svc-img-wrap {
          height: 160px; overflow: hidden;
          background: linear-gradient(135deg, #eceeff, #f5f2ff);
          position: relative; flex-shrink: 0;
        }
        .hp-svc-img { width: 100%; height: 100%; object-fit: cover; transition: transform 0.5s; }
        .hp-svc-card:hover .hp-svc-img { transform: scale(1.06); }
        .hp-svc-img-placeholder {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
          background: linear-gradient(135deg, ${PRIMARY}12, ${SECONDARY}12);
          font-size: 42px;
        }
        .hp-svc-cat {
          position: absolute; top: 12px; left: 12px;
          background: rgba(255,255,255,0.95); backdrop-filter: blur(6px);
          padding: 3px 10px; border-radius: 100px;
          font-size: 10px; font-weight: 700; color: ${PRIMARY};
          text-transform: uppercase; letter-spacing: 0.06em;
          font-family: 'DM Sans', sans-serif;
        }
        .hp-svc-body { padding: 18px 20px 20px; flex: 1; display: flex; flex-direction: column; }
        .hp-svc-name {
          font-size: 16px; font-weight: 700; color: #0f172a;
          margin-bottom: 8px;
          font-family: 'Bricolage Grotesque', sans-serif;
          transition: color 0.2s;
        }
        .hp-svc-card:hover .hp-svc-name { color: ${PRIMARY}; }
        .hp-svc-desc {
          font-size: 13px; color: #64748b; line-height: 1.65;
          flex: 1; margin-bottom: 14px;
          display: -webkit-box; -webkit-line-clamp: 3; -webkit-box-orient: vertical; overflow: hidden;
          font-family: 'DM Sans', sans-serif;
        }
        .hp-svc-link {
          display: inline-flex; align-items: center; gap: 6px;
          font-size: 13px; font-weight: 700; color: ${PRIMARY};
          background: none; border: none; padding: 0; cursor: pointer;
          font-family: 'DM Sans', sans-serif; transition: gap 0.25s;
          margin-top: auto;
        }
        .hp-svc-link:hover { gap: 10px; }

        /* ─── PRODUCTS ─── */
        .hp-products { background: #fff; }
        .hp-prd-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 300px), 1fr));
          gap: 24px;
        }
        .hp-prd-card {
          border-radius: 22px; overflow: hidden;
          border: 1px solid #f0f4ff;
          box-shadow: 0 4px 16px rgba(0,0,0,0.05);
          transition: all 0.4s cubic-bezier(0.4,0,0.2,1);
          background: #fff;
          position: relative;
          display: flex; flex-direction: column;
          cursor: pointer;
        }
        .hp-prd-card:hover {
          transform: translateY(-8px);
          box-shadow: 0 24px 48px rgba(21,0,252,0.14);
          border-color: ${PRIMARY}35;
        }
        .hp-prd-img {
          height: 210px; position: relative; overflow: hidden;
          background: linear-gradient(135deg, #eceeff, #f5f2ff);
          flex-shrink: 0;
        }
        .hp-prd-img img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.6s;
        }
        .hp-prd-card:hover .hp-prd-img img { transform: scale(1.07); }
        .hp-prd-img-placeholder {
          width: 100%; height: 100%;
          display: flex; align-items: center; justify-content: center;
          font-size: 52px; opacity: 0.2; color: ${PRIMARY};
        }
        .hp-prd-badge {
          position: absolute; top: 12px; left: 12px;
          background: rgba(255,255,255,0.95); backdrop-filter: blur(6px);
          padding: 4px 12px; border-radius: 100px;
          font-size: 11px; font-weight: 700; color: #0f172a;
          box-shadow: 0 2px 8px rgba(0,0,0,0.08);
          font-family: 'DM Sans', sans-serif;
        }
        .hp-prd-info { padding: 20px 22px 22px; flex: 1; display: flex; flex-direction: column; }
        .hp-prd-name {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 17px; font-weight: 700; color: #0f172a;
          margin-bottom: 7px; line-height: 1.3;
        }
        .hp-prd-desc {
          font-size: 13px; color: #64748b; line-height: 1.6;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
          font-family: 'DM Sans', sans-serif;
        }

        /* ─── VIEW ALL BANNER ─── */
        .hp-view-all-banner {
          margin-top: 28px;
          background: linear-gradient(135deg, ${PRIMARY}08, ${SECONDARY}08);
          border: 1.5px dashed ${PRIMARY}30; border-radius: 18px;
          padding: 28px; text-align: center;
        }
        .hp-view-all-banner-title {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 17px; font-weight: 800; color: #0f172a; margin-bottom: 6px;
        }
        .hp-view-all-banner-desc {
          font-size: 13.5px; color: #64748b; margin-bottom: 18px;
          font-family: 'DM Sans', sans-serif;
        }
        .hp-view-all-banner-btn {
          display: inline-flex; align-items: center; gap: 7px;
          padding: 11px 24px; background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY});
          color: #fff; border: none; border-radius: 11px;
          font-size: 13px; font-weight: 700; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          box-shadow: 0 4px 14px rgba(21,0,252,0.28);
          transition: all 0.25s;
        }
        .hp-view-all-banner-btn:hover { transform: translateY(-2px); box-shadow: 0 10px 24px rgba(21,0,252,0.4); }

        /* ─── GALLERY (WHITE THEME) ─── */
        .hp-gallery { background: #fff; border-top: 1px solid #f1f5f9; }
        .hp-gal-grid {
          display: grid;
          grid-template-columns: repeat(auto-fill, minmax(min(100%, 260px), 1fr));
          gap: 20px;
        }
        .hp-gal-card {
          border-radius: 18px;
          overflow: hidden;
          background: #fff;
          border: 1px solid #e8ecf4;
          transition: all 0.32s cubic-bezier(0.4,0,0.2,1);
          cursor: pointer;
          display: flex; flex-direction: column;
          box-shadow: 0 2px 10px rgba(0,0,0,0.04);
        }
        .hp-gal-card:hover {
          transform: translateY(-5px);
          border-color: ${PRIMARY}30;
          box-shadow: 0 16px 36px rgba(21,0,252,0.10);
        }
        .hp-gal-thumb {
          height: 180px; overflow: hidden; position: relative;
          display: flex; align-items: center; justify-content: center;
          flex-shrink: 0;
        }
        .hp-gal-thumb img {
          width: 100%; height: 100%; object-fit: cover;
          transition: transform 0.4s;
        }
        .hp-gal-card:hover .hp-gal-thumb img { transform: scale(1.05); }
        .hp-gal-placeholder { font-size: 44px; opacity: 0.4; }
        .hp-gal-type {
          position: absolute; top: 10px; left: 10px;
          font-size: 10px; font-weight: 700; padding: 3px 9px;
          border-radius: 100px;
          font-family: 'DM Sans', sans-serif;
          backdrop-filter: blur(4px);
          border: 1px solid rgba(0,0,0,0.06);
        }
        .hp-gal-body { padding: 14px 16px 12px; flex: 1; }
        .hp-gal-title {
          font-size: 14px; font-weight: 700; color: #0f172a;
          margin-bottom: 5px;
          white-space: nowrap; overflow: hidden; text-overflow: ellipsis;
          font-family: 'Bricolage Grotesque', sans-serif;
          transition: color 0.2s;
        }
        .hp-gal-card:hover .hp-gal-title { color: ${PRIMARY}; }
        .hp-gal-desc {
          font-size: 12px; color: #64748b;
          display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; overflow: hidden;
          line-height: 1.55; font-family: 'DM Sans', sans-serif;
        }
        .hp-gal-footer {
          display: flex; align-items: center; justify-content: space-between;
          padding: 10px 16px 14px; border-top: 1px solid #f1f5f9;
          font-size: 11px; color: #94a3b8;
          font-family: 'DM Sans', sans-serif;
        }

        /* ─── CONTACT ─── */
        .hp-contact { background: #fafbff; }
        .hp-contact-inner {
          max-width: 1200px; margin: 0 auto;
          display: grid; grid-template-columns: 1fr 1.25fr;
          gap: clamp(40px,5vw,72px); align-items: start;
        }
        .hp-contact-info-title {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: clamp(24px,3vw,34px); font-weight: 800;
          color: #0f172a; margin-bottom: 14px; line-height: 1.2;
        }
        .hp-contact-sub {
          font-size: 15px; color: #64748b; margin-bottom: 32px;
          line-height: 1.7; font-family: 'DM Sans', sans-serif;
        }
        .hp-contact-item { display: flex; align-items: flex-start; gap: 14px; margin-bottom: 22px; }
        .hp-contact-item-icon {
          width: 46px; height: 46px; background: ${PRIMARY}10; border-radius: 13px;
          display: flex; align-items: center; justify-content: center;
          color: ${PRIMARY}; font-size: 17px; flex-shrink: 0; transition: all 0.3s;
        }
        .hp-contact-item:hover .hp-contact-item-icon {
          background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY}); color: #fff; transform: scale(1.05);
        }
        .hp-contact-item-label {
          font-size: 12px; color: #94a3b8; font-weight: 600;
          margin-bottom: 3px; font-family: 'DM Sans', sans-serif;
        }
        .hp-contact-item-val { font-size: 15px; color: #0f172a; font-weight: 500; font-family: 'DM Sans', sans-serif; }
        .hp-contact-form {
          background: #fff; border-radius: 22px;
          padding: clamp(24px,3vw,42px);
          box-shadow: 0 16px 40px rgba(21,0,252,0.07);
          border: 1px solid #ece8ff;
        }
        .hp-form-title {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 20px; font-weight: 800; color: #0f172a; margin-bottom: 20px;
        }
        .hp-form-success {
          display: flex; align-items: center; gap: 9px;
          background: #f0fdf4; border: 1px solid #bbf7d0; color: #15803d;
          border-radius: 11px; padding: 12px 16px; font-size: 13.5px; font-weight: 600; margin-bottom: 16px;
        }
        .hp-form-error {
          background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c;
          border-radius: 11px; padding: 12px 16px; font-size: 13px; font-weight: 600; margin-bottom: 16px;
        }
        .hp-form-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 16px; margin-bottom: 16px; }
        .hp-form-grp { margin-bottom: 16px; }
        .hp-form-grp label {
          display: block; font-size: 13px; font-weight: 600;
          color: #374151; margin-bottom: 7px; font-family: 'DM Sans', sans-serif;
        }
        .hp-form-grp input, .hp-form-grp textarea {
          width: 100%; padding: 13px 16px;
          border: 1.5px solid #e8edf5; border-radius: 11px;
          font-size: 14px; font-family: 'DM Sans', sans-serif;
          outline: none; transition: all 0.25s; background: #f8faff; color: #0f172a;
        }
        .hp-form-grp input:focus, .hp-form-grp textarea:focus {
          border-color: ${PRIMARY}; background: #fff; box-shadow: 0 0 0 3px rgba(21,0,252,0.09);
        }
        .hp-form-grp textarea { resize: vertical; min-height: 120px; }
        .hp-submit {
          width: 100%; padding: 15px; border: none; border-radius: 12px;
          background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY});
          color: #fff; font-size: 15px; font-weight: 700; cursor: pointer;
          font-family: 'DM Sans', sans-serif;
          display: flex; align-items: center; justify-content: center; gap: 9px;
          box-shadow: 0 4px 16px rgba(21,0,252,0.3);
          transition: all 0.3s;
        }
        .hp-submit:hover:not(:disabled) { transform: translateY(-3px); box-shadow: 0 10px 24px rgba(21,0,252,0.42); }
        .hp-submit:disabled { opacity: 0.7; cursor: not-allowed; }

        /* Misc */
        .hp-search-note {
          margin-bottom: 20px;
          text-align: center; font-size: 13px; color: ${PRIMARY}; font-weight: 600;
          background: ${PRIMARY}08; padding: 9px; border-radius: 9px;
          font-family: 'DM Sans', sans-serif;
        }
        .hp-empty {
          text-align: center; padding: 44px 16px; color: #94a3b8;
          background: #f8faff; border-radius: 16px; border: 2px dashed #e2e8f0;
          font-family: 'DM Sans', sans-serif;
        }
        .hp-loader { display: flex; justify-content: center; padding: 60px; }

        @media (max-width: 768px) {
          .hp-contact-inner { grid-template-columns: 1fr; }
          .hp-form-grid { grid-template-columns: 1fr; }
          .hp-hero-btns { flex-direction: column; }
          .hp-hero-btns .hp-btn { width: 100%; justify-content: center; }
          .hp-hero-scroll { display: none; }
        }
      `}</style>

      <section className="hp-hero">
        <video className="hp-hero-video" autoPlay muted loop playsInline poster="/video-poster.jpg">
          <source src="/215500.mp4" type="video/mp4" />
        </video>
        <div className="hp-hero-overlay" />
        <div className="hp-hero-side-gradient" />

        <div className="hp-hero-content">
          <div className="hp-hero-badge hp-afu hp-d1">
            <span className="hp-badge-dot" />
            Digital Studio
          </div>
          <h1 className="hp-afu hp-d1">
            We Build<br />
            Experiences<br />
            That <span className="hp-highlight">Inspire</span>
          </h1>
          <p className="hp-hero-desc hp-afu hp-d2">
            Innovative solutions, stunning designs, and powerful digital experiences that drive real results for your business.
          </p>
          <div className="hp-hero-btns hp-afu hp-d3">
            <button className="hp-btn hp-btn-primary" onClick={() => navigate("/products")}>
              Explore Products <FaArrowRight />
            </button>
            <button className="hp-btn hp-btn-ghost" onClick={() => navigate("/services")}>
              Our Services <FaChevronRight />
            </button>
          </div>
        </div>

        <div className="hp-hero-scroll">
          <span className="hp-hero-scroll-line" />
          Scroll to explore
        </div>
      </section>

      <section className="hp-section hp-services">
        <div className="hp-section-inner">
          <div className="hp-sec-hdr">
            <div>
              <div className="hp-eyebrow">
                <div className="hp-eyebrow-line" />
                <span className="hp-eyebrow-text">What We Do</span>
              </div>
              <h2 className="hp-section-title">Our Services</h2>
            </div>
            <button className="hp-view-all" onClick={() => navigate("/services")}>
              View All Services <FaArrowRight style={{ fontSize: 11 }} />
            </button>
          </div>

          {query && filteredServices.length !== visibleServices.length && (
            <div className="hp-search-note">
              Showing {filteredServices.length} of {visibleServices.length} services for "{query}"
            </div>
          )}

          {loading ? (
            <div className="hp-loader">
              <AiOutlineLoading3Quarters className="spin" style={{ fontSize: 32, color: PRIMARY }} />
            </div>
          ) : filteredServices.length === 0 ? (
            <div className="hp-empty">No services found{query ? ` for "${query}"` : ""}.</div>
          ) : (
            <>
              <div className="hp-svc-grid">
                {previewServices.map(service => (
                  <div key={service.id} className="hp-svc-card" onClick={() => navigate("/services")}>
                    <div className="hp-svc-img-wrap">
                      {service.imageUrl
                        ? <img src={assetUrl(service.imageUrl)} alt={service.name} className="hp-svc-img" />
                        : <div className="hp-svc-img-placeholder">{service.icon || "🔧"}</div>
                      }
                      {service.category && <span className="hp-svc-cat">{service.category}</span>}
                    </div>
                    <div className="hp-svc-body">
                      <div className="hp-svc-name">{service.name}</div>
                      <div className="hp-svc-desc">{service.description || "Exceptional results for your business needs."}</div>
                      <button className="hp-svc-link">
                        Learn More <FaArrowRight style={{ fontSize: 10 }} />
                      </button>
                    </div>
                  </div>
                ))}
              </div>

              {visibleServices.length > PUBLIC_SERVICES_LIMIT && (
                <div className="hp-view-all-banner">
                  <h3 className="hp-view-all-banner-title">Explore All Our Services</h3>
                  <p className="hp-view-all-banner-desc">
                    We offer {visibleServices.length} services in total. Browse the complete catalogue to find what fits your needs.
                  </p>
                  <button className="hp-view-all-banner-btn" onClick={() => navigate("/services")}>
                    View All Services <FaArrowRight style={{ fontSize: 11 }} />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </section>

]      <section className="hp-section hp-products">
        <div className="hp-section-inner">
          <div className="hp-sec-hdr">
            <div>
              <div className="hp-eyebrow">
                <div className="hp-eyebrow-line" />
                <span className="hp-eyebrow-text">Our Products</span>
              </div>
              <h2 className="hp-section-title">Explore Our Products</h2>
            </div>
            <button className="hp-view-all" onClick={() => navigate("/products")}>
              View All Products <FaArrowRight style={{ fontSize: 11 }} />
            </button>
          </div>

          {query && filteredProducts.length !== visibleProducts.length && (
            <div className="hp-search-note">
              Showing {filteredProducts.length} of {visibleProducts.length} products for "{query}"
            </div>
          )}

          {loading ? (
            <div className="hp-loader">
              <AiOutlineLoading3Quarters className="spin" style={{ fontSize: 32, color: PRIMARY }} />
            </div>
          ) : filteredProducts.length === 0 ? (
            <div className="hp-empty">No products found{query ? ` for "${query}"` : ""}.</div>
          ) : (
            <>
              <div className="hp-prd-grid">
                {previewProducts.map(product => (
                  <div key={product.id} className="hp-prd-card" onClick={() => navigate("/products")}>
                    <div className="hp-prd-img">
                      {product.imageUrl
                        ? <img src={product.imageUrl.startsWith("http") ? product.imageUrl : `http://localhost:5000${product.imageUrl}`} alt={product.name} />
                        : <div className="hp-prd-img-placeholder">{product.icon || "📦"}</div>
                      }
                      <div className="hp-prd-badge">{product.service?.icon || "📦"} {product.service?.name || "Product"}</div>
                    </div>
                    <div className="hp-prd-info">
                      <div className="hp-prd-name">{product.name}</div>
                      {product.description && <div className="hp-prd-desc">{product.description}</div>}
                    </div>
                  </div>
                ))}
              </div>
            </>
          )}
        </div>
      </section>

      <section className="hp-section hp-gallery">
        <div className="hp-section-inner">
          <div className="hp-sec-hdr">
            <div>
              <div className="hp-eyebrow">
                <div className="hp-eyebrow-line" />
                <span className="hp-eyebrow-text">Portfolio</span>
              </div>
              <h2 className="hp-section-title">{showPersonalizedBadge ? "Picked For You" : "Gallery"}</h2>
              {showPersonalizedBadge && (
                <span className="hp-personalized-pill">
                  <FaMagic style={{ fontSize: 10 }} /> Based on your interests
                </span>
              )}
            </div>
            <button className="hp-view-all" onClick={() => navigate("/gallery")}>
              View All Gallery Content <FaArrowRight style={{ fontSize: 11 }} />
            </button>
          </div>

          {(loading || (!query && personalizing && personalizedContents.length === 0)) ? (
            <div className="hp-loader">
              <AiOutlineLoading3Quarters className="spin" style={{ fontSize: 32, color: PRIMARY }} />
            </div>
          ) : galleryItems.length === 0 ? (
            <div className="hp-empty">No gallery items yet.</div>
          ) : (
            <div className="hp-gal-grid">
              {galleryItems.map(item => {
                const ct = CT_META[item.contentType] || CT_META.IMAGE;
                const { Icon } = ct;
                const thumbSrc = assetUrl(item.thumbnailUrl);
                return (
                  <div key={item.id} className="hp-gal-card" onClick={() => navigate("/gallery")}>
                    <div className="hp-gal-thumb" style={{ background: ct.bg }}>
                      {thumbSrc
                        ? <img src={thumbSrc} alt={item.title} />
                        : <Icon className="hp-gal-placeholder" style={{ color: ct.color }} />
                      }
                      <span className="hp-gal-type" style={{ background: ct.bg, color: ct.color }}>
                        {ct.label}
                      </span>
                    </div>
                    <div className="hp-gal-body">
                      <div className="hp-gal-title">{item.title}</div>
                      {item.description && <div className="hp-gal-desc">{item.description}</div>}
                    </div>
                    <div className="hp-gal-footer">
                      <span style={{ display: "flex", alignItems: "center", gap: 4 }}>
                        <FaEye style={{ fontSize: 10 }} /> {item.viewCount || 0}
                      </span>
                      <span>{item.service?.name || ""}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {visibleContents.length > PUBLIC_GALLERY_LIMIT && (
            <div className="hp-view-all-banner" style={{ marginTop: 28 }}>
              <h3 className="hp-view-all-banner-title">More in the Gallery</h3>
              <p className="hp-view-all-banner-desc">
                {visibleContents.length - galleryItems.length}+ more items waiting. Explore the complete portfolio.
              </p>
              <button className="hp-view-all-banner-btn" onClick={() => navigate("/gallery")}>
                Browse Full Gallery <FaArrowRight style={{ fontSize: 11 }} />
              </button>
            </div>
          )}
        </div>
      </section>

      <section className="hp-section hp-contact">
        <div className="hp-contact-inner">
          <div className="hp-afu">
            <div className="hp-eyebrow" style={{ marginBottom: 14 }}>
              <div className="hp-eyebrow-line" />
              <span className="hp-eyebrow-text">Get In Touch</span>
            </div>
            <h3 className="hp-contact-info-title">Let's Work Together</h3>
            <p className="hp-contact-sub">
              Have a project in mind? Let's discuss how we can help you achieve your goals.
            </p>
            {[
              { icon: <FaEnvelope />, label: "Email", val: "test@gmail.com" },
              {    label: "Phone", val: "000000000" },
              { icon: <FaMapMarkerAlt />, label: "Location", val: "sample" },
            ].map(({ icon, label, val }) => (
              <div className="hp-contact-item" key={label}>
                <div className="hp-contact-item-icon">{icon}</div>
                <div>
                  <div className="hp-contact-item-label">{label}</div>
                  <div className="hp-contact-item-val">{val}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="hp-contact-form hp-afu hp-d2">
            <div className="hp-form-title">Send a Message</div>

            {contactStatus.sent && (
              <div className="hp-form-success">
                <FaArrowRight style={{ display: "none" }} />
                ✓ Message sent! We'll be in touch soon.
              </div>
            )}
            {contactStatus.error && <div className="hp-form-error">{contactStatus.error}</div>}

            <form onSubmit={handleContactSubmit}>
              <div className="hp-form-grid">
                <div className="hp-form-grp">
                  <label>Your Name</label>
                  <input type="text" placeholder="yourname" required value={contactForm.name} onChange={e => setContactForm(p => ({ ...p, name: e.target.value }))} />
                </div>
                <div className="hp-form-grp">
                  <label>Your Email</label>
                  <input type="email" placeholder="yourname@gmail.com" required value={contactForm.email} onChange={e => setContactForm(p => ({ ...p, email: e.target.value }))} />
                </div>
              </div>
              <div className="hp-form-grp">
                <label>Subject</label>
                <input type="text" placeholder="Product Inquiry" required value={contactForm.subject} onChange={e => setContactForm(p => ({ ...p, subject: e.target.value }))} />
              </div>
              <div className="hp-form-grp">
                <label>Message</label>
                <textarea placeholder="Tell us about your requirements…" required value={contactForm.message} onChange={e => setContactForm(p => ({ ...p, message: e.target.value }))} />
              </div>
              <button type="submit" className="hp-submit" disabled={contactStatus.sending}>
                {contactStatus.sending ? "Sending…" : <>Send Message <FaArrowRight /></>}
              </button>
            </form>
          </div>
        </div>
      </section>
    </>
  );
}