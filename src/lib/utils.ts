import { clsx, type ClassValue } from "clsx";
import type {
  AssignmentInfo,
  Certificate,
  CommunityPost,
  Course,
  DemoState,
  Enrollment,
  Institution,
  Lesson,
  Module,
  Plan,
  Program,
  Subscription,
  User,
} from "./types";

export function cn(...inputs: ClassValue[]) {
  return clsx(inputs);
}

export function money(amount: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function compact(n: number) {
  return new Intl.NumberFormat("en-US", {
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(n);
}

function toDate(value: string) {
  if (/^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return new Date(`${value}T12:00:00.000Z`);
  }
  return new Date(value);
}

export function formatDate(value: string, opts?: { weekday?: boolean; year?: boolean }) {
  const d = toDate(value);
  if (Number.isNaN(d.getTime())) return value;
  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: opts?.year === false ? undefined : "numeric",
    weekday: opts?.weekday ? "short" : undefined,
    timeZone: "UTC",
  }).format(d);
}

export function formatTime(iso: string) {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "";
  return `${new Intl.DateTimeFormat("en-US", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: "UTC",
  }).format(d)} UTC`;
}

export function formatDateTime(iso: string, opts?: { year?: boolean }) {
  return `${formatDate(iso, opts)} · ${formatTime(iso)}`;
}

export function formatDuration(totalMin: number) {
  const h = Math.floor(totalMin / 60);
  const m = Math.round(totalMin % 60);
  if (h === 0) return `${m}m`;
  return m === 0 ? `${h}h` : `${h}h ${m}m`;
}

export function courseMinutes(course: Course) {
  return course.modules.reduce(
    (sum, mod) => sum + mod.lessons.reduce((s, l) => s + (l.durationMin || 0), 0),
    0,
  );
}

export function courseLessons(course: Course) {
  return course.modules.flatMap((mod) => mod.lessons.map((lesson) => ({ module: mod, lesson })));
}

export function findLesson(course: Course, lessonId?: string | null) {
  if (!lessonId) return null;
  for (const mod of course.modules) {
    const lesson = mod.lessons.find((l) => l.id === lessonId);
    if (lesson) return { module: mod, lesson };
  }
  return null;
}

export function courseAssignments(course: Course) {
  const rows: { module: Module; lesson: Lesson; assignment: AssignmentInfo }[] = [];
  for (const mod of course.modules) {
    for (const lesson of mod.lessons) {
      if (lesson.type === "assignment" && lesson.assignment) {
        rows.push({ module: mod, lesson, assignment: lesson.assignment });
      }
    }
  }
  return rows;
}

export function slugify(value: string) {
  return value
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)+/g, "");
}

export function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

export function uid(prefix: string) {
  const random = Math.random().toString(36).slice(2, 8);
  return `${prefix}-${Date.now().toString(36)}${random}`;
}

export function timeAgo(iso: string) {
  const diff = Date.now() - new Date(iso).getTime();
  if (Number.isNaN(diff)) return "";
  if (diff < 0) return formatDate(iso);
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return "just now";
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  const days = Math.floor(hrs / 24);
  if (days < 7) return `${days}d ago`;
  return formatDate(iso, { year: false });
}

export function getUser(state: DemoState, userId?: string | null) {
  return state.users.find((u) => u.id === userId) ?? null;
}

export function getInstitution(state: DemoState, id?: string | null) {
  return state.institutions.find((i) => i.id === id) ?? null;
}

export function getCourse(state: DemoState, idOrSlug?: string | null) {
  return state.courses.find((c) => c.id === idOrSlug || c.slug === idOrSlug) ?? null;
}

export function getProgram(state: DemoState, idOrSlug?: string | null) {
  return state.programs.find((p) => p.id === idOrSlug || p.slug === idOrSlug) ?? null;
}

export function getEnrollment(state: DemoState, userId: string | undefined | null, courseId: string) {
  if (!userId) return null;
  return state.enrollments.find((e) => e.userId === userId && e.courseId === courseId) ?? null;
}

export function enrollmentProgress(enrollment: Enrollment | null, course: Course) {
  const total = courseLessons(course).length;
  const completed = enrollment
    ? courseLessons(course).filter(({ lesson }) => enrollment.completedLessonIds.includes(lesson.id)).length
    : 0;
  return {
    total,
    completed,
    percent: total === 0 ? 0 : Math.round((completed / total) * 100),
  };
}

export function activeSubscription(state: DemoState, userId?: string | null): Subscription | null {
  if (!userId) return null;
  return (
    state.subscriptions.find((s) => s.userId === userId && s.status === "active") ?? null
  );
}

export function planForSubscription(state: DemoState, sub: Subscription | null): Plan | null {
  if (!sub) return null;
  return state.plans.find((p) => p.id === sub.planId) ?? null;
}

/**
 * Central entitlement check for the demo.
 * A learner can open a course when they are enrolled, or when their active plan
 * covers the course's delivery mode. Admins and the course's owning tutor can preview.
 */
export function hasCourseAccess(state: DemoState, course: Course, userId?: string | null) {
  const user = getUser(state, userId);
  if (!user) return false;
  if (user.role === "admin") return true;
  if (user.role === "tutor") return course.tutorId === user.id;
  if (getEnrollment(state, user.id, course.id)) return true;
  if (course.price === 0) return true;
  const sub = activeSubscription(state, user.id);
  if (!sub || !course.subscriptionIncluded) return false;
  const plan = planForSubscription(state, sub);
  if (!plan) return false;
  return plan.includesLiveCohorts || course.mode === "self-paced";
}

export function canManageCourse(state: DemoState, course: Course, userId?: string | null) {
  const user = getUser(state, userId);
  if (!user) return false;
  if (user.role === "admin") return true;
  return user.role === "tutor" && course.tutorId === user.id;
}

export function programForInstitution(state: DemoState, institutionId: string) {
  return state.programs.filter((p) => p.institutionId === institutionId);
}

export function coursesForProgram(state: DemoState, program: Program) {
  return program.courseIds
    .map((id) => state.courses.find((c) => c.id === id))
    .filter((c): c is Course => Boolean(c));
}

export function certificatesForUser(state: DemoState, userId?: string | null): Certificate[] {
  if (!userId) return [];
  return state.certificates.filter((c) => c.userId === userId);
}

export function postsForCourse(state: DemoState, courseId: string): CommunityPost[] {
  return state.posts.filter((p) => p.courseId === courseId);
}

export function providerLabel(provider: string) {
  switch (provider) {
    case "paystack":
      return "Paystack";
    case "stripe":
      return "Stripe";
    case "flutterwave":
      return "Flutterwave";
    case "google-meet":
      return "Google Meet";
    case "zoom":
      return "Zoom";
    case "external":
      return "External link";
    default:
      return provider;
  }
}

export function downloadIcs(opts: {
  title: string;
  description: string;
  startIso: string;
  durationMin: number;
  url?: string;
}) {
  if (typeof window === "undefined") return;
  const start = new Date(opts.startIso);
  const end = new Date(start.getTime() + opts.durationMin * 60000);
  const stamp = (d: Date) => d.toISOString().replace(/[-:]/g, "").replace(/\.\d{3}Z$/, "Z");
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//Planode learning//EN",
    "CALSCALE:GREGORIAN",
    "BEGIN:VEVENT",
    `UID:${stamp(start)}-planode@demo`,
    `DTSTAMP:${stamp(new Date())}`,
    `DTSTART:${stamp(start)}`,
    `DTEND:${stamp(end)}`,
    `SUMMARY:${opts.title.replace(/[,;]/g, " ")}`,
    `DESCRIPTION:${opts.description.replace(/[,;]/g, " ")}${opts.url ? ` ${opts.url}` : ""}`,
    ...(opts.url ? [`URL:${opts.url}`] : []),
    "END:VEVENT",
    "END:VCALENDAR",
  ];
  const blob = new Blob([lines.join("\r\n")], { type: "text/calendar;charset=utf-8" });
  const href = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = href;
  a.download = "planode-class.ics";
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(href);
}
