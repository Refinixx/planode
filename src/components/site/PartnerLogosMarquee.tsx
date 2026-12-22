"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import Link from "next/link";
import { Compass, Dna, Landmark, Sparkles, type LucideIcon } from "lucide-react";
import type { Institution } from "@/lib/types";

const LOGO_ICONS: Record<string, LucideIcon> = {
  "yoka-learn": Sparkles,
  "helix-tech": Dna,
  northbridge: Landmark,
  meridian: Compass,
};

function PartnerLogo({ institution }: { institution: Institution }) {
  const Icon = LOGO_ICONS[institution.id] ?? Sparkles;
  return (
    <Link
      href={`/institutions/${institution.slug}`}
      className="group inline-flex shrink-0 items-center gap-3.5 px-7 py-3 transition duration-300 hover:-translate-y-0.5 sm:px-9"
    >
      <span
        className="inline-flex size-12 shrink-0 items-center justify-center rounded-[16px] text-sm font-extrabold shadow-[0_10px_22px_-16px_rgba(15,23,42,0.35)] transition duration-300 group-hover:scale-105"
        style={{ background: institution.soft, color: institution.accent }}
      >
        <Icon className="size-5" strokeWidth={2.2} />
      </span>
      <span className="flex flex-col leading-none">
        <span className="font-display whitespace-nowrap text-[20px] font-bold tracking-tight text-ink transition group-hover:text-primary-deep">
          {institution.name}
        </span>
        <span className="mt-1.5 whitespace-nowrap text-[10px] font-semibold uppercase tracking-[0.14em] text-muted">
          {institution.tagline}
        </span>
      </span>
    </Link>
  );
}

/**
 * Full-width infinite partner-logo marquee.
 * Spans the entire viewport edge to edge and scrolls continuously; pauses on hover.
 */
export function PartnerLogosMarquee({ institutions }: { institutions: Institution[] }) {
  const list = institutions.length > 0 ? institutions : [];
  const groupRef = useRef<HTMLDivElement>(null);
  const [copies, setCopies] = useState(2);

  // Repeat the logo set so each half of the track always covers the full
  // viewport width — the -50% loop stays seamless with no blank gaps.
  useEffect(() => {
    const group = groupRef.current;
    if (!group) return;

    const measure = () => {
      const firstSet = group.querySelector<HTMLElement>("[data-marquee-set]");
      if (!firstSet) return;
      const setWidth = firstSet.getBoundingClientRect().width;
      if (!setWidth) return;
      const needed = Math.max(1, Math.ceil((group.clientWidth + 1) / setWidth));
      setCopies((prev) => (prev === needed ? prev : needed));
    };

    measure();
    const ro = new ResizeObserver(measure);
    ro.observe(group);
    const firstSet = group.querySelector<HTMLElement>("[data-marquee-set]");
    if (firstSet) ro.observe(firstSet);
    window.addEventListener("resize", measure);
    return () => {
      ro.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [list.length]);

  if (list.length === 0) return null;

  return (
    <section className="relative w-full overflow-hidden border-y border-line/70 bg-white py-6">
      <p className="px-5 text-center text-[10px] font-extrabold uppercase tracking-[0.2em] text-muted sm:text-[11px]">
        Learn from institutions shaping the future of work
      </p>
      <div
        ref={groupRef}
        className="marquee-group marquee-mask relative mt-4 w-full overflow-hidden"
      >
        <div
          className="marquee-track"
          style={{ "--marquee-duration": `${34 * copies}s` } as CSSProperties}
        >
          {[0, 1].map((half) => (
            <div
              key={half}
              className="flex shrink-0 items-center"
              aria-hidden={half === 1 ? true : undefined}
            >
              {Array.from({ length: copies }).map((_, copy) => (
                <div
                  key={copy}
                  data-marquee-set
                  className="flex shrink-0 items-center"
                  aria-hidden={half === 1 || copy > 0 ? true : undefined}
                >
                  {list.map((inst) => (
                    <PartnerLogo key={`${copy}-${inst.id}`} institution={inst} />
                  ))}
                </div>
              ))}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
