"use client";

import { useState } from "react";
import { Banknote, CheckCircle2, CreditCard, Save, ShieldCheck, Video } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { SettingsView } from "@/components/app/SettingsView";
import { FieldLabel, inputClass } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { useDemo } from "@/lib/store";
import type { PaymentProvider } from "@/lib/types";
import { cn, providerLabel } from "@/lib/utils";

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

const PROVIDERS: { id: PaymentProvider; mark: string; bg: string; fg: string; blurb: string }[] = [
  { id: "paystack", mark: "P", bg: "#E6F7F1", fg: "#087A5B", blurb: "Cards, bank & mobile money (strong for Africa)" },
  { id: "stripe", mark: "S", bg: "#EEF0FF", fg: "#4338CA", blurb: "Global cards, wallets & subscriptions" },
  { id: "flutterwave", mark: "F", bg: "#FFF1E4", fg: "#C2410C", blurb: "Cards and local payment methods" },
];

function WorkspaceIntegrations() {
  const { state, updateSettings, toast } = useDemo();
  const settings = state.settings;
  const [payoutDay, setPayoutDay] = useState(String(settings.payoutDay));
  const [platformFee, setPlatformFee] = useState(String(settings.platformFeePercent));
  const [autoPayouts, setAutoPayouts] = useState(settings.autoPayouts);

  const toggleProvider = (id: PaymentProvider, enabled: boolean) => {
    updateSettings({ paymentProviders: { ...settings.paymentProviders, [id]: enabled } });
    toast(`${providerLabel(id)} ${enabled ? "enabled" : "disabled"} for checkout.`, "info");
  };

  const savePayouts = (e: React.FormEvent) => {
    e.preventDefault();
    const day = Math.max(1, Math.min(28, Math.round(Number(payoutDay) || 5)));
    const fee = Math.max(0, Math.min(50, Math.round(Number(platformFee) || 0)));
    updateSettings({ payoutDay: day, platformFeePercent: fee, autoPayouts });
    setPayoutDay(String(day));
    setPlatformFee(String(fee));
    toast("Payout automation settings saved.", "success");
  };

  return (
    <>
      <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep"><CreditCard className="size-4" /></span>
          <div>
            <h2 className="font-display text-xl font-extrabold text-ink">Payments & checkout</h2>
            <p className="text-xs font-semibold text-muted">Choose which providers learners can pay with. All charges are in USD.</p>
          </div>
        </div>
        <div className="mt-5 space-y-2.5">
          {PROVIDERS.map((p) => {
            const enabled = settings.paymentProviders[p.id];
            return (
              <div key={p.id} className={cn("flex items-center gap-3.5 rounded-[22px] border p-4 transition", enabled ? "border-line bg-white" : "border-dashed border-line-strong bg-canvas/50")}>
                <span className="font-display inline-flex size-11 shrink-0 items-center justify-center rounded-2xl text-base font-extrabold" style={{ background: p.bg, color: p.fg }}>{p.mark}</span>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-ink">{providerLabel(p.id)}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-muted">{p.blurb}</p>
                  <p className={cn("mt-1 text-[10px] font-extrabold uppercase tracking-wide", enabled ? "text-[#087A5B]" : "text-muted")}>{enabled ? "Enabled · demo keys" : "Disabled"}</p>
                </div>
                <Toggle checked={enabled} onChange={(v) => toggleProvider(p.id, v)} label={`Enable ${providerLabel(p.id)}`} />
              </div>
            );
          })}
        </div>
        <p className="mt-4 rounded-2xl bg-canvas px-4 py-3 text-[11px] font-medium leading-relaxed text-muted">
          In production, live and secret keys live in server environment variables — never in the browser. Checkout sessions and webhooks handle renewals, refunds and receipts.
        </p>
      </section>

      <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-mint-soft text-[#087A5B]"><Video className="size-4" /></span>
          <div>
            <h2 className="font-display text-xl font-extrabold text-ink">Google Meet & live classes</h2>
            <p className="text-xs font-semibold text-muted">Live classes can use Google Meet or any external link such as Zoom.</p>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-4 rounded-[22px] bg-canvas/70 p-4 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-start gap-3">
            <span className="font-display inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-lg font-extrabold text-[#1D4ED8] shadow-sm">G</span>
            <div>
              <p className="text-sm font-extrabold text-ink">Google Meet & Calendar integration</p>
              <p className="mt-1 max-w-xl text-xs leading-relaxed text-muted">
                Connected in demo mode. Production uses Google OAuth and the Calendar API with conferenceData to create a real Meet link and invite the host. Until then, schedulers generate Meet-formatted links locally.
              </p>
              <p className="mt-2 inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#087A5B]">
                <CheckCircle2 className="size-3.5" /> {settings.googleMeetConnected ? "Connected (demo)" : "Not connected"}
              </p>
            </div>
          </div>
          <Toggle
            checked={settings.googleMeetConnected}
            onChange={(v) => {
              updateSettings({ googleMeetConnected: v });
              toast(v ? "Google Meet marked as connected (demo)." : "Google Meet disconnected in demo.", "info");
            }}
            label="Google Meet connected"
          />
        </div>
        <div className="mt-3 grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          <div className="rounded-2xl border border-line px-4 py-3">
            <p className="text-xs font-extrabold text-ink">External platforms</p>
            <p className="mt-0.5 text-[11px] font-semibold leading-relaxed text-muted">Zoom, Microsoft Teams or a custom URL. Tutors paste the link and learners join in one click.</p>
          </div>
          <div className="rounded-2xl border border-line px-4 py-3">
            <p className="text-xs font-extrabold text-ink">Calendar sync</p>
            <p className="mt-0.5 text-[11px] font-semibold leading-relaxed text-muted">Learners download an .ics file for any session; reminders are sent 24h and 1h before class.</p>
          </div>
        </div>
      </section>

      <form onSubmit={savePayouts} className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
        <div className="flex items-center gap-2.5">
          <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#8A5A00]"><Banknote className="size-4" /></span>
          <div>
            <h2 className="font-display text-xl font-extrabold text-ink">Payout automation</h2>
            <p className="text-xs font-semibold text-muted">How and when partner institutions get paid their revenue share.</p>
          </div>
        </div>

        <div className="mt-5 flex items-center justify-between gap-4 rounded-2xl bg-canvas/70 px-4 py-3.5">
          <div>
            <p className="text-sm font-extrabold text-ink">Send payouts automatically</p>
            <p className="mt-0.5 text-xs font-semibold text-muted">If off, admins trigger payouts manually from the Payouts page.</p>
          </div>
          <Toggle checked={autoPayouts} onChange={setAutoPayouts} label="Automated payouts" />
        </div>

        <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="adm-payout-day">Monthly payout day</FieldLabel>
            <Select
              id="adm-payout-day"
              value={payoutDay}
              onChange={setPayoutDay}
              ariaLabel="Payout day"
              options={Array.from({ length: 28 }, (_, i) => i + 1).map((d) => ({
                value: String(d),
                label: `${d === 1 ? "1st" : d === 2 ? "2nd" : d === 3 ? "3rd" : `${d}th`} of each month`,
              }))}
            />
          </div>
          <div>
            <FieldLabel htmlFor="adm-fee" hint="% of attributed sales">Default platform fee</FieldLabel>
            <div className="relative">
              <input id="adm-fee" type="number" min={0} max={50} value={platformFee} onChange={(e) => setPlatformFee(e.target.value)} className={cn(inputClass, "pr-8")} />
              <span className="pointer-events-none absolute right-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-muted">%</span>
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-3 rounded-2xl bg-canvas px-4 py-3.5 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2 text-[11px] font-medium leading-relaxed text-muted">
            <ShieldCheck className="mt-0.5 size-4 shrink-0 text-mint" />
            Payout rail: <span className="font-extrabold text-ink">{settings.payoutProvider}</span>. Institution-specific agreements override the default fee where they exist.
          </p>
          <button type="submit" className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary">
            <Save className="size-4" /> Save automation
          </button>
        </div>
      </form>
    </>
  );
}

export default function AdminSettingsPage() {
  return (
    <AppShell workspace="admin">
      <SettingsView variant="admin" extra={<WorkspaceIntegrations />} />
    </AppShell>
  );
}
