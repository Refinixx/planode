"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowUpRight,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Clock,
  Download,
  ExternalLink,
  Sparkles,
  Video,
} from "lucide-react";
import { cn, downloadIcs, formatDate, formatTime, providerLabel } from "@/lib/utils";

export interface CalendarEvent {
  id: string;
  title: string;
  startsAt: string;
  durationMin?: number;
  provider?: string;
  host?: string;
  courseTitle?: string;
  courseSlug?: string;
  joinUrl?: string;
  color?: string;
}

const WEEKDAYS = ["M", "T", "W", "T", "F", "S", "S"];
const MONTHS = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
];
const MONTHS_SHORT = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const DOT_COLORS = ["#5B4BFF", "#0E9F6E", "#E0532F", "#2563EB", "#F97316", "#16A34A"];

function pad(n: number) {
  return String(n).padStart(2, "0");
}

function keyFromParts(year: number, month: number, day: number) {
  return `${year}-${pad(month + 1)}-${pad(day)}`;
}

function dateKey(iso: string) {
  return iso.slice(0, 10);
}

function monthKey(year: number, month: number) {
  return `${year}-${pad(month + 1)}`;
}

function getInitial(events: CalendarEvent[]) {
  const now = new Date();
  const sorted = [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  if (sorted.length > 0) {
    const d = new Date(sorted[0].startsAt);
    return {
      year: d.getUTCFullYear(),
      month: d.getUTCMonth(),
      selectedKey: dateKey(sorted[0].startsAt),
    };
  }
  return {
    year: now.getUTCFullYear(),
    month: now.getUTCMonth(),
    selectedKey: null as string | null,
  };
}

function buildCells(year: number, month: number, events: CalendarEvent[]) {
  const first = new Date(Date.UTC(year, month, 1));
  const offset = (first.getUTCDay() + 6) % 7; // Monday-first
  const start = Date.UTC(year, month, 1 - offset);
  const byDay = new Map<string, CalendarEvent[]>();
  for (const event of events) {
    const key = dateKey(event.startsAt);
    const list = byDay.get(key);
    if (list) list.push(event);
    else byDay.set(key, [event]);
  }
  return Array.from({ length: 42 }, (_, i) => {
    const date = new Date(start + i * 86400000);
    const key = keyFromParts(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    return {
      date,
      key,
      day: date.getUTCDate(),
      inMonth: date.getUTCMonth() === month,
      events: byDay.get(key) ?? [],
    };
  });
}

export function LiveCalendar({
  events,
  eyebrow = "Live calendar",
  className,
}: {
  events: CalendarEvent[];
  eyebrow?: string;
  className?: string;
}) {
  const initial = useMemo(() => getInitial(events), []); // eslint-disable-line react-hooks/exhaustive-deps
  const [view, setView] = useState({ year: initial.year, month: initial.month });
  const [selectedKey, setSelectedKey] = useState<string | null>(initial.selectedKey);
  const [direction, setDirection] = useState<"next" | "prev">("next");
  const [animKey, setAnimKey] = useState(0);
  const [todayKey, setTodayKey] = useState<string | null>(null);

  useEffect(() => {
    setTodayKey(dateKey(new Date().toISOString()));
  }, []);

  const sorted = useMemo(
    () => [...events].sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
    [events],
  );
  const byDay = useMemo(() => {
    const map = new Map<string, CalendarEvent[]>();
    for (const event of events) {
      const key = dateKey(event.startsAt);
      const list = map.get(key);
      if (list) list.push(event);
      else map.set(key, [event]);
    }
    return map;
  }, [events]);

  const cells = useMemo(() => buildCells(view.year, view.month, events), [view.year, view.month, events]);
  const monthEventCount = useMemo(
    () => events.filter((e) => dateKey(e.startsAt).startsWith(monthKey(view.year, view.month))).length,
    [events, view.year, view.month],
  );
  const selectedEvents = selectedKey ? (byDay.get(selectedKey) ?? []) : [];
  const nextEvent = useMemo(() => {
    const now = Date.now();
    return sorted.find((e) => new Date(e.startsAt).getTime() >= now) ?? sorted[0] ?? null;
  }, [sorted]);

  const eventColor = (event: CalendarEvent, index = 0) =>
    event.color ?? DOT_COLORS[index % DOT_COLORS.length];

  const selectDate = (date: Date, inMonth: boolean) => {
    const key = keyFromParts(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    setSelectedKey(key);
    if (!inMonth) {
      const targetY = date.getUTCFullYear();
      const targetM = date.getUTCMonth();
      setDirection(targetY > view.year || (targetY === view.year && targetM > view.month) ? "next" : "prev");
      setView({ year: targetY, month: targetM });
      setAnimKey((k) => k + 1);
    }
  };

  const changeMonth = (delta: number) => {
    const target = new Date(Date.UTC(view.year, view.month + delta, 1));
    const year = target.getUTCFullYear();
    const month = target.getUTCMonth();
    const prefix = monthKey(year, month);
    const firstEvent = sorted.find((e) => dateKey(e.startsAt).startsWith(prefix));
    setDirection(delta > 0 ? "next" : "prev");
    setView({ year, month });
    setSelectedKey(firstEvent ? dateKey(firstEvent.startsAt) : `${prefix}-01`);
    setAnimKey((k) => k + 1);
  };

  const goToToday = () => {
    const now = new Date();
    const key = dateKey(now.toISOString());
    setTodayKey(key);
    const targetY = now.getUTCFullYear();
    const targetM = now.getUTCMonth();
    setDirection(targetY > view.year || (targetY === view.year && targetM > view.month) ? "next" : "prev");
    setView({ year: targetY, month: targetM });
    setSelectedKey(key);
    setAnimKey((k) => k + 1);
  };

  const goToNextEvent = () => {
    if (!nextEvent) return;
    const d = new Date(nextEvent.startsAt);
    setDirection(
      d.getUTCFullYear() > view.year || (d.getUTCFullYear() === view.year && d.getUTCMonth() > view.month)
        ? "next"
        : "prev",
    );
    setView({ year: d.getUTCFullYear(), month: d.getUTCMonth() });
    setSelectedKey(dateKey(nextEvent.startsAt));
    setAnimKey((k) => k + 1);
  };

  const selectedDate = selectedKey ? new Date(`${selectedKey}T12:00:00.000Z`) : null;

  return (
    <div
      className={cn(
        "relative overflow-hidden rounded-[32px] border border-line bg-white p-4 shadow-[0_10px_26px_-24px_rgba(35,26,90,0.2)] sm:p-6 lg:p-8",
        className,
      )}
    >
      <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-primary-soft blur-3xl" />
      <div className="pointer-events-none absolute -bottom-24 -left-16 size-64 rounded-full bg-[#FFE8D8] blur-3xl" />
      <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.14]" />

      <div className="relative grid grid-cols-1 gap-6 lg:grid-cols-[1.05fr_0.95fr] lg:gap-8">
        {/* Month grid */}
        <div>
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-[0.18em] text-primary">{eyebrow}</p>
              <h3 className="font-display mt-1.5 text-[26px] font-extrabold leading-none text-ink sm:text-[32px]">
                {MONTHS[view.month]}{" "}
                <span className="display-italic text-[1.1em] font-normal text-primary">{view.year}</span>
              </h3>
              <p className="mt-2 text-xs font-semibold text-muted">
                {monthEventCount > 0
                  ? `${monthEventCount} live ${monthEventCount === 1 ? "class" : "classes"} this month`
                  : "No classes scheduled this month"}
              </p>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goToToday}
                className="rounded-full border border-line bg-white px-3.5 py-2 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
              >
                Today
              </button>
              <button
                type="button"
                onClick={() => changeMonth(-1)}
                aria-label="Previous month"
                className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-ink hover:bg-ink hover:text-white"
              >
                <ChevronLeft className="size-4" />
              </button>
              <button
                type="button"
                onClick={() => changeMonth(1)}
                aria-label="Next month"
                className="inline-flex size-9 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:border-ink hover:bg-ink hover:text-white"
              >
                <ChevronRight className="size-4" />
              </button>
            </div>
          </div>

          <div className="mt-5 grid grid-cols-7 gap-1 text-center">
            {WEEKDAYS.map((day, i) => (
              <span key={`${day}-${i}`} className="py-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                {day}
              </span>
            ))}
          </div>

          <div key={`${view.year}-${view.month}-${animKey}`} className={direction === "next" ? "cal-anim-next" : "cal-anim-prev"}>
            <div className="grid grid-cols-7 gap-1 sm:gap-1.5">
              {cells.map((cell, i) => {
                const selected = cell.key === selectedKey;
                const isToday = todayKey === cell.key;
                return (
                  <div key={cell.key} className="cal-pop" style={{ animationDelay: `${Math.min(i * 10, 260)}ms` }}>
                    <button
                      type="button"
                      onClick={() => selectDate(cell.date, cell.inMonth)}
                      aria-pressed={selected}
                      aria-label={`${formatDate(cell.key)}, ${cell.events.length} ${cell.events.length === 1 ? "class" : "classes"}${isToday ? ", today" : ""}`}
                      className={cn(
                        "group relative flex aspect-square w-full flex-col items-center justify-center rounded-[16px] text-[13px] font-bold transition-all duration-300 sm:rounded-[18px] sm:text-sm",
                        selected
                          ? "scale-[1.03] bg-gradient-to-br from-primary to-[#8B6BFF] text-white shadow-[0_8px_16px_-10px_rgba(91,75,255,0.45)]"
                          : cell.inMonth
                            ? "text-ink hover:bg-[#F4F2FB]"
                            : "text-muted/45 hover:bg-[#FAF9FD]",
                        !selected && isToday && "bg-primary-soft/60 text-primary-deep ring-1 ring-primary/35",
                        !selected && cell.events.length > 0 && cell.inMonth && "bg-[#FBFAFF]",
                      )}
                    >
                      <span
                        className={cn(
                          "inline-flex size-8 items-center justify-center rounded-full transition sm:size-9",
                          selected && "bg-white/15",
                          !selected && cell.inMonth && cell.events.length > 0 && "group-hover:bg-white/80",
                        )}
                      >
                        {cell.day}
                      </span>
                      <span className="absolute bottom-1.5 left-1/2 flex -translate-x-1/2 items-center gap-0.5">
                        {cell.events.slice(0, 3).map((event, ei) => (
                          <span
                            key={event.id}
                            className="size-1.5 rounded-full transition-transform duration-300 group-hover:scale-125"
                            style={{ background: selected ? "#ffffff" : eventColor(event, ei) }}
                          />
                        ))}
                      </span>
                    </button>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-[11px] font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-primary" /> Selected day
            </span>
            <span className="inline-flex items-center gap-1.5">
              <span className="size-2 rounded-full bg-[#0E9F6E]" /> Live class
            </span>
            <span className="ml-auto">All times shown in UTC</span>
          </div>
        </div>

        {/* Selected day timeline */}
        <div className="flex flex-col rounded-[24px] border border-line bg-[#FBFAFF] p-4 sm:p-5">
          {selectedDate && (
            <div key={selectedKey ?? "none"} className="cal-pop flex items-end justify-between gap-3 border-b border-line pb-4">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-primary">
                  {selectedDate.toLocaleDateString("en-US", { weekday: "long", timeZone: "UTC" })}
                </p>
                <p className="font-display mt-1 flex items-baseline gap-2 leading-none text-ink">
                  <span className="text-5xl font-extrabold">{selectedDate.getUTCDate()}</span>
                  <span className="text-sm font-bold text-muted">
                    {MONTHS_SHORT[selectedDate.getUTCMonth()]} {selectedDate.getUTCFullYear()}
                  </span>
                </p>
              </div>
              <span className="rounded-full bg-white px-3 py-1.5 text-[11px] font-extrabold text-ink-soft ring-1 ring-line">
                {selectedEvents.length} {selectedEvents.length === 1 ? "class" : "classes"}
              </span>
            </div>
          )}

          <div className="mt-4 flex-1 space-y-3" aria-live="polite">
            {selectedEvents.map((event, idx) => {
              const color = eventColor(event, idx);
              return (
                <article
                  key={event.id}
                  className="cal-pop relative overflow-hidden rounded-[20px] border border-line bg-white p-4 shadow-[0_8px_22px_-20px_rgba(35,26,90,0.2)]"
                  style={{ animationDelay: `${idx * 80}ms` }}
                >
                  <span className="absolute inset-y-0 left-0 w-1.5" style={{ background: color }} />
                  <div className="pl-2.5">
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em]" style={{ color }}>
                        <Video className="size-3.5" /> {providerLabel(event.provider ?? "google-meet")}
                      </span>
                      <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-muted">
                        <Clock className="size-3.5" /> {formatTime(event.startsAt)}
                        {event.durationMin ? ` · ${event.durationMin} min` : ""}
                      </span>
                    </div>
                    <h4 className="font-display mt-2 text-[15px] font-extrabold leading-snug text-ink">{event.title}</h4>
                    <p className="mt-1 text-xs font-semibold leading-relaxed text-muted">
                      {event.courseTitle ?? "Live session"}
                      {event.host ? ` · Hosted by ${event.host}` : ""}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-2">
                      {event.joinUrl && (
                        <a
                          href={event.joinUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 rounded-full bg-ink px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-primary"
                        >
                          Join class <ExternalLink className="size-3.5" />
                        </a>
                      )}
                      {event.durationMin && (
                        <button
                          type="button"
                          onClick={() =>
                            downloadIcs({
                              title: event.title,
                              description: `${event.courseTitle ?? "Planode live class"} with ${event.host ?? "your host"}`,
                              startIso: event.startsAt,
                              durationMin: event.durationMin ?? 60,
                              url: event.joinUrl,
                            })
                          }
                          className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white px-4 py-2.5 text-[11px] font-bold text-ink-soft transition hover:border-ink hover:text-ink"
                        >
                          <Download className="size-3.5" /> Add to calendar
                        </button>
                      )}
                      {event.courseSlug && (
                        <a
                          href={`/courses/${event.courseSlug}`}
                          className="ml-auto inline-flex items-center gap-1 text-[11px] font-extrabold text-primary transition hover:text-primary-deep"
                        >
                          Course page <ArrowUpRight className="size-3.5" />
                        </a>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}

            {selectedEvents.length === 0 && (
              <div className="cal-pop flex h-full min-h-[200px] flex-col items-center justify-center rounded-[20px] border border-dashed border-line-strong bg-white/70 px-5 py-8 text-center">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                  <Sparkles className="size-5" />
                </span>
                <p className="font-display mt-3 text-base font-extrabold text-ink">A clear day to catch up.</p>
                <p className="mt-1 max-w-[230px] text-xs leading-relaxed text-muted">
                  No live classes on this date. Pick another day, or jump to the next session.
                </p>
                {nextEvent && (
                  <button
                    type="button"
                    onClick={goToNextEvent}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-[11px] font-bold text-white transition hover:bg-primary"
                  >
                    <CalendarDays className="size-3.5" /> Next class · {formatDate(nextEvent.startsAt, { year: false })}
                  </button>
                )}
              </div>
            )}
          </div>

          {sorted.length > 0 && (
            <button
              type="button"
              onClick={goToNextEvent}
              className="group mt-4 inline-flex items-center justify-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-[11px] font-bold text-ink-soft transition hover:border-ink hover:text-ink"
            >
              Jump to the next live class
              <ArrowUpRight className="size-3.5 transition group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
