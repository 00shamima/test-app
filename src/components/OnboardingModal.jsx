import { useState, useEffect } from "react";
import { FaCheck, FaArrowRight, FaTimes, FaCompass } from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../utils/api";

const PRIMARY = "#1500fc";
const SECONDARY = "#6a00ff";


export default function OnboardingModal({ forceOpen = false, onClose }) {
  const { user, token } = useAuth();
  const [open, setOpen] = useState(forceOpen);
  const [checking, setChecking] = useState(!forceOpen);
  const [services, setServices] = useState([]);
  const [products, setProducts] = useState([]);
  const [selectedServices, setSelectedServices] = useState([]);
  const [selectedProducts, setSelectedProducts] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const storageKey = user ? `gp_onboarded_${user.id}` : null;

  useEffect(() => {
    if (forceOpen) { loadOptions(true); return; }
    if (!user || !token) { setChecking(false); return; }

    if (storageKey && localStorage.getItem(storageKey) === "true") {
      setChecking(false);
      return;
    }

    (async () => {
      try {
        const data = await apiFetch("/api/interests", { headers: { Authorization: `Bearer ${token}` } });
        if (data.hasOnboarded) {
          if (storageKey) localStorage.setItem(storageKey, "true");
          setChecking(false);
        } else {
          await loadOptions(false);
          setOpen(true);
          setChecking(false);
        }
      } catch {
        setChecking(false);
      }
    })();
  }, [user, token, forceOpen]);

  async function loadOptions(withExisting) {
    try {
      const [sd, pd] = await Promise.all([
        apiFetch("/api/services/all"),
        apiFetch("/api/products/all"),
      ]);
      setServices((sd.services || []).filter(s => s.isActive));
      setProducts((pd.products || []).filter(p => p.isActive));

      if (withExisting && token) {
        const existing = await apiFetch("/api/interests", { headers: { Authorization: `Bearer ${token}` } });
        setSelectedServices((existing.interests || []).filter(i => i.serviceId).map(i => i.serviceId));
        setSelectedProducts((existing.interests || []).filter(i => i.productId).map(i => i.productId));
      }
      setOpen(true);
    } catch {}
  }

  function toggleService(id) {
    setSelectedServices(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }
  function toggleProduct(id) {
    setSelectedProducts(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  async function handleSave() {
    setError("");
    if (selectedServices.length === 0 && selectedProducts.length === 0) {
      setError("Pick at least one to personalize your experience.");
      return;
    }
    setSaving(true);
    try {
      await apiFetch("/api/interests", {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ serviceIds: selectedServices, productIds: selectedProducts }),
      });
      if (storageKey) localStorage.setItem(storageKey, "true");
      setOpen(false);
      onClose?.(true);
    } catch (err) {
      setError(err.message || "Couldn't save your interests. Try again.");
    } finally {
      setSaving(false);
    }
  }

  function handleSkip() {
    if (storageKey) localStorage.setItem(storageKey, "true");
    setOpen(false);
    onClose?.(false);
  }

  if (checking || !open) return null;

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;600;700&display=swap');
        .ob-overlay {
          position: fixed; inset: 0; z-index: 2200;
          background: rgba(15,23,42,0.55); backdrop-filter: blur(4px);
          display: flex; align-items: center; justify-content: center; padding: 18px;
          animation: ob-fadeIn 0.18s ease;
          font-family: 'DM Sans', sans-serif;
        }
        .ob-modal {
          background: #fff; border-radius: 24px; width: 100%; max-width: 560px;
          max-height: 90vh; overflow-y: auto;
          box-shadow: 0 30px 70px rgba(21,0,252,0.22);
          animation: ob-modalIn 0.24s cubic-bezier(.16,1,.3,1);
        }
        .ob-hdr {
          padding: 28px 28px 18px; border-bottom: 1px solid #f1f5f9; position: relative;
          background: linear-gradient(160deg, #fafbff, #f0f0ff);
        }
        .ob-hdr-icon {
          width: 44px; height: 44px; border-radius: 13px;
          background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY});
          color: #fff; display: flex; align-items: center; justify-content: center;
          font-size: 18px; margin-bottom: 14px; box-shadow: 0 6px 18px rgba(21,0,252,0.28);
        }
        .ob-title {
          font-family: 'Bricolage Grotesque', sans-serif;
          font-size: 21px; font-weight: 800; color: #0f172a; margin: 0; letter-spacing: -0.01em;
        }
        .ob-sub { font-size: 13px; color: #64748b; margin-top: 6px; line-height: 1.6; }
        .ob-close {
          position: absolute; top: 22px; right: 22px;
          background: rgba(255,255,255,0.8); border: 1px solid #e8edf5; cursor: pointer;
          color: #9ca3af; font-size: 14px; width: 30px; height: 30px; border-radius: 9px;
          display: flex; align-items: center; justify-content: center; transition: all 0.15s;
        }
        .ob-close:hover { color: #ef4444; border-color: #fecaca; background: #fff1f2; }
        .ob-body { padding: 22px 28px; }
        .ob-error {
          background: #fef2f2; border: 1px solid #fecaca; color: #b91c1c;
          border-radius: 10px; padding: 10px 14px; font-size: 13px; margin-bottom: 16px;
        }
        .ob-group-label {
          font-size: 11px; font-weight: 700; color: #94a3b8; text-transform: uppercase;
          letter-spacing: 0.07em; margin-bottom: 10px;
        }
        .ob-chip-grid { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-bottom: 22px; }
        .ob-chip {
          display: flex; align-items: center; gap: 8px; padding: 11px 14px; border-radius: 12px;
          border: 1.5px solid #e8edf5; background: #fff; color: #374151;
          cursor: pointer; font-size: 13px; font-weight: 500; text-align: left;
          font-family: 'DM Sans', sans-serif; transition: all 0.16s;
        }
        .ob-chip:hover { border-color: #c7d2fe; background: #f8f9ff; }
        .ob-chip.active { border-color: ${PRIMARY}; background: #eceeff; color: ${PRIMARY}; font-weight: 700; }
        .ob-chip-text { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .ob-footer {
          padding: 16px 28px 26px; display: flex; gap: 10px; justify-content: flex-end;
          border-top: 1px solid #f1f5f9;
        }
        .ob-btn-ghost {
          padding: 10px 18px; border-radius: 11px; border: 1.5px solid #e8edf5; background: #fff;
          cursor: pointer; font-size: 13px; font-weight: 600; color: #6b7280;
          font-family: 'DM Sans', sans-serif; transition: all 0.15s;
        }
        .ob-btn-ghost:hover { border-color: #cbd5e1; color: #374151; }
        .ob-btn-primary {
          padding: 10px 22px; border-radius: 11px; border: none;
          background: linear-gradient(135deg, ${PRIMARY}, ${SECONDARY}); color: #fff;
          font-size: 13px; font-weight: 700; cursor: pointer;
          display: flex; align-items: center; gap: 8px;
          font-family: 'DM Sans', sans-serif; box-shadow: 0 4px 14px rgba(21,0,252,0.28);
          transition: all 0.2s;
        }
        .ob-btn-primary:hover { transform: translateY(-1px); box-shadow: 0 8px 22px rgba(21,0,252,0.38); }
        .ob-btn-primary:disabled { opacity: 0.7; cursor: default; transform: none; }

        @keyframes ob-fadeIn { from{opacity:0} to{opacity:1} }
        @keyframes ob-modalIn { from{opacity:0; transform:scale(0.96) translateY(8px);} to{opacity:1; transform:scale(1) translateY(0);} }
        @keyframes ob-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        .ob-spin { animation: ob-spin 1s linear infinite; }

        @media (max-width: 480px) { .ob-chip-grid { grid-template-columns: 1fr; } }
      `}</style>

      <div className="ob-overlay">
        <div className="ob-modal">
          <div className="ob-hdr">
            {!forceOpen && (
              <button className="ob-close" onClick={handleSkip} aria-label="Close"><FaTimes /></button>
            )}
            {forceOpen && (
              <button className="ob-close" onClick={() => { setOpen(false); onClose?.(false); }} aria-label="Close"><FaTimes /></button>
            )}
            <div className="ob-hdr-icon"><FaCompass /></div>
            <h2 className="ob-title">What are you interested in?</h2>
            <p className="ob-sub">
              Pick a few — we'll use this to personalize your homepage and recommendations. You can change this anytime from your profile.
            </p>
          </div>

          <div className="ob-body">
            {error && <div className="ob-error">{error}</div>}

            {services.length > 0 && (
              <div>
                <div className="ob-group-label">Services</div>
                <div className="ob-chip-grid">
                  {services.map(s => (
                    <button key={s.id} type="button" className={`ob-chip${selectedServices.includes(s.id) ? " active" : ""}`} onClick={() => toggleService(s.id)}>
                      {selectedServices.includes(s.id) && <FaCheck style={{ fontSize: 10, flexShrink: 0 }} />}
                      <span className="ob-chip-text">{s.icon} {s.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}

            {products.length > 0 && (
              <div>
                <div className="ob-group-label">Products</div>
                <div className="ob-chip-grid" style={{ marginBottom: 4 }}>
                  {products.map(p => (
                    <button key={p.id} type="button" className={`ob-chip${selectedProducts.includes(p.id) ? " active" : ""}`} onClick={() => toggleProduct(p.id)}>
                      {selectedProducts.includes(p.id) && <FaCheck style={{ fontSize: 10, flexShrink: 0 }} />}
                      <span className="ob-chip-text">{p.icon} {p.name}</span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>

          <div className="ob-footer">
            <button className="ob-btn-ghost" onClick={forceOpen ? () => { setOpen(false); onClose?.(false); } : handleSkip}>
              {forceOpen ? "Cancel" : "Skip for now"}
            </button>
            <button className="ob-btn-primary" onClick={handleSave} disabled={saving}>
              {saving ? <AiOutlineLoading3Quarters className="ob-spin" /> : <FaArrowRight style={{ fontSize: 11 }} />}
              {saving ? "Saving…" : "Save & Continue"}
            </button>
          </div>
        </div>
      </div>
    </>
  );
}