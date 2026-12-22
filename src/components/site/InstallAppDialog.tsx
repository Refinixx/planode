"use client";

import { useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Loader2,
  MonitorDown,
  Share,
  Smartphone,
  X,
} from "lucide-react";
import { usePwa } from "@/components/providers/PwaProvider";

/**
 * Install instructions / native install prompt dialog. Lives at the root in
 * PwaProvider so it stays mounted even when opened from the mobile menu.
 */
export default function InstallAppDialog() {
  const { canInstall, installed, offlineReady, dialogOpen, closeDialog, promptInstall } = usePwa();
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!dialogOpen) return;
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") closeDialog();
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", handleKey);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", handleKey);
    };
  }, [dialogOpen, closeDialog]);

  if (!dialogOpen) return null;

  const handleInstall = async () => {
    if (!canInstall || busy) return;
    setBusy(true);
    const outcome = await promptInstall();
    setBusy(false);
    if (outcome !== "unavailable") closeDialog();
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-end justify-center bg-ink/45 p-4 sm:items-center"
      role="dialog"
      aria-modal="true"
      aria-labelledby="install-app-title"
      data-install-dialog
      onClick={closeDialog}
    >
      <div
        className="relative max-h-[calc(100vh-2rem)] w-full max-w-md overflow-y-auto rounded-[28px] border border-line bg-white p-6 shadow-[0_30px_80px_-30px_rgba(20,20,43,0.5)] sm:p-7"
        data-lenis-prevent
        onClick={(event) => event.stopPropagation()}
      >
        <button
          type="button"
          onClick={closeDialog}
          aria-label="Close install dialog"
          className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink-soft transition hover:bg-[#F6F8FA] hover:text-ink"
        >
          <X className="size-4" />
        </button>

        <div className="flex items-center gap-3 pr-10">
          <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-[16px] bg-primary text-white shadow-[0_12px_26px_-14px_rgba(91,75,255,0.9)]">
            {installed ? <CheckCircle2 className="size-5" /> : <Download className="size-5" />}
          </span>
          <div className="min-w-0">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">
              Planode app
            </p>
            <h2
              id="install-app-title"
              className="font-display text-xl font-extrabold leading-tight text-ink"
            >
              {installed ? "Planode is installed" : "Install Planode on your device"}
            </h2>
          </div>
        </div>

        <p className="mt-4 text-sm leading-relaxed text-ink-soft">
          Add Planode to your home screen or desktop for a full-screen app experience. Saved pages
          keep working even when localhost isn&apos;t running.
        </p>

        <ul className="mt-4 space-y-2.5 rounded-2xl bg-canvas px-4 py-3.5 text-xs font-semibold text-ink-soft">
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#087A5B]" />
            Full-screen app window with a home-screen / desktop icon
          </li>
          <li className="flex items-start gap-2">
            <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#087A5B]" />
            Demo data stays on this device in local storage
          </li>
          <li className="flex items-start gap-2">
            {offlineReady ? (
              <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-[#087A5B]" />
            ) : (
              <Loader2 className="mt-0.5 size-4 shrink-0 animate-spin text-muted" />
            )}
            <span className={offlineReady ? "text-ink" : "text-muted"}>
              {offlineReady
                ? "All pages saved on this device — works with or without localhost"
                : "Saving pages for offline use…"}
            </span>
          </li>
        </ul>

        {installed ? (
          <div className="mt-5 rounded-2xl border border-[#D7F5E8] bg-[#F0FAF5] px-4 py-3.5 text-xs font-semibold leading-relaxed text-[#087A5B]">
            Launch Planode from your home screen, Start menu, dock or app list. It opens in its own
            window even when the local server is stopped.
          </div>
        ) : canInstall ? (
          <button
            type="button"
            onClick={handleInstall}
            disabled={busy}
            data-install-confirm
            className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-white shadow-[0_14px_30px_-14px_rgba(91,75,255,0.9)] transition hover:bg-primary-deep disabled:opacity-70"
          >
            <Download className="size-4" />
            {busy ? "Opening installer…" : "Install app"}
          </button>
        ) : (
          <div className="mt-5 space-y-2">
            <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">
              How to install
            </p>
            <div className="space-y-2 text-xs leading-relaxed text-ink-soft">
              <p className="flex items-start gap-2.5 rounded-2xl border border-line bg-white px-3.5 py-2.5">
                <MonitorDown className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  <b className="text-ink">Chrome / Edge on desktop:</b> click the install icon in the
                  address bar, or open the browser menu → Install Planode.
                </span>
              </p>
              <p className="flex items-start gap-2.5 rounded-2xl border border-line bg-white px-3.5 py-2.5">
                <Smartphone className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  <b className="text-ink">Android (Chrome):</b> menu ⋮ → Add to Home screen / Install
                  app.
                </span>
              </p>
              <p className="flex items-start gap-2.5 rounded-2xl border border-line bg-white px-3.5 py-2.5">
                <Share className="mt-0.5 size-4 shrink-0 text-primary" />
                <span>
                  <b className="text-ink">iPhone &amp; iPad (Safari):</b> Share → Add to Home Screen.
                </span>
              </p>
            </div>
          </div>
        )}

        <p className="mt-4 text-center text-[10px] font-semibold leading-relaxed text-muted">
          Works best in Chrome or Edge on localhost or HTTPS. Once installed, Planode opens even
          when the preview server is offline.
        </p>
      </div>
    </div>
  );
}
