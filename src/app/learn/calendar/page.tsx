"use client";

import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  CalendarDays,
  Clock,
  Download,
  ExternalLink,
  Info,
  Sparkles,
  Video,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { LiveCalendar, type CalendarEvent } from "@/components/calendar/LiveCalendar";
import { useDemo } from "@/lib/store";
import {
  downloadIcs,
  formatDate,
  formatTime,
  getCourse,
  providerLabel,
} from "@/lib/utils";

export default function LearnCalendarPage() {
  const { state, currentUser } = useDemo();
  if (!currentUser) return null;

  const enrolledIds = new Set(
    state.enrollments.filter((e) => e.userId === currentUser.id).map((e) => e.courseId),
  );
  const sessions = state.liveSessions
    .filter((s) => enrolledIds.has(s.courseId))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const next = sessions[0] ?? null;

  const events: CalendarEvent[] = sessions.map((s) => {
    const course = getCourse(state, s.courseId);
    return {
      id: s.id,
      title: s.title,
      startsAt: s.startsAt,
      durationMin: s.durationMin,
      provider: s.provider,
      host: s.host,
      courseTitle: course?.title,
      courseSlug: course?.slug,
      joinUrl: s.joinUrl,
      color: course?.accent,
    };
  });

  return (
    <AppShell workspace="learn">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Your schedule</p>
          <h1 className="font-display mt-1.5 text-balance text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">
            Live classes &amp; key{" "}
            <span className="display-italic text-[1.1em] font-normal text-primary">dates</span>
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Tap any day to see what&apos;s on. Live sessions are held on Google Meet or your host&apos;s chosen
            platform — join in one click or add them to your own calendar.
          </p>
        </div>
        <Link
          href="/learn/courses"
          className="group inline-flex w-fit items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
        >
          My courses <ArrowUpRight className="size-4 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
        </Link>
      </div>

      {sessions.length === 0 ? (
        <>
          <div className="mb-6 rounded-[30px] border border-dashed border-line-strong bg-white/70 px-6 py-14 text-center">
            <span className="mx-auto inline-flex size-14 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
              <CalendarDays className="size-6" />
            </span>
            <h2 className="font-display mt-4 text-2xl font-extrabold text-ink">No live classes on your calendar yet</h2>
            <p className="mx-auto mt-2 max-w-md text-sm leading-relaxed text-muted">
              Enroll in a live cohort or hybrid course and its sessions will appear here with join links and
              calendar downloads.
            </p>
            <Link href="/courses" className="mt-6 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary">
              Explore live courses <ArrowRight className="size-4" />
            </Link>
          </div>
          <LiveCalendar events={[]} eyebrow="Your live classes · UTC" />
        </>
      ) : (
        <>
          {/* Next class spotlight */}
          {next &&
            (() => {
              const course = getCourse(state, next.courseId);
              const d = new Date(next.startsAt);
              return (
                <section className="relative mb-6 overflow-hidden rounded-[32px] bg-ink p-6 text-white shadow-[0_10px_24px_-22px_rgba(20,20,43,0.3)] sm:p-8">
                  <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-30" />
                  <div className="pointer-events-none absolute -right-16 -top-24 size-80 rounded-full bg-primary/60 blur-[90px]" />
                  <div className="pointer-events-none absolute -bottom-24 left-1/4 size-72 rounded-full bg-coral/35 blur-[90px]" />
                  <div className="relative flex flex-col gap-7 lg:flex-row lg:items-center lg:justify-between">
                    <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
                      <div className="flex size-[76px] shrink-0 flex-col items-center justify-center rounded-[24px] bg-white text-ink shadow-lg">
                        <span className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-coral">
                          {d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}
                        </span>
                        <span className="font-display text-3xl font-extrabold leading-none">
                          {d.toLocaleDateString("en-US", { day: "numeric", timeZone: "UTC" })}
                        </span>
                        <span className="mt-0.5 text-[9px] font-extrabold uppercase tracking-wide text-muted">
                          {d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}
                        </span>
                      </div>
                      <div className="max-w-xl">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center gap-1.5 rounded-full bg-white/12 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.14em] backdrop-blur">
                            <span className="relative flex size-2">
                              <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                              <span className="relative inline-flex size-2 rounded-full bg-emerald-400" />
                            </span>
                            Next live class
                          </span>
                          <span className="rounded-full bg-white/10 px-3 py-1.5 text-[10px] font-bold text-white/70">
                            {providerLabel(next.provider)}
                          </span>
                        </div>
                        <h2 className="font-display mt-4 text-balance text-2xl font-extrabold leading-tight sm:text-3xl">
                          {next.title}
                        </h2>
                        <p className="mt-2 text-sm font-semibold text-white/70">
                          {course?.title} · {formatDate(next.startsAt, { weekday: true })} · {formatTime(next.startsAt)} ·{" "}
                          {next.durationMin} min · Hosted by {next.host}
                        </p>
                      </div>
                    </div>
                    <div className="flex shrink-0 flex-wrap gap-3">
                      <a
                        href={next.joinUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="group inline-flex items-center gap-2 rounded-full bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:bg-primary hover:text-white"
                      >
                        Join in {providerLabel(next.provider)} <ExternalLink className="size-4" />
                      </a>
                      <button
                        type="button"
                        onClick={() =>
                          downloadIcs({
                            title: next.title,
                            description: `${course?.title ?? "Planode course"} · ${providerLabel(next.provider)} live class with ${next.host}`,
                            startIso: next.startsAt,
                            durationMin: next.durationMin,
                            url: next.joinUrl,
                          })
                        }
                        className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 px-5 py-3.5 text-sm font-bold text-white transition hover:bg-white/20"
                      >
                        <Download className="size-4" /> Add to calendar
                      </button>
                    </div>
                  </div>
                </section>
              );
            })()}

          {/* Interactive calendar */}
          <LiveCalendar events={events} eyebrow="Your live classes · UTC" />

          <div className="mt-6 grid grid-cols-1 gap-5 md:grid-cols-2">
            <div className="flex items-start gap-4 rounded-[26px] bg-[#FFE9DA] p-5 sm:p-6">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white text-[#B23A17] shadow-sm">
                <Info className="size-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-extrabold leading-tight text-ink">Can&apos;t make a live class?</h3>
                <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                  When your institution uploads a recording it appears inside the lesson, so you can catch up on
                  your own schedule. Your progress and assignments stay in one place.
                </p>
                <Link href="/learn/courses" className="group mt-3 inline-flex items-center gap-2 text-xs font-extrabold text-ink transition hover:text-[#B23A17]">
                  Go to My courses <ArrowRight className="size-3.5 transition group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>

            <div className="flex items-start gap-4 rounded-[26px] border border-line bg-white p-5 shadow-card sm:p-6">
              <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]">
                <Video className="size-5" />
              </span>
              <div>
                <h3 className="font-display text-lg font-extrabold leading-tight text-ink">Make the most of every session</h3>
                <ul className="mt-2.5 space-y-1.5 text-xs leading-relaxed text-ink-soft">
                  <li className="flex gap-2"><Clock className="mt-0.5 size-3.5 shrink-0 text-primary" /> Join two minutes early to test your audio.</li>
                  <li className="flex gap-2"><Sparkles className="mt-0.5 size-3.5 shrink-0 text-primary" /> Bring one question or a work-in-progress.</li>
                  <li className="flex gap-2"><CalendarDays className="mt-0.5 size-3.5 shrink-0 text-primary" /> Use “Add to calendar” so it doesn&apos;t slip away.</li>
                </ul>
              </div>
            </div>
          </div>
        </>
      )}
    </AppShell>
  );
}
