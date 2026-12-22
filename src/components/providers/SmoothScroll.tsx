"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import Lenis from "lenis";

const ANCHOR_OFFSET = -96;
const easeOutCubic = (t: number) => 1 - Math.pow(1 - t, 3);

/**
 * Site-wide Lenis smooth scrolling.
 * - Respects prefers-reduced-motion.
 * - Pauses while a modal or mobile menu locks body scrolling.
 * - Smoothly handles same-page anchors and hash targets after route changes.
 */
export default function SmoothScroll() {
  const pathname = usePathname();
  const lenisRef = useRef<Lenis | null>(null);
  const firstRoute = useRef(true);

  useEffect(() => {
    let observer: MutationObserver | null = null;

    const syncLock = () => {
      const lenis = lenisRef.current;
      if (!lenis) return;
      if (document.body.style.overflow === "hidden") lenis.stop();
      else lenis.start();
    };

    const onAnchorClick = (event: MouseEvent) => {
      const lenis = lenisRef.current;
      if (!lenis) return;
      if (
        event.defaultPrevented ||
        event.button !== 0 ||
        event.metaKey ||
        event.ctrlKey ||
        event.shiftKey ||
        event.altKey
      ) {
        return;
      }
      const element = event.target as Element | null;
      const anchor = element?.closest?.("a[href]") as HTMLAnchorElement | null;
      if (!anchor) return;
      const rawHref = anchor.getAttribute("href");
      if (!rawHref || rawHref.startsWith("mailto:") || rawHref.startsWith("tel:")) return;

      let url: URL;
      try {
        url = new URL(anchor.href, window.location.href);
      } catch {
        return;
      }
      if (url.origin !== window.location.origin) return;
      if (url.pathname !== window.location.pathname || !url.hash) return;

      const target = document.getElementById(decodeURIComponent(url.hash.slice(1)));
      if (!target) return;
      event.preventDefault();
      lenis.scrollTo(target, { offset: ANCHOR_OFFSET, duration: 0.95, easing: easeOutCubic });
      window.history.replaceState(null, "", url.hash);
    };

    const destroy = () => {
      document.removeEventListener("click", onAnchorClick);
      observer?.disconnect();
      observer = null;
      lenisRef.current?.destroy();
      lenisRef.current = null;
    };

    const init = () => {
      if (lenisRef.current) return;
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

      const lenis = new Lenis({
        autoRaf: true,
        lerp: 0.15,
        smoothWheel: true,
        wheelMultiplier: 1.05,
        touchMultiplier: 1.25,
        overscroll: false,
        anchors: false,
        autoToggle: false,
      });
      lenisRef.current = lenis;

      observer = new MutationObserver(syncLock);
      observer.observe(document.body, { attributes: true, attributeFilter: ["style"] });
      syncLock();
      document.addEventListener("click", onAnchorClick);
    };

    init();

    return () => {
      destroy();
    };
  }, []);

  // On route change: start at the top, or glide to the hash target once the new page has painted.
  useEffect(() => {
    const lenis = lenisRef.current;
    if (!lenis) return;
    const isFirst = firstRoute.current;
    firstRoute.current = false;
    const hash = window.location.hash;

    if (isFirst && !hash) return;

    const timer = window.setTimeout(() => {
      const target = hash ? document.getElementById(decodeURIComponent(hash.slice(1))) : null;
      lenis.scrollTo(target ?? 0, {
        offset: target ? ANCHOR_OFFSET : 0,
        immediate: !target,
        force: true,
        duration: target ? 0.85 : undefined,
        easing: easeOutCubic,
      });
    }, 90);

    return () => window.clearTimeout(timer);
  }, [pathname]);

  return null;
}
