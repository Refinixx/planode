"use client";

import { useState } from "react";
import {
  Check,
  CreditCard,
  Save,
  ShieldCheck,
  Sparkles,
  TrendingUp,
  Users,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Avatar, FieldLabel, Pill, inputClass } from "@/components/ui";
import { useDemo } from "@/lib/store";
import type { PaymentProvider, Plan } from "@/lib/types";
import {
  activeSubscription,
  cn,
  formatDate,
  money,
  planForSubscription,
  providerLabel,
} from "@/lib/utils";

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

const PROVIDER_META: Record<PaymentProvider, { mark: string; bg: string; fg: string; blurb: string }> = {
  paystack: { mark: "P", bg: "#E6F7F1", fg: "#087A5B", blurb: "Cards, bank & mobile money" },
  stripe: { mark: "S", bg: "#EEF0FF", fg: "#4338CA", blurb: "Global cards & wallets" },
  flutterwave: { mark: "F", bg: "#FFF1E4", fg: "#C2410C", blurb: "Cards & local methods" },
};

function PlanEditorCard({ plan }: { plan: Plan }) {
  const { updatePlan, toast } = useDemo();
  const [monthly, setMonthly] = useState(String(plan.monthlyPrice));
  const [annual, setAnnual] = useState(String(plan.annualPrice));
  const [tagline, setTagline] = useState(plan.tagline);
  const [featuresText, setFeaturesText] = useState(plan.features.join("\n"));
  const [popular, setPopular] = useState(plan.popular);
  const [liveCohorts, setLiveCohorts] = useState(plan.includesLiveCohorts);

  const save = (e: React.FormEvent) => {
    e.preventDefault();
    const m = Number(monthly);
    const a = Number(annual);
    if (!Number.isFinite(m) || m < 0 || !Number.isFinite(a) || a < 0) {
      toast("Enter valid monthly and annual prices.", "error");
      return;
    }
    const features = featuresText.split("\n").map((s) => s.trim()).filter(Boolean);
    if (features.length === 0) {
      toast("Add at least one plan feature.", "error");
      return;
    }
    updatePlan(plan.id, {
      monthlyPrice: Math.round(m),
      annualPrice: Math.round(a),
      tagline: tagline.trim() || plan.tagline,
      features,
      popular,
      includesLiveCohorts: liveCohorts,
    });
    toast(`${plan.name} plan updated. Public pricing reflects the change instantly.`, "success");
  };

  return (
    <form onSubmit={save} className="flex flex-col rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-2xl font-extrabold text-ink">{plan.name}</h2>
            {popular && <Pill tone="primary">Most popular</Pill>}
            {plan.includesLiveCohorts && <Pill tone="mint">Live cohorts</Pill>}
          </div>
          <p className="mt-1 text-xs font-semibold text-muted">Plan ID: {plan.id}</p>
        </div>
        <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep"><CreditCard className="size-5" /></span>
      </div>

      <div className="mt-5">
        <FieldLabel htmlFor={`tagline-${plan.id}`}>Tagline</FieldLabel>
        <input id={`tagline-${plan.id}`} value={tagline} onChange={(e) => setTagline(e.target.value)} className={inputClass} />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <FieldLabel htmlFor={`monthly-${plan.id}`} hint="USD / month">Monthly price</FieldLabel>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display font-extrabold text-ink">$</span>
            <input id={`monthly-${plan.id}`} type="number" min={0} value={monthly} onChange={(e) => setMonthly(e.target.value)} className={cn(inputClass, "pl-8 font-display text-lg font-extrabold")} />
          </div>
        </div>
        <div>
          <FieldLabel htmlFor={`annual-${plan.id}`} hint="USD / year">Annual price</FieldLabel>
          <div className="relative">
            <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 font-display font-extrabold text-ink">$</span>
            <input id={`annual-${plan.id}`} type="number" min={0} value={annual} onChange={(e) => setAnnual(e.target.value)} className={cn(inputClass, "pl-8 font-display text-lg font-extrabold")} />
          </div>
        </div>
      </div>
      {Number(monthly) > 0 && Number(annual) > 0 && (
        <p className="mt-2 text-[11px] font-semibold text-muted">
          Annual saves {Math.max(0, Math.round((1 - Number(annual) / (Number(monthly) * 12)) * 100))}% · {money(Math.round(Number(annual) / 12))}/mo effective
        </p>
      )}

      <div className="mt-4 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-canvas/70 px-3.5 py-3">
          <div>
            <p className="text-xs font-extrabold text-ink">Highlight as most popular</p>
            <p className="text-[10px] font-semibold text-muted">Shown with a badge on pricing</p>
          </div>
          <Toggle checked={popular} onChange={setPopular} label="Most popular" />
        </div>
        <div className="flex items-center justify-between gap-3 rounded-2xl bg-canvas/70 px-3.5 py-3">
          <div>
            <p className="text-xs font-extrabold text-ink">Includes live cohorts</p>
            <p className="text-[10px] font-semibold text-muted">Unlocks hybrid & live courses</p>
          </div>
          <Toggle checked={liveCohorts} onChange={setLiveCohorts} label="Includes live cohorts" />
        </div>
      </div>

      <div className="mt-4 flex-1">
        <FieldLabel htmlFor={`features-${plan.id}`} hint="one per line">Features</FieldLabel>
        <textarea
          id={`features-${plan.id}`}
          value={featuresText}
          onChange={(e) => setFeaturesText(e.target.value)}
          rows={6}
          className="w-full resize-y rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-relaxed text-ink focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
        />
      </div>

      <div className="mt-4 flex items-center justify-between gap-3 border-t border-line pt-4">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-muted"><Check className="size-3.5 text-mint" /> Changes apply to new checkouts immediately</span>
        <button type="submit" className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary">
          <Save className="size-3.5" /> Save plan
        </button>
      </div>
    </form>
  );
}

export default function AdminSubscriptionsPage() {
  const { state, updateSettings, toast } = useDemo();

  const subs = [...state.subscriptions].sort((a, b) => b.startedAt.localeCompare(a.startedAt));
  const active = subs.filter((s) => s.status === "active");
  const mrr = active.reduce((sum, s) => {
    const plan = state.plans.find((p) => p.id === s.planId);
    if (!plan) return sum;
    return sum + (s.billing === "annual" ? plan.annualPrice / 12 : plan.monthlyPrice);
  }, 0);
  const annualShare = active.length > 0 ? Math.round((active.filter((s) => s.billing === "annual").length / active.length) * 100) : 0;
  const planRevenue = state.transactions.filter((t) => t.planId && t.status === "paid").reduce((sum, t) => sum + t.amount, 0);

  const toggleProvider = (id: PaymentProvider, enabled: boolean) => {
    updateSettings({ paymentProviders: { ...state.settings.paymentProviders, [id]: enabled } });
    toast(`${providerLabel(id)} ${enabled ? "enabled" : "disabled"} for checkout.`, "info");
  };

  return (
    <AppShell workspace="admin">
      <div className="mb-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Revenue</p>
        <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Subscriptions & plans</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
          Set membership prices, choose which plans include live cohorts and manage payment providers. Every price is in USD and changes apply instantly.
        </p>
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Monthly recurring revenue", value: money(Math.round(mrr)), hint: `${active.length} active subscribers · normalized to monthly`, icon: TrendingUp, bg: "bg-primary-soft", fg: "text-primary-deep" },
          { label: "Active subscribers", value: active.length, hint: `${subs.length - active.length} cancelled or lapsed`, icon: Users, bg: "bg-mint-soft", fg: "text-[#087A5B]" },
          { label: "Annual plan share", value: `${annualShare}%`, hint: "Of active subscribers", icon: Sparkles, bg: "bg-[#FFE9DA]", fg: "text-[#B23A17]" },
          { label: "Plan payments collected", value: money(planRevenue), hint: "All time · subscriptions only", icon: Wallet, bg: "bg-[#FFF3D6]", fg: "text-[#8A5A00]" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-[26px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${s.bg} ${s.fg}`}><Icon className="size-5" /></span>
                <span className="text-right text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{s.label}</span>
              </div>
              <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{s.value}</p>
              <p className="mt-1.5 text-xs font-semibold text-muted">{s.hint}</p>
            </div>
          );
        })}
      </div>

      {/* Plan editor cards */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        {state.plans.map((plan) => (
          <PlanEditorCard key={plan.id} plan={plan} />
        ))}
      </div>

      {/* Payment providers */}
      <section className="mt-6 rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Checkout</p>
            <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Payment providers</h2>
            <p className="mt-1 text-xs font-semibold text-muted">Turn providers on or off. Disabled providers disappear from checkout instantly.</p>
          </div>
          <span className="inline-flex w-fit items-center gap-2 rounded-full bg-mint-soft px-3.5 py-2 text-xs font-bold text-[#087A5B]">
            <ShieldCheck className="size-4" /> {Object.values(state.settings.paymentProviders).filter(Boolean).length} of 3 active
          </span>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-3">
          {(Object.keys(PROVIDER_META) as PaymentProvider[]).map((id) => {
            const meta = PROVIDER_META[id];
            const enabled = state.settings.paymentProviders[id];
            return (
              <div key={id} className={cn("flex items-center gap-3 rounded-[22px] border p-4 transition", enabled ? "border-line bg-white" : "border-dashed border-line-strong bg-canvas/50")}>
                <span className="font-display inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-base font-extrabold" style={{ background: meta.bg, color: meta.fg }}>{meta.mark}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-ink">{providerLabel(id)}</p>
                  <p className="mt-0.5 truncate text-[11px] font-semibold text-muted">{meta.blurb}</p>
                  <p className={cn("mt-1 text-[10px] font-extrabold uppercase tracking-wide", enabled ? "text-[#087A5B]" : "text-muted")}>{enabled ? "Enabled (demo)" : "Disabled"}</p>
                </div>
                <Toggle checked={enabled} onChange={(v) => toggleProvider(id, v)} label={`Enable ${providerLabel(id)}`} />
              </div>
            );
          })}
        </div>
        <p className="mt-4 rounded-2xl bg-canvas px-4 py-3 text-[11px] font-medium leading-relaxed text-muted">
          Demo mode simulates successful payments. In production, webhooks from Paystack, Stripe and Flutterwave are the source of truth for activating plans, renewals, refunds and receipts.
        </p>
      </section>

      {/* Subscribers */}
      <section className="mt-6 overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
        <div className="flex flex-col gap-2 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
          <div>
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Members</p>
            <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Subscribers</h2>
          </div>
          <span className="inline-flex items-center gap-2 rounded-full bg-canvas px-3.5 py-2 text-xs font-bold text-ink-soft"><CreditCard className="size-3.5 text-primary" /> {active.length} active · {subs.length} total</span>
        </div>
        <div className="scroll-slim overflow-x-auto">
          <table className="w-full min-w-[860px] border-collapse text-left">
            <thead>
              <tr className="border-b border-line text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                <th className="px-5 pb-3 pt-4 font-extrabold sm:px-6">Subscriber</th>
                <th className="px-4 pb-3 pt-4 font-extrabold">Plan</th>
                <th className="px-4 pb-3 pt-4 font-extrabold">Billing</th>
                <th className="px-4 pb-3 pt-4 font-extrabold">Provider</th>
                <th className="px-4 pb-3 pt-4 font-extrabold">Status</th>
                <th className="px-4 pb-3 pt-4 font-extrabold">{`Renews / ends`}</th>
                <th className="px-5 pb-3 pt-4 text-right font-extrabold sm:px-6">Amount</th>
              </tr>
            </thead>
            <tbody>
              {subs.map((s) => {
                const user = state.users.find((u) => u.id === s.userId);
                const plan = state.plans.find((p) => p.id === s.planId);
                const amount = plan ? (s.billing === "annual" ? plan.annualPrice : plan.monthlyPrice) : 0;
                return (
                  <tr key={s.id} className="border-b border-line/70 last:border-0">
                    <td className="px-5 py-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <Avatar user={user} size={36} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-ink">{user?.name ?? "Learner"}</p>
                          <p className="truncate text-[11px] font-semibold text-muted">{user?.email}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-xs font-extrabold text-ink">{plan?.name ?? s.planId}</td>
                    <td className="px-4 py-4 text-xs font-bold capitalize text-ink-soft">{s.billing}</td>
                    <td className="px-4 py-4 text-xs font-bold text-ink-soft">{providerLabel(s.provider)}</td>
                    <td className="px-4 py-4">
                      <Pill tone={s.status === "active" && !s.cancelAtPeriodEnd ? "success" : s.status === "active" ? "amber" : "neutral"}>
                        {s.status === "active" ? (s.cancelAtPeriodEnd ? "Ending soon" : "Active") : "Cancelled"}
                      </Pill>
                    </td>
                    <td className="px-4 py-4 text-xs font-semibold text-muted">{formatDate(s.renewsAt, { year: false })}</td>
                    <td className="px-5 py-4 text-right text-sm font-extrabold text-ink sm:px-6">{money(amount)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </AppShell>
  );
}
