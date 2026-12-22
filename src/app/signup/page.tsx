"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ArrowRight, Lock, Mail, ShieldCheck, Sparkles, UserRound } from "lucide-react";
import { AuthLayout } from "@/components/auth/AuthLayout";
import { FieldLabel, inputClass } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { cn } from "@/lib/utils";

export default function SignupPage() {
  const router = useRouter();
  const { currentUser, signup, toast } = useDemo();
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [redirectTo, setRedirectTo] = useState<string | null>(null);

  useEffect(() => {
    if (redirectTo && currentUser) router.replace(redirectTo);
  }, [redirectTo, currentUser, router]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast("Please tell us your name.", "error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      toast("Please enter a valid email address.", "error");
      return;
    }
    if (password.length < 6) {
      toast("Use at least 6 characters for your password.", "error");
      return;
    }
    signup({ name: name.trim(), email: email.trim() });
    setRedirectTo("/learn");
    toast("Welcome to Planode! Your learner account is ready.", "success");
  };

  return (
    <AuthLayout footerText="Already have an account?" footerHref="/login" footerLink="Log in">
      <div>
        <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary-deep">
          <Sparkles className="size-3.5" /> Join Planode
        </span>
        <h1 className="font-display mt-4 text-3xl font-extrabold leading-tight text-ink sm:text-[38px]">
          Start learning without limits.
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-ink-soft">
          Create your free learner account in seconds. Explore the catalog, then choose a plan when
          you are ready to enroll.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <FieldLabel htmlFor="signup-name">Full name</FieldLabel>
            <div className="relative">
              <UserRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="signup-name"
                type="text"
                autoComplete="name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g. Ada Lovelace"
                className={cn(inputClass, "pl-11")}
              />
            </div>
          </div>
          <div>
            <FieldLabel htmlFor="signup-email">Email address</FieldLabel>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="signup-email"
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
            <FieldLabel htmlFor="signup-password" hint="At least 6 characters">
              Password
            </FieldLabel>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                id="signup-password"
                type="password"
                autoComplete="new-password"
                required
                minLength={6}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Create a password"
                className={cn(inputClass, "pl-11")}
              />
            </div>
          </div>
          <button
            type="submit"
            className="group inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
          >
            Create free learner account <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </button>
        </form>

        <div className="mt-5 rounded-2xl bg-canvas p-4">
          <p className="text-xs font-extrabold text-ink">Just want a tour first?</p>
          <p className="mt-1 text-xs leading-relaxed text-ink-soft">
            Explore pre-filled demo accounts for a learner, a tutor and the platform administrator.
          </p>
          <Link href="/login" className="mt-3 inline-flex items-center gap-2 text-xs font-extrabold text-primary transition hover:text-primary-deep">
            See demo accounts <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <p className="mt-5 flex items-start gap-2 text-[11px] font-medium leading-relaxed text-muted">
          <ShieldCheck className="mt-0.5 size-4 shrink-0 text-mint" />
          By creating an account you agree to the demo terms. This prototype stores all data locally in your browser and never processes real payments.
        </p>
      </div>
    </AuthLayout>
  );
}
