"use client";

import { useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  Banknote,
  BookOpen,
  Building2,
  CalendarDays,
  ClipboardCheck,
  Clock,
  CreditCard,
  DollarSign,
  Layers,
  Plus,
  Sparkles,
  TrendingUp,
  Users,
  Video,
  Wallet,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { NewCourseModal } from "@/components/admin/NewCourseModal";
import { Avatar, Pill } from "@/components/ui";
import { useDemo } from "@/lib/store";
import {
  compact,
  formatDate,
  getInstitution,
  getUser,
  money,
  providerLabel,
} from "@/lib/utils";

export default function AdminDashboardPage() {
  const { state, currentUser, runPayouts, toast } = useDemo();
  const [newOpen, setNewOpen] = useState(false);
  if (!currentUser) return null;

  const metrics = state.monthlyMetrics;
  const latest = metrics[metrics.length - 1];
  const previous = metrics[metrics.length - 2];
  const growth = previous ? ((latest.revenue - previous.revenue) / previous.revenue) * 100 : 0;
  const maxRevenue = Math.max(...metrics.map((m) => m.revenue), 1);

  const published = state.courses.filter((c) => c.status === "published");
  const activeSubs = state.subscriptions.filter((s) => s.status === "active");
  const pendingGrading = state.submissions.filter((s) => s.status === "submitted");
  const scheduledPayouts = state.payouts.filter((p) => p.status === "scheduled");
  const scheduledTotal = scheduledPayouts.reduce((sum, p) => sum + p.amount, 0);
  const nextPayoutDate = scheduledPayouts[0]?.scheduledFor ?? null;

  const recentTrx = [...state.transactions].sort((a, b) => b.date.localeCompare(a.date)).slice(0, 6);
  const topCourses = [...state.courses]
    .filter((c) => c.status === "published")
    .sort((a, b) => b.students - a.students)
    .slice(0, 4);
  const upcomingSessions = [...state.liveSessions].sort((a, b) => a.startsAt.localeCompare(b.startsAt)).slice(0, 3);

  const handleRunPayouts = () => {
    if (scheduledPayouts.length === 0) {
      toast("All payouts are already settled.", "info");
      return;
    }
    runPayouts();
    toast(`${scheduledPayouts.length} institution payouts released · ${money(scheduledTotal)}.`, "success");
  };

  const statCards = [
    {
      label: "Monthly revenue",
      value: money(latest.revenue),
      hint: `${growth >= 0 ? "+" : ""}${growth.toFixed(1)}% vs last month`,
      icon: DollarSign,
      bg: "bg-primary-soft",
      fg: "text-primary-deep",
      href: "/admin/payments",
    },
    {
      label: "New enrollments · Dec",
      value: latest.enrollments.toLocaleString("en-US"),
      hint: "+7.3% vs November",
      icon: Users,
      bg: "bg-mint-soft",
      fg: "text-[#087A5B]",
      href: "/admin/learners",
    },
    {
      label: "Active subscriptions",
      value: activeSubs.length,
      hint: `${activeSubs.filter((s) => s.planId === "all-access").length} All Access · ${activeSubs.filter((s) => s.planId === "learner").length} Learner`,
      icon: CreditCard,
      bg: "bg-[#FFE9DA]",
      fg: "text-[#B23A17]",
      href: "/admin/subscriptions",
    },
    {
      label: "Submissions to grade",
      value: pendingGrading.length,
      hint: pendingGrading.length > 0 ? "Across partner institutions" : "All caught up",
      icon: ClipboardCheck,
      bg: "bg-[#FFF3D6]",
      fg: "text-[#8A5A00]",
      href: "/admin/assignments",
    },
  ];

  return (
    <AppShell workspace="admin">
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Platform overview</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">
            Welcome back, {currentUser.name.split(" ")[0]}.
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Here&apos;s how the Planode campus is moving this month — revenue, learners, courses and the payouts queued for partner institutions.
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Link href="/admin/subscriptions" className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            <CreditCard className="size-4" /> Plans & billing
          </Link>
          <button
            type="button"
            onClick={() => setNewOpen(true)}
            className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
          >
            <Plus className="size-4" /> New course
          </button>
        </div>
      </div>

      {/* Stat cards */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {statCards.map((s) => {
          const Icon = s.icon;
          return (
            <Link key={s.label} href={s.href} className="card-lift group rounded-[26px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-start justify-between">
                <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${s.bg} ${s.fg}`}>
                  <Icon className="size-5" />
                </span>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{s.label}</span>
              </div>
              <p className="font-display mt-5 text-3xl font-extrabold leading-none text-ink">{s.value}</p>
              <div className="mt-2 flex items-center justify-between gap-3">
                <p className="text-xs font-semibold text-muted">{s.hint}</p>
                <ArrowUpRight className="size-4 shrink-0 text-muted transition group-hover:text-primary" />
              </div>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_350px]">
        <div className="min-w-0 space-y-6">
          {/* Revenue chart */}
          <section className="rounded-[28px] border border-line bg-white p-5 shadow-card sm:p-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Revenue</p>
                <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Monthly revenue overview</h2>
                <p className="mt-1 text-xs font-semibold text-muted">USD · all paid subscriptions, course and program sales</p>
              </div>
              <div className="flex items-center gap-2">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-mint-soft px-3 py-1.5 text-[11px] font-extrabold text-[#087A5B]">
                  <TrendingUp className="size-3.5" /> +{growth.toFixed(1)}% MoM
                </span>
                <span className="rounded-full border border-line px-3 py-1.5 text-[11px] font-bold text-ink-soft">Last 9 months</span>
              </div>
            </div>

            <div className="mt-7">
              <div className="relative">
                {/* grid lines */}
                <div className="pointer-events-none absolute inset-x-0 top-0 h-[210px]">
                  {[0, 1, 2, 3].map((i) => (
                    <div key={i} className="absolute inset-x-0 border-t border-dashed border-line" style={{ top: `${(i / 3) * 100}%` }} />
                  ))}
                </div>
                <div className="relative flex h-[210px] items-end gap-2 sm:gap-4">
                  {metrics.map((m, i) => {
                    const h = Math.max(6, (m.revenue / maxRevenue) * 100);
                    const isLatest = i === metrics.length - 1;
                    return (
                      <div key={m.month} className="group relative flex h-full flex-1 flex-col items-center justify-end">
                        <div className="pointer-events-none absolute -top-1 left-1/2 z-10 hidden -translate-x-1/2 -translate-y-full whitespace-nowrap rounded-xl bg-ink px-2.5 py-1.5 text-[10px] font-extrabold text-white shadow-lg group-hover:block">
                          {money(m.revenue)} · {m.enrollments} new
                        </div>
                        <div
                          className={`w-full max-w-[46px] rounded-t-[12px] transition-all duration-500 ${
                            isLatest
                              ? "bg-gradient-to-t from-primary to-[#9B8BFF] shadow-[0_14px_28px_-14px_rgba(91,75,255,0.8)]"
                              : "bg-[#ECE9FF] group-hover:bg-[#DCD6FF]"
                          }`}
                          style={{ height: `${h}%` }}
                        />
                      </div>
                    );
                  })}
                </div>
                <div className="mt-2 flex gap-2 sm:gap-4">
                  {metrics.map((m, i) => (
                    <div key={m.month} className={`flex-1 text-center text-[11px] font-bold ${i === metrics.length - 1 ? "text-ink" : "text-muted"}`}>
                      {m.month}
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap items-center gap-x-6 gap-y-2 border-t border-line pt-4 text-xs font-semibold text-muted">
              <span className="inline-flex items-center gap-2"><span className="size-2.5 rounded-full bg-primary" /> December to date</span>
              <span>Lifetime platform revenue: <span className="font-extrabold text-ink">{money(metrics.reduce((s, m) => s + m.revenue, 0))}</span></span>
              <span>New learners in December: <span className="font-extrabold text-ink">{latest.enrollments.toLocaleString("en-US")}</span></span>
            </div>
          </section>

          {/* Recent transactions */}
          <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
            <div className="flex flex-col gap-2 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Money in</p>
                <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Recent transactions</h2>
              </div>
              <Link href="/admin/payments" className="group inline-flex items-center gap-1.5 text-xs font-extrabold text-ink-soft transition hover:text-primary">
                View all payments <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="scroll-slim overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    <th className="px-5 pb-3 pt-4 font-extrabold sm:px-6">Customer</th>
                    <th className="px-4 pb-3 pt-4 font-extrabold">Description</th>
                    <th className="px-4 pb-3 pt-4 font-extrabold">Provider</th>
                    <th className="px-4 pb-3 pt-4 text-right font-extrabold">Amount</th>
                    <th className="px-5 pb-3 pt-4 text-right font-extrabold sm:px-6">Date</th>
                  </tr>
                </thead>
                <tbody>
                  {recentTrx.map((t) => {
                    const user = getUser(state, t.userId);
                    return (
                      <tr key={t.id} className="border-b border-line/70 last:border-0">
                        <td className="px-5 py-3.5 sm:px-6">
                          <div className="flex items-center gap-2.5">
                            <Avatar user={user} size={32} />
                            <span className="whitespace-nowrap text-xs font-extrabold text-ink">{user?.name ?? "Learner"}</span>
                          </div>
                        </td>
                        <td className="max-w-[260px] px-4 py-3.5">
                          <p className="truncate text-xs font-bold text-ink-soft">{t.description}</p>
                          <p className="mt-0.5 text-[10px] font-semibold text-muted">Ref {t.reference}</p>
                        </td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-xs font-bold text-ink-soft">{providerLabel(t.provider)}</td>
                        <td className="whitespace-nowrap px-4 py-3.5 text-right text-sm font-extrabold text-ink">{money(t.amount)}</td>
                        <td className="whitespace-nowrap px-5 py-3.5 text-right text-xs font-semibold text-muted sm:px-6">{formatDate(t.date, { year: false })}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </section>

          {/* Top courses */}
          <section>
            <div className="mb-4 flex items-end justify-between gap-4">
              <div>
                <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Catalog performance</p>
                <h2 className="font-display mt-1.5 text-2xl font-extrabold text-ink">Top courses by learners.</h2>
              </div>
              <Link href="/admin/courses" className="group inline-flex shrink-0 items-center gap-1.5 text-sm font-extrabold text-ink-soft transition hover:text-primary">
                All courses <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
              </Link>
            </div>
            <div className="space-y-3">
              {topCourses.map((c) => {
                const inst = getInstitution(state, c.institutionId);
                return (
                  <article key={c.id} className="card-lift flex flex-col gap-4 rounded-[24px] border border-line bg-white p-3.5 shadow-card sm:flex-row sm:items-center">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={c.cover} alt="" className="h-[96px] w-full shrink-0 rounded-[18px] object-cover sm:w-[140px]" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-2 text-[11px] font-bold text-muted">
                        <span className="inline-flex size-5 items-center justify-center rounded-md text-[8px] font-extrabold" style={{ background: inst?.soft, color: inst?.accent }}>{inst?.initials}</span>
                        {inst?.name}
                      </p>
                      <h3 className="font-display mt-1 line-clamp-1 text-base font-extrabold text-ink">{c.title}</h3>
                      <div className="mt-1.5 flex flex-wrap items-center gap-x-4 gap-y-1 text-[11px] font-semibold text-muted">
                        <span className="inline-flex items-center gap-1.5"><Users className="size-3.5 text-primary" /> {compact(c.students)} learners</span>
                        <span>★ {c.rating.toFixed(1)}</span>
                        <span>{money(c.price)}</span>
                        <span>{c.mode === "self-paced" ? "Self-paced" : c.mode === "hybrid" ? "Hybrid" : "Live cohort"}</span>
                      </div>
                    </div>
                    <Link href={`/admin/courses/${c.id}`} className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink">
                      Manage <ArrowUpRight className="size-3.5" />
                    </Link>
                  </article>
                );
              })}
            </div>
          </section>
        </div>

        {/* Right rail */}
        <aside className="space-y-5 xl:sticky xl:top-24">
          {/* Payout card */}
          <div className="relative overflow-hidden rounded-[28px] bg-ink p-5 text-white">
            <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-25" />
            <div className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-primary/60 blur-3xl" />
            <div className="relative">
              <div className="flex items-center justify-between">
                <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white/10"><Wallet className="size-5" /></span>
                <span className="rounded-full bg-white/10 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-white/70">
                  {scheduledPayouts.length > 0 ? "Scheduled" : "Settled"}
                </span>
              </div>
              <p className="mt-4 text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/45">Next institution payouts</p>
              <p className="font-display mt-1 text-3xl font-extrabold leading-none">{money(scheduledTotal)}</p>
              <p className="mt-2 text-xs font-semibold text-white/60">
                {scheduledPayouts.length > 0
                  ? `${scheduledPayouts.length} institutions · ${nextPayoutDate ? formatDate(nextPayoutDate) : "scheduled"}`
                  : "All scheduled payouts have been released."}
              </p>
              <div className="mt-5 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={handleRunPayouts}
                  disabled={scheduledPayouts.length === 0}
                  className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-primary hover:text-white disabled:cursor-not-allowed disabled:opacity-40"
                >
                  <Banknote className="size-3.5" /> Run payouts
                </button>
                <Link href="/admin/payouts" className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10">
                  Details
                </Link>
              </div>
            </div>
          </div>

          {/* Pending grading */}
          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-muted">Grading queue</p>
                <h3 className="font-display mt-1 text-lg font-extrabold text-ink">{pendingGrading.length} awaiting feedback</h3>
              </div>
              <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-[#FFF3D6] text-[#8A5A00]"><ClipboardCheck className="size-5" /></span>
            </div>
            <div className="mt-4 space-y-2.5">
              {pendingGrading.slice(0, 3).map((sub) => {
                const student = getUser(state, sub.userId);
                return (
                  <div key={sub.id} className="flex items-center gap-2.5 rounded-2xl bg-canvas/70 px-3 py-2.5">
                    <Avatar user={student} size={30} />
                    <div className="min-w-0 flex-1">
                      <p className="truncate text-xs font-extrabold text-ink">{student?.name}</p>
                      <p className="truncate text-[10px] font-semibold text-muted">{state.courses.find((c) => c.id === sub.courseId)?.title}</p>
                    </div>
                    <Link href="/admin/assignments" className="shrink-0 text-[11px] font-extrabold text-primary">Grade</Link>
                  </div>
                );
              })}
              {pendingGrading.length === 0 && <p className="rounded-2xl bg-canvas px-3.5 py-3 text-xs font-semibold text-muted">Nothing waiting — every submission has feedback.</p>}
            </div>
            <Link href="/admin/assignments" className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-primary transition hover:text-primary-deep">
              Open grading workspace <ArrowRight className="size-3.5" />
            </Link>
          </div>

          {/* Quick actions */}
          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <h3 className="font-display text-lg font-extrabold text-ink">Quick actions</h3>
            <div className="mt-3.5 space-y-2">
              {[
                { label: "Create a new course", icon: BookOpen, href: "#new", onClick: () => setNewOpen(true) },
                { label: "Manage programs & bundles", icon: Layers, href: "/admin/programs" },
                { label: "Schedule a live class", icon: Video, href: "/admin/live" },
                { label: "Review learners", icon: Users, href: "/admin/learners" },
                { label: "Institution payouts", icon: Building2, href: "/admin/payouts" },
              ].map((action) => {
                const Icon = action.icon;
                const cls = "flex items-center justify-between rounded-2xl bg-canvas px-3.5 py-3 text-xs font-bold text-ink-soft transition hover:bg-primary-soft hover:text-primary-deep";
                return action.onClick ? (
                  <button key={action.label} type="button" onClick={action.onClick} className={`${cls} w-full`}>
                    <span className="inline-flex items-center gap-2.5"><Icon className="size-4" /> {action.label}</span>
                    <ArrowRight className="size-3.5" />
                  </button>
                ) : (
                  <Link key={action.label} href={action.href} className={cls}>
                    <span className="inline-flex items-center gap-2.5"><Icon className="size-4" /> {action.label}</span>
                    <ArrowRight className="size-3.5" />
                  </Link>
                );
              })}
            </div>
          </div>

          {/* Upcoming live */}
          <div className="rounded-[28px] bg-[#FFE9DA] p-5">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-ink">Upcoming live classes</h3>
              <CalendarDays className="size-5 text-[#B23A17]" />
            </div>
            <div className="mt-4 space-y-3">
              {upcomingSessions.map((s) => {
                const course = state.courses.find((c) => c.id === s.courseId);
                const d = new Date(s.startsAt);
                return (
                  <Link key={s.id} href="/admin/live" className="flex items-start gap-3 rounded-2xl bg-white/85 p-3 transition hover:bg-white">
                    <span className="flex size-10 shrink-0 flex-col items-center justify-center rounded-xl bg-ink text-white">
                      <span className="text-[8px] font-extrabold uppercase text-amber">{d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}</span>
                      <span className="font-display text-base font-extrabold leading-none">{d.getUTCDate()}</span>
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate text-xs font-extrabold text-ink">{s.title}</span>
                      <span className="mt-0.5 block truncate text-[10px] font-semibold text-muted">{course?.title} · {s.host}</span>
                    </span>
                  </Link>
                );
              })}
            </div>
          </div>
        </aside>
      </div>

      <NewCourseModal open={newOpen} onClose={() => setNewOpen(false)} workspace="admin" />
    </AppShell>
  );
}
