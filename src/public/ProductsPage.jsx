import { useState, useMemo } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { usePublicData } from "./usePublicData";
import { FaSearch, FaTimes, FaLock, FaLayerGroup } from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY = "#1500fc";
const SECONDARY = "#6a00ff";
const PUBLIC_FREE_LIMIT = 3;

export default function ProductsPage() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { visibleProducts, loading } = usePublicData();

  const [search, setSearch] = useState("");
  const [sortBy, setSortBy] = useState("newest");
  const [selectedProduct, setSelectedProduct] = useState(null);

  const filtered = useMemo(() => {
    let items = [...visibleProducts];
    const q = search.toLowerCase().trim();
    if (q) items = items.filter(p => p.name?.toLowerCase().includes(q) || p.description?.toLowerCase().includes(q));
    items.sort((a, b) => {
      if (sortBy === "newest") return b.id - a.id;
      if (sortBy === "oldest") return a.id - b.id;
      if (sortBy === "name") return (a.name || "").localeCompare(b.name || "");
      return 0;
    });
    return items;
  }, [visibleProducts, search, sortBy]);

  const freeItems = !user ? filtered.slice(0, PUBLIC_FREE_LIMIT) : filtered;
  const lockedItems = !user ? filtered.slice(PUBLIC_FREE_LIMIT) : [];

  const imgSrc = (url) => !url ? null : url.startsWith("http") ? url : `http://localhost:5000${url}`;

  const gradients = [`linear-gradient(135deg, #667eea 0%, #764ba2 100%)`, `linear-gradient(135deg, #f093fb 0%, #f5576c 100%)`, `linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)`, `linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)`, `linear-gradient(135deg, #fa709a 0%, #fee140 100%)`, `linear-gradient(135deg, #a18cd1 0%, #fbc2eb 100%)`, `linear-gradient(135deg, #ffecd2 0%, #fcb69f 100%)`, `linear-gradient(135deg, #ff9a9e 0%, #fad0c4 100%)`];
  const getGradient = (id) => gradients[id % gradients.length];

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@300;400;500;600;700&display=swap');
        *, *::before, *::after { box-sizing: border-box; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes prdIn { from{opacity:0;transform:translateY(20px)} to{opacity:1;transform:translateY(0)} }
        .spin { animation: spin 1s linear infinite; }
        .prd-page { min-height: 100vh; background: #f8f9ff; font-family: 'DM Sans', sans-serif; }
        
        .modal-overlay { position: fixed; inset: 0; background: rgba(15, 23, 42, 0.6); backdrop-filter: blur(8px); z-index: 1000; display: flex; align-items: center; justify-content: center; padding: 20px; }
        .modal-card { background: #fff; width: 100%; max-width: 500px; border-radius: 24px; padding: 32px; position: relative; box-shadow: 0 20px 50px rgba(0,0,0,0.2); animation: prdIn 0.3s ease-out; }
        .modal-close { position: absolute; top: 20px; right: 20px; background: #f4f5ff; border: none; width: 32px; height: 32px; border-radius: 50%; cursor: pointer; display: flex; align-items: center; justify-content: center; color: #64748b; }
        
        .prd-topbar { position: sticky; top: 0; z-index: 50; background: rgba(255,255,255,0.97); backdrop-filter: blur(16px); border-bottom: 1px solid #eeeeff; box-shadow: 0 1px 20px rgba(21,0,252,0.06); }
        .prd-topbar-inner { max-width: 1280px; margin: 0 auto; padding: 14px clamp(20px,5vw,56px); display: flex; gap: 12px; align-items: center; flex-wrap: wrap; }
        .prd-logo-text { font-family: 'Bricolage Grotesque', sans-serif; font-size: 16px; font-weight: 800; color: #0f172a; }
        .prd-logo-dot { color: ${PRIMARY}; }
        .prd-search-wrap { flex: 1; min-width: 220px; display: flex; align-items: center; gap: 8px; background: #f4f5ff; border: 1.5px solid #e6e8f8; border-radius: 12px; padding: 0 14px; height: 44px; }
        .prd-search-input { flex: 1; border: none; background: transparent; outline: none; font-size: 13.5px; color: #0f172a; }
        .prd-sort { padding: 0 14px; height: 44px; border: 1.5px solid #e6e8f8; border-radius: 12px; font-size: 13px; color: #374151; background: #fff; cursor: pointer; }
        .prd-main { max-width: 1280px; margin: 0 auto; padding: clamp(36px,4vw,52px) clamp(20px,5vw,56px); }
        .prd-bento { display: grid; grid-template-columns: repeat(auto-fill, minmax(280px, 1fr)); gap: 24px; }
        .prd-card { background: #fff; border-radius: 20px; overflow: hidden; border: 1px solid #eeeffc; box-shadow: 0 2px 12px rgba(0,0,0,0.04); position: relative; display: flex; flex-direction: column; }
        .prd-card-img { height: 200px; position: relative; }
        .prd-card-img img { width: 100%; height: 100%; object-fit: cover; }
        .prd-img-ph { width: 100%; height: 100%; display: flex; align-items: center; justify-content: center; }
        .prd-card-body { padding: 20px; flex: 1; display: flex; flex-direction: column; }
        .prd-card-name { font-family: 'Bricolage Grotesque', sans-serif; font-size: 17px; font-weight: 700; color: #0f172a; margin-bottom: 8px; }
        .prd-card-desc { font-size: 13px; color: #64748b; margin-bottom: 16px; flex: 1; }
        .prd-view-btn { padding: 11px 18px; background: ${PRIMARY}; color: #fff; border: none; border-radius: 10px; font-size: 13px; font-weight: 700; cursor: pointer; }
        .prd-card.locked .prd-card-img, .prd-card.locked .prd-card-body { filter: blur(5px); pointer-events: none; }
        .prd-lock-overlay { position: absolute; inset: 0; z-index: 10; display: flex; flex-direction: column; align-items: center; justify-content: center; background: rgba(248,249,255,0.90); backdrop-filter: blur(4px); padding: 28px; text-align: center; gap: 10px; }
        .prd-lock-btn { padding: 10px 24px; background: ${PRIMARY}; color: #fff; border: none; border-radius: 11px; font-size: 13px; cursor: pointer; }
      `}</style>

      {selectedProduct && (
        <div className="modal-overlay" onClick={() => setSelectedProduct(null)}>
          <div className="modal-card" onClick={e => e.stopPropagation()}>
            <button className="modal-close" onClick={() => setSelectedProduct(null)}><FaTimes /></button>
            
            <div style={{ width: "100%", height: "200px", borderRadius: "12px", overflow: "hidden", marginBottom: "20px" }}>
              {selectedProduct.imageUrl ? (
                <img src={imgSrc(selectedProduct.imageUrl)} alt={selectedProduct.name} style={{ width: "100%", height: "100%", objectFit: "cover" }} />
              ) : (
                <div className="prd-img-ph" style={{ background: getGradient(selectedProduct.id), height: "100%" }}>
                  <FaLayerGroup style={{ color: '#fff', fontSize: '60px', opacity: 0.3 }} />
                </div>
              )}
            </div>

            <h2 style={{ fontFamily: "'Bricolage Grotesque', sans-serif", fontSize: "24px", color: "#0f172a" }}>{selectedProduct.name}</h2>
            <p style={{ fontSize: "14px", color: "#64748b", lineHeight: "1.6", marginTop: "16px" }}>{selectedProduct.description}</p>
          </div>
        </div>
      )}

      <div className="prd-page">
        <div className="prd-topbar">
          <div className="prd-topbar-inner">
            <span className="prd-logo-text">Products<span className="prd-logo-dot">.</span></span>
            <div className="prd-search-wrap">
              <FaSearch className="prd-search-ico" />
              <input type="text" className="prd-search-input" placeholder="Search products…" value={search} onChange={e => setSearch(e.target.value)} />
            </div>
            <select className="prd-sort" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="newest">Newest First</option>
              <option value="oldest">Oldest First</option>
              <option value="name">A → Z</option>
            </select>
          </div>
        </div>

        <div className="prd-main">
          <div className="prd-bento">
            {freeItems.map((product) => (
              <div key={product.id} className="prd-card">
                <div className="prd-card-img">
                   {product.imageUrl ? <img src={imgSrc(product.imageUrl)} alt={product.name} /> : <div className="prd-img-ph" style={{ background: getGradient(product.id) }}><FaLayerGroup style={{ color: '#fff', fontSize: '40px', opacity: 0.3 }} /></div>}
                </div>
                <div className="prd-card-body">
                  <div className="prd-card-name">{product.name}</div>
                  <div className="prd-card-desc">{product.description}</div>
                  <button className="prd-view-btn" onClick={() => setSelectedProduct(product)}>View Details →</button>
                </div>
              </div>
            ))}
            
            {lockedItems.map((product) => (
              <div key={product.id} className="prd-card locked">
                <div className="prd-card-img"></div>
                <div className="prd-lock-overlay">
                    <FaLock style={{ color: PRIMARY, fontSize: '24px', marginBottom: '10px' }} />
                    <button className="prd-lock-btn" onClick={() => navigate("/login")}>Sign In to Unlock</button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </>
  );
}