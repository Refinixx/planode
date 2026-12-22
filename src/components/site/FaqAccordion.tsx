"use client";

import { useEffect, useRef, useState } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqItem {
  q: string;
  a: string;
}

/**
 * Single-open FAQ accordion.
 * - Items slide/fade in when scrolled into view.
 * - Opening one item smoothly closes the previous one.
 */
export function FaqAccordion({ items }: { items: FaqItem[] }) {
  const [open, setOpen] = useState<number | null>(0);
  const [inView, setInView] = useState(false);
  const ref = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (typeof IntersectionObserver === "undefined") {
      setInView(true);
      return;
    }
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          setInView(true);
          observer.disconnect();
        }
      },
      { threshold: 0.12, rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return (
    <div ref={ref} className="space-y-3">
      {items.map((item, i) => {
        const isOpen = open === i;
        return (
          <div
            key={item.q}
            className={cn(
              "transition-[opacity,transform] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
              inView ? "translate-y-0 opacity-100" : "translate-y-5 opacity-0",
            )}
            style={{ transitionDelay: `${i * 65}ms` }}
          >
            <div
              className={cn(
                "group overflow-hidden rounded-[24px] border transition-all duration-500",
                isOpen
                  ? "border-primary/30 bg-white shadow-[0_10px_26px_-24px_rgba(35,26,90,0.2)]"
                  : "border-line bg-white/80 hover:border-line-strong hover:bg-white",
              )}
            >
              <button
                type="button"
                id={`faq-button-${i}`}
                aria-expanded={isOpen}
                aria-controls={`faq-panel-${i}`}
                onClick={() => setOpen(isOpen ? null : i)}
                className="flex w-full items-center justify-between gap-4 px-5 py-5 text-left sm:px-6"
              >
                <span
                  className={cn(
                    "font-display text-[15px] font-extrabold leading-snug transition-colors sm:text-base",
                    isOpen ? "text-ink" : "text-ink-soft group-hover:text-ink",
                  )}
                >
                  {item.q}
                </span>
                <span
                  className={cn(
                    "inline-flex size-8 shrink-0 items-center justify-center rounded-full border transition-all duration-500",
                    isOpen
                      ? "rotate-45 border-primary bg-primary text-white"
                      : "border-line bg-white text-ink-soft group-hover:border-ink group-hover:text-ink",
                  )}
                >
                  <Plus className="size-4" />
                </span>
              </button>
              <div
                id={`faq-panel-${i}`}
                role="region"
                aria-labelledby={`faq-button-${i}`}
                aria-hidden={!isOpen}
                className={cn(
                  "grid transition-all duration-500 ease-[cubic-bezier(0.22,1,0.36,1)]",
                  isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0",
                )}
              >
                <div className="overflow-hidden">
                  <p className="px-5 pb-5 pr-12 text-sm leading-[1.8] text-ink-soft sm:px-6 sm:pb-6 sm:pr-16">
                    {item.a}
                  </p>
                </div>
              </div>
            </div>
          </div>
        );
      })}
    </div>
  );
}
