"use client";

import React, { createContext, useCallback, useContext, useEffect, useState } from "react";
import { ThemeProvider } from "next-themes";
import { Toaster } from "sonner";
import { AppUser } from "@/types";
import { LanguageProvider } from "@/lib/i18n";
import { authClient } from "@/lib/auth-client";
import { clearCachedToken, fetchJwtToken, setCachedToken } from "@/lib/api";

interface AuthContextValue {
  user: AppUser | null;
  loading: boolean;
  refreshUser: (sessionToken?: string) => Promise<void>;
  signOut: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [loading, setLoading] = useState(true);

  const refreshUser = useCallback(async (sessionToken?: string) => {
    try {
      const headers: Record<string, string> = {};
      if (sessionToken) {
        headers["x-session-token"] = sessionToken;
      }

      const res = await fetch(`${API_BASE}/api/jwt`, {
        method: "GET",
        headers,
        credentials: "include",
      });
      if (res.ok) {
        const data = await res.json();
        if (data?.token && data?.user) {
          setCachedToken(data.token);
          setUser(data.user);
          return;
        }
      }

      // Fallback to stored JWT if cross-site cookie is blocked by browser on reload
      const storedToken =
        typeof window !== "undefined" ? localStorage.getItem("krishihaat_jwt") : null;
      if (storedToken) {
        const meRes = await fetch(`${API_BASE}/api/users/me`, {
          headers: { Authorization: `Bearer ${storedToken}` },
        });
        if (meRes.ok) {
          const meJson = await meRes.json();
          if (meJson?.data) {
            setCachedToken(storedToken);
            setUser(meJson.data);
            return;
          }
        }
      }

      clearCachedToken();
      setUser(null);
    } catch {
      setUser(null);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshUser();
  }, [refreshUser]);

  const signOut = useCallback(async () => {
    try {
      await authClient.signOut();
    } finally {
      clearCachedToken();
      setUser(null);
    }
  }, []);

  useEffect(() => {
    if (user) {
      fetchJwtToken();
    }
  }, [user]);

  return (
    <AuthContext.Provider value={{ user, loading, refreshUser, signOut }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth must be used within AppProviders");
  }
  return ctx;
}

export function AppProviders({ children }: { children: React.ReactNode }) {
  return (
    <ThemeProvider attribute="class" defaultTheme="light" enableSystem={false}>
      <LanguageProvider>
        <AuthProvider>
          {children}
          <Toaster richColors position="top-right" />
        </AuthProvider>
      </LanguageProvider>
    </ThemeProvider>
  );
}
