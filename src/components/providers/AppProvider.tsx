"use client";

import React, { createContext, useContext, useState, useEffect, useCallback } from "react";
import { clearClientCache } from "@/lib/client-cache";

export interface SessionAddress {
  id: string;
  label: string;
  dwellingType: "RUMAH" | "KOS" | "APARTEMEN" | "RUKO";
  city: string;
  district: string;
  fullAddress: string;
  notes: string | null;
  lat: number;
  lng: number;
  isDefault: boolean;
}

export interface SessionUser {
  id: string;
  username: string;
  fullName: string;
  email: string;
  phone: string | null;
  role: "CUSTOMER" | "PROVIDER";
  gender: "MALE" | "FEMALE";
  avatarUrl: string | null;
  city: string;
  district: string;
  loyaltyPoints: number;
  addresses: SessionAddress[];
  providerProfile: {
    id: string;
    workshopName: string;
    kycStatus: string;
    isOnline: boolean;
    isSlotFull: boolean;
    liteMode: boolean;
    walletEscrowBalance: number;
    walletAvailableBalance: number;
  } | null;
  cooldowns: {
    usernameLocked: boolean;
    usernameUnlockDate: string | null;
    domicileLocked: boolean;
    domicileUnlockDate: string | null;
  };
  stats: {
    activeBookingsCount: number;
    completedBookingsCount: number;
    totalBookingsCount: number;
  };
}

export interface AiContextState {
  categorySlug?: string;
  serviceItemId?: string;
  viewingProviderId?: string;
  activeBookingId?: string;
  candidateProviderIds?: string[];
  label?: string;
}

interface ToastItem {
  id: number;
  message: string;
  tone: "info" | "success" | "error";
}

interface AppContextValue {
  user: SessionUser | null;
  loadingAuth: boolean;
  unreadNotifications: number;
  selectedAddress: SessionAddress | null;
  setSelectedAddressId: (id: string) => void;
  refreshSession: () => Promise<void>;
  aiContext: AiContextState;
  setAiContext: (ctx: AiContextState) => void;
  aiDrawerOpen: boolean;
  setAiDrawerOpen: (open: boolean) => void;
  openAiWithPrompt: (prompt?: string) => void;
  queuedAiPrompt: string | null;
  clearQueuedAiPrompt: () => void;
  notify: (message: string, tone?: "info" | "success" | "error") => void;
  demoSwitch: (username: string) => Promise<string | null>;
}

const AppContext = createContext<AppContextValue | null>(null);

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<SessionUser | null>(null);
  const [loadingAuth, setLoadingAuth] = useState(true);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");
  const [aiContext, setAiContext] = useState<AiContextState>({});
  const [aiDrawerOpen, setAiDrawerOpen] = useState(false);
  const [queuedAiPrompt, setQueuedAiPrompt] = useState<string | null>(null);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  const notify = useCallback(
    (message: string, tone: "info" | "success" | "error" = "info") => {
      const id = Date.now() + Math.floor(Math.random() * 1000);
      setToasts((prev) => [...prev, { id, message, tone }]);
      setTimeout(() => {
        setToasts((prev) => prev.filter((t) => t.id !== id));
      }, 3600);
    },
    []
  );

  const refreshSession = useCallback(async () => {
    try {
      const res = await fetch("/api/v1/auth/me", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setUser(data.user || null);
      setUnreadNotifications(data.unreadNotifications || 0);
      try {
        sessionStorage.setItem(
          "rr:session",
          JSON.stringify({
            user: data.user || null,
            unreadNotifications: data.unreadNotifications || 0,
            ts: Date.now(),
          })
        );
      } catch {
        // ignore storage quota errors
      }
      if (data.user?.addresses?.length > 0) {
        setSelectedAddressId((prev) => {
          const exists = data.user.addresses.some((a: SessionAddress) => a.id === prev);
          if (exists) return prev;
          const def = data.user.addresses.find((a: SessionAddress) => a.isDefault);
          return def?.id || data.user.addresses[0].id;
        });
      }
    } catch {
      // silent
    } finally {
      setLoadingAuth(false);
    }
  }, []);

  useEffect(() => {
    // Instant hydration from sessionStorage so pages start fetching immediately with 0 waterfall
    try {
      const raw = sessionStorage.getItem("rr:session");
      if (raw) {
        const parsed = JSON.parse(raw);
        if (parsed && Date.now() - (parsed.ts || 0) < 120_000) {
          setUser(parsed.user || null);
          setUnreadNotifications(parsed.unreadNotifications || 0);
          if (parsed.user?.addresses?.length > 0) {
            const def = parsed.user.addresses.find((a: SessionAddress) => a.isDefault);
            setSelectedAddressId(def?.id || parsed.user.addresses[0].id);
          }
          setLoadingAuth(false);
        }
      }
    } catch {
      // ignore
    }
    refreshSession();

    const onFocus = () => {
      refreshSession();
    };
    window.addEventListener("focus", onFocus);
    return () => window.removeEventListener("focus", onFocus);
  }, [refreshSession]);

  const demoSwitch = useCallback(
    async (username: string): Promise<string | null> => {
      try {
        const res = await fetch("/api/v1/auth/demo-switch", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ username }),
        });
        const data = await res.json();
        if (!res.ok) {
          notify(data.error || "Gagal berganti akun", "error");
          return null;
        }
        clearClientCache();
        try {
          sessionStorage.removeItem("rr:session");
        } catch {
          // ignore
        }
        await refreshSession();
        notify(`Berhasil masuk sebagai ${data.user.fullName}`, "success");
        return data.redirectTo as string;
      } catch {
        notify("Gagal menghubungi server", "error");
        return null;
      }
    },
    [notify, refreshSession]
  );

  const openAiWithPrompt = useCallback((prompt?: string) => {
    if (prompt) setQueuedAiPrompt(prompt);
    setAiDrawerOpen(true);
  }, []);

  const clearQueuedAiPrompt = useCallback(() => setQueuedAiPrompt(null), []);

  const selectedAddress =
    user?.addresses?.find((a) => a.id === selectedAddressId) ||
    user?.addresses?.[0] ||
    null;

  return (
    <AppContext.Provider
      value={{
        user,
        loadingAuth,
        unreadNotifications,
        selectedAddress,
        setSelectedAddressId,
        refreshSession,
        aiContext,
        setAiContext,
        aiDrawerOpen,
        setAiDrawerOpen,
        openAiWithPrompt,
        queuedAiPrompt,
        clearQueuedAiPrompt,
        notify,
        demoSwitch,
      }}
    >
      {children}
      {/* Floating Toast Notifications */}
      <div className="fixed top-4 right-4 z-[90] flex flex-col gap-2 max-w-sm pointer-events-none">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`pointer-events-auto rounded-2xl px-4 py-3 text-sm font-semibold shadow-xl border backdrop-blur-md transition-all ${
              t.tone === "success"
                ? "bg-emerald-100/95 border-[#2F6B45]/30 text-emerald-700"
                : t.tone === "error"
                ? "bg-[#FDE8E8]/95 border-[#B91C1C]/30 text-[#991B1B]"
                : "bg-white/95 border-[rgba(184,107,53,0.3)] text-[#0F172A]"
            }`}
          >
            {t.message}
          </div>
        ))}
      </div>
    </AppContext.Provider>
  );
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error("useApp must be used inside AppProvider");
  return ctx;
}
