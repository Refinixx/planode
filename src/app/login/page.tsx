"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, ShieldCheck, Sparkles } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { Avatar, inputClass, FieldLabel } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { roleHome } from "@/lib/roles";
import type { Role } from "@/lib/types";
import { cn } from "@/lib/utils";

const DEMO_ACCOUNTS: { role: Role; blurb: string; details: string; tint: string }[] = [
  {
    role: "student",
    blurb: "Amara Okafor",
    details: "All Access learner · 2 courses in progress",
    tint: "bg-[#F3F0FF]",
  },
  {
    role: "tutor",
    blurb: "Daniel Mensah",
    details: "Yoka-Learn · courses, grading & live classes",
    tint: "bg-[#FFF3E8]",
  },
  {
    role: "admin",
    blurb: "Zainab Bello",
    details: "Platform admin · catalog, billing & payouts",
    tint: "bg-[#EAF8F2]",
  },
];

export default function LoginPage() {
  const router = useRouter();
  const { state, currentUser, login, loginByRole, toast } = useDemo();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nextParam, setNextParam] = useState<string | null>(null);
  const [redirectTo, setRedirectTo] = useState<string | null>(null);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    setNextParam(params.get("next"));
  }, []);

  useEffect(() => {
    if (redirectTo && currentUser) {
      router.replace(redirectTo);
    }
  }, [redirectTo, currentUser, router]);

  const destinationFor = (role: Role) => {
    const base = roleHome(role);
    if (!nextParam) return base;
    if (nextParam.startsWith("/community")) return nextParam;
    if (role === "student" && (nextParam.startsWith("/learn") || nextParam.startsWith("/checkout"))) return nextParam;
    if (role === "tutor" && nextParam.startsWith("/studio")) return nextParam;
    if (role === "admin" && (nextParam.startsWith("/admin") || nextParam.startsWith("/studio"))) return nextParam;
    return base;
  };

  const signInAs = (role: Role) => {
    loginByRole(role);
    setRedirectTo(destinationFor(role));
    toast(`Signed in as demo ${role === "admin" ? "administrator" : role}.`, "success");
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const found = state.users.find((u) => u.email.toLowerCase() === email.trim().toLowerCase());
    if (!found) {
      toast("We couldn't find that demo account. Try one of the accounts below.", "error");
      return;
    }
    login(found.id);
    setRedirectTo(destinationFor(found.role));
    toast(`Welcome back, ${found.name.split(" ")[0]}.`, "success");
  };

  const primaryByRole = (role: Role) => state.users.find((u) => u.role === role);

  return (
    <AuthLayout footerText="New to Planode?" footerHref="/signup" footerLink="Create an account">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary-deep">
          <Sparkles className="size-3.5" /> Welcome back
        </span>
        <h1 className="font-display mt-4 text-3xl font-extrabold leading-tight text-ink sm:text-[38px]">
          Log in and keep going.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Pick up where you left off — your courses, live classes and certificates are waiting.
        </p>

        {currentUser && (
          <div className="mt-5 flex items-center gap-3 rounded-2xl border border-line bg-canvas px-4 py-3">
            <Avatar user={currentUser} size={34} />
            <p className="min-w-0 flex-1 text-xs font-semibold text-ink-soft">
              You&apos;re signed in as <span className="font-extrabold text-ink">{currentUser.name}</span>. Choose an account
              below to switch.
            </p>
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <FieldLabel htmlFor="login-email">Email address</FieldLabel>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="login-email"
                type="email"
                autoComplete="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className={cn(inputClass, "pl-11")}
              />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="login-password" hint="Any password works in this demo">
              Password
            </FieldLabel>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="login-password"
                type="password"
                autoComplete="current-password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="••••••••"
                className={cn(inputClass, "pl-11")}
              />
            </div>
          </div>
          <button
            type="submit"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
          >
            Log in with email <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </button>
        </form>

        <div className="my-6 flex items-center gap-3">
          <span className="h-px flex-1 bg-line" />
          <span className="text-[11px] font-extrabold uppercase tracking-[0.14em] text-muted">Or explore with a demo account</span>
          <span className="h-px flex-1 bg-line" />
        </div>

        <div className="space-y-2.5">
          {DEMO_ACCOUNTS.map((acct) => {
            const user = primaryByRole(acct.role);
            if (!user) return null;
            return (
              <button
                key={acct.role}
                type="button"
                onClick={() => signInAs(acct.role)}
                className="group flex w-full items-center gap-3.5 rounded-[22px] border border-line bg-white p-3.5 text-left transition hover:-translate-y-0.5 hover:border-primary/40 hover:shadow-card"
              >
                <span className={cn("inline-flex size-12 shrink-0 items-center justify-center rounded-2xl", acct.tint)}>
                  <Avatar user={user} size={40} />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="flex items-center gap-2">
                    <span className="text-sm font-extrabold text-ink">{acct.blurb}</span>
                    <span className="rounded-full bg-canvas px-2 py-0.5 text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                      {acct.role === "admin" ? "Admin" : acct.role}
                    </span>
                  </span>
                  <span className="mt-0.5 block truncate text-xs font-semibold text-muted">{acct.details}</span>
                  <span className="mt-1 block truncate text-[11px] font-semibold text-muted">{user.email}</span>
                </span>
                <span className="inline-flex size-9 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink transition group-hover:bg-ink group-hover:text-white">
                  <ArrowRight className="size-4" />
                </span>
              </button>
            );
          })}
        </div>

        <p className="mt-5 flex items-start gap-2 text-[11px] font-medium leading-relaxed text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-mint" />
          This is a product demo. No real credentials are checked and no payment is taken. Everything you change is saved only in this browser.
        </p>
      </div>
    </AuthLayout>
  );
}
