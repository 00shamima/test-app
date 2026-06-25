import { useState, useMemo, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import { usePublicData } from "./usePublicData";
import { useSearch } from "../context/SearchContext";
import { useSearchAnalytics } from "../hooks/useSearchAnalytics";
import { assetUrl, apiFetch } from "../utils/api";
import RestrictedContent from "../components/RestrictedContent";
import {
  FaSearch, FaImage, FaFilePdf, FaVideo, FaLink,
  FaEye, FaHeart, FaExternalLinkAlt, FaStar,
  FaTimes, FaUser, FaFireAlt, FaChevronDown, FaChevronUp,
  FaBookmark, FaClock, FaShieldAlt, FaTrash, FaEraser,
  FaUserSlash, FaCheck,
} from "react-icons/fa";
import { AiOutlineLoading3Quarters } from "react-icons/ai";

const PRIMARY = "#1500fc";

const CT_META = {
  IMAGE:         { bg: "#dbeafe", color: "#2563eb", label: "Image",  Icon: FaImage },
  PDF:           { bg: "#fee2e2", color: "#dc2626", label: "PDF",    Icon: FaFilePdf },
  VIDEO:         { bg: "#ede9fe", color: "#7c3aed", label: "Video",  Icon: FaVideo },
  EXTERNAL_LINK: { bg: "#dcfce7", color: "#16a34a", label: "Link",   Icon: FaLink },
};

function canSeeVisibility(vis, user, isEmployeeOrAbove, isAdmin, isSuperAdmin) {
  if (vis === "PUBLIC") return true;
  if (!user) return false;
  if (vis === "MEMBERS_ONLY") return true;
  if (vis === "EMPLOYEES_ONLY") return isEmployeeOrAbove();
  if (vis === "ADMINS_ONLY") return isAdmin() || isSuperAdmin();
  return false;
}

function getTagId(t)   { return t?.tagId ?? t?.tag?.id ?? t?.id ?? null; }
function getTagName(t) { return t?.tag?.name ?? t?.name ?? ""; }

function Toast({ toast, onClose }) {
  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(onClose, 3000);
    return () => clearTimeout(t);
  }, [toast, onClose]);

  if (!toast) return null;
  const isError = toast.type === "error";
  return (
    <div className="gp-toast" style={{
      background: isError ? "#fef2f2" : "#f0fdf4",
      borderColor: isError ? "#fecaca" : "#bbf7d0",
      color: isError ? "#b91c1c" : "#15803d",
    }}>
      <span className="gp-toast-ico" style={{ background: isError ? "#fee2e2" : "#dcfce7", color: isError ? "#dc2626" : "#16a34a" }}>
        {isError ? <FaTimes /> : <FaCheck />}
      </span>
      {toast.text}
    </div>
  );
}

function StarRating({ value, onChange, readonly = false, disabled = false, size = 14 }) {
  const [hover, setHover] = useState(0);
  const interactive = !readonly && !disabled;
  return (
    <div className="gp-star-row" style={{ opacity: disabled ? 0.5 : 1 }}>
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          disabled={readonly || disabled}
          onClick={() => interactive && onChange && onChange(star)}
          onMouseEnter={() => interactive && setHover(star)}
          onMouseLeave={() => interactive && setHover(0)}
          className="gp-star-btn"
          style={{
            color: star <= (hover || value || 0) ? "#f59e0b" : "#d1d5db",
            fontSize: size,
            cursor: interactive ? "pointer" : "default",
          }}
          aria-label={`Rate ${star} star${star > 1 ? "s" : ""}`}
        >
          <FaStar />
        </button>
      ))}
    </div>
  );
}

function TagCloud({ tags, activeTags, onToggle, maxVisible = 20, loading }) {
  const [showAll, setShowAll] = useState(false);
  const visible = showAll ? tags : tags.slice(0, maxVisible);
  const hasMore = tags.length > maxVisible;

  if (loading) return (
    <div style={{ display: "flex", alignItems: "center", gap: 6, padding: "6px 0" }}>
      <AiOutlineLoading3Quarters className="gp-spin" style={{ fontSize: 12, color: "#9ca3af" }} />
      <span style={{ fontSize: 12, color: "#9ca3af" }}>Loading tags…</span>
    </div>
  );
  if (!tags.length) return <p style={{ fontSize: 12, color: "#9ca3af" }}>No tags available.</p>;

  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center" }}>
      {visible.map(tag => {
        const isActive = activeTags.includes(tag.id);
        return (
          <button key={tag.id} onClick={() => onToggle(tag.id)} className={`gp-tag-chip${isActive ? " active" : ""}`}>
            <span style={{ opacity: 0.65, fontSize: "0.85em" }}>#</span>
            {tag.name}
            {tag.usageCount > 0 && (
              <span className="gp-tag-count" style={{
                background: isActive ? "rgba(255,255,255,0.22)" : "#f1f5f9",
                color: isActive ? "#fff" : "#64748b",
              }}>{tag.usageCount}</span>
            )}
          </button>
        );
      })}
      {hasMore && (
        <button onClick={() => setShowAll(v => !v)} className="gp-tag-more-btn">
          {showAll
            ? <><FaChevronUp style={{ fontSize: 9 }} /> Less</>
            : <><FaChevronDown style={{ fontSize: 9 }} /> +{tags.length - maxVisible} more</>
          }
        </button>
      )}
    </div>
  );
}

function ActiveFilters({ activeType, activeTags, localSearch, allTags, onClearType, onClearTag, onClearSearch, onClearAll }) {
  const hasAny = activeType || activeTags.length > 0 || localSearch;
  if (!hasAny) return null;
  const tagNames = allTags.filter(t => activeTags.includes(t.id));
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: 6, alignItems: "center", marginBottom: 16 }}>
      <span style={{ fontSize: 10, fontWeight: 700, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.06em" }}>Active:</span>
      {localSearch && (
        <Pill bg="#f0f4ff" color="#2563eb" onClear={onClearSearch}>
          <FaSearch style={{ fontSize: 9 }} /> "{localSearch}"
        </Pill>
      )}
      {activeType && (
        <Pill bg={CT_META[activeType]?.bg} color={CT_META[activeType]?.color} onClear={onClearType}>
          {CT_META[activeType]?.label}
        </Pill>
      )}
      {tagNames.map(tag => (
        <Pill key={tag.id} bg="#eff6ff" color="#2563eb" onClear={() => onClearTag(tag.id)}>
          #{tag.name}
        </Pill>
      ))}
      <button onClick={onClearAll} className="gp-clear-all-btn">
        <FaTimes style={{ fontSize: 9 }} /> Clear all
      </button>
    </div>
  );
}

function Pill({ bg, color, onClear, children }) {
  return (
    <span className="gp-pill" style={{ background: bg || "#f1f5f9", color: color || "#374151", borderColor: `${color}33` }}>
      {children}
      <button onClick={onClear} className="gp-pill-x" style={{ color }}>
        <FaTimes />
      </button>
    </span>
  );
}

function PrivacyPanel({ token, onClose, onLogout, onCleared }) {
  const [step, setStep] = useState(null);
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState("");

  async function doAction(endpoint, label, clearKey) {
    setBusy(true);
    try {
      await apiFetch(`/api/engagement/${endpoint}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      setDone(label);
      setStep(null);
      onCleared?.(clearKey);
      if (endpoint === "delete-account") {
        setTimeout(() => { onLogout(); onClose(); }, 1500);
      }
    } catch (e) {
      alert(e.message);
    }
    setBusy(false);
  }

  const actions = [
    {
      key: "history",
      icon: <FaEraser />,
      label: "Clear Browsing History",
      desc: "Remove all recently-viewed records from your account.",
      color: "#2563eb", bg: "#dbeafe",
      fn: () => doAction("history", "Browsing history cleared", "history"),
    },
    {
      key: "interactions",
      icon: <FaTrash />,
      label: "Clear All Interactions",
      desc: "Delete all your likes, ratings, and favorites.",
      color: "#7c3aed", bg: "#ede9fe",
      fn: () => doAction("interactions", "All interactions cleared", "interactions"),
    },
    {
      key: "forget",
      icon: <FaShieldAlt />,
      label: "Forget Me",
      desc: "Wipe all your personal data while keeping your account.",
      color: "#ca8a04", bg: "#fef9c3",
      fn: () => doAction("forget-me", "Personal data cleared", "forget"),
    },
    {
      key: "delete",
      icon: <FaUserSlash />,
      label: "Delete Account",
      desc: "Permanently delete your account and all associated data.",
      color: "#dc2626", bg: "#fee2e2",
      fn: () => doAction("delete-account", "Account deleted", "delete"),
    },
  ];

  return (
    <div className="gp-overlay" onClick={onClose}>
      <div className="gp-modal" onClick={e => e.stopPropagation()}>
        <div className="gp-modal-hdr">
          <span className="gp-modal-title">
            <FaShieldAlt style={{ color: PRIMARY }} /> Privacy &amp; Data
          </span>
          <button onClick={onClose} className="gp-icon-close"><FaTimes /></button>
        </div>

        <div style={{ padding: "20px 24px 24px" }}>
          {done && (
            <div className="gp-done-banner">
              <FaCheck /> {done}
            </div>
          )}

          {actions.map(a => (
            <div key={a.key} className="gp-priv-row">
              <div style={{ display: "flex", alignItems: "center", gap: 10, marginBottom: 6 }}>
                <div className="gp-priv-ico" style={{ background: a.bg, color: a.color }}>
                  {a.icon}
                </div>
                <div style={{ flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 700, color: "#111827" }}>{a.label}</div>
                  <div style={{ fontSize: 11, color: "#6b7280" }}>{a.desc}</div>
                </div>
                {step === a.key ? (
                  <div style={{ display: "flex", gap: 6, flexShrink: 0 }}>
                    <button onClick={a.fn} disabled={busy} className="gp-priv-confirm" style={{ background: a.color, opacity: busy ? 0.6 : 1 }}>
                      {busy ? "…" : "Confirm"}
                    </button>
                    <button onClick={() => setStep(null)} className="gp-priv-cancel">Cancel</button>
                  </div>
                ) : (
                  <button onClick={() => setStep(a.key)} className="gp-priv-trigger" style={{ borderColor: `${a.color}40`, background: a.bg, color: a.color }}>
                    {a.label.split(" ")[0]}
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function RecentlyViewedSection({ items, loading, token, onClear, onRemove, onOpen }) {
  if (!token) return null;

  function handleClearAll() {
    if (items.length === 0) return;
    if (window.confirm("Clear your recently viewed history?")) onClear();
  }

  return (
    <div className="gp-recent">
      <div className="gp-recent-hdr">
        <span className="gp-recent-title"><FaClock style={{ color: PRIMARY, fontSize: 12 }} /> Recently Viewed</span>
        {items.length > 0 && (
          <button onClick={handleClearAll} className="gp-recent-clear">
            <FaEraser style={{ fontSize: 9 }} /> Clear all
          </button>
        )}
      </div>

      {loading ? (
        <div className="gp-recent-strip">
          {[0, 1, 2, 3].map(i => <div key={i} className="gp-skel gp-recent-skel" />)}
        </div>
      ) : items.length === 0 ? (
        <div className="gp-recent-empty-state">
          <FaClock style={{ fontSize: 22, color: "#e2e8f0" }} />
          <p>Items you view will show up here.</p>
        </div>
      ) : (
        <div className="gp-recent-strip">
          {items.map(item => {
            const ct = CT_META[item.contentType] || CT_META.IMAGE;
            const { Icon } = ct;
            const thumbSrc = assetUrl(item.thumbnailUrl);
            return (
              <div
                key={item.id}
                className="gp-recent-card"
                onClick={() => onOpen(item)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === "Enter") onOpen(item); }}
              >
                <div className="gp-recent-thumb" style={{ background: ct.bg }}>
                  {thumbSrc
                    ? <img src={thumbSrc} alt={item.title} />
                    : <Icon style={{ fontSize: 22, color: ct.color, opacity: 0.5 }} />}
                  <button
                    className="gp-recent-remove"
                    onClick={(e) => { e.stopPropagation(); onRemove(item.id); }}
                    title="Remove from history"
                    aria-label="Remove from history"
                  >
                    <FaTimes />
                  </button>
                </div>
                <div className="gp-recent-meta">
                  <div className="gp-recent-name" title={item.title}>{item.title}</div>
                  <div className="gp-recent-date">
                    {item.viewedAt ? new Date(item.viewedAt).toLocaleDateString() : ""}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

function FavoritesPanel({ items, loading, onClose, onToggleFavorite }) {
  return (
    <div className="gp-overlay gp-overlay-right" onClick={onClose}>
      <div className="gp-drawer" onClick={e => e.stopPropagation()}>
        <div className="gp-drawer-hdr">
          <span className="gp-modal-title">
            <FaBookmark style={{ color: "#f59e0b" }} /> My Favorites
            {items.length > 0 && <span className="gp-drawer-count">{items.length}</span>}
          </span>
          <button onClick={onClose} className="gp-icon-close"><FaTimes /></button>
        </div>
        <div className="gp-drawer-body">
          {loading ? (
            [0, 1, 2].map(i => <div key={i} className="gp-skel" style={{ height: 64, borderRadius: 10, marginBottom: 12 }} />)
          ) : items.length === 0 ? (
            <div className="gp-drawer-empty">
              <FaBookmark style={{ fontSize: 32, marginBottom: 12, opacity: 0.3, display: "block", margin: "0 auto 12px" }} />
              <p style={{ fontWeight: 600, color: "#374151", margin: 0 }}>No favorites yet</p>
              <p style={{ fontSize: 13, marginTop: 4 }}>Tap the bookmark icon on any item to save it here.</p>
            </div>
          ) : (
            items.map(item => {
              const ct = CT_META[item.contentType] || CT_META.IMAGE;
              const { Icon } = ct;
              const thumbSrc = assetUrl(item.thumbnailUrl);
              const fileSrc  = assetUrl(item.fileUrl);
              return (
                <div key={item.id} className="gp-fav-row">
                  <div className="gp-fav-thumb" style={{ background: ct.bg }}>
                    {thumbSrc
                      ? <img src={thumbSrc} alt={item.title} />
                      : <Icon style={{ fontSize: 20, color: ct.color, opacity: 0.5 }} />}
                  </div>
                  <div className="gp-fav-info">
                    <div className="gp-fav-name">{item.title}</div>
                    {item.description && <div className="gp-fav-desc">{item.description}</div>}
                    {(item.externalUrl || fileSrc) && (
                      <a href={item.externalUrl || fileSrc} target="_blank" rel="noopener noreferrer" className="gp-fav-link">
                        View <FaExternalLinkAlt style={{ fontSize: 8 }} />
                      </a>
                    )}
                  </div>
                  <button onClick={() => onToggleFavorite(item)} className="gp-fav-remove" title="Remove from favorites" aria-label="Remove from favorites">
                    <FaBookmark />
                  </button>
                </div>
              );
            })
          )}
        </div>
      </div>
    </div>
  );
}

function SkeletonCard() {
  return (
    <div className="gp-card gp-skel-card" aria-hidden="true">
      <div className="gp-skel gp-skel-thumb" />
      <div className="gp-body">
        <div className="gp-skel" style={{ width: "40%", height: 10, marginBottom: 12 }} />
        <div className="gp-skel" style={{ width: "85%", height: 15, marginBottom: 8 }} />
        <div className="gp-skel" style={{ width: "60%", height: 11, marginBottom: 16 }} />
        <div className="gp-skel" style={{ width: "50%", height: 13 }} />
      </div>
    </div>
  );
}

function GalleryCard({ item, activeTags, myInteraction, busy = {}, token, onToggleTag, onLike, onFavorite, onRate, onView, animationDelay }) {
  const ct = CT_META[item.contentType] || CT_META.IMAGE;
  const { Icon } = ct;
  const thumbSrc = assetUrl(item.thumbnailUrl);
  const fileSrc  = assetUrl(item.fileUrl);

  const liked     = myInteraction?.liked     ?? false;
  const favorited = myInteraction?.favorited ?? false;
  const myRating  = myInteraction?.rating    ?? 0;
  const avgRating = item.avgRating != null
    ? item.avgRating
    : (item.ratingCount > 0 ? item.ratingSum / item.ratingCount : null);

  return (
    <div className="gp-card" style={{ animationDelay: `${animationDelay}ms` }}>
      <div className="gp-thumb" style={{ background: ct.bg }}>
        {thumbSrc ? <img src={thumbSrc} alt={item.title} loading="lazy" /> : <Icon className="gp-thumb-placeholder" style={{ color: ct.color }} />}
        <span className="gp-badge" style={{ background: ct.bg, color: ct.color, border: `1px solid ${ct.color}30` }}>{ct.label}</span>
        <button
          onClick={() => onFavorite(item)}
          disabled={!token || busy.favoriting}
          className={`gp-fav-btn${favorited ? " active" : ""}`}
          title={!token ? "Sign in to save favorites" : favorited ? "Remove from favorites" : "Add to favorites"}
          aria-label="Favorite"
        >
          {busy.favoriting ? <AiOutlineLoading3Quarters className="gp-spin" /> : <FaBookmark />}
        </button>
        <div className="gp-like-overlay">
          <button
            className={`gp-like${liked ? " liked" : ""}`}
            onClick={() => onLike(item)}
            disabled={!token || busy.liking}
            aria-label={liked ? "Unlike" : "Like"}
            title={!token ? "Sign in to like" : liked ? "Unlike" : "Like"}
          >
            {busy.liking ? <AiOutlineLoading3Quarters className="gp-spin" /> : <FaHeart />}
          </button>
        </div>
      </div>

      <div className="gp-body">
        {(item.service || item.product) && (
          <div className="gp-breadcrumb">
            {item.service && <span className="gp-breadcrumb-chip">{item.service.name}</span>}
            {item.service && item.product && <span style={{ fontSize: 9, color: "#cbd5e1" }}>›</span>}
            {item.product && <span className="gp-breadcrumb-chip">{item.product.name}</span>}
          </div>
        )}

        <div className="gp-card-title" title={item.title}>{item.title}</div>
        {item.description && <div className="gp-desc">{item.description}</div>}
        {item.credits && <div className="gp-credits"><FaUser style={{ fontSize: 9 }} /> {item.credits}</div>}

        <div className="gp-rating-row">
          {token
            ? <StarRating value={myRating} onChange={(r) => onRate(item, r)} disabled={busy.rating} size={13} />
            : <StarRating value={avgRating ? Math.round(avgRating) : 0} readonly size={13} />}
          {avgRating != null && <span className="gp-rating-avg">{avgRating.toFixed(1)} ({item.ratingCount})</span>}
          {busy.rating && <AiOutlineLoading3Quarters className="gp-spin" style={{ fontSize: 10, color: "#9ca3af" }} />}
        </div>

        {item.tags?.length > 0 && (
          <div className="gp-card-tags">
            {item.tags.slice(0, 4).map(t => {
              const tagId   = getTagId(t);
              const tagName = getTagName(t);
              if (!tagId) return null;
              return (
                <button key={tagId} className={`gp-card-tag${activeTags.includes(tagId) ? " active" : ""}`} onClick={() => onToggleTag(tagId)} title={`Filter by #${tagName}`}>
                  #{tagName}
                </button>
              );
            })}
            {item.tags.length > 4 && <span className="gp-tag-more">+{item.tags.length - 4}</span>}
          </div>
        )}
      </div>

      <div className="gp-card-footer">
        <div style={{ display: "flex", alignItems: "center", gap: 10 }}>
          {(item.externalUrl || fileSrc) ? (
            <a href={item.externalUrl || fileSrc} target="_blank" rel="noopener noreferrer" className="gp-view-link" onClick={() => onView(item)}>
              View <FaExternalLinkAlt style={{ fontSize: 9 }} />
            </a>
          ) : (
            <span style={{ fontSize: 12, color: "#9ca3af" }}>No link</span>
          )}
          <span className="gp-view-count"><FaEye style={{ fontSize: 10 }} /> {item.viewCount || 0}</span>
          {item.likeCount > 0 && (
            <span className="gp-view-count" style={{ color: liked ? "#ef4444" : "#9ca3af" }}>
              <FaHeart style={{ fontSize: 10 }} /> {item.likeCount}
            </span>
          )}
        </div>
      </div>
    </div>
  );
}

export default function GalleryPage() {
  const { user, token, isEmployeeOrAbove, isAdmin, isSuperAdmin, logout } = useAuth();
  const { query: globalQuery } = useSearch();
  const { contents, loading: dataLoading } = usePublicData();
  const { track: trackSearch } = useSearchAnalytics(token);

  const [localSearch, setLocalSearch] = useState("");
  const [activeType, setActiveType]   = useState(null);
  const [activeTags, setActiveTags]   = useState([]);
  const [sortBy, setSortBy]           = useState("createdAt_desc");
  const [allTags, setAllTags]         = useState([]);
  const [tagsLoading, setTagsLoading] = useState(true);
  const [showTags, setShowTags]       = useState(true);

  const [interactions, setInteractions]         = useState({});
  const [contentOverrides, setContentOverrides] = useState({});
  const [busyMap, setBusyMap]                   = useState({});

  const [favorites, setFavorites]               = useState([]);
  const [favoritesLoading, setFavoritesLoading] = useState(false);
  const [recentlyViewed, setRecentlyViewed]     = useState([]);
  const [recentLoading, setRecentLoading]       = useState(false);

  const [showPrivacy,   setShowPrivacy]   = useState(false);
  const [showFavorites, setShowFavorites] = useState(false);
  const [toast, setToast] = useState(null);

  const showToast = useCallback((text, type = "success") => setToast({ text, type, t: Date.now() }), []);

  const setBusy = useCallback((id, key, val) => {
    setBusyMap(prev => ({ ...prev, [id]: { ...prev[id], [key]: val } }));
  }, []);

  useEffect(() => {
    setTagsLoading(true);
    apiFetch("/api/tags?limit=60")
      .then(d => setAllTags((d.tags || []).filter(t => t.usageCount > 0)))
      .catch(() => {})
      .finally(() => setTagsLoading(false));
  }, []);

  useEffect(() => {
    if (!token || !contents.length) return;
    const ids = contents.map(c => c.id).join(",");
    apiFetch(`/api/engagement/my?contentIds=${ids}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(d => {
        const map = {};
        (d.interactions || []).forEach(i => { map[i.contentId] = i; });
        setInteractions(map);
      })
      .catch(() => {});
  }, [token, contents]);

  useEffect(() => {
    if (!token) { setFavorites([]); setRecentlyViewed([]); return; }

    setFavoritesLoading(true);
    apiFetch("/api/engagement/favorites", { headers: { Authorization: `Bearer ${token}` } })
      .then(d => setFavorites(d.contents || []))
      .catch(() => {})
      .finally(() => setFavoritesLoading(false));

    setRecentLoading(true);
    apiFetch("/api/engagement/recently-viewed?limit=8", { headers: { Authorization: `Bearer ${token}` } })
      .then(d => setRecentlyViewed(d.contents || []))
      .catch(() => {})
      .finally(() => setRecentLoading(false));
  }, [token]);

  const combinedSearch = [globalQuery.trim(), localSearch.trim()].filter(Boolean).join(" ");

  const publicContents = contents.filter(c =>
    canSeeVisibility(c.visibility || "PUBLIC", user, isEmployeeOrAbove, isAdmin, isSuperAdmin)
  );
  const gatedContents = !user
    ? contents.filter(c => !canSeeVisibility(c.visibility || "PUBLIC", user, isEmployeeOrAbove, isAdmin, isSuperAdmin))
    : [];

  const enrichedContents = useMemo(() => publicContents.map(c => ({
    ...c, ...(contentOverrides[c.id] || {}),
  })), [publicContents, contentOverrides]);

  const filtered = useMemo(() => {
    let items = enrichedContents;
    if (activeType)         items = items.filter(c => c.contentType === activeType);
    if (activeTags.length > 0) {
      items = items.filter(c => {
        const contentTagIds = (c.tags || []).map(getTagId).filter(Boolean);
        return activeTags.every(id => contentTagIds.includes(id));
      });
    }
    if (combinedSearch) {
      const q = combinedSearch.toLowerCase();
      items = items.filter(c => {
        const tagNames = (c.tags || []).map(t => getTagName(t).toLowerCase()).join(" ");
        return (
          c.title?.toLowerCase().includes(q) ||
          c.description?.toLowerCase().includes(q) ||
          c.credits?.toLowerCase().includes(q) ||
          c.service?.name?.toLowerCase().includes(q) ||
          c.product?.name?.toLowerCase().includes(q) ||
          tagNames.includes(q)
        );
      });
    }
    const [sortField, sortDir] = sortBy.split("_");
    return [...items].sort((a, b) => {
      const aVal = a[sortField] ?? 0;
      const bVal = b[sortField] ?? 0;
      if (typeof aVal === "string") return sortDir === "asc" ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
      return sortDir === "asc" ? aVal - bVal : bVal - aVal;
    });
  }, [enrichedContents, activeType, activeTags, combinedSearch, sortBy]);

  useEffect(() => {
    if (dataLoading) return;
    trackSearch(combinedSearch, { contentType: activeType, tagIds: activeTags }, filtered.length);
  }, [combinedSearch, activeType, activeTags, filtered.length, dataLoading]);

  const handleLike = useCallback(async (item) => {
    if (!token) return;
    const id = item.id;
    const wasLiked = !!interactions[id]?.liked;
    const baseLikeCount = item.likeCount || 0;

    setInteractions(prev => ({ ...prev, [id]: { ...prev[id], liked: !wasLiked } }));
    setContentOverrides(prev => ({ ...prev, [id]: { ...prev[id], likeCount: baseLikeCount + (wasLiked ? -1 : 1) } }));
    setBusy(id, "liking", true);
    try {
      const d = await apiFetch(`/api/engagement/${id}/like`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      setInteractions(prev => ({ ...prev, [id]: { ...prev[id], liked: d.liked } }));
      setContentOverrides(prev => ({ ...prev, [id]: { ...prev[id], likeCount: d.likeCount } }));
    } catch {
      setInteractions(prev => ({ ...prev, [id]: { ...prev[id], liked: wasLiked } }));
      setContentOverrides(prev => ({ ...prev, [id]: { ...prev[id], likeCount: baseLikeCount } }));
      showToast("Couldn't update your like. Try again.", "error");
    } finally {
      setBusy(id, "liking", false);
    }
  }, [token, interactions, setBusy, showToast]);

  const handleFavorite = useCallback(async (item) => {
    if (!token) return;
    const id = item.id;
    const wasFav = !!interactions[id]?.favorited;

    setInteractions(prev => ({ ...prev, [id]: { ...prev[id], favorited: !wasFav } }));
    setFavorites(prev => wasFav ? prev.filter(f => f.id !== id) : (prev.some(f => f.id === id) ? prev : [item, ...prev]));
    setBusy(id, "favoriting", true);
    try {
      const d = await apiFetch(`/api/engagement/${id}/favorite`, { method: "POST", headers: { Authorization: `Bearer ${token}` } });
      setInteractions(prev => ({ ...prev, [id]: { ...prev[id], favorited: d.favorited } }));
      setFavorites(prev => d.favorited
        ? (prev.some(f => f.id === id) ? prev : [item, ...prev])
        : prev.filter(f => f.id !== id));
      showToast(d.favorited ? "Added to favorites" : "Removed from favorites");
    } catch {
      setInteractions(prev => ({ ...prev, [id]: { ...prev[id], favorited: wasFav } }));
      setFavorites(prev => wasFav ? (prev.some(f => f.id === id) ? prev : [item, ...prev]) : prev.filter(f => f.id !== id));
      showToast("Couldn't update favorites. Try again.", "error");
    } finally {
      setBusy(id, "favoriting", false);
    }
  }, [token, interactions, setBusy, showToast]);

  const handleRate = useCallback(async (item, rating) => {
    if (!token) return;
    const id = item.id;
    const prevRating  = interactions[id]?.rating || 0;
    const baseSum     = item.ratingSum ?? 0;
    const baseCount   = item.ratingCount ?? 0;
    const optimisticSum   = baseSum - prevRating + rating;
    const optimisticCount = prevRating ? baseCount : baseCount + 1;
    const optimisticAvg   = optimisticCount > 0 ? optimisticSum / optimisticCount : null;

    setInteractions(prev => ({ ...prev, [id]: { ...prev[id], rating } }));
    setContentOverrides(prev => ({ ...prev, [id]: { ...prev[id], ratingSum: optimisticSum, ratingCount: optimisticCount, avgRating: optimisticAvg } }));
    setBusy(id, "rating", true);
    try {
      const d = await apiFetch(`/api/engagement/${id}/rate`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
        body: JSON.stringify({ rating }),
      });
      setContentOverrides(prev => ({ ...prev, [id]: { ...prev[id], ratingCount: d.ratingCount, avgRating: d.avgRating } }));
    } catch {
      setInteractions(prev => ({ ...prev, [id]: { ...prev[id], rating: prevRating } }));
      setContentOverrides(prev => ({ ...prev, [id]: { ...prev[id], ratingSum: baseSum, ratingCount: baseCount, avgRating: baseCount > 0 ? baseSum / baseCount : null } }));
      showToast("Couldn't submit your rating. Try again.", "error");
    } finally {
      setBusy(id, "rating", false);
    }
  }, [token, interactions, setBusy, showToast]);

  const handleView = useCallback((item) => {
    const id = item.id;
    setContentOverrides(prev => ({ ...prev, [id]: { ...prev[id], viewCount: (item.viewCount || 0) + 1 } }));

    if (token) {
      setRecentlyViewed(prev => [
        { id, title: item.title, contentType: item.contentType, thumbnailUrl: item.thumbnailUrl, fileUrl: item.fileUrl, externalUrl: item.externalUrl, viewedAt: new Date().toISOString() },
        ...prev.filter(p => p.id !== id),
      ].slice(0, 8));
      apiFetch(`/api/engagement/${id}/view`, { method: "POST", headers: { Authorization: `Bearer ${token}` } }).catch(() => {});
    } else {
      apiFetch(`/api/gallery/${id}/view`, { method: "POST" }).catch(() => {});
    }
  }, [token]);

  const clearRecentlyViewed = useCallback(async () => {
    setRecentlyViewed([]);
    try {
      await apiFetch("/api/engagement/history", { method: "DELETE", headers: { Authorization: `Bearer ${token}` } });
      showToast("Recently viewed cleared");
    } catch {
      showToast("Couldn't clear history. Try again.", "error");
    }
  }, [token, showToast]);

  const removeRecentItem = useCallback(async (id) => {
    setRecentlyViewed(prev => prev.filter(i => i.id !== id));
    try {
      await apiFetch(`/api/engagement/history/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
    } catch {
      showToast("Couldn't remove item. Try again.", "error");
    }
  }, [token, showToast]);

  const openRecentItem = useCallback((item) => {
    if (item.externalUrl) {
      window.open(item.externalUrl, "_blank", "noopener,noreferrer");
      return;
    }
    const fileSrc = assetUrl(item.fileUrl);
    if (fileSrc) {
      window.open(fileSrc, "_blank", "noopener,noreferrer");
    }
  }, []);

  const handleDataCleared = useCallback((key) => {
    if (key === "history")      setRecentlyViewed([]);
    if (key === "interactions") { setInteractions({}); setFavorites([]); }
    if (key === "forget")       { setInteractions({}); setFavorites([]); setRecentlyViewed([]); }
  }, []);

  const presentTypes = [...new Set(publicContents.map(c => c.contentType))];
  const hasFilters   = activeType || activeTags.length > 0 || localSearch || globalQuery;

  const toggleTag = useCallback((tagId) => {
    setActiveTags(prev => prev.includes(tagId) ? prev.filter(id => id !== tagId) : [...prev, tagId]);
  }, []);

  function clearAll() { setActiveType(null); setActiveTags([]); setLocalSearch(""); }

  return (
    <>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Bricolage+Grotesque:opsz,wght@12..96,700;12..96,800&family=DM+Sans:wght@400;500;600;700&display=swap');

        * { box-sizing: border-box; }

        .gp-page { padding: clamp(28px,4vw,56px) clamp(16px,4vw,48px); max-width: 1280px; margin: 0 auto; font-family: 'DM Sans', sans-serif; }

        .gp-hero { margin-bottom: 26px; }
        .gp-eyebrow { display:flex; align-items:center; gap:10px; margin-bottom:6px; }
        .gp-eyebrow-line { width:26px; height:3px; background:${PRIMARY}; border-radius:2px; }
        .gp-eyebrow-tag { font-size:10px; font-weight:700; color:${PRIMARY}; text-transform:uppercase; letter-spacing:0.12em; }
        .gp-title { font-family:'Bricolage Grotesque',sans-serif; font-size:clamp(26px,4vw,40px); font-weight:800; color:#0f172a; letter-spacing:-0.02em; margin-bottom:5px; }
        .gp-sub { font-size:13.5px; color:#6b7280; }
        .gp-hero-actions { display:flex; gap:8px; flex-shrink:0; }
        .gp-action-btn { display:flex; align-items:center; gap:6px; padding:8px 14px; border-radius:10px; border:1.5px solid #e5e7eb; background:#fff; color:#6b7280; font-size:12px; font-weight:600; cursor:pointer; font-family:inherit; transition:all 0.15s; position:relative; }
        .gp-action-btn.gp-fav-action:hover { border-color:#f59e0b; color:#f59e0b; }
        .gp-action-btn.gp-priv-action:hover { border-color:${PRIMARY}; color:${PRIMARY}; }
        .gp-action-badge { min-width:17px; height:17px; padding:0 4px; border-radius:100px; background:${PRIMARY}; color:#fff; font-size:10px; font-weight:700; display:inline-flex; align-items:center; justify-content:center; }

        .gp-recent { background:#fff; border:1px solid #e5e7eb; border-radius:16px; padding:16px 18px; margin-bottom:18px; }
        .gp-recent-hdr { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; }
        .gp-recent-title { font-weight:700; font-size:13px; color:#111827; display:flex; align-items:center; gap:6px; }
        .gp-recent-clear { font-size:11px; color:#dc2626; background:#fee2e2; border:none; border-radius:6px; padding:4px 10px; cursor:pointer; display:flex; align-items:center; gap:4px; font-family:inherit; transition:background 0.15s; }
        .gp-recent-clear:hover { background:#fecaca; }
        .gp-recent-empty-state { display:flex; flex-direction:column; align-items:center; gap:8px; text-align:center; padding:20px 0; color:#9ca3af; }
        .gp-recent-empty-state p { margin:0; font-size:12px; }
        .gp-recent-strip { display:flex; gap:10px; overflow-x:auto; padding-bottom:4px; }
        .gp-recent-card { flex-shrink:0; width:112px; border-radius:11px; border:1px solid #e5e7eb; overflow:hidden; cursor:pointer; transition:box-shadow 0.18s, transform 0.18s; }
        .gp-recent-card:hover { box-shadow:0 8px 20px rgba(15,23,42,0.10); transform:translateY(-2px); }
        .gp-recent-thumb { height:64px; position:relative; display:flex; align-items:center; justify-content:center; overflow:hidden; }
        .gp-recent-thumb img { width:100%; height:100%; object-fit:cover; }
        .gp-recent-remove { position:absolute; top:4px; right:4px; width:20px; height:20px; border-radius:50%; background:rgba(0,0,0,0.55); border:none; color:#fff; font-size:9px; display:flex; align-items:center; justify-content:center; cursor:pointer; opacity:0; backdrop-filter:blur(3px); transition:opacity 0.15s, background 0.15s, transform 0.15s; }
        .gp-recent-card:hover .gp-recent-remove { opacity:1; }
        .gp-recent-remove:hover { background:rgba(220,38,38,0.85); transform:scale(1.1); }
        .gp-recent-meta { padding:6px 8px; }
        .gp-recent-name { font-size:10px; font-weight:600; color:#111827; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .gp-recent-date { font-size:9px; color:#9ca3af; margin-top:2px; }
        .gp-recent-skel { flex-shrink:0; width:112px; height:90px; border-radius:11px; }

        .gp-controls { background: #fafafe; border: 1px solid #ece8ff; border-radius: 16px; padding: 16px 18px; margin-bottom: 16px; }
        .gp-top-row { display:flex; gap:10px; flex-wrap:wrap; align-items:center; margin-bottom:14px; }
        .gp-search-wrap { flex: 1; min-width: 220px; display: flex; align-items: center; background: #fff; border: 2px solid #e2e8f0; border-radius: 11px; padding: 0 12px; height: 42px; transition: all 0.2s; }
        .gp-search-wrap:focus-within { border-color: ${PRIMARY}; box-shadow: 0 0 0 3px rgba(21,0,252,0.09); }
        .gp-search-ico { color: #9ca3af; font-size: 13px; transition: color 0.2s; }
        .gp-search-wrap:focus-within .gp-search-ico { color: ${PRIMARY}; }
        .gp-search-input { flex:1; border:none; background:transparent; outline:none; font-size:13px; color:#0f172a; padding:0 8px; font-family:'DM Sans',sans-serif; }
        .gp-search-input::placeholder { color:#b0b8c8; }
        .gp-search-clr { background:none; border:none; cursor:pointer; color:#9ca3af; font-size:12px; display:flex; align-items:center; padding:2px; transition:color 0.15s; }
        .gp-search-clr:hover { color:#ef4444; }
        .gp-sort { padding: 0 12px; height: 42px; border: 1.5px solid #e2e8f0; border-radius: 10px; font-size: 12.5px; color: #374151; background: #fff; outline: none; font-family: 'DM Sans', sans-serif; cursor: pointer; flex-shrink: 0; }
        .gp-sort:focus { border-color: ${PRIMARY}; }
        .gp-type-chips { display:flex; gap:5px; flex-wrap:wrap; }
        .gp-type-chip { padding: 7px 13px; border-radius: 9px; cursor: pointer; font-size: 12px; font-weight: 500; display: inline-flex; align-items: center; gap: 5px; font-family: 'DM Sans', sans-serif; transition: all 0.15s; border: 1.5px solid #e2e8f0; background: #fff; color: #6b7280; }
        .gp-type-chip:hover { border-color: #a5b4fc; color: ${PRIMARY}; background: #eef2ff; }
        .gp-type-chip.gp-type-active { font-weight: 700; }
        .gp-tag-section { border-top: 1px solid #ece8ff; padding-top: 12px; }
        .gp-tag-hdr { display:flex; align-items:center; justify-content:space-between; margin-bottom:10px; gap:10px; }
        .gp-tag-label { font-size:11px; font-weight:700; color:#475569; text-transform:uppercase; letter-spacing:0.07em; display:flex; align-items:center; gap:6px; }
        .gp-tag-toggle { font-size:11px; color:#9ca3af; background:none; border:none; cursor:pointer; font-family:'DM Sans',sans-serif; display:inline-flex; align-items:center; gap:3px; }
        .gp-tag-toggle:hover { color:${PRIMARY}; }
        .gp-tag-chip { padding: 4px 12px; border-radius: 100px; border: 1.5px solid #e2e8f0; background: #fff; color: #475569; font-size: 12px; font-weight: 500; cursor: pointer; transition: all 0.15s; font-family: 'DM Sans', sans-serif; display: inline-flex; align-items: center; gap: 3px; }
        .gp-tag-chip:hover { border-color:#a5b4fc; }
        .gp-tag-chip.active { border-color:${PRIMARY}; background:${PRIMARY}; color:#fff; font-weight:700; }
        .gp-tag-count { font-size: 9px; font-weight: 600; line-height: 1.6; padding: 0 4px; border-radius: 3px; }
        .gp-tag-more-btn { padding: 4px 11px; border-radius: 100px; border: 1.5px dashed #cbd5e1; background: transparent; color: #64748b; font-size: 12px; font-weight: 500; cursor: pointer; display: inline-flex; align-items: center; gap: 4px; font-family: 'DM Sans', sans-serif; }

        .gp-pill { display:inline-flex; align-items:center; gap:5px; padding:3px 10px; border-radius:100px; font-size:11px; font-weight:600; border:1px solid; }
        .gp-pill-x { background:none; border:none; cursor:pointer; padding:0; font-size:10px; line-height:1; display:flex; align-items:center; margin-left:1px; }
        .gp-clear-all-btn { padding: 3px 10px; border-radius: 100px; border: 1px solid #fecaca; background: transparent; color: #dc2626; font-size: 11px; font-weight: 600; cursor: pointer; display: inline-flex; align-items: center; gap: 3px; font-family: 'DM Sans', sans-serif; }

        .gp-results-row { display:flex; align-items:center; justify-content:space-between; flex-wrap:wrap; gap:8px; margin-bottom:16px; }
        .gp-results-count { font-size:12.5px; color:#6b7280; font-weight:500; }
        .gp-clear-btn { font-size:11.5px; color:#9ca3af; background:none; border:none; cursor:pointer; display:inline-flex; align-items:center; gap:3px; font-family:'DM Sans',sans-serif; }
        .gp-clear-btn:hover { color:#ef4444; }

        .gp-grid { display:grid; grid-template-columns:repeat(auto-fill,minmax(min(100%,270px),1fr)); gap:20px; }
        .gp-card { background: #fff; border: 1px solid #e8edf5; border-radius: 20px; overflow: hidden; display: flex; flex-direction: column; transition: transform 0.22s cubic-bezier(0.4,0,0.2,1), box-shadow 0.22s, border-color 0.22s; animation: gp-card-in 0.45s cubic-bezier(.16,1,.3,1) both; will-change: transform; }
        .gp-card:hover { transform: translateY(-5px); border-color: #c7d2fe; box-shadow: 0 18px 44px rgba(21,0,252,0.12); }
        .gp-thumb { height: 176px; position: relative; overflow: hidden; display: flex; align-items: center; justify-content: center; flex-shrink: 0; }
        .gp-thumb img { width:100%; height:100%; object-fit:cover; transition:transform 0.4s; }
        .gp-card:hover .gp-thumb img { transform:scale(1.05); }
        .gp-thumb-placeholder { font-size: 52px; opacity: 0.6; }
        .gp-badge { position: absolute; top: 10px; left: 10px; font-size: 10px; font-weight: 700; padding: 3px 9px; border-radius: 100px; backdrop-filter: blur(4px); }
        .gp-fav-btn, .gp-like { width: 30px; height: 30px; border-radius: 50%; background: rgba(255,255,255,0.92); border: none; cursor: pointer; display: flex; align-items: center; justify-content: center; font-size: 13px; color: #cbd5e1; transition: transform 0.18s cubic-bezier(.34,1.56,.64,1), color 0.18s; backdrop-filter: blur(4px); box-shadow: 0 2px 8px rgba(0,0,0,0.12); }
        .gp-fav-btn { position: absolute; top: 10px; right: 10px; }
        .gp-fav-btn:not(:disabled):hover { transform: scale(1.15); color: #f59e0b; }
        .gp-fav-btn.active { color: #f59e0b; transform: scale(1.05); }
        .gp-fav-btn:disabled, .gp-like:disabled { cursor: default; opacity: 0.85; }
        .gp-like-overlay { position: absolute; bottom: 10px; right: 10px; }
        .gp-like:not(:disabled):hover { transform: scale(1.15); color: #ef4444; }
        .gp-like.liked { color: #ef4444; transform: scale(1.05); }
        .gp-body { padding: 14px 16px; flex: 1; display: flex; flex-direction: column; }
        .gp-breadcrumb { display:flex; align-items:center; gap:3px; flex-wrap:wrap; margin-bottom:5px; }
        .gp-breadcrumb-chip { display:inline-flex; align-items:center; gap:2px; background:#f1f5f9; padding:1px 7px; border-radius:5px; font-size:9.5px; font-weight:600; color:#475569; }
        .gp-card-title { font-size:14.5px; font-weight:700; color:#0f172a; margin-bottom:5px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap; }
        .gp-desc { font-size:12px; color:#6b7280; overflow:hidden; display:-webkit-box; -webkit-line-clamp:2; -webkit-box-orient:vertical; line-height:1.55; margin-bottom:7px; }
        .gp-credits { font-size:10.5px; color:#9ca3af; display:flex; align-items:center; gap:4px; margin-bottom:7px; }
        .gp-star-row { display:flex; gap:2px; align-items:center; }
        .gp-star-btn { background: none; border: none; padding: 0; line-height: 1; transition: color 0.12s, transform 0.12s; }
        .gp-star-btn:not(:disabled):hover { transform: scale(1.18); }
        .gp-rating-row { display:flex; align-items:center; gap:8px; margin-bottom:8px; }
        .gp-rating-avg { font-size:10px; color:#6b7280; font-weight:600; }
        .gp-card-tags { display:flex; flex-wrap:wrap; gap:4px; margin-bottom:8px; margin-top:auto; }
        .gp-card-tag { padding:2px 8px; border-radius:100px; font-size:11px; font-weight:600; color:#475569; background:#f1f5f9; cursor:pointer; transition:all 0.12s; border:1px solid transparent; }
        .gp-card-tag:hover { background:#eff6ff; color:${PRIMARY}; border-color:#bfdbfe; }
        .gp-card-tag.active { background:#eff6ff; color:${PRIMARY}; border-color:${PRIMARY}; }
        .gp-tag-more { font-size: 11px; color: #9ca3af; padding: 2px 6px; }
        .gp-card-footer { display:flex; align-items:center; justify-content:space-between; padding:10px 16px 14px; border-top:1px solid #f1f5f9; margin-top:auto; }
        .gp-view-link { display:inline-flex; align-items:center; gap:5px; font-size:12.5px; font-weight:600; color:${PRIMARY}; background:#eef2ff; border:none; border-radius:8px; padding:5px 12px; cursor:pointer; text-decoration:none; transition:all 0.15s; font-family:'DM Sans',sans-serif; }
        .gp-view-link:hover { background:${PRIMARY}; color:#fff; }
        .gp-view-count { font-size:11px; color:#9ca3af; display:flex; align-items:center; gap:3px; }
        .gp-empty { text-align:center; padding:56px 24px; color:#9ca3af; }

        .gp-skel { background: linear-gradient(90deg, #f1f5f9 25%, #e7ecf3 37%, #f1f5f9 63%); background-size: 400% 100%; animation: gp-shimmer 1.4s ease infinite; border-radius: 6px; }
        .gp-skel-card { pointer-events: none; animation: none; }
        .gp-skel-thumb { height: 176px; border-radius: 0; }

        .gp-overlay { position: fixed; inset: 0; background: rgba(15,23,42,0.5); z-index: 2000; display: flex; align-items: center; justify-content: center; padding: 20px; animation: gp-fade-in 0.18s ease; }
        .gp-overlay-right { justify-content: flex-end; padding: 0; }
        .gp-modal { background: #fff; border-radius: 20px; width: 100%; max-width: 480px; max-height: calc(100vh - 40px); overflow-y: auto; box-shadow: 0 24px 64px rgba(0,0,0,0.25); animation: gp-modal-in 0.22s cubic-bezier(.16,1,.3,1); }
        .gp-modal-hdr { padding: 18px 24px; border-bottom: 1px solid #f3f4f6; display: flex; align-items: center; justify-content: space-between; position: sticky; top: 0; background: #fff; }
        .gp-modal-title { font-weight: 700; font-size: 15px; color: #111827; display: flex; align-items: center; gap: 8px; }
        .gp-icon-close { background: none; border: none; cursor: pointer; font-size: 20px; color: #9ca3af; border-radius: 8px; padding: 4px; transition: background 0.15s, color 0.15s; }
        .gp-icon-close:hover { background: #f3f4f6; color: #374151; }
        .gp-done-banner { display: flex; align-items: center; gap: 8px; background: #f0fdf4; border: 1px solid #bbf7d0; border-radius: 10px; padding: 10px 14px; margin-bottom: 16px; font-size: 13px; font-weight: 600; color: #15803d; }
        .gp-priv-row { border: 1px solid #f3f4f6; border-radius: 12px; padding: 14px 16px; margin-bottom: 10px; }
        .gp-priv-ico { width: 34px; height: 34px; border-radius: 8px; display: flex; align-items: center; justify-content: center; font-size: 14px; flex-shrink: 0; }
        .gp-priv-confirm { padding: 5px 12px; border-radius: 7px; border: none; color: #fff; font-size: 11px; font-weight: 700; cursor: pointer; }
        .gp-priv-cancel { padding: 5px 10px; border-radius: 7px; border: 1px solid #e5e7eb; background: #fff; font-size: 11px; cursor: pointer; color: #6b7280; }
        .gp-priv-trigger { padding: 5px 12px; border-radius: 7px; border: 1px solid; font-size: 11px; font-weight: 600; cursor: pointer; }
        .gp-drawer { width: 100%; max-width: 400px; background: #fff; height: 100%; box-shadow: -8px 0 40px rgba(0,0,0,0.18); display: flex; flex-direction: column; animation: gp-slide-in-right 0.25s cubic-bezier(.16,1,.3,1); }
        .gp-drawer-hdr { padding: 16px 20px; border-bottom: 1px solid #f3f4f6; display: flex; align-items: center; justify-content: space-between; flex-shrink: 0; }
        .gp-drawer-count { font-size: 11px; background: ${PRIMARY}; color: #fff; padding: 2px 8px; border-radius: 100px; margin-left: 8px; }
        .gp-drawer-body { flex: 1; overflow-y: auto; padding: 16px 20px; }
        .gp-drawer-empty { text-align: center; padding: 40px 20px; color: #9ca3af; }
        .gp-fav-row { display: flex; gap: 12px; align-items: flex-start; padding: 12px 0; border-bottom: 1px solid #f9fafb; }
        .gp-fav-thumb { width: 56px; height: 48px; flex-shrink: 0; border-radius: 8px; overflow: hidden; display: flex; align-items: center; justify-content: center; }
        .gp-fav-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .gp-fav-info { flex: 1; min-width: 0; }
        .gp-fav-name { font-size: 13px; font-weight: 700; color: #111827; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .gp-fav-desc { font-size: 11px; color: #6b7280; margin-top: 2px; overflow: hidden; display: -webkit-box; -webkit-line-clamp: 2; -webkit-box-orient: vertical; }
        .gp-fav-link { font-size: 11px; color: ${PRIMARY}; font-weight: 600; margin-top: 4px; display: inline-block; }
        .gp-fav-remove { background: none; border: none; cursor: pointer; color: #f59e0b; font-size: 14px; padding: 4px; flex-shrink: 0; border-radius: 6px; transition: background 0.15s; }
        .gp-fav-remove:hover { background: #fef3c7; }

        /* Toast */
        .gp-toast { position: fixed; bottom: 24px; right: 24px; z-index: 3000; display: flex; align-items: center; gap: 10px; padding: 12px 18px; border: 1px solid; border-radius: 12px; font-size: 13px; font-weight: 600; box-shadow: 0 10px 30px rgba(0,0,0,0.14); animation: gp-toast-in 0.25s ease; max-width: calc(100vw - 32px); }
        .gp-toast-ico { width: 20px; height: 20px; border-radius: 50%; display: flex; align-items: center; justify-content: center; font-size: 10px; flex-shrink: 0; }

        .gp-spin { animation: spin 0.9s linear infinite; }
        @keyframes spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
        @keyframes gp-shimmer { 0%{background-position:100% 50%;} 100%{background-position:0 50%;} }
        @keyframes gp-card-in { from{opacity:0; transform:translateY(10px);} to{opacity:1; transform:translateY(0);} }
        @keyframes gp-fade-in { from{opacity:0;} to{opacity:1;} }
        @keyframes gp-modal-in { from{opacity:0; transform:scale(0.96) translateY(6px);} to{opacity:1; transform:scale(1) translateY(0);} }
        @keyframes gp-slide-in-right { from{transform:translateX(100%);} to{transform:translateX(0);} }
        @keyframes gp-toast-in { from{opacity:0; transform:translateY(8px);} to{opacity:1; transform:translateY(0);} }

        button:focus-visible, input:focus-visible, select:focus-visible, a:focus-visible {
          outline: 2px solid ${PRIMARY}; outline-offset: 2px; border-radius: 4px;
        }

        @media (prefers-reduced-motion: reduce) {
          .gp-card, .gp-toast, .gp-modal, .gp-drawer, .gp-overlay { animation: none !important; }
          .gp-card:hover, .gp-card:hover .gp-thumb img, .gp-fav-btn, .gp-like, .gp-star-btn { transition: none !important; transform: none !important; }
        }

        @media(max-width:640px) {
          .gp-page{padding:24px 14px;} .gp-grid{grid-template-columns:1fr;} .gp-controls{padding:12px 14px;}
          .gp-top-row{flex-direction:column;} .gp-search-wrap{min-width:100%;}
          .gp-hero-actions { width: 100%; }
          .gp-hero-actions .gp-action-btn { flex: 1; justify-content: center; }
        }
        @media(min-width:641px) and (max-width:900px) { .gp-grid{grid-template-columns:1fr 1fr;} }
      `}</style>

      <Toast toast={toast} onClose={() => setToast(null)} />

      {showPrivacy && (
        <PrivacyPanel
          token={token}
          onClose={() => setShowPrivacy(false)}
          onLogout={logout}
          onCleared={handleDataCleared}
        />
      )}
      {showFavorites && (
        <FavoritesPanel
          items={favorites}
          loading={favoritesLoading}
          onClose={() => setShowFavorites(false)}
          onToggleFavorite={handleFavorite}
        />
      )}

      <div className="gp-page">
        <div className="gp-hero">
          <div className="gp-eyebrow">
            <div className="gp-eyebrow-line" />
            <div className="gp-eyebrow-tag">Portfolio</div>
          </div>
          <div style={{ display: "flex", alignItems: "flex-start", justifyContent: "space-between", flexWrap: "wrap", gap: 12 }}>
            <div>
              <h1 className="gp-title">Gallery</h1>
              <p className="gp-sub">Browse our work across all services.{!user && " Sign in to unlock members-only content."}</p>
            </div>
            {user && (
              <div className="gp-hero-actions">
                <button onClick={() => setShowFavorites(true)} className="gp-action-btn gp-fav-action">
                  <FaBookmark style={{ fontSize: 11 }} /> Favorites
                  {favorites.length > 0 && <span className="gp-action-badge">{favorites.length}</span>}
                </button>
                <button onClick={() => setShowPrivacy(true)} className="gp-action-btn gp-priv-action">
                  <FaShieldAlt style={{ fontSize: 11 }} /> Privacy
                </button>
              </div>
            )}
          </div>
        </div>

        {user && (
          <RecentlyViewedSection
            items={recentlyViewed}
            loading={recentLoading}
            token={token}
            onClear={clearRecentlyViewed}
            onRemove={removeRecentItem}
            onOpen={openRecentItem}
          />
        )}

        <div className="gp-controls">
          <div className="gp-top-row">
            <div className="gp-search-wrap">
              <FaSearch className="gp-search-ico" />
              <input type="text" className="gp-search-input" placeholder="Search by title, tag, contributor…" value={localSearch} onChange={e => setLocalSearch(e.target.value)} />
              {localSearch && <button className="gp-search-clr" onClick={() => setLocalSearch("")}><FaTimes /></button>}
            </div>
            <select className="gp-sort" value={sortBy} onChange={e => setSortBy(e.target.value)}>
              <option value="createdAt_desc">Newest first</option>
              <option value="createdAt_asc">Oldest first</option>
              <option value="viewCount_desc">Most viewed</option>
              <option value="likeCount_desc">Most liked</option>
              <option value="sortOrder_asc">Sort order</option>
            </select>
            {presentTypes.length > 1 && (
              <div className="gp-type-chips">
                {presentTypes.map(t => {
                  const meta = CT_META[t]; if (!meta) return null;
                  const isActive = activeType === t;
                  return (
                    <button key={t} className={`gp-type-chip${isActive ? " gp-type-active" : ""}`}
                      style={isActive ? { borderColor: meta.color, background: meta.bg, color: meta.color } : {}}
                      onClick={() => setActiveType(isActive ? null : t)}>
                      <meta.Icon style={{ fontSize: 10 }} /> {meta.label}
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {(allTags.length > 0 || tagsLoading) && (
            <div className="gp-tag-section">
              <div className="gp-tag-hdr">
                <span className="gp-tag-label">
                  <FaFireAlt style={{ color: "#f97316", fontSize: 11 }} />
                  Tags
                  {allTags.length > 0 && <span style={{ fontSize: 9.5, fontWeight: 500, color: "#9ca3af", textTransform: "none", letterSpacing: 0 }}>({allTags.length})</span>}
                  {activeTags.length > 0 && <span style={{ fontSize: 10, background: "#eff6ff", color: PRIMARY, padding: "1px 7px", borderRadius: 100, fontWeight: 600, textTransform: "none", letterSpacing: 0 }}>{activeTags.length} selected</span>}
                </span>
                <div style={{ display: "flex", gap: 8, alignItems: "center" }}>
                  {activeTags.length > 0 && (
                    <button onClick={() => setActiveTags([])} style={{ fontSize: 11, color: "#dc2626", background: "none", border: "none", cursor: "pointer", fontFamily: "'DM Sans',sans-serif", display: "flex", alignItems: "center", gap: 3 }}>
                      <FaTimes style={{ fontSize: 9 }} /> Clear
                    </button>
                  )}
                  <button onClick={() => setShowTags(v => !v)} className="gp-tag-toggle">
                    {showTags ? <><FaChevronUp style={{ fontSize: 9 }} /> Hide</> : <><FaChevronDown style={{ fontSize: 9 }} /> Show</>}
                  </button>
                </div>
              </div>
              {showTags && <TagCloud tags={allTags} activeTags={activeTags} onToggle={toggleTag} maxVisible={24} loading={tagsLoading} />}
            </div>
          )}
        </div>

        <ActiveFilters
          activeType={activeType} activeTags={activeTags} localSearch={localSearch} allTags={allTags}
          onClearType={() => setActiveType(null)} onClearTag={id => setActiveTags(prev => prev.filter(t => t !== id))}
          onClearSearch={() => setLocalSearch("")} onClearAll={clearAll}
        />

        {!dataLoading && (
          <div className="gp-results-row">
            <span className="gp-results-count">
              {filtered.length === publicContents.length
                ? `${filtered.length} item${filtered.length !== 1 ? "s" : ""}`
                : `${filtered.length} of ${publicContents.length} items`}
              {combinedSearch && <span style={{ color: PRIMARY, fontWeight: 600 }}> for "{combinedSearch}"</span>}
            </span>
            {hasFilters && <button className="gp-clear-btn" onClick={clearAll}><FaTimes style={{ fontSize: 9 }} /> Clear filters</button>}
          </div>
        )}

        {dataLoading ? (
          <div className="gp-grid">
            {Array.from({ length: 8 }, (_, i) => <SkeletonCard key={i} />)}
          </div>
        ) : filtered.length === 0 && gatedContents.length === 0 ? (
          <div className="gp-empty">
            <FaSearch style={{ fontSize: 36, color: "#c7d2fe", display: "block", margin: "0 auto 14px" }} />
            <p style={{ fontWeight: 700, color: "#374151", fontSize: 15, marginBottom: 6 }}>
              {hasFilters ? "No items match your filters." : "No gallery content yet."}
            </p>
            {hasFilters && (
              <>
                <p style={{ fontSize: 13, marginBottom: 16 }}>Try removing some filters.</p>
                <button onClick={clearAll} style={{ padding: "9px 20px", background: PRIMARY, color: "#fff", border: "none", borderRadius: 9, fontSize: 13, fontWeight: 600, cursor: "pointer" }}>
                  Clear all filters
                </button>
              </>
            )}
          </div>
        ) : (
          <div className="gp-grid">
            {filtered.map((item, idx) => (
              <GalleryCard
                key={item.id} item={item} activeTags={activeTags}
                myInteraction={interactions[item.id] || null}
                busy={busyMap[item.id] || {}}
                token={token}
                onToggleTag={toggleTag}
                onLike={handleLike}
                onFavorite={handleFavorite}
                onRate={handleRate}
                onView={handleView}
                animationDelay={Math.min(idx, 12) * 30}
              />
            ))}
          </div>
        )}

        {!user && gatedContents.length > 0 && (
          <div style={{ marginTop: 40 }}>
            <RestrictedContent requiredRole="MEMBERS_ONLY" />
            <p style={{ textAlign: "center", marginTop: 10, fontSize: 13, color: "#9ca3af" }}>
              {gatedContents.length} more item{gatedContents.length !== 1 ? "s" : ""} available to members
            </p>
          </div>
        )}
      </div>
    </>
  );
}