
import { useEffect, useRef, useCallback } from "react";
import { API_BASE } from "../utils/api";

const DEBOUNCE_MS = 1500;

export function useSearchAnalytics(token) {
  const timerRef = useRef(null);

  const track = useCallback((query, filters, resultCount) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(async () => {
      const hasQuery   = query && query.trim().length > 0;
      const hasFilters = filters && (
        filters.contentType || filters.serviceId ||
        filters.visibility  || (filters.tagIds && filters.tagIds.length > 0)
      );
      if (!hasQuery && !hasFilters) return;

      try {
        const headers = { "Content-Type": "application/json" };
        if (token) headers["Authorization"] = `Bearer ${token}`;
        await fetch(`${API_BASE}/api/analytics/search`, {
          method: "POST",
          headers,
          body: JSON.stringify({
            query:       query?.trim().toLowerCase() || "",
            filters:     filters || {},
            resultCount: resultCount ?? 0,
            hasResults:  (resultCount ?? 0) > 0,
          }),
        });
      } catch {
      }
    }, DEBOUNCE_MS);
  }, [token]);

  useEffect(() => () => clearTimeout(timerRef.current), []);

  return { track };
}