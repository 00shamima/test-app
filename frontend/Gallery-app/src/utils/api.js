// frontend/Gallery-app/src/api.js

const rawBase = import.meta.env.VITE_API_URL || "http://localhost:5000";

// Remove trailing slash if present
export const API_BASE = rawBase.endsWith("/") ? rawBase.slice(0, -1) : rawBase;

/**
 * Converts a relative file path to a full asset URL
 */
export function assetUrl(filePath) {
  if (!filePath) return null;
  if (filePath.startsWith("http://") || filePath.startsWith("https://")) {
    return filePath;
  }
  return `${API_BASE}${filePath.startsWith("/") ? "" : "/"}${filePath}`;
}

/**
 * Main fetch wrapper for all API calls
 */
export async function apiFetch(url, options = {}) {
  const fullUrl = url.startsWith("http") ? url : `${API_BASE}${url.startsWith("/") ? "" : "/"}${url}`;

  const res = await fetch(fullUrl, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(options.headers || {}),
    },
  });

  const text = await res.text();

  let data = {};
  try {
    data = text ? JSON.parse(text) : {};
  } catch {
    throw new Error(`Server error (${res.status})`);
  }

  if (!res.ok) throw new Error(data.error || `Request failed (${res.status})`);
  return data;
}