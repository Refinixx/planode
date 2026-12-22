"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  DollarSign,
  ReceiptText,
  RefreshCcw,
  Search,
  ShieldCheck,
  Undo2,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Avatar, EmptyState, Modal, Pill } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { useDemo } from "@/lib/store";
import type { PaymentProvider, Transaction } from "@/lib/types";
import {
  cn,
  formatDate,
  getUser,
  money,
  providerLabel,
} from "@/lib/utils";

const PROVIDERS: { id: PaymentProvider; mark: string; bg: string; fg: string; blurb: string }[] = [
  { id: "paystack", mark: "P", bg: "#E6F7F1", fg: "#087A5B", blurb: "Cards, bank & mobile money" },
  { id: "stripe", mark: "S", bg: "#EEF0FF", fg: "#4338CA", blurb: "Global cards & wallets" },
  { id: "flutterwave", mark: "F", bg: "#FFF1E4", fg: "#C2410C", blurb: "Cards & local methods" },
];

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (value: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition",
        checked ? "bg-ink" : "bg-line-strong",
      )}
    >
      <span
        className={cn(
          "inline-block size-[18px] rounded-full bg-white shadow-sm transition",
          checked ? "translate-x-[22px]" : "translate-x-[3px]",
        )}
      />
    </button>
  );
}

type StatusFilter = "all" | Transaction["status"];

export default function AdminPaymentsPage() {
  const { state, updateSettings, refundTransaction, toast } = useDemo();
  const settings = state.settings;
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("all");
  const [providerFilter, setProviderFilter] = useState<"all" | PaymentProvider>("all");
  const [query, setQuery] = useState("");
  const [refundTarget, setRefundTarget] = useState<Transaction | null>(null);

  const transactions = useMemo(
    () => [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)),
    [state.transactions],
  );

  const paidTotal = transactions.filter((t) => t.status === "paid").reduce((sum, t) => sum + t.amount, 0);
  const refundedTotal = transactions.filter((t) => t.status === "refunded").reduce((sum, t) => sum + t.amount, 0);
  const pendingTotal = transactions.filter((t) => t.status === "pending").reduce((sum, t) => sum + t.amount, 0);
  const grossTotal = paidTotal + refundedTotal;
  const netTotal = paidTotal;
  const enabledProviders = PROVIDERS.filter((p) => settings.paymentProviders[p.id]).length;

  const filtered = transactions
    .filter((t) => (statusFilter === "all" ? true : t.status === statusFilter))
    .filter((t) => (providerFilter === "all" ? true : t.provider === providerFilter))
    .filter((t) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      const customer = getUser(state, t.userId)?.name ?? "";
      return `${t.description} ${t.reference} ${customer} ${t.provider}`.toLowerCase().includes(q);
    });

  const toggleProvider = (id: PaymentProvider, enabled: boolean) => {
    updateSettings({ paymentProviders: { ...settings.paymentProviders, [id]: enabled } });
    toast(`${providerLabel(id)} ${enabled ? "enabled" : "disabled"} for checkout.`, "info");
  };

  const confirmRefund = () => {
    if (!refundTarget) return;
    refundTransaction(refundTarget.id);
    toast(
      `Refund issued for ${money(refundTarget.amount)} · ${refundTarget.reference}.`,
      "success",
    );
    setRefundTarget(null);
  };

  const statusTabs: { key: StatusFilter; label: string; count: number }[] = [
    { key: "all", label: "All", count: transactions.length },
    { key: "paid", label: "Paid", count: transactions.filter((t) => t.status === "paid").length },
    { key: "pending", label: "Pending", count: transactions.filter((t) => t.status === "pending").length },
    { key: "refunded", label: "Refunded", count: transactions.filter((t) => t.status === "refunded").length },
  ];

  return (
    <AppShell workspace="admin">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Revenue control</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">
            Payments & orders
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Every checkout, subscription, program bundle and refund in USD — control payment providers,
            inspect orders and run the full payment flow from one place.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link
            href="/admin/subscriptions"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
          >
            <CreditCard className="size-4" /> Plans & pricing
          </Link>
          <Link
            href="/admin/payouts"
            className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
          >
            <Wallet className="size-4" /> Institution payouts
          </Link>
        </div>
      </div>

      {/* Metrics */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          {
            label: "Gross volume",
            value: money(grossTotal),
            hint: `${transactions.filter((t) => t.status === "paid" || t.status === "refunded").length} successful orders`,
            icon: DollarSign,
            bg: "bg-primary-soft",
            fg: "text-primary-deep",
          },
          {
            label: "Net revenue",
            value: money(netTotal),
            hint: "After refunds",
            icon: CheckCircle2,
            bg: "bg-mint-soft",
            fg: "text-[#087A5B]",
          },
          {
            label: "Refunded",
            value: money(refundedTotal),
            hint: `${transactions.filter((t) => t.status === "refunded").length} refunds issued`,
            icon: Undo2,
            bg: "bg-[#FFE9DA]",
            fg: "text-[#B23A17]",
          },
          {
            label: "Pending",
            value: money(pendingTotal),
            hint: `${enabledProviders} of 3 providers live`,
            icon: RefreshCcw,
            bg: "bg-[#FFF3D6]",
            fg: "text-[#8A5A00]",
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div key={card.label} className="rounded-[26px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className={cn("inline-flex size-11 items-center justify-center rounded-2xl", card.bg, card.fg)}>
                  <Icon className="size-5" />
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{card.label}</span>
              </div>
              <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{card.value}</p>
              <p className="mt-1.5 text-xs font-semibold text-muted">{card.hint}</p>
            </div>
          );
        })}
      </div>

      {/* Providers */}
      <section className="mb-6 rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Checkout rails</p>
            <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Payment providers</h2>
            <p className="mt-1 text-xs font-semibold text-muted">
              Enable or disable the providers learners can pay with at checkout. Changes apply instantly.
            </p>
          </div>
          <span className="inline-flex w-fit items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1.5 text-[11px] font-extrabold text-[#087A5B]">
            <ShieldCheck className="size-3.5" /> USD settlement
          </span>
        </div>
        <div className="mt-5 grid grid-cols-1 gap-3 md:grid-cols-3">
          {PROVIDERS.map((p) => {
            const enabled = settings.paymentProviders[p.id];
            const providerTrx = transactions.filter((t) => t.provider === p.id);
            const volume = providerTrx
              .filter((t) => t.status === "paid")
              .reduce((sum, t) => sum + t.amount, 0);
            return (
              <div
                key={p.id}
                className={cn(
                  "flex items-start gap-3.5 rounded-[22px] border p-4 transition",
                  enabled ? "border-line bg-white" : "border-dashed border-line-strong bg-canvas/50",
                )}
              >
                <span
                  className="font-display inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-base font-extrabold"
                  style={{ background: p.bg, color: p.fg }}
                >
                  {p.mark}
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-extrabold text-ink">{providerLabel(p.id)}</p>
                    <Toggle
                      checked={enabled}
                      onChange={(v) => toggleProvider(p.id, v)}
                      label={`Enable ${providerLabel(p.id)}`}
                    />
                  </div>
                  <p className="mt-0.5 text-[11px] font-semibold text-muted">{p.blurb}</p>
                  <p className="mt-2 text-[11px] font-bold text-ink-soft">
                    {providerTrx.length} transactions · {money(volume)} paid
                  </p>
                  <p
                    className={cn(
                      "mt-1 text-[10px] font-extrabold uppercase tracking-wide",
                      enabled ? "text-[#087A5B]" : "text-muted",
                    )}
                  >
                    {enabled ? "Live at checkout" : "Hidden from checkout"}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Transactions */}
      <div className="mb-5 flex flex-col gap-3 rounded-[26px] border border-line bg-white p-3 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {statusTabs.map((tab) => (
            <button
              key={tab.key}
              type="button"
              onClick={() => setStatusFilter(tab.key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition",
                statusFilter === tab.key ? "bg-ink text-white" : "text-ink-soft hover:bg-canvas hover:text-ink",
              )}
            >
              {tab.label}
              <span
                className={cn(
                  "rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                  statusFilter === tab.key ? "bg-white/15 text-white" : "bg-canvas text-muted",
                )}
              >
                {tab.count}
              </span>
            </button>
          ))}
        </div>
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
          <Select
            value={providerFilter}
            onChange={(next) => setProviderFilter(next as "all" | PaymentProvider)}
            ariaLabel="Filter by provider"
            variant="pill"
            options={[
              { value: "all", label: "All providers" },
              ...PROVIDERS.map((p) => ({ value: p.id as string, label: providerLabel(p.id) })),
            ]}
          />
          <div className="relative sm:w-[250px]">
            <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search orders, people, refs…"
              aria-label="Search payments"
              className="w-full rounded-full border border-line bg-canvas/60 py-2.5 pl-10 pr-4 text-sm font-semibold text-ink placeholder:text-muted focus:border-primary focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<ReceiptText className="size-5" />}
          title="No payments match that view"
          text="Try another status, provider or search term to see more orders."
          action={
            <button
              type="button"
              onClick={() => {
                setStatusFilter("all");
                setProviderFilter("all");
                setQuery("");
              }}
              className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white"
            >
              Clear filters
            </button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
          <div className="scroll-slim overflow-x-auto">
            <table className="w-full min-w-[980px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-canvas/40 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  <th className="px-5 py-4 sm:px-6">Customer</th>
                  <th className="px-4 py-4">Order</th>
                  <th className="px-4 py-4">Provider</th>
                  <th className="px-4 py-4">Reference</th>
                  <th className="px-4 py-4">Date</th>
                  <th className="px-4 py-4 text-right">Amount</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-5 py-4 text-right sm:px-6">Action</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((trx) => {
                  const customer = getUser(state, trx.userId);
                  return (
                    <tr key={trx.id} className="border-b border-line/70 last:border-0">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <Avatar user={customer} name={customer?.name ?? "Learner"} size={38} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold text-ink">
                              {customer?.name ?? "Planode learner"}
                            </p>
                            <p className="truncate text-[11px] font-semibold text-muted">
                              {customer?.email ?? "learner@planode.demo"}
                            </p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <p className="max-w-[230px] truncate text-xs font-extrabold text-ink">{trx.description}</p>
                        <p className="mt-0.5 text-[10px] font-bold uppercase tracking-wide text-muted">
                          {trx.courseId ? "Course" : trx.programId ? "Program" : trx.planId ? "Subscription" : "Order"}
                        </p>
                      </td>
                      <td className="px-4 py-4">
                        <span className="inline-flex items-center gap-2 text-xs font-bold text-ink-soft">
                          <span
                            className="font-display inline-flex size-7 items-center justify-center rounded-lg text-[10px] font-extrabold"
                            style={{
                              background:
                                PROVIDERS.find((p) => p.id === trx.provider)?.bg ?? "#EEF0FF",
                              color:
                                PROVIDERS.find((p) => p.id === trx.provider)?.fg ?? "#4338CA",
                            }}
                          >
                            {trx.provider === "paystack" ? "P" : trx.provider === "stripe" ? "S" : "F"}
                          </span>
                          {providerLabel(trx.provider)}
                        </span>
                      </td>
                      <td className="px-4 py-4 text-[11px] font-bold text-ink-soft">{trx.reference}</td>
                      <td className="px-4 py-4 text-xs font-semibold text-muted">{formatDate(trx.date)}</td>
                      <td className="px-4 py-4 text-right text-sm font-extrabold text-ink">
                        {money(trx.amount)}
                      </td>
                      <td className="px-4 py-4">
                        <Pill
                          tone={
                            trx.status === "paid"
                              ? "success"
                              : trx.status === "pending"
                                ? "amber"
                                : "neutral"
                          }
                        >
                          {trx.status === "paid" ? "Paid" : trx.status === "pending" ? "Pending" : "Refunded"}
                        </Pill>
                      </td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        {trx.status === "paid" ? (
                          <button
                            type="button"
                            onClick={() => setRefundTarget(trx)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-3.5 py-2 text-[11px] font-bold text-ink-soft transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                          >
                            <Undo2 className="size-3.5" /> Refund
                          </button>
                        ) : (
                          <span className="text-[11px] font-semibold text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      <div className="mt-6 grid grid-cols-1 gap-4 md:grid-cols-2">
        <div className="rounded-[28px] border border-line bg-white p-6 shadow-card">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
            <ArrowUpRight className="size-5" />
          </span>
          <h2 className="font-display mt-4 text-xl font-extrabold text-ink">Pricing & checkout rules</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            Control plan prices, billing copy and which providers appear at checkout. Public pricing
            updates instantly when you save a plan.
          </p>
          <Link
            href="/admin/subscriptions"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-primary transition hover:text-primary-deep"
          >
            Manage plans & pricing <ArrowUpRight className="size-4" />
          </Link>
        </div>
        <div className="rounded-[28px] border border-line bg-white p-6 shadow-card">
          <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]">
            <Wallet className="size-5" />
          </span>
          <h2 className="font-display mt-4 text-xl font-extrabold text-ink">Partner settlement</h2>
          <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">
            Revenue share, payout schedule and monthly settlement to institutions live in the payout
            register. Run scheduled payouts or mark them paid individually.
          </p>
          <Link
            href="/admin/payouts"
            className="mt-4 inline-flex items-center gap-1.5 text-sm font-extrabold text-[#087A5B] transition hover:text-[#065F46]"
          >
            Open institution payouts <ArrowUpRight className="size-4" />
          </Link>
        </div>
      </div>

      <Modal
        open={Boolean(refundTarget)}
        onClose={() => setRefundTarget(null)}
        title="Refund this payment?"
        description="The order will be marked as refunded in the demo ledger and the learner will receive a notification."
      >
        {refundTarget && (
          <div className="space-y-5">
            <div className="rounded-2xl bg-canvas p-4">
              <p className="text-xs font-extrabold uppercase tracking-[0.12em] text-muted">Order</p>
              <p className="mt-1 text-sm font-extrabold text-ink">{refundTarget.description}</p>
              <div className="mt-3 flex items-center justify-between text-sm">
                <span className="font-semibold text-ink-soft">
                  {providerLabel(refundTarget.provider)} · {refundTarget.reference}
                </span>
                <span className="font-display text-lg font-extrabold text-ink">
                  {money(refundTarget.amount)}
                </span>
              </div>
            </div>
            <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
              <button
                type="button"
                onClick={() => setRefundTarget(null)}
                className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
              >
                Keep payment
              </button>
              <button
                type="button"
                onClick={confirmRefund}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-600"
              >
                <Undo2 className="size-4" /> Issue refund
              </button>
            </div>
          </div>
        )}
      </Modal>
    </AppShell>
  );
}
