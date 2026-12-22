"use client";

import Link from "next/link";
import { ArrowRight, Banknote, CalendarDays, ReceiptText, Sparkles, Star, TrendingUp, Users, Wallet } from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { useDemo } from "@/lib/store";
import { compact, money } from "@/lib/utils";

const TEACHING_SHARE = 0.1;

export default function StudioEarningsPage() {
  const { state, currentUser } = useDemo();
  if (!currentUser) return null;

  const myCourses = state.courses.filter((c) => c.tutorId === currentUser.id);
  const totalSales = myCourses.reduce((sum, c) => sum + c.students * c.price, 0);
  const avgRating = myCourses.length > 0 ? myCourses.reduce((sum, c) => sum + c.rating, 0) / myCourses.length : 0;
  const estimatedShare = Math.round(totalSales * TEACHING_SHARE);
  const learners = myCourses.reduce((sum, c) => sum + c.students, 0);

  return (
    <AppShell workspace="studio">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Your impact</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Earnings</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            See how your courses are performing. Institution payouts are automated by Planode; your teaching share is an illustrative demo figure.
          </p>
        </div>
        <Link href="/studio/courses" className="group inline-flex w-fit items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary">
          Manage courses <ArrowUpRightIcon />
        </Link>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep"><Banknote className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Lifetime</span>
          </div>
          <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{money(totalSales)}</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">Course sales generated at standalone prices</p>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]"><Wallet className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Estimate · 10%</span>
          </div>
          <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{money(estimatedShare)}</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">Illustrative teaching share</p>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#FFE9DA] text-[#B23A17]"><Users className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Learners</span>
          </div>
          <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{compact(learners)}</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">Across {myCourses.length} course{myCourses.length === 1 ? "" : "s"}</p>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#FFF3D6] text-[#8A5A00]"><Star className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Avg. rating</span>
          </div>
          <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{avgRating ? avgRating.toFixed(1) : "—"}</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">Across your published courses</p>
        </div>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_330px]">
        <section className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
          <div className="flex flex-col gap-2 border-b border-line p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">By course</p>
              <h2 className="font-display mt-1 text-xl font-extrabold text-ink">Sales & estimated share</h2>
            </div>
            <span className="rounded-full bg-canvas px-3 py-1.5 text-[11px] font-bold text-muted">USD · demo data</span>
          </div>

          {myCourses.length === 0 ? (
            <p className="px-6 py-12 text-center text-sm text-muted">Create a course to start tracking performance here.</p>
          ) : (
            <div className="scroll-slim overflow-x-auto">
              <table className="w-full min-w-[680px] border-collapse text-left">
                <thead>
                  <tr className="border-b border-line text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    <th className="px-5 pb-3 pt-4 font-extrabold sm:px-6">Course</th>
                    <th className="px-4 pb-3 pt-4 text-right font-extrabold">Price</th>
                    <th className="px-4 pb-3 pt-4 text-right font-extrabold">Learners</th>
                    <th className="px-4 pb-3 pt-4 text-right font-extrabold">Lifetime sales</th>
                    <th className="px-5 pb-3 pt-4 text-right font-extrabold sm:px-6">Est. share (10%)</th>
                  </tr>
                </thead>
                <tbody>
                  {myCourses.map((c) => {
                    const sales = c.students * c.price;
                    return (
                      <tr key={c.id} className="border-b border-line/70 last:border-0">
                        <td className="px-5 py-4 sm:px-6">
                          <div className="flex items-center gap-3">
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img src={c.cover} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                            <div className="min-w-0">
                              <Link href={`/studio/courses/${c.id}`} className="line-clamp-2 text-sm font-extrabold leading-snug text-ink transition hover:text-primary">{c.title}</Link>
                              <p className="mt-0.5 text-[11px] font-semibold text-muted">{c.durationWeeks} weeks · {c.level}</p>
                            </div>
                          </div>
                        </td>
                        <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-bold text-ink-soft">{money(c.price)}</td>
                        <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-bold text-ink-soft">{c.students.toLocaleString("en-US")}</td>
                        <td className="whitespace-nowrap px-4 py-4 text-right text-sm font-extrabold text-ink">{money(sales)}</td>
                        <td className="whitespace-nowrap px-5 py-4 text-right text-sm font-extrabold text-primary sm:px-6">{money(Math.round(sales * TEACHING_SHARE))}</td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </section>

        <aside className="space-y-5">
          <div className="relative overflow-hidden rounded-[28px] bg-ink p-5 text-white">
            <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-25" />
            <div className="pointer-events-none absolute -right-12 -top-12 size-44 rounded-full bg-primary/60 blur-3xl" />
            <div className="relative">
              <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white/10"><CalendarDays className="size-5" /></span>
              <h3 className="font-display mt-4 text-xl font-extrabold leading-tight">How payouts work</h3>
              <ul className="mt-4 space-y-3 text-xs leading-relaxed text-white/70">
                <li className="flex gap-2.5"><span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-extrabold text-white">1</span> Learners pay Planode in USD through Paystack, Stripe or Flutterwave.</li>
                <li className="flex gap-2.5"><span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-extrabold text-white">2</span> On the 5th of each month, Planode automatically sends your institution its revenue share.</li>
                <li className="flex gap-2.5"><span className="mt-0.5 inline-flex size-5 shrink-0 items-center justify-center rounded-full bg-white/10 text-[10px] font-extrabold text-white">3</span> Your institution distributes teaching share according to your agreement.</li>
              </ul>
              <p className="mt-4 rounded-2xl bg-white/8 px-3.5 py-3 text-[11px] font-medium leading-relaxed text-white/55">
                Teaching share figures on this page are illustrative at 10% of standalone sales. Subscriptions, bundles and scholarships are pooled differently in production.
              </p>
            </div>
          </div>

          <div className="rounded-[28px] bg-[#FFE9DA] p-5">
            <span className="inline-flex size-10 items-center justify-center rounded-2xl bg-white text-[#B23A17] shadow-sm"><TrendingUp className="size-5" /></span>
            <h3 className="font-display mt-4 text-lg font-extrabold leading-tight text-ink">Grow your impact</h3>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              Courses with a free preview lesson and at least one hands-on project convert noticeably better. Add a preview to your next module.
            </p>
            <Link href="/studio/courses" className="group mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-ink transition hover:text-[#B23A17]">
              Open my courses <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
            </Link>
          </div>

          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-mint-soft text-[#087A5B]"><ReceiptText className="size-4" /></span>
              <h3 className="font-display text-lg font-extrabold text-ink">Transparent by design</h3>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-soft">
              Every sale is recorded against its course, institution and payment provider. Admins can reconcile payouts down to the transaction reference.
            </p>
            <Link href="/studio/settings" className="mt-3 inline-flex items-center gap-1.5 text-xs font-extrabold text-primary">
              <Sparkles className="size-3.5" /> Studio settings
            </Link>
          </div>
        </aside>
      </div>
    </AppShell>
  );
}

function ArrowUpRightIcon() {
  return <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />;
}
