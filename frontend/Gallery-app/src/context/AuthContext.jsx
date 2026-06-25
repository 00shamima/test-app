import { createContext, useContext, useState, useEffect, useCallback } from "react";
import { apiFetch } from "../utils/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]     = useState(null);
  const [token, setToken]   = useState(() => localStorage.getItem("gp_token"));
  const [loading, setLoading] = useState(true);

  const fetchMe = useCallback(async (t) => {
    if (!t) { setLoading(false); return; }
    try {
      const data = await apiFetch("/auth/me", {
        headers: { Authorization: `Bearer ${t}` },
      });
      setUser(data.user);
    } catch {
      localStorage.removeItem("gp_token");
      setToken(null);
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchMe(token); }, [token, fetchMe]);

  async function loginWithGoogle(credential) {
    const data = await apiFetch("/auth/google", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ credential }),
    });
    localStorage.setItem("gp_token", data.token);
    setToken(data.token);
    setUser(data.user);
    return data.user;
  }

  async function logout() {
    try {
      const t = localStorage.getItem("gp_token");
      if (t) {
        await fetch(`${(await import("../utils/api")).API_BASE}/auth/logout`, {
          method: "POST",
          headers: { Authorization: `Bearer ${t}` },
        });
      }
    } catch {}
    localStorage.removeItem("gp_token");
    setToken(null);
    setUser(null);
    if (window.google?.accounts?.id) window.google.accounts.id.disableAutoSelect();
  }

  const isRole            = (...roles) => user && roles.includes(user.role);
  const isAdmin           = ()  => isRole("ADMIN", "SUPER_ADMIN");
  const isSuperAdmin      = ()  => isRole("SUPER_ADMIN");
  const isEmployee        = ()  => isRole("EMPLOYEE_USER", "ADMIN", "SUPER_ADMIN");
  const isMember          = ()  => !!user;
  const isEmployeeOrAbove = ()  => isRole("EMPLOYEE_USER", "ADMIN", "SUPER_ADMIN");

  return (
    <AuthContext.Provider value={{
      user, token, loading,
      loginWithGoogle, logout,
      isRole, isAdmin, isSuperAdmin, isEmployee, isMember, isEmployeeOrAbove,
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
};