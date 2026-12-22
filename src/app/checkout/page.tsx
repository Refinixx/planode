"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  ArrowRight,
  Building2,
  Check,
  CheckCircle2,
  CreditCard,
  Layers,
  Loader2,
  Lock,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { Avatar } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { coursesForProgram, getCourse, getInstitution, getProgram, money, providerLabel } from "@/lib/utils";
import type { PaymentProvider } from "@/lib/types";
import { cn } from "@/lib/utils";

const PROVIDERS: { id: PaymentProvider; name: string; blurb: string; mark: string; bg: string; fg: string }[] = [
  { id: "paystack", name: "Paystack", blurb: "Cards, bank & mobile money", mark: "P", bg: "#E6F7F1", fg: "#087A5B" },
  { id: "stripe", name: "Stripe", blurb: "Global cards & wallets", mark: "S", bg: "#EEF0FF", fg: "#4338CA" },
  { id: "flutterwave", name: "Flutterwave", blurb: "Cards & local methods", mark: "F", bg: "#FFF1E4", fg: "#C2410C" },
];

type CheckoutType = "subscription" | "course" | "program";

export default function CheckoutPage() {
  const router = useRouter();
  const { state, currentUser, hydrated, loginByRole, subscribe, purchaseCourse, purchaseProgram, toast } = useDemo();
  const [parsed, setParsed] = useState(false);
  const [type, setType] = useState<CheckoutType | null>(null);
  const [itemId, setItemId] = useState("");
  const [billing, setBilling] = useState<"monthly" | "annual">("annual");
  const [provider, setProvider] = useState<PaymentProvider>("paystack");
  const [processing, setProcessing] = useState(false);
  const [done, setDone] = useState<null | { title: string; href: string; hrefLabel: string }>(null);

  useEffect(() => {
    const p = new URLSearchParams(window.location.search);
    const t = p.get("type");
    if (t === "subscription" || t === "course" || t === "program") setType(t);
    setItemId(p.get("id") ?? p.get("plan") ?? "");
    setBilling(p.get("billing") === "monthly" ? "monthly" : "annual");
    setParsed(true);
  }, []);

  useEffect(() => {
    if (!state.settings.paymentProviders[provider]) {
      const firstEnabled = PROVIDERS.find((p) => state.settings.paymentProviders[p.id]);
      if (firstEnabled) setProvider(firstEnabled.id);
    }
  }, [state.settings.paymentProviders, provider]);

  const plan = type === "subscription" ? state.plans.find((p) => p.id === itemId) : null;
  const course = type === "course" ? getCourse(state, itemId) : null;
  const program = type === "program" ? getProgram(state, itemId) : null;
  const institution =
    course ? getInstitution(state, course.institutionId) : program ? getInstitution(state, program.institutionId) : null;
  const programCourses = program ? coursesForProgram(state, program) : [];

  const amount = useMemo(() => {
    if (type === "subscription" && plan) return billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
    if (type === "course" && course) return course.price;
    if (type === "program" && program) return program.price;
    return 0;
  }, [type, plan, billing, course, program]);

  const title = plan ? `${plan.name} membership` : course ? course.title : program ? program.title : "";
  const itemKind = plan ? "Plan" : course ? "Course" : program ? "Program" : "";
  const cover = course?.cover ?? program?.cover ?? null;
  const accent = course?.accent ?? program?.accent ?? "#5B4BFF";
  const itemInvalid = parsed && (!type || !itemId || (!plan && !course && !program));

  const isStudent = currentUser?.role === "student";

  const handlePay = () => {
    if (!currentUser || !isStudent || processing || amount <= 0) return;
    setProcessing(true);
    window.setTimeout(() => {
      if (type === "subscription" && plan) {
        subscribe(plan.id, billing, provider);
        setDone({
          title: `${plan.name} is now active`,
          href: "/learn",
          hrefLabel: "Go to my learning dashboard",
        });
        toast(`Payment successful with ${providerLabel(provider)}. Welcome to ${plan.name}.`, "success");
      } else if (type === "course" && course) {
        purchaseCourse(course.id, provider);
        setDone({
          title: "You're enrolled",
          href: `/learn/courses/${course.slug}`,
          hrefLabel: "Start the first lesson",
        });
        toast(`Payment successful with ${providerLabel(provider)}. ${course.title} is unlocked.`, "success");
      } else if (type === "program" && program) {
        purchaseProgram(program.id, provider);
        setDone({
          title: "Your program is unlocked",
          href: "/learn/courses",
          hrefLabel: "Open My courses",
        });
        toast(`Payment successful with ${providerLabel(provider)}. ${program.title} is ready.`, "success");
      }
      setProcessing(false);
    }, 950);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-white">
      <div className="pointer-events-none absolute -left-24 top-16 size-[420px] rounded-full bg-[#FFE3CC] opacity-70" />
      <div className="pointer-events-none absolute -bottom-24 right-0 size-[460px] rounded-full bg-primary-soft" />

      <header className="relative mx-auto flex h-20 max-w-[1200px] items-center justify-between px-5 sm:px-8">
        <Logo />
        <div className="flex items-center gap-2">
          <Link
            href={course ? `/courses/${course.slug}` : program ? `/programs/${program.slug}` : "/pricing"}
            className="hidden items-center gap-2 text-sm font-bold text-ink-soft transition hover:text-ink sm:inline-flex"
          >
            <ArrowLeft className="size-4" /> Back
          </Link>
          <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink-soft">
            <Lock className="size-3.5 text-mint" /> Secure checkout
          </span>
        </div>
      </header>

      <main className="relative mx-auto max-w-[1100px] px-5 pb-20 pt-4 sm:px-8">
        {!hydrated || !parsed ? (
          <div className="flex min-h-[50vh] items-center justify-center">
            <Loader2 className="size-6 animate-spin text-primary" />
          </div>
        ) : done ? (
          <div className="mx-auto max-w-xl animate-fade-up rounded-[36px] border border-line bg-white p-8 text-center shadow-soft sm:p-12">
            <span className="mx-auto inline-flex size-20 items-center justify-center rounded-full bg-mint-soft text-[#087A5B]">
              <CheckCircle2 className="size-10" />
            </span>
            <p className="mt-6 text-xs font-extrabold uppercase tracking-[0.16em] text-[#087A5B]">Payment successful</p>
            <h1 className="font-display mt-2 text-balance text-3xl font-extrabold text-ink sm:text-4xl">{done.title}</h1>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              {money(amount)} paid via {providerLabel(provider)}. This was a demo checkout — no real charge was made.
              A receipt is available in your billing history.
            </p>
            <div className="mt-7 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Link
                href={done.href}
                className="group inline-flex items-center gap-2 rounded-full bg-primary px-6 py-3.5 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
              >
                {done.hrefLabel} <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link href="/learn/billing" className="text-sm font-extrabold text-ink-soft transition hover:text-ink">
                View receipt
              </Link>
            </div>
          </div>
        ) : itemInvalid ? (
          <div className="mx-auto max-w-lg rounded-[32px] border border-line bg-white p-8 text-center shadow-card">
            <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
              <CreditCard className="size-6" />
            </span>
            <h1 className="font-display mt-4 text-2xl font-extrabold text-ink">Nothing to check out yet</h1>
            <p className="mt-2 text-sm text-ink-soft">
              Choose a course, program or membership plan and we&apos;ll bring you right back here.
            </p>
            <Link href="/courses" className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">
              Explore courses <ArrowRight className="size-4" />
            </Link>
          </div>
        ) : !currentUser ? (
          <div className="mx-auto max-w-lg rounded-[32px] border border-line bg-white p-8 text-center shadow-card">
            <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
              <Lock className="size-6" />
            </span>
            <h1 className="font-display mt-4 text-2xl font-extrabold text-ink">Log in to complete your enrollment</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              You&apos;re one step away from <span className="font-bold text-ink">{title}</span>. Continue with the demo
              learner account or use your own.
            </p>
            <button
              type="button"
              onClick={() => {
                loginByRole("student");
                toast("Continuing as demo learner Amara Okafor.", "success");
              }}
              className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary-deep"
            >
              Continue as Amara (demo learner) <ArrowRight className="size-4" />
            </button>
            <Link href={`/login?next=${encodeURIComponent(`/checkout?type=${type}&${type === "subscription" ? "plan" : "id"}=${itemId}&billing=${billing}`)}`} className="mt-3 inline-flex items-center gap-2 text-sm font-extrabold text-ink-soft transition hover:text-ink">
              Log in with an email instead
            </Link>
          </div>
        ) : !isStudent ? (
          <div className="mx-auto max-w-lg rounded-[32px] border border-line bg-white p-8 text-center shadow-card">
            <Avatar user={currentUser} size={56} className="mx-auto" />
            <h1 className="font-display mt-4 text-2xl font-extrabold text-ink">Checkout is for learners</h1>
            <p className="mt-2 text-sm leading-relaxed text-ink-soft">
              You&apos;re signed in as {currentUser.name} ({currentUser.role}). Switch to the demo learner account to test
              this checkout, or head back to your workspace.
            </p>
            <div className="mt-6 grid gap-2.5">
              <button
                type="button"
                onClick={() => {
                  loginByRole("student");
                  toast("Switched to demo learner Amara Okafor.", "success");
                }}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary-deep"
              >
                Continue as demo learner <ArrowRight className="size-4" />
              </button>
              <Link
                href={currentUser.role === "admin" ? "/admin" : "/studio"}
                className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3.5 text-sm font-bold text-ink"
              >
                Back to my workspace
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[minmax(0,1fr)_380px]">
            {/* Payment panel */}
            <div className="rounded-[32px] border border-line bg-white p-6 shadow-card sm:p-8">
              {type === "subscription" && plan && (
                <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                  <div>
                    <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">Membership</p>
                    <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Choose how you pay</h2>
                  </div>
                  <div className="inline-flex rounded-full border border-line bg-canvas p-1">
                    {(["monthly", "annual"] as const).map((option) => (
                      <button
                        key={option}
                        type="button"
                        onClick={() => setBilling(option)}
                        className={cn(
                          "rounded-full px-4 py-2 text-xs font-bold capitalize transition",
                          billing === option ? "bg-ink text-white" : "text-ink-soft hover:text-ink",
                        )}
                      >
                        {option}
                        {option === "annual" && <span className="ml-1.5 text-[10px] font-extrabold text-mint">save</span>}
                      </button>
                    ))}
                  </div>
                </div>
              )}

              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">Step 1 · Payment method</p>
              <h1 className="font-display mt-2 text-3xl font-extrabold leading-tight text-ink">
                Pay securely in USD.
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-ink-soft">
                Choose a payment provider. This is a demo checkout — clicking pay simulates a successful payment and never charges a real card.
              </p>

              <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
                {PROVIDERS.map((p) => {
                  const enabled = state.settings.paymentProviders[p.id];
                  const selected = provider === p.id;
                  return (
                    <button
                      key={p.id}
                      type="button"
                      disabled={!enabled}
                      onClick={() => setProvider(p.id)}
                      className={cn(
                        "relative rounded-[22px] border p-4 text-left transition",
                        selected ? "border-primary bg-primary-soft/50 shadow-[0_0_0_3px_rgba(91,75,255,0.1)]" : "border-line bg-white hover:border-line-strong",
                        !enabled && "cursor-not-allowed opacity-40",
                      )}
                    >
                      <div className="flex items-center justify-between">
                        <span
                          className="font-display inline-flex size-10 items-center justify-center rounded-xl text-base font-extrabold"
                          style={{ background: p.bg, color: p.fg }}
                        >
                          {p.mark}
                        </span>
                        <span
                          className={cn(
                            "inline-flex size-5 items-center justify-center rounded-full border-2",
                            selected ? "border-primary bg-primary text-white" : "border-line-strong",
                          )}
                        >
                          {selected && <Check className="size-3 stroke-[3]" />}
                        </span>
                      </div>
                      <p className="mt-3 text-sm font-extrabold text-ink">{p.name}</p>
                      <p className="mt-0.5 text-[11px] font-semibold leading-snug text-muted">{p.blurb}</p>
                      {!enabled && <p className="mt-1 text-[10px] font-bold text-rose-500">Disabled by admin</p>}
                    </button>
                  );
                })}
              </div>

              <div className="mt-8">
                <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-primary">Step 2 · Billing details</p>
                <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-line bg-canvas/50 p-4">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Billing name</p>
                    <p className="mt-1 text-sm font-extrabold text-ink">{currentUser.name}</p>
                  </div>
                  <div className="rounded-2xl border border-line bg-canvas/50 p-4">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Email receipt to</p>
                    <p className="mt-1 truncate text-sm font-extrabold text-ink">{currentUser.email}</p>
                  </div>
                </div>
                <div className="mt-3 flex items-start gap-3 rounded-2xl bg-[#E7F6EF] p-4">
                  <ShieldCheck className="mt-0.5 size-5 shrink-0 text-[#087A5B]" />
                  <p className="text-xs font-semibold leading-relaxed text-[#075E48]">
                    Payments are encrypted end to end. In production, {providerLabel(provider)} webhooks activate your
                    access and issue receipts automatically.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={handlePay}
                disabled={processing}
                className="group mt-7 inline-flex w-full items-center justify-center gap-2 rounded-full bg-primary px-6 py-4 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep disabled:cursor-wait disabled:opacity-75"
              >
                {processing ? (
                  <>
                    <Loader2 className="size-4 animate-spin" /> Processing payment…
                  </>
                ) : (
                  <>
                    Pay {money(amount)} with {providerLabel(provider)}
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </>
                )}
              </button>
              <p className="mt-3 text-center text-[11px] font-semibold text-muted">
                Demo mode only · no card required · no real charge
              </p>
            </div>

            {/* Summary */}
            <aside className="rounded-[32px] border border-line bg-white p-6 shadow-card lg:sticky lg:top-6">
              <p className="text-[11px] font-extrabold uppercase tracking-[0.16em] text-muted">Order summary</p>

              <div className="mt-4 flex items-start gap-3">
                {cover ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={cover} alt="" className="size-16 shrink-0 rounded-2xl object-cover" />
                ) : (
                  <span className="inline-flex size-16 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                    <Sparkles className="size-7" />
                  </span>
                )}
                <div className="min-w-0">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.12em]" style={{ color: accent }}>
                    {itemKind}
                  </p>
                  <p className="mt-0.5 font-display text-base font-extrabold leading-snug text-ink">{title}</p>
                  {institution && (
                    <p className="mt-1 flex items-center gap-1.5 text-xs font-semibold text-muted">
                      <Building2 className="size-3.5" /> {institution.name}
                    </p>
                  )}
                </div>
              </div>

              {type === "subscription" && plan && (
                <div className="mt-4 rounded-2xl bg-canvas p-3.5">
                  <p className="text-xs font-extrabold text-ink">{plan.tagline}</p>
                  <ul className="mt-2.5 space-y-2">
                    {plan.features.slice(0, 4).map((f) => (
                      <li key={f} className="flex items-start gap-2 text-[11px] font-semibold leading-relaxed text-ink-soft">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-mint" strokeWidth={3} /> {f}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {type === "program" && program && (
                <div className="mt-4 rounded-2xl bg-canvas p-3.5">
                  <p className="flex items-center gap-1.5 text-xs font-extrabold text-ink">
                    <Layers className="size-3.5 text-primary" /> {programCourses.length} courses included
                  </p>
                  <ul className="mt-2 space-y-1.5">
                    {programCourses.map((c) => (
                      <li key={c.id} className="flex items-start gap-2 text-[11px] font-semibold leading-relaxed text-ink-soft">
                        <Check className="mt-0.5 size-3.5 shrink-0 text-mint" strokeWidth={3} /> {c.title}
                      </li>
                    ))}
                  </ul>
                </div>
              )}

              {type === "course" && course && (
                <div className="mt-4 rounded-2xl bg-canvas p-3.5">
                  <p className="text-xs font-extrabold text-ink">{course.durationWeeks} weeks · {course.level}</p>
                  <p className="mt-1 flex items-start gap-1.5 text-[11px] font-semibold leading-relaxed text-ink-soft">
                    <CheckCircle2 className="mt-0.5 size-3.5 shrink-0 text-mint" /> Certificate of completion included
                  </p>
                </div>
              )}

              <div className="mt-5 space-y-2.5 border-t border-line pt-4 text-sm">
                <div className="flex items-center justify-between text-ink-soft">
                  <span className="font-semibold">
                    {plan ? (billing === "annual" ? "Annual membership" : "Monthly membership") : itemKind}
                  </span>
                  <span className="font-extrabold text-ink">{money(amount)}</span>
                </div>
                <div className="flex items-center justify-between text-ink-soft">
                  <span className="font-semibold">Taxes (demo)</span>
                  <span className="font-extrabold text-ink">$0</span>
                </div>
                <div className="flex items-baseline justify-between border-t border-line pt-3">
                  <span className="font-display text-base font-extrabold text-ink">Total due today</span>
                  <span className="font-display text-3xl font-extrabold text-ink">{money(amount)}</span>
                </div>
                <p className="text-right text-[11px] font-semibold text-muted">USD · billed {plan ? billing : "once"}</p>
              </div>

              <div className="mt-5 flex items-start gap-2 text-[11px] font-medium leading-relaxed text-muted">
                <Lock className="mt-0.5 size-3.5 shrink-0" />
                {plan
                  ? "Cancel anytime. Your access stays open until the end of the billing period, and earned certificates stay yours."
                  : "30-day demo guarantee. Certificates remain yours even if you later cancel a subscription."}
              </div>
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
