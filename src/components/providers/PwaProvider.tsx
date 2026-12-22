"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { WifiOff } from "lucide-react";
import InstallAppDialog from "@/components/site/InstallAppDialog";

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: "accepted" | "dismissed"; platform: string }>;
}

interface PwaContextValue {
  canInstall: boolean;
  installed: boolean;
  offline: boolean;
  offlineReady: boolean;
  dialogOpen: boolean;
  openDialog: () => void;
  closeDialog: () => void;
  promptInstall: () => Promise<"accepted" | "dismissed" | "unavailable">;
}

const PwaContext = createContext<PwaContextValue | null>(null);

export function usePwa() {
  const ctx = useContext(PwaContext);
  if (!ctx) throw new Error("usePwa must be used inside <PwaProvider>");
  return ctx;
}

/**
 * Registers the offline service worker (production only), captures the browser
 * install prompt and exposes offline/install state to the install buttons.
 */
export default function PwaProvider({ children }: { children: ReactNode }) {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [installed, setInstalled] = useState(false);
  const [offline, setOffline] = useState(false);
  const [offlineReady, setOfflineReady] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);

  const openDialog = useCallback(() => setDialogOpen(true), []);
  const closeDialog = useCallback(() => setDialogOpen(false), []);

  useEffect(() => {
    const standalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as Navigator & { standalone?: boolean }).standalone === true;
    if (standalone) setInstalled(true);
    setOffline(!window.navigator.onLine);

    const handleOnline = () => setOffline(false);
    const handleOffline = () => setOffline(true);
    const handleInstallPrompt = (event: Event) => {
      event.preventDefault();
      setDeferredPrompt(event as BeforeInstallPromptEvent);
    };
    const handleInstalled = () => {
      setInstalled(true);
      setDeferredPrompt(null);
    };

    window.addEventListener("online", handleOnline);
    window.addEventListener("offline", handleOffline);
    window.addEventListener("beforeinstallprompt", handleInstallPrompt);
    window.addEventListener("appinstalled", handleInstalled);

    let cancelled = false;
    let loadHandler: (() => void) | null = null;
    let interval: number | undefined;
    let reloaded = false;
    const hadController = Boolean(navigator.serviceWorker.controller);
    const onControllerChange = () => {
      // A new build's service worker took control — refresh the open app once so
      // installed Planode apps immediately show the latest version.
      if (!hadController || reloaded) return;
      reloaded = true;
      window.location.reload();
    };
    const checkForUpdate = (registration?: ServiceWorkerRegistration) => {
      if (registration) void registration.update().catch(() => undefined);
    };
    const onVisible = () => {
      if (document.visibilityState === "visible") void navigator.serviceWorker.getRegistration("/").then(checkForUpdate);
    };
    const onReconnect = () => void navigator.serviceWorker.getRegistration("/").then(checkForUpdate);

    if (process.env.NODE_ENV === "production" && "serviceWorker" in navigator) {
      navigator.serviceWorker.addEventListener("controllerchange", onControllerChange);
      document.addEventListener("visibilitychange", onVisible);
      window.addEventListener("online", onReconnect);
      const register = async () => {
        try {
          const registration = await navigator.serviceWorker.register("/sw.js", { scope: "/", updateViaCache: "none" });
          await navigator.serviceWorker.ready;
          if (!cancelled) setOfflineReady(true);
          checkForUpdate(registration);
          interval = window.setInterval(() => checkForUpdate(registration), 60 * 60 * 1000);
        } catch {
          // Offline support is a progressive enhancement — fail quietly.
        }
      };
      if (document.readyState === "complete") {
        void register();
      } else {
        loadHandler = () => void register();
        window.addEventListener("load", loadHandler, { once: true });
      }
    }

    return () => {
      cancelled = true;
      if (loadHandler) window.removeEventListener("load", loadHandler);
      if (interval) window.clearInterval(interval);
      if ("serviceWorker" in navigator) navigator.serviceWorker.removeEventListener("controllerchange", onControllerChange);
      document.removeEventListener("visibilitychange", onVisible);
      window.removeEventListener("online", onReconnect);
      window.removeEventListener("online", handleOnline);
      window.removeEventListener("offline", handleOffline);
      window.removeEventListener("beforeinstallprompt", handleInstallPrompt);
      window.removeEventListener("appinstalled", handleInstalled);
    };
  }, []);

  const promptInstall = useCallback(async () => {
    if (!deferredPrompt) return "unavailable" as const;
    try {
      await deferredPrompt.prompt();
      const choice = await deferredPrompt.userChoice;
      setDeferredPrompt(null);
      return choice.outcome;
    } catch {
      setDeferredPrompt(null);
      return "unavailable" as const;
    }
  }, [deferredPrompt]);

  const value = useMemo(
    () => ({
      canInstall: Boolean(deferredPrompt) && !installed,
      installed,
      offline,
      offlineReady,
      dialogOpen,
      openDialog,
      closeDialog,
      promptInstall,
    }),
    [deferredPrompt, installed, offline, offlineReady, dialogOpen, openDialog, closeDialog, promptInstall],
  );

  return (
    <PwaContext.Provider value={value}>
      {children}
      <InstallAppDialog />
      {offline && (
        <div
          role="status"
          aria-live="polite"
          data-pwa-offline-banner
          className="fixed bottom-5 left-1/2 z-[95] flex max-w-[calc(100vw-2rem)] -translate-x-1/2 items-center gap-2 rounded-full border border-white/15 bg-ink px-4 py-2.5 text-xs font-bold text-white shadow-[0_18px_40px_-18px_rgba(20,20,43,0.65)]"
        >
          <WifiOff className="size-3.5 shrink-0 text-amber" />
          <span className="truncate">You&apos;re offline — viewing your downloaded Planode app</span>
        </div>
      )}
    </PwaContext.Provider>
  );
}
