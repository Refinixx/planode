"use client";

import React, { useEffect } from "react";
import { Star, X } from "lucide-react";
import type { User } from "@/lib/types";
import { cn, initials } from "@/lib/utils";

const AVATAR_BG = ["#ECE9FF", "#DFF7EE", "#FFF0E5", "#E8F0FF", "#FFE8EF", "#FFF6D6"];
const AVATAR_FG = ["#4F3FE8", "#0B7A57", "#B45309", "#1D4ED8", "#BE185D", "#92600A"];

function colorIndex(name: string) {
  return name.split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) % AVATAR_BG.length;
}

export function Avatar({
  user,
  name,
  src,
  size = 36,
  className,
}: {
  user?: User | null;
  name?: string;
  src?: string;
  size?: number;
  className?: string;
}) {
  const label = user?.name ?? name ?? "?";
  const image = user?.avatar ?? src;
  const idx = colorIndex(label);
  return (
    <span
      className={cn(
        "relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full font-bold",
        className,
      )}
      style={{
        width: size,
        height: size,
        background: AVATAR_BG[idx],
        color: AVATAR_FG[idx],
        fontSize: Math.max(10, Math.round(size * 0.34)),
      }}
      aria-hidden="true"
    >
      {image ? (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={image} alt={label} className="h-full w-full object-cover" loading="lazy" />
      ) : (
        initials(label)
      )}
    </span>
  );
}

const PILL_TONES: Record<string, string> = {
  neutral: "bg-[#F4F2F8] text-ink-soft",
  primary: "bg-primary-soft text-primary-deep",
  mint: "bg-mint-soft text-[#087A5B]",
  amber: "bg-[#FFF4D6] text-[#8A5A00]",
  coral: "bg-[#FFECE4] text-[#B23A17]",
  rose: "bg-[#FFE9F2] text-[#B02A65]",
  sky: "bg-[#E6F4FF] text-[#0B63A8]",
  dark: "bg-ink text-white",
  outline: "border border-line-strong bg-white text-ink-soft",
  cream: "bg-cream text-ink-soft",
  success: "bg-[#E4F8EC] text-[#0B7A45]",
  warning: "bg-[#FFF1D6] text-[#8A5A00]",
  danger: "bg-[#FFE8E8] text-[#B42318]",
};

export function Pill({
  children,
  tone = "neutral",
  className,
}: {
  children: React.ReactNode;
  tone?: keyof typeof PILL_TONES;
  className?: string;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold uppercase tracking-[0.08em]",
        PILL_TONES[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Rating({
  value,
  count,
  className,
  compact = false,
}: {
  value: number;
  count?: number;
  className?: string;
  compact?: boolean;
}) {
  if (!value) {
    return <span className={cn("text-xs font-semibold text-muted", className)}>New course</span>;
  }
  return (
    <span className={cn("inline-flex items-center gap-1.5 text-sm font-bold text-ink", className)}>
      <Star className="size-4 fill-amber text-amber" strokeWidth={0} />
      {value.toFixed(1)}
      {typeof count === "number" && !compact && (
        <span className="font-medium text-muted">({count.toLocaleString("en-US")})</span>
      )}
    </span>
  );
}

export function Progress({
  value,
  className,
  barClassName,
}: {
  value: number;
  className?: string;
  barClassName?: string;
}) {
  const clamped = Math.max(0, Math.min(100, value));
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-[#EEECF5]", className)}>
      <div
        className={cn("h-full rounded-full bg-primary transition-[width] duration-500", barClassName)}
        style={{ width: `${clamped}%` }}
      />
    </div>
  );
}

export function Modal({
  open,
  onClose,
  children,
  title,
  description,
  className,
  size = "md",
}: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
  title?: string;
  description?: string;
  className?: string;
  size?: "sm" | "md" | "lg" | "xl";
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = previous;
    };
  }, [open, onClose]);

  if (!open) return null;

  const widths = {
    sm: "max-w-md",
    md: "max-w-xl",
    lg: "max-w-3xl",
    xl: "max-w-5xl",
  };

  return (
    <div
      className="fixed inset-0 z-[110] flex items-end justify-center overflow-y-auto bg-ink/45 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      role="dialog"
      aria-modal="true"
      aria-label={title ?? "Dialog"}
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        data-lenis-prevent
        className={cn(
          "animate-fade-up relative max-h-[92vh] w-full overflow-y-auto rounded-t-[28px] border border-white/70 bg-white p-5 shadow-soft sm:rounded-[28px] sm:p-7",
          widths[size],
          className,
        )}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close dialog"
          className="absolute right-4 top-4 inline-flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink-soft transition hover:bg-canvas"
        >
          <X className="size-4" />
        </button>
        {title && (
          <div className="mb-5 pr-10">
            <h2 className="font-display text-2xl font-extrabold text-ink">{title}</h2>
            {description && <p className="mt-1.5 text-sm leading-relaxed text-muted">{description}</p>}
          </div>
        )}
        {children}
      </div>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  text,
  action,
  className,
}: {
  icon?: React.ReactNode;
  title: string;
  text?: string;
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-[28px] border border-dashed border-line-strong bg-white/70 px-6 py-12 text-center",
        className,
      )}
    >
      {icon && (
        <div className="mb-4 inline-flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
          {icon}
        </div>
      )}
      <h3 className="font-display text-xl font-extrabold text-ink">{title}</h3>
      {text && <p className="mt-2 max-w-md text-sm leading-relaxed text-muted">{text}</p>}
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  text,
  align = "left",
  action,
  className,
}: {
  eyebrow?: string;
  title: React.ReactNode;
  text?: string;
  align?: "left" | "center";
  action?: React.ReactNode;
  className?: string;
}) {
  return (
    <div
      className={cn(
        "flex flex-col gap-4 md:flex-row md:items-end md:justify-between",
        align === "center" && "md:flex-col md:items-center md:text-center",
        className,
      )}
    >
      <div className={cn("max-w-2xl", align === "center" && "mx-auto")}>
        {eyebrow && (
          <p className="mb-3 text-xs font-extrabold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
        )}
        <h2 className="font-display text-balance text-3xl font-extrabold leading-[1.05] text-ink sm:text-4xl lg:text-[44px]">
          {title}
        </h2>
        {text && <p className="mt-4 text-base leading-relaxed text-ink-soft">{text}</p>}
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function FieldLabel({
  children,
  hint,
  htmlFor,
}: {
  children: React.ReactNode;
  hint?: string;
  htmlFor?: string;
}) {
  return (
    <label htmlFor={htmlFor} className="mb-1.5 flex items-center justify-between gap-3 text-sm font-bold text-ink">
      <span>{children}</span>
      {hint && <span className="text-xs font-medium text-muted">{hint}</span>}
    </label>
  );
}

export const inputClass =
  "w-full rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium text-ink shadow-[0_1px_0_rgba(20,20,43,0.02)] transition placeholder:text-[#9c9cb2] focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10";

export function LiveBadge({ provider }: { provider: string }) {
  const label =
    provider === "google-meet" ? "Google Meet" : provider === "zoom" ? "Zoom" : "External class";
  return (
    <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E7F6EF] px-2.5 py-1 text-[11px] font-bold text-[#087A5B]">
      <span className="relative flex size-2">
        <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
        <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
      </span>
      {label}
    </span>
  );
}
