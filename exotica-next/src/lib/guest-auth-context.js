"use client";

import { createContext, useCallback, useContext, useEffect, useState } from "react";

/**
 * Guest (client) sign-in state for the public website.
 * Separate from the admin AuthProvider in auth-context.js.
 */
const GuestAuthContext = createContext({
  guest: null,
  isLoading: true,
  login: async () => ({ success: false }),
  register: async () => ({ success: false }),
  logout: async () => {},
  refresh: async () => {},
});

async function postJson(url, body) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    credentials: "same-origin",
    body: JSON.stringify(body ?? {}),
  });
  let data = {};
  try {
    data = await res.json();
  } catch {
    /* empty body */
  }
  return { ok: res.ok, status: res.status, data };
}

function errorMessage(status, data) {
  if (data?.error) return data.error;
  if (status >= 500 || status === 0) return "Could not reach the server. Please try again.";
  return "Something went wrong. Please try again.";
}

export function GuestAuthProvider({ children }) {
  const [guest, setGuest] = useState(null);
  const [isLoading, setIsLoading] = useState(true);

  const refresh = useCallback(async () => {
    try {
      const res = await fetch("/api/guest/me", { credentials: "same-origin" });
      if (res.ok) {
        const data = await res.json();
        setGuest(data.user || null);
      } else {
        setGuest(null);
      }
    } catch {
      setGuest(null);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refresh();
  }, [refresh]);

  const login = async (email, password) => {
    try {
      const { ok, status, data } = await postJson("/api/guest/login", { email, password });
      if (!ok) return { success: false, error: errorMessage(status, data) };
      setGuest(data.user);
      return { success: true };
    } catch {
      return { success: false, error: "Could not reach the server. Please try again." };
    }
  };

  const register = async (details) => {
    try {
      const { ok, status, data } = await postJson("/api/guest/register", details);
      if (!ok) return { success: false, error: errorMessage(status, data) };
      setGuest(data.user);
      return { success: true };
    } catch {
      return { success: false, error: "Could not reach the server. Please try again." };
    }
  };

  const logout = async () => {
    try {
      await postJson("/api/guest/logout");
    } catch {
      /* ignore */
    }
    setGuest(null);
  };

  return (
    <GuestAuthContext.Provider value={{ guest, isLoading, login, register, logout, refresh }}>
      {children}
    </GuestAuthContext.Provider>
  );
}

export const useGuestAuth = () => useContext(GuestAuthContext);
