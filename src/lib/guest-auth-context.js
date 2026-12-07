"use client";

// Guest (client) accounts, backed by PHP sessions (/api/auth/*).
import { createContext, useCallback, useContext, useEffect, useState } from "react";
import { api } from "@/lib/api";

const GuestAuthContext = createContext({ user: null, isLoading: true });

export function GuestAuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const { user } = await api("auth/me.php");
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
    const { user } = await api("auth/login.php", { body: { email, password } });
    setUser(user);
    return user;
  };
  const register = async (data) => {
    const { user } = await api("auth/register.php", { body: data });
    setUser(user);
    return user;
  };
  const logout = async () => {
    try {
      await api("auth/logout.php", { method: "POST" });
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
