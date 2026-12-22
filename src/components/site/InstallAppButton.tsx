"use client";

import { Download } from "lucide-react";
import { usePwa } from "@/components/providers/PwaProvider";
import { cn } from "@/lib/utils";

type Variant = "icon" | "menu" | "footer" | "pill";

export function InstallAppButton({
  variant = "icon",
  className,
  onBeforeOpen,
}: {
  variant?: Variant;
  className?: string;
  onBeforeOpen?: () => void;
}) {
  const { canInstall, installed, openDialog } = usePwa();

  const handleClick = () => {
    onBeforeOpen?.();
    openDialog();
  };

  if (variant === "icon") {
    return (
      <button
        type="button"
        onClick={handleClick}
        aria-label="Install the Planode app"
        title="Install the Planode app"
        data-install-app="icon"
        className={cn(
          "relative inline-flex size-10 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:-translate-y-0.5 hover:border-ink hover:bg-[#F6F8FA]",
          className,
        )}
      >
        <Download className="size-4" />
        {canInstall && !installed && (
          <span className="absolute right-0.5 top-0.5 size-2.5 rounded-full border-2 border-white bg-primary" />
        )}
      </button>
    );
  }

  if (variant === "footer") {
    return (
      <button
        type="button"
        onClick={handleClick}
        data-install-app="footer"
        className={cn("inline-flex items-center gap-1.5 transition hover:text-ink", className)}
      >
        <Download className="size-3.5" /> Install app
      </button>
    );
  }

  if (variant === "menu") {
    return (
      <button
        type="button"
        onClick={handleClick}
        data-install-app="menu"
        className={cn(
          "inline-flex w-full items-center justify-center gap-2 rounded-full border border-line bg-white px-5 py-3.5 text-center text-sm font-bold text-ink transition hover:bg-[#F6F8FA]",
          className,
        )}
      >
        <Download className="size-4" /> Install app
      </button>
    );
  }

  return (
    <button
      type="button"
      onClick={handleClick}
      data-install-app="pill"
      className={cn(
        "inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-sm font-bold text-ink transition hover:-translate-y-0.5 hover:border-ink",
        className,
      )}
    >
      <Download className="size-4" /> Install app
    </button>
  );
}
