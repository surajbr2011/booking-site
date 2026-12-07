"use client";

// Guest (client) accounts, backed by a signed session cookie (/api/auth/*).
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

const GuestAuthContext = createContext({ user: null, isLoading: true });

export function GuestAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { user } = await api("auth/me");
      setUser(user);
    } catch {
      setUser(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email, password) => {
    const { user } = await api("auth/login", { body: { email, password } });
    setUser(user);
    return user;
  };
  const register = async (data) => {
    const { user } = await api("auth/register", { body: data });
    setUser(user);
    return user;
  };
  const logout = async () => {
    try {
      await api("auth/logout", { method: "POST" });
    } catch {
      /* ignore */
    }
    setUser(null);
  };

  return (
    <GuestAuthContext.Provider value={{ user, isLoading, login, register, logout, refresh }}>
      {children}
    </GuestAuthContext.Provider>
  );
}

export const useGuestAuth = () => useContext(GuestAuthContext);
