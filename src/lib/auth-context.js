"use client";

// Admin session, backed by PHP sessions (/api/admin/*).
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [admin, setAdmin] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const router = useRouter();

  const refresh = useCallback(async () => {
    try {
      const { admin } = await api("admin/me.php");
      setAdmin(admin);
    } catch {
      setAdmin(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email, password) => {
    const { admin } = await api("admin/login.php", { body: { email, password } });
    setAdmin(admin);
    return admin;
  };

  const logout = async () => {
    try {
      await api("admin/logout.php", { method: "POST" });
    } catch {
      /* ignore */
    }
    setAdmin(null);
    router.push("/admin/login/");
  };

  return (
    <AuthContext.Provider value={{ admin, isAuthenticated: !!admin, isLoading, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);
