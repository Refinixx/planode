"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Banknote,
  Building2,
  CalendarDays,
  CheckCircle2,
  Clock,
  Info,
  Landmark,
  Save,
  ShieldCheck,
  Sparkles,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Modal, Pill, FieldLabel, inputClass } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { useDemo } from "@/lib/store";
import { cn, formatDate, getInstitution, money } from "@/lib/utils";

function Toggle({ checked, onChange, label }: { checked: boolean; onChange: (v: boolean) => void; label: string }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn("relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition", checked ? "bg-primary" : "bg-line-strong")}
    >
      <span className={cn("inline-block size-[18px] rounded-full bg-white shadow-sm transition", checked ? "translate-x-[22px]" : "translate-x-[3px]")} />
    </button>
  );
}

export default function AdminPayoutsPage() {
  const { state, currentUser, updateSettings, runPayouts, markPayoutPaid, toast } = useDemo();
  const [filter, setFilter] = useState<"all" | "scheduled" | "paid">("all");
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [payoutDay, setPayoutDay] = useState(String(state.settings.payoutDay));
  const [platformFee, setPlatformFee] = useState(String(state.settings.platformFeePercent));
  const [autoPayouts, setAutoPayouts] = useState(state.settings.autoPayouts);

  if (!currentUser) return null;

  const scheduled = state.payouts.filter((p) => p.status === "scheduled");
  const paid = state.payouts.filter((p) => p.status === "paid");
  const scheduledTotal = scheduled.reduce((s, p) => s + p.amount, 0);
  const paidTotal = paid.reduce((s, p) => s + p.amount, 0);
  const nextDate = scheduled[0]?.scheduledFor ?? null;
  const visible = state.payouts
    .filter((p) => (filter === "all" ? true : p.status === filter))
    .sort((a, b) => {
      if (a.status !== b.status) return a.status === "scheduled" ? -1 : 1;
      return (b.paidAt ?? b.scheduledFor).localeCompare(a.paidAt ?? a.scheduledFor);
    });

  const saveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    const day = Math.max(1, Math.min(28, Math.round(Number(payoutDay) || 5)));
    const fee = Math.max(0, Math.min(50, Math.round(Number(platformFee) || 0)));
    updateSettings({ payoutDay: day, platformFeePercent: fee, autoPayouts });
    setPayoutDay(String(day));
    setPlatformFee(String(fee));
    toast("Payout settings saved. New payouts will use these rules.", "success");
  };

  const confirmRun = () => {
    runPayouts();
    setConfirmOpen(false);
    toast(`${scheduled.length} payouts released · ${money(scheduledTotal)} sent to partner institutions.`, "success");
  };

  return (
    <AppShell workspace="admin">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Institution finance</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Payouts</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Automated monthly payouts to partner institutions. Planode keeps the platform fee and sends each partner its revenue share from paid course and program sales.
          </p>
        </div>
        <button
          type="button"
          onClick={() => (scheduled.length > 0 ? setConfirmOpen(true) : toast("No scheduled payouts to run.", "info"))}
          disabled={scheduled.length === 0}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none"
        >
          <Banknote className="size-4" /> Run scheduled payouts
        </button>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Scheduled next", value: money(scheduledTotal), hint: scheduled.length > 0 ? `${scheduled.length} institutions · ${nextDate ? formatDate(nextDate) : ""}` : "Everything settled", icon: Clock, bg: "bg-[#FFF3D6]", fg: "text-[#8A5A00]" },
          { label: "Paid to date", value: money(paidTotal), hint: `${paid.length} completed payouts`, icon: CheckCircle2, bg: "bg-mint-soft", fg: "text-[#087A5B]" },
          { label: "Partner institutions", value: state.institutions.length, hint: "On active revenue-share agreements", icon: Building2, bg: "bg-primary-soft", fg: "text-primary-deep" },
          { label: "Platform fee", value: `${state.settings.platformFeePercent}%`, hint: `Institutions keep ${100 - state.settings.platformFeePercent}% by default`, icon: Wallet, bg: "bg-[#FFE9DA]", fg: "text-[#B23A17]" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-[26px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${s.bg} ${s.fg}`}><Icon className="size-5" /></span>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{s.label}</span>
              </div>
              <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{s.value}</p>
              <p className="mt-1.5 text-xs font-semibold text-muted">{s.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        <div className="min-w-0 space-y-6">
          {/* Payout table */}
          <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
            <div className="flex flex-col gap-3 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Payout register</p>
                <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Institution payouts</h2>
              </div>
              <div className="inline-flex w-fit rounded-full border border-line bg-canvas p-1">
                {(["all", "scheduled", "paid"] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className={cn(
                      "rounded-full px-3.5 py-2 text-xs font-bold capitalize transition",
                      filter === f ? "bg-ink text-white" : "text-ink-soft hover:text-ink",
                    )}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {visible.length === 0 ? (
              <p className="px-6 py-12 text-center text-sm text-muted">No payouts in this view.</p>
            ) : (
              <div className="scroll-slim overflow-x-auto">
                <table className="w-full min-w-[640px] border-collapse text-left">
                  <thead>
                    <tr className="border-b border-line text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                      <th className="px-5 pb-3 pt-4 font-extrabold sm:px-6">Institution & period</th>
                      <th className="px-4 pb-3 pt-4 text-right font-extrabold">Gross sales · share</th>
                      <th className="px-4 pb-3 pt-4 text-right font-extrabold">Payout</th>
                      <th className="px-4 pb-3 pt-4 font-extrabold">Status</th>
                      <th className="px-5 pb-3 pt-4 text-right font-extrabold sm:px-6">Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {visible.map((p) => {
                      const inst = getInstitution(state, p.institutionId);
                      return (
                        <tr key={p.id} className="border-b border-line/70 last:border-0">
                          <td className="px-5 py-4 sm:px-6">
                            <div className="flex items-center gap-3">
                              <span className="font-display inline-flex size-10 shrink-0 items-center justify-center rounded-2xl text-[11px] font-extrabold" style={{ background: inst?.soft, color: inst?.accent }}>{inst?.initials}</span>
                              <div className="min-w-0">
                                <p className="truncate text-sm font-extrabold text-ink">{inst?.name}</p>
                                <p className="mt-0.5 whitespace-nowrap text-[11px] font-semibold text-muted">
                                  {p.period} · {p.status === "paid" ? (p.paidAt ? `paid ${formatDate(p.paidAt, { year: false })}` : `paid ${formatDate(p.scheduledFor, { year: false })}`) : `scheduled ${formatDate(p.scheduledFor, { year: false })}`}
                                </p>
                                <p className="mt-0.5 hidden whitespace-nowrap text-[10px] font-semibold text-muted/70 sm:block">Ref {p.reference ?? "pending"}</p>
                              </div>
                            </div>
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-right">
                            <p className="text-sm font-bold text-ink-soft">{money(p.gross)}</p>
                            <p className="mt-0.5 text-[11px] font-semibold text-muted">{Math.round(p.rate * 100)}% share</p>
                          </td>
                          <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-extrabold text-ink">{money(p.amount)}</td>
                          <td className="px-4 py-4">
                            <Pill tone={p.status === "paid" ? "success" : "amber"}>{p.status === "paid" ? "Paid" : "Scheduled"}</Pill>
                          </td>
                          <td className="px-5 py-4 text-right sm:px-6">
                            {p.status === "paid" ? (
                              <span className="inline-flex items-center gap-1.5 text-xs font-bold text-[#087A5B]"><CheckCircle2 className="size-4" /> Settled</span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => {
                                  markPayoutPaid(p.id);
                                  toast(`${inst?.name} payout marked as paid.`, "success");
                                }}
                                className="rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
                              >
                                Mark paid
                              </button>
                            )}
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          {/* Institution agreements */}
          <section className="rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
            <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Agreements</p>
                <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Revenue share by institution</h2>
              </div>
              <Link href="/admin/institutions" className="text-xs font-extrabold text-primary transition hover:text-primary-deep">Manage institutions →</Link>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              {state.institutions.map((inst) => {
                const instPaid = state.payouts.filter((p) => p.institutionId === inst.id && p.status === "paid").reduce((s, p) => s + p.amount, 0);
                return (
                  <div key={inst.id} className="flex items-center gap-3 rounded-2xl bg-canvas/70 p-3.5">
                    <span className="font-display inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-xs font-extrabold" style={{ background: inst.soft, color: inst.accent }}>{inst.initials}</span>
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-sm font-extrabold text-ink">{inst.name}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-muted">Keeps {Math.round(inst.revenueShare * 100)}% · Paid {money(instPaid)} to date</p>
                    </div>
                    <div className="h-2 w-20 shrink-0 overflow-hidden rounded-full bg-white">
                      <div className="h-full rounded-full" style={{ width: `${inst.revenueShare * 100}%`, background: inst.accent }} />
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right rail */}
        <aside className="space-y-5 xl:sticky xl:top-24">
          <form onSubmit={saveSettings} className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Automation</p>
                <h3 className="font-display mt-1 text-lg font-extrabold text-ink">Payout settings</h3>
              </div>
              <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]"><Landmark className="size-5" /></span>
            </div>

            <div className="mt-4 flex items-center justify-between gap-3 rounded-2xl bg-canvas/70 px-3.5 py-3">
              <div>
                <p className="text-xs font-extrabold text-ink">Automated monthly payouts</p>
                <p className="mt-0.5 text-[10px] font-semibold leading-snug text-muted">Run automatically on your payout day</p>
              </div>
              <Toggle checked={autoPayouts} onChange={setAutoPayouts} label="Automated monthly payouts" />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-3">
              <div>
                <FieldLabel htmlFor="payout-day">Payout day</FieldLabel>
                <Select
                  id="payout-day"
                  value={payoutDay}
                  onChange={setPayoutDay}
                  ariaLabel="Payout day"
                  options={Array.from({ length: 28 }, (_, i) => i + 1).map((d) => ({
                    value: String(d),
                    label: `${d === 1 ? "1st" : d === 2 ? "2nd" : d === 3 ? "3rd" : `${d}th`} of month`,
                  }))}
                />
              </div>
              <div>
                <FieldLabel htmlFor="platform-fee" hint="%">Platform fee</FieldLabel>
                <div className="relative">
                  <input id="platform-fee" type="number" min={0} max={50} value={platformFee} onChange={(e) => setPlatformFee(e.target.value)} className={cn(inputClass, "pr-8")} />
                  <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-muted">%</span>
                </div>
              </div>
            </div>

            <div className="mt-4 rounded-2xl bg-canvas/70 px-3.5 py-3 text-[11px] font-semibold leading-relaxed text-muted">
              Payout rail: <span className="font-extrabold text-ink">{state.settings.payoutProvider}</span>. Each institution&apos;s own revenue-share agreement takes precedence over the default fee.
            </div>

            <button type="submit" className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary">
              <Save className="size-4" /> Save payout settings
            </button>
            {state.settings.lastPayoutRun && (
              <p className="mt-3 text-center text-[11px] font-semibold text-muted">Last run {formatDate(state.settings.lastPayoutRun, { year: false })}</p>
            )}
          </form>

          <div className="relative overflow-hidden rounded-[28px] bg-ink p-5 text-white">
            <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-25" />
            <div className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-primary/60 blur-3xl" />
            <div className="relative">
              <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white/10"><ShieldCheck className="size-5" /></span>
              <h3 className="font-display mt-4 text-lg font-extrabold">How the split works</h3>
              <div className="mt-4 space-y-3 text-xs leading-relaxed text-white/70">
                <p><span className="font-extrabold text-white">1. Learner pays in USD.</span> Subscriptions, course seats and program bundles are collected by Planode through Paystack, Stripe or Flutterwave.</p>
                <p><span className="font-extrabold text-white">2. Revenue is attributed.</span> Course and program sales are allocated to the offering institution. Subscription revenue is pooled and settled by agreed partner share.</p>
                <p><span className="font-extrabold text-white">3. Payout is sent.</span> On payout day, transfers are initiated automatically and reconciliation references are stored here.</p>
              </div>
              <div className="mt-5 flex items-start gap-2 rounded-2xl bg-white/8 px-3.5 py-3 text-[11px] font-medium leading-relaxed text-white/55">
                <Info className="mt-0.5 size-3.5 shrink-0" /> Demo mode simulates transfers. Production requires provider transfers / Connect accounts and KYC for each institution.
              </div>
            </div>
          </div>

          <div className="rounded-[28px] bg-[#FFE9DA] p-5">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white text-[#B23A17] shadow-sm"><Sparkles className="size-5" /></span>
            <h3 className="font-display mt-4 text-lg font-extrabold leading-tight text-ink">Payouts build trust</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              Partners who see transparent, on-time payouts publish more courses and teach more cohorts. Keep the payout register reconciled with transactions in your finance tool.
            </p>
            <Link href="/admin/subscriptions" className="group mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-ink transition hover:text-[#B23A17]">
              View subscriptions & revenue <CalendarDays className="size-3.5" />
            </Link>
          </div>
        </aside>
      </div>

      <Modal
        open={confirmOpen}
        onClose={() => setConfirmOpen(false)}
        title="Release scheduled payouts?"
        description="This simulates sending each partner institution its share through the configured payout rail. In production this action initiates real transfers."
        size="sm"
      >
        <div className="rounded-2xl bg-canvas p-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-semibold text-ink-soft">Institutions</span>
            <span className="font-extrabold text-ink">{scheduled.length}</span>
          </div>
          <div className="mt-2 flex items-center justify-between text-sm">
            <span className="font-semibold text-ink-soft">Total to send</span>
            <span className="font-display text-xl font-extrabold text-ink">{money(scheduledTotal)}</span>
          </div>
        </div>
        <div className="mt-5 flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setConfirmOpen(false)} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            Not yet
          </button>
          <button type="button" onClick={confirmRun} className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep">
            <Banknote className="size-4" /> Release {money(scheduledTotal)}
          </button>
        </div>
      </Modal>
    </AppShell>
  );
}
