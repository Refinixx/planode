"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  CalendarDays,
  CheckCircle2,
  Clock,
  Copy,
  ExternalLink,
  Info,
  Link2,
  Plus,
  RefreshCw,
  Trash2,
  Video,
  X,
} from "lucide-react";
import { EmptyState, FieldLabel, LiveBadge, Modal, Pill, inputClass } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { LiveCalendar, type CalendarEvent } from "@/components/calendar/LiveCalendar";
import { useDemo } from "@/lib/store";
import type { LiveProvider } from "@/lib/types";
import {
  cn,
  formatDate,
  formatDateTime,
  formatTime,
  getCourse,
  providerLabel,
} from "@/lib/utils";

function randomMeetCode() {
  const chars = "abcdefghijkmnopqrstuvwxyz";
  const part = (n: number) => Array.from({ length: n }, () => chars[Math.floor(Math.random() * chars.length)]).join("");
  return `${part(3)}-${part(4)}-${part(3)}`;
}

function defaultDate(daysAhead = 7) {
  return new Date(Date.now() + daysAhead * 86400000).toISOString().slice(0, 10);
}

const PROVIDERS: { id: LiveProvider; label: string; hint: string }[] = [
  { id: "google-meet", label: "Google Meet", hint: "Auto-generate a Meet-ready link" },
  { id: "zoom", label: "Zoom", hint: "Use a Zoom meeting link" },
  { id: "external", label: "External link", hint: "Any other class URL" },
];

export function LiveSessionsView({ scope }: { scope: "studio" | "admin" }) {
  const { state, currentUser, addLiveSession, deleteLiveSession, toast } = useDemo();
  const [open, setOpen] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);

  const [courseId, setCourseId] = useState("");
  const [title, setTitle] = useState("");
  const [date, setDate] = useState(defaultDate());
  const [time, setTime] = useState("16:00");
  const [duration, setDuration] = useState("60");
  const [provider, setProvider] = useState<LiveProvider>("google-meet");
  const [joinUrl, setJoinUrl] = useState("https://meet.google.com/");
  const [host, setHost] = useState("");

  const myCourses =
    scope === "admin" && currentUser
      ? state.courses
      : currentUser
        ? state.courses.filter((c) => c.tutorId === currentUser.id)
        : [];
  const myCourseIds = new Set(myCourses.map((c) => c.id));
  const sessions = state.liveSessions
    .filter((s) => myCourseIds.has(s.courseId))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

  useEffect(() => {
    if (!open || !currentUser) return;
    setCourseId(myCourses[0]?.id ?? "");
    setTitle("");
    setDate(defaultDate());
    setTime("16:00");
    setDuration("60");
    setProvider("google-meet");
    setJoinUrl(`https://meet.google.com/${randomMeetCode()}`);
    setHost(scope === "studio" ? currentUser.name : "");
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  if (!currentUser) return null;

  const calendarEvents: CalendarEvent[] = sessions.map((s) => {
    const c = getCourse(state, s.courseId);
    return {
      id: s.id,
      title: s.title,
      startsAt: s.startsAt,
      durationMin: s.durationMin,
      provider: s.provider,
      host: s.host,
      courseTitle: c?.title,
      courseSlug: c?.slug,
      joinUrl: s.joinUrl,
      color: c?.accent,
    };
  });

  const googleMeetCount = sessions.filter((s) => s.provider === "google-meet").length;
  const next = sessions[0] ?? null;
  const deleteTarget = sessions.find((s) => s.id === deleteId) ?? null;

  const changeProvider = (nextProvider: LiveProvider) => {
    setProvider(nextProvider);
    if (nextProvider === "google-meet") setJoinUrl(`https://meet.google.com/${randomMeetCode()}`);
    else if (nextProvider === "zoom") setJoinUrl("https://zoom.us/");
    else setJoinUrl("");
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!courseId) {
      toast("Choose a course for this live class.", "error");
      return;
    }
    if (title.trim().length < 3) {
      toast("Give the live class a clear title.", "error");
      return;
    }
    if (!date || !time) {
      toast("Set a date and start time (UTC).", "error");
      return;
    }
    const startsAt = new Date(`${date}T${time}:00.000Z`);
    if (Number.isNaN(startsAt.getTime())) {
      toast("That date and time don't look valid.", "error");
      return;
    }
    let url = joinUrl.trim();
    if (provider === "google-meet" && !url) url = `https://meet.google.com/${randomMeetCode()}`;
    if (!url) {
      toast("Add a meeting link or generate one for Google Meet.", "error");
      return;
    }
    if (!/^https?:\/\//i.test(url)) url = `https://${url}`;
    addLiveSession({
      courseId,
      title: title.trim(),
      startsAt: startsAt.toISOString(),
      durationMin: Math.max(15, Math.min(240, Math.round(Number(duration) || 60))),
      provider,
      joinUrl: url,
      host: host.trim() || currentUser.name,
    });
    toast("Live class scheduled. Enrolled learners have been notified.", "success");
    setOpen(false);
  };

  const copyLink = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      toast("Meeting link copied.", "success");
    } catch {
      toast("Copy the link from the class card.", "info");
    }
  };

  return (
    <div>
      <div className="mb-6 flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">Live learning</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">
            {scope === "admin" ? "Live classes & scheduling" : "Live classes"}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Schedule classes for your cohorts. Sessions appear in learners&apos; calendars with a join link, provider badge and calendar download.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setOpen(true)}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white shadow-[0_10px_22px_-16px_rgba(91,75,255,0.45)] transition hover:bg-primary-deep"
        >
          <Plus className="size-4" /> Schedule a class
        </button>
      </div>

      {/* Integration banner */}
      <div className="mb-6 flex flex-col gap-4 rounded-[28px] bg-ink p-5 text-white sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex items-start gap-4">
          <span className="inline-flex size-11 shrink-0 items-center justify-center rounded-2xl bg-white/10 text-white">
            <Video className="size-5" />
          </span>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <p className="font-display text-lg font-extrabold">Live classes, built around Google Meet</p>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/15 px-2.5 py-1 text-[10px] font-extrabold uppercase tracking-wide text-emerald-300">
                <span className="size-1.5 rounded-full bg-emerald-400" /> {state.settings.googleMeetConnected ? "Connected (demo)" : "Not connected"}
              </span>
            </div>
            <p className="mt-1.5 max-w-2xl text-xs leading-relaxed text-white/60">
              Google Meet-ready links are generated for every class, and learners can add sessions to their own calendar. Prefer Zoom or another platform? Choose “External link” — every provider works the same way.
            </p>
          </div>
        </div>
        {scope === "admin" && (
          <Link href="/admin/settings" className="inline-flex w-fit shrink-0 items-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-primary hover:text-white">
            Integration settings
          </Link>
        )}
      </div>

      {/* Stats */}
      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep"><CalendarDays className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Scheduled</span>
          </div>
          <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{sessions.length}</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">Across your courses</p>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]"><Video className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Google Meet</span>
          </div>
          <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{googleMeetCount}</p>
          <p className="mt-1.5 text-xs font-semibold text-muted">Meet-ready sessions</p>
        </div>
        <div className="rounded-[26px] border border-line bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-[#FFF3D6] text-[#8A5A00]"><Clock className="size-5" /></span>
            <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Next class</span>
          </div>
          <p className="font-display mt-4 text-xl font-extrabold leading-tight text-ink">{next ? formatDate(next.startsAt, { year: false }) : "—"}</p>
          <p className="mt-1.5 line-clamp-1 text-xs font-semibold text-muted">{next ? `${formatTime(next.startsAt)} · ${next.title}` : "No sessions yet"}</p>
        </div>
      </div>

      {sessions.length > 0 && (
        <div className="mb-6">
          <LiveCalendar
            events={calendarEvents}
            eyebrow={scope === "admin" ? "All live classes · UTC" : "Your live classes · UTC"}
          />
        </div>
      )}

      {sessions.length === 0 ? (
        <EmptyState
          icon={<Video className="size-5" />}
          title="No live classes scheduled yet"
          text="Create your first session. Choose a course, pick a time and add a Google Meet, Zoom or external link."
          action={
            <button type="button" onClick={() => setOpen(true)} className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white">
              <Plus className="size-4" /> Schedule a class
            </button>
          }
        />
      ) : (
        <div className="space-y-4">
          {sessions.map((s) => {
            const course = getCourse(state, s.courseId);
            const d = new Date(s.startsAt);
            return (
              <article key={s.id} className="card-lift flex flex-col gap-4 rounded-[26px] border border-line bg-white p-4 shadow-card sm:flex-row sm:items-center sm:p-5">
                <div className="flex size-16 shrink-0 flex-col items-center justify-center rounded-[20px] bg-canvas text-center">
                  <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-coral">
                    {d.toLocaleDateString("en-US", { month: "short", timeZone: "UTC" })}
                  </span>
                  <span className="font-display text-2xl font-extrabold leading-none text-ink">{d.getUTCDate()}</span>
                  <span className="mt-0.5 text-[9px] font-bold uppercase tracking-wide text-muted">{d.toLocaleDateString("en-US", { weekday: "short", timeZone: "UTC" })}</span>
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <LiveBadge provider={s.provider} />
                    <span className="text-[11px] font-semibold text-muted">{formatDate(s.startsAt)} · {formatTime(s.startsAt)} · {s.durationMin} min</span>
                  </div>
                  <h2 className="font-display mt-1.5 text-lg font-extrabold leading-snug text-ink">{s.title}</h2>
                  <p className="mt-0.5 truncate text-xs font-semibold text-muted">
                    {course?.title ?? "Course"} · Hosted by {s.host}
                  </p>
                </div>
                <div className="flex shrink-0 flex-wrap items-center gap-2">
                  <a
                    href={s.joinUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-xs font-bold text-white transition hover:bg-primary"
                  >
                    Open link <ExternalLink className="size-3.5" />
                  </a>
                  <button
                    type="button"
                    onClick={() => copyLink(s.joinUrl)}
                    aria-label={`Copy link for ${s.title}`}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-ink hover:text-ink"
                  >
                    <Copy className="size-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(s.id)}
                    aria-label={`Remove ${s.title}`}
                    className="inline-flex size-9 items-center justify-center rounded-full border border-line text-muted transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                  >
                    <Trash2 className="size-4" />
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Schedule modal */}
      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title="Schedule a live class"
        description="Pick a course, set the date and time in UTC, then choose where the class happens."
        size="lg"
      >
        <form onSubmit={submit} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="live-course">Course</FieldLabel>
              <Select
                id="live-course"
                value={courseId}
                onChange={setCourseId}
                ariaLabel="Course"
                options={[
                  ...(myCourses.length === 0 ? [{ value: "", label: "No courses available" }] : []),
                  ...myCourses.map((c) => ({ value: c.id, label: c.title })),
                ]}
              />
            </div>
            <div>
              <FieldLabel htmlFor="live-host">Host</FieldLabel>
              <input id="live-host" value={host} onChange={(e) => setHost(e.target.value)} placeholder="Host name" className={inputClass} />
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="live-title">Class title</FieldLabel>
            <input id="live-title" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="e.g. Live critique: prototype feedback studio" className={inputClass} autoFocus />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <FieldLabel htmlFor="live-date">Date</FieldLabel>
              <input id="live-date" type="date" value={date} onChange={(e) => setDate(e.target.value)} className={inputClass} />
            </div>
            <div>
              <FieldLabel htmlFor="live-time" hint="UTC">Start time</FieldLabel>
              <input id="live-time" type="time" value={time} onChange={(e) => setTime(e.target.value)} className={inputClass} />
            </div>
            <div>
              <FieldLabel htmlFor="live-duration" hint="minutes">Duration</FieldLabel>
              <input id="live-duration" type="number" min={15} max={240} step={5} value={duration} onChange={(e) => setDuration(e.target.value)} className={inputClass} />
            </div>
          </div>

          <div>
            <FieldLabel>Where will the class happen?</FieldLabel>
            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
              {PROVIDERS.map((p) => (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => changeProvider(p.id)}
                  className={cn(
                    "rounded-[20px] border p-3.5 text-left transition",
                    provider === p.id ? "border-primary bg-primary-soft/50 shadow-[0_0_0_3px_rgba(91,75,255,0.08)]" : "border-line bg-white hover:border-line-strong",
                  )}
                >
                  <span className="flex items-center justify-between">
                    <span className="text-sm font-extrabold text-ink">{p.label}</span>
                    <span className={cn("inline-flex size-4 items-center justify-center rounded-full border-2", provider === p.id ? "border-primary" : "border-line-strong")}>
                      {provider === p.id && <span className="size-1.5 rounded-full bg-primary" />}
                    </span>
                  </span>
                  <span className="mt-1 block text-[11px] font-semibold leading-snug text-muted">{p.hint}</span>
                </button>
              ))}
            </div>
          </div>

          <div>
            <FieldLabel htmlFor="live-url" hint="Google Meet, Zoom or any meeting URL">Meeting link</FieldLabel>
            <div className="flex flex-col gap-2 sm:flex-row">
              <div className="relative min-w-0 flex-1">
                <Link2 className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                <input
                  id="live-url"
                  value={joinUrl}
                  onChange={(e) => setJoinUrl(e.target.value)}
                  placeholder={provider === "external" ? "https://…" : "https://meet.google.com/…"}
                  className={cn(inputClass, "pl-11")}
                />
              </div>
              {provider === "google-meet" && (
                <button
                  type="button"
                  onClick={() => setJoinUrl(`https://meet.google.com/${randomMeetCode()}`)}
                  className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-3 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
                >
                  <RefreshCw className="size-3.5" /> Generate Meet link
                </button>
              )}
            </div>
            <p className="mt-1.5 flex items-start gap-1.5 text-[11px] font-medium leading-relaxed text-muted">
              <Info className="mt-0.5 size-3.5 shrink-0" />
              {provider === "google-meet"
                ? "Demo: generates a Meet-formatted link locally. In production, Google Calendar API with OAuth creates a real Meet conference and invites."
                : provider === "zoom"
                  ? "Paste the Zoom join link from your Zoom meeting. Learners open it in a new tab or add it to their calendar."
                  : "Paste any class URL. Learners see the same button and calendar download."}
            </p>
          </div>

          <div className="flex flex-col-reverse gap-2.5 border-t border-line pt-4 sm:flex-row sm:justify-end">
            <button type="button" onClick={() => setOpen(false)} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
              Cancel
            </button>
            <button type="submit" className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep">
              <CalendarDays className="size-4" /> Schedule class
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete confirmation */}
      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => setDeleteId(null)}
        title="Remove this live class?"
        description={deleteTarget ? `“${deleteTarget.title}” will be removed from the schedule and disappear from learner calendars.` : undefined}
        size="sm"
      >
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setDeleteId(null)} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            Keep class
          </button>
          <button
            type="button"
            onClick={() => {
              if (deleteId) {
                deleteLiveSession(deleteId);
                toast("Live class removed from the schedule.", "info");
              }
              setDeleteId(null);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700"
          >
            <X className="size-4" /> Remove class
          </button>
        </div>
      </Modal>
    </div>
  );
}
