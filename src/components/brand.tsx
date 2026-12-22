import Link from "next/link";
import { cn } from "@/lib/utils";

/**
 * Planode wordmark.
 * Poppins bold lettering with a bold purple dot centred over the "n".
 * The exact casing is "Planode" (capital P, lowercase rest).
 */
export function Wordmark({ className }: { className?: string }) {
  return (
    <span
      aria-label="Planode"
      className={cn("wordmark inline-flex select-none items-baseline whitespace-nowrap", className)}
    >
      <span aria-hidden="true">Pla</span>
      <span aria-hidden="true" className="relative inline-block">
        <span
          className="absolute left-1/2 size-[0.22em] -translate-x-1/2 rounded-full bg-primary"
          style={{ top: "0.03em" }}
        />
        <span>n</span>
      </span>
      <span aria-hidden="true">ode</span>
    </span>
  );
}

export function Logo({
  href = "/",
  className,
  tone = "dark",
  size = "md",
}: {
  href?: string;
  className?: string;
  tone?: "dark" | "light";
  size?: "sm" | "md" | "lg";
}) {
  const sizes = {
    sm: "text-[22px]",
    md: "text-[28px]",
    lg: "text-[38px]",
  };
  return (
    <Link
      href={href}
      aria-label="Planode — home"
      className={cn("inline-flex items-center leading-none", className)}
    >
      <Wordmark className={cn(sizes[size], tone === "light" ? "text-white" : "text-ink")} />
    </Link>
  );
}
