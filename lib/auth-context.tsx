"use client";

import React, { createContext, useContext, useEffect, useState } from "react";
import { API_BASE_URL } from "@/lib/config";

type AuthContextType = {
  user: any;
  accessToken: string | null;
  isLoading: boolean;
  authReady: boolean;
  login: (email: string, password: string) => Promise<boolean>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextType | null>(null);

export const AuthProvider = ({ children }: { children: React.ReactNode }) => {
  const [user, setUser] = useState<any>(null);
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [authReady, setAuthReady] = useState(false);

  /* ================= FETCH PROFILE ================= */

  const fetchProfile = async (token: string) => {
    const res = await fetch(`${API_BASE_URL}/students/profile`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    });

    const json = await res.json();
    if (json.success) {
      setUser(json.data);
      return true;
    }
    return false;
  };

  /* ================= LOGIN ================= */

  const login = async (email: string, password: string) => {
    setIsLoading(true);

    const res = await fetch(`${API_BASE_URL}/students/login`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email, password }),
    });

    const json = await res.json();
    if (!json.success) {
      setIsLoading(false);
      return false;
    }

    setAccessToken(json.data.accessToken);
    await fetchProfile(json.data.accessToken);

    setIsLoading(false);
    setAuthReady(true);
    return true;
  };

  /* ================= INIT AUTH (PAGE REFRESH FIX) ================= */

  useEffect(() => {
    let isMounted = true;

    const initAuth = async () => {
      try {
        const res = await fetch(`${API_BASE_URL}/students/refresh`, {
          method: "POST",
          credentials: "include",
        });

        if (!res.ok) {
          throw new Error("No session");
        }

        const json = await res.json();

        if (json.success && isMounted) {
          setAccessToken(json.data.accessToken);
          await fetchProfile(json.data.accessToken);
        }
      } catch (err) {
        // ✅ expected when not logged in
        console.log("No existing session");
        if (isMounted) {
          setUser(null);
          setAccessToken(null);
        }

      } finally {
        if (isMounted) {
          setIsLoading(false);
          setAuthReady(true); // 🔥 GUARANTEED
        }
      }
    };

    initAuth();

    return () => {
      isMounted = false;
    };
  }, []);

  /* ================= LOGOUT ================= */

  const logout = async () => {
    try {
      await fetch(`${API_BASE_URL}/students/logout`, {
        method: "POST",
        credentials: "include",
      });
    } catch { }

    setUser(null);
    setAccessToken(null);
    setAuthReady(true);
    window.location.href = "/login";
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        accessToken,
        isLoading,
        authReady,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside AuthProvider");
  return ctx;
};
