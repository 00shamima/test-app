import { useState, useEffect } from "react";
import { useAuth } from "../context/AuthContext";
import { apiFetch } from "../utils/api";

export function usePersonalizedFeed(limit = 20) {
  const { token } = useAuth();
  const [contents, setContents] = useState([]);
  const [personalized, setPersonalized] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);

    const headers = token ? { Authorization: `Bearer ${token}` } : {};

    apiFetch(`/api/gallery/personalized?limit=${limit}`, { headers })
      .then(data => {
        if (cancelled) return;
        setContents(data.contents || []);
        setPersonalized(!!data.personalized);
      })
      .catch(() => {
        if (!cancelled) { setContents([]); setPersonalized(false); }
      })
      .finally(() => { if (!cancelled) setLoading(false); });

    return () => { cancelled = true; };
  }, [token, limit]);

  return { contents, personalized, loading };
}

export default usePersonalizedFeed;