"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";

const SELECTOR =
  ".media-anim, .animate-float, .animate-float-slow, .blob-drift, .spin-slow, .cal-float, .marquee-group";

/**
 * Pauses decorative CSS animations while they are off-screen so long pages stay
 * smooth to scroll. Elements receive `motion-live` only while near the viewport.
 */
export default function MotionGate() {
  const pathname = usePathname();

  useEffect(() => {
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const observed = new WeakSet<Element>();
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          entry.target.classList.toggle("motion-live", entry.isIntersecting);
        });
      },
      { rootMargin: "90px 0px 90px 0px" },
    );

    let pending = 0;
    const attach = () => {
      pending = 0;
      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (observed.has(el)) return;
        observed.add(el);
        const rect = el.getBoundingClientRect();
        el.classList.toggle(
          "motion-live",
          rect.bottom > -90 && rect.top < window.innerHeight + 90,
        );
        io.observe(el);
      });
    };
    const schedule = () => {
      if (pending) return;
      pending = window.requestAnimationFrame(attach);
    };

    attach();
    const timer = window.setTimeout(attach, 500);
    const mo = new MutationObserver(schedule);
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      if (pending) window.cancelAnimationFrame(pending);
      window.clearTimeout(timer);
      mo.disconnect();
      io.disconnect();
    };
  }, [pathname]);

  return null;
}
