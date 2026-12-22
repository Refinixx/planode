"use client";

import { useEffect } from "react";
import { usePathname, useRouter } from "next/navigation";
import { LoaderCircle } from "lucide-react";
import { useDemo } from "@/lib/store";
import { roleHome } from "@/lib/roles";

type Workspace = "learn" | "studio" | "admin";

const COPY: Record<Workspace, string> = {
  learn: "Opening your learner workspace…",
  studio: "Opening your tutor studio…",
  admin: "Opening the admin workspace…",
};

/**
 * Client-side guard for the three Planode workspaces. It runs before the page
 * content mounts, so signed-out visitors are redirected to sign in (with a
 * return path) instead of landing on a blank workspace screen, and signed-in
 * users are sent to the workspace that matches their role.
 */
export default function WorkspaceGuard({
  workspace,
  children,
}: {
  workspace: Workspace;
  children: React.ReactNode;
}) {
  const { hydrated, currentUser } = useDemo();
  const pathname = usePathname();
  const router = useRouter();

  const allowed =
    workspace === "learn"
      ? currentUser?.role === "student"
      : workspace === "studio"
        ? currentUser?.role === "tutor" || currentUser?.role === "admin"
        : currentUser?.role === "admin";

  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!allowed) {
      router.replace(roleHome(currentUser.role));
    }
  }, [hydrated, currentUser, allowed, pathname, router]);

  if (!hydrated || !currentUser || !allowed) {
    return (
      <div className="grid min-h-screen place-items-center bg-white px-6">
        <div className="flex flex-col items-center gap-3 text-center">
          <LoaderCircle className="size-6 animate-spin text-primary" />
          <p className="text-sm font-bold text-ink">{hydrated && !currentUser ? "Taking you to sign in…" : COPY[workspace]}</p>
          <p className="text-xs text-muted">Planode workspaces are private to your account.</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
