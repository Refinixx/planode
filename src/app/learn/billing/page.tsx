"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Check,
  CheckCircle2,
  CreditCard,
  Download,
  ReceiptText,
  ShieldCheck,
  Sparkles,
  XCircle,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Modal, Pill } from "@/components/ui";
import { useDemo } from "@/lib/store";
import {
  activeSubscription,
  cn,
  formatDate,
  money,
  providerLabel,
} from "@/lib/utils";

export default function LearnBillingPage() {
  const { state, currentUser, cancelSubscription, reactivateSubscription, toast } = useDemo();
  const [confirmOpen, setConfirmOpen] = useState(false);
  if (!currentUser) return null;

  const sub = activeSubscription(state, currentUser.id);
  const plan = sub ? state.plans.find((p) => p.id === sub.planId) : null;
  const transactions = state.transactions
    .filter((t) => t.userId === currentUser.id)
    .sort((a, b) => b.date.localeCompare(a.date));
  const amount = sub && plan ? (sub.billing === "annual" ? plan.annualPrice : plan.monthlyPrice) : 0;

  const downloadReceipt = (reference: string) => {
    const trx = transactions.find((t) => t.reference === reference);
    if (!trx) return;
    const lines = [
      "Planode — payment receipt (DEMO)",
      "----------------------------------------",
      `Receipt reference: ${trx.reference}`,
      `Date: ${formatDate(trx.date)}`,
      `Billed to: ${currentUser.name} <${currentUser.email}>`,
      `Description: ${trx.description}`,
      `Provider: ${providerLabel(trx.provider)} (demo)`,
      `Amount: ${money(trx.amount)} USD`,
      `Status: ${trx.status.toUpperCase()}`,
      "",
      "This is a demo receipt. No real payment was processed.",
      "Planode learning · Learn without limits",
    ];
    const blob = new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" });
    const href = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = href;
    a.download = `planode-receipt-${trx.reference}.txt`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    URL.revokeObjectURL(href);
    toast("Receipt downloaded.", "success");
  };

  return (
    <AppShell workspace="learn">
      <div className="mb-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Account</p>
        <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Billing & plan</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
          Manage your membership, see every receipt and stay in control. All prices are in USD and demo payments never charge a real card.
        </p>
      </div>

      {sub && plan ? (
        <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_340px]">
          <div className="min-w-0 space-y-6">
            {/* Current plan */}
            <section className="relative overflow-hidden rounded-[32px] bg-ink p-6 text-white shadow-[0_10px_24px_-22px_rgba(20,20,43,0.3)] sm:p-8">
              <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-30" />
              <div className="pointer-events-none absolute -right-16 -top-20 size-72 rounded-full bg-primary/60 blur-[90px]" />
              <div className="pointer-events-none absolute -bottom-24 left-1/3 size-64 rounded-full bg-coral/35 blur-[90px]" />
              <div className="relative">
                <div className="flex flex-wrap items-start justify-between gap-4">
                  <div>
                    <Pill tone="outline" className="border-white/15 bg-white/10 text-white">
                      <Sparkles className="size-3.5" /> Current plan
                    </Pill>
                    <h2 className="font-display mt-4 text-3xl font-extrabold leading-tight sm:text-4xl">
                      {plan.name}
                      {sub.cancelAtPeriodEnd && <span className="ml-3 align-middle text-base font-bold text-amber">· ending soon</span>}
                    </h2>
                    <p className="mt-2 max-w-lg text-sm leading-relaxed text-white/65">{plan.description}</p>
                  </div>
                  <div className="rounded-[22px] bg-white/10 px-5 py-4 text-right backdrop-blur">
                    <p className="font-display text-3xl font-extrabold leading-none">{money(amount)}</p>
                    <p className="mt-1 text-[11px] font-bold text-white/55">per {sub.billing === "annual" ? "year" : "month"} · USD</p>
                  </div>
                </div>

                <div className="mt-7 grid grid-cols-1 gap-3 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white/8 px-4 py-3.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-white/45">Status</p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-extrabold">
                      <span className={cn("size-2 rounded-full", sub.cancelAtPeriodEnd ? "bg-amber" : "bg-emerald-400")} />
                      {sub.cancelAtPeriodEnd ? "Cancels at period end" : "Active"}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/8 px-4 py-3.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-white/45">{sub.cancelAtPeriodEnd ? "Access ends" : "Renews on"}</p>
                    <p className="mt-1 inline-flex items-center gap-1.5 text-sm font-extrabold">
                      <CalendarDays className="size-3.5 text-amber" /> {formatDate(sub.renewsAt)}
                    </p>
                  </div>
                  <div className="rounded-2xl bg-white/8 px-4 py-3.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-white/45">Member since</p>
                    <p className="mt-1 text-sm font-extrabold">{formatDate(sub.startedAt)}</p>
                  </div>
                </div>

                {sub.cancelAtPeriodEnd && (
                  <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-amber/30 bg-amber/10 px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
                    <p className="text-xs font-semibold leading-relaxed text-white/80">
                      Your plan won&apos;t renew. You&apos;ll keep full access until {formatDate(sub.renewsAt)} — and your certificates stay yours forever.
                    </p>
                    <button
                      type="button"
                      onClick={() => {
                        reactivateSubscription();
                        toast("Welcome back! Your plan will continue as before.", "success");
                      }}
                      className="inline-flex shrink-0 items-center justify-center rounded-full bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-primary hover:text-white"
                    >
                      Resume plan
                    </button>
                  </div>
                )}

                <div className="mt-7 flex flex-wrap gap-3">
                  <Link href="/pricing" className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:bg-primary hover:text-white">
                    Compare plans <ArrowRight className="size-4" />
                  </Link>
                  {!sub.cancelAtPeriodEnd && (
                    <button
                      type="button"
                      onClick={() => setConfirmOpen(true)}
                      className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/10"
                    >
                      Cancel plan
                    </button>
                  )}
                </div>
              </div>
            </section>

            {/* Included */}
            <section className="rounded-[28px] border border-line bg-white p-6 shadow-card">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Included in {plan.name}</p>
              <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Everything you can do right now.</h2>
              <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {plan.features.map((feature) => (
                  <div key={feature} className="flex items-start gap-2.5 rounded-2xl bg-canvas/70 px-4 py-3">
                    <span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-mint-soft text-[#087A5B]">
                      <Check className="size-3 stroke-[3]" />
                    </span>
                    <span className="text-sm font-semibold leading-relaxed text-ink-soft">{feature}</span>
                  </div>
                ))}
              </div>
            </section>

            {/* History */}
            <section className="rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
              <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Billing history</p>
                  <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Payments & receipts</h2>
                </div>
                <span className="inline-flex items-center gap-2 text-xs font-semibold text-muted"><ReceiptText className="size-4" /> {transactions.length} payment{transactions.length === 1 ? "" : "s"}</span>
              </div>

              {transactions.length === 0 ? (
                <p className="mt-5 rounded-2xl bg-canvas px-4 py-6 text-center text-sm text-muted">No payments yet. Your receipts will appear here after checkout.</p>
              ) : (
                <div className="scroll-slim mt-4 overflow-x-auto">
                  <table className="w-full min-w-[620px] border-collapse text-left">
                    <thead>
                      <tr className="border-b border-line text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                        <th className="pb-3 pl-1 font-extrabold">Date</th>
                        <th className="pb-3 font-extrabold">Description</th>
                        <th className="pb-3 font-extrabold">Method</th>
                        <th className="pb-3 text-right font-extrabold">Amount</th>
                        <th className="pb-3 text-right font-extrabold">Receipt</th>
                      </tr>
                    </thead>
                    <tbody>
                      {transactions.map((trx) => (
                        <tr key={trx.id} className="border-b border-line/70 text-sm last:border-0">
                          <td className="whitespace-nowrap py-4 pl-1 text-xs font-semibold text-muted">{formatDate(trx.date)}</td>
                          <td className="py-4 pr-4">
                            <p className="font-bold text-ink">{trx.description}</p>
                            <p className="mt-0.5 text-[11px] font-semibold text-muted">Ref {trx.reference}</p>
                          </td>
                          <td className="whitespace-nowrap py-4 pr-4 text-xs font-bold text-ink-soft">{providerLabel(trx.provider)}</td>
                          <td className="whitespace-nowrap py-4 pr-4 text-right font-extrabold text-ink">{money(trx.amount)}</td>
                          <td className="py-4 text-right">
                            <button
                              type="button"
                              onClick={() => downloadReceipt(trx.reference)}
                              className="inline-flex items-center gap-1.5 rounded-full border border-line px-3 py-2 text-[11px] font-bold text-ink-soft transition hover:border-ink hover:text-ink"
                            >
                              <Download className="size-3.5" /> Receipt
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

          {/* Side rail */}
          <aside className="space-y-5 xl:sticky xl:top-24">
            <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Payment method</p>
                <CreditCard className="size-5 text-primary" />
              </div>
              <div className="mt-4 flex items-center gap-3 rounded-2xl bg-canvas p-4">
                <span className="font-display inline-flex size-11 items-center justify-center rounded-xl bg-white text-base font-extrabold text-ink shadow-sm">••</span>
                <div>
                  <p className="text-sm font-extrabold text-ink">Demo card ending 4242</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-muted">Processed by {providerLabel(sub.provider)}</p>
                </div>
              </div>
              <p className="mt-4 flex items-start gap-2 text-[11px] font-medium leading-relaxed text-muted">
                <ShieldCheck className="mt-0.5 size-4 shrink-0 text-mint" />
                In production, card details are tokenised by the provider and never touch plan&apos;s servers.
              </p>
            </div>

            <div className="rounded-[28px] bg-[#FFE9DA] p-5">
              <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white text-[#B23A17] shadow-sm"><Sparkles className="size-5" /></span>
              <h3 className="font-display mt-4 text-lg font-extrabold leading-tight text-ink">Switch plans anytime</h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                On Learner and want live cohorts? Move to All Access whenever you like. Changes apply immediately in this demo.
              </p>
              <Link href="/pricing" className="group mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-ink transition hover:text-[#B23A17]">
                See all plans <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
              </Link>
            </div>

            <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
              <h3 className="font-display text-lg font-extrabold text-ink">Need a hand?</h3>
              <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                Questions about a payment or your plan? Our learner support team usually replies within one working day.
              </p>
              <button
                type="button"
                onClick={() => toast("Support inbox opened (demo). We'll get back to you shortly.", "info")}
                className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary"
              >
                Contact support <ArrowRight className="size-3.5" />
              </button>
            </div>
          </aside>
        </div>
      ) : (
        <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-[1.1fr_0.9fr]">
          <section className="relative overflow-hidden rounded-[32px] border border-line bg-white p-6 shadow-card sm:p-9">
            <span className="inline-flex size-12 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep"><Sparkles className="size-6" /></span>
            <h2 className="font-display mt-5 text-3xl font-extrabold leading-tight text-ink">You don&apos;t have an active plan yet.</h2>
            <p className="mt-3 max-w-lg text-sm leading-relaxed text-ink-soft">
              Choose Learner for self-paced courses, or All Access for live cohorts, mentor feedback and every professional certificate. You can also buy a single course from its page.
            </p>
            <div className="mt-6 flex flex-wrap gap-3">
              <Link href="/pricing" className="group inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary-deep">
                Explore plans <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
              <Link href="/courses" className="inline-flex items-center gap-2 rounded-full border border-line px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink">
                Browse courses
              </Link>
            </div>
          </section>
          <section className="rounded-[32px] bg-ink p-6 text-white sm:p-8">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/50">Recent payments</p>
            <h3 className="font-display mt-1 text-xl font-extrabold">Your receipts</h3>
            <div className="mt-4 space-y-2">
              {transactions.length === 0 ? (
                <p className="rounded-2xl bg-white/8 px-4 py-4 text-xs font-semibold text-white/60">No payments yet.</p>
              ) : (
                transactions.slice(0, 4).map((t) => (
                  <div key={t.id} className="flex items-center justify-between gap-3 rounded-2xl bg-white/8 px-4 py-3">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold">{t.description}</p>
                      <p className="mt-0.5 text-[10px] font-semibold text-white/50">{formatDate(t.date)} · {providerLabel(t.provider)}</p>
                    </div>
                    <span className="shrink-0 text-sm font-extrabold">{money(t.amount)}</span>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      )}

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Cancel your plan?"
        description="You'll keep full access until the end of your current billing period. After that, your subscription won't renew."
        size="sm"
      >
        <div className="rounded-2xl bg-canvas p-4 text-sm font-semibold text-ink-soft">
          <p className="flex items-center gap-2"><CheckCircle2 className="size-4 text-mint" /> Access continues until {sub ? formatDate(sub.renewsAt) : "the end of your period"}.</p>
          <p className="mt-2 flex items-center gap-2"><CheckCircle2 className="size-4 text-mint" /> Your progress and certificates are kept forever.</p>
          <p className="mt-2 flex items-center gap-2"><XCircle className="size-4 text-coral" /> You won&apos;t be billed again after this period.</p>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={() => setConfirmOpen(false)}
            className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
          >
            Keep my plan
          </button>
          <button
            type="button"
            onClick={() => {
              cancelSubscription();
              setConfirmOpen(false);
              toast("Your plan will end at the close of this billing period.", "info");
            }}
            className="inline-flex items-center justify-center rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-600"
          >
            Cancel at period end
          </button>
        </div>
      </Modal>
    </AppShell>
  );
}
