"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { AlertCircle, CheckCircle2, Info } from "lucide-react";
import type {
  AppNotification,
  Certificate,
  Course,
  CourseStatus,
  DeliveryMode,
  DemoState,
  Enrollment,
  Institution,
  Lesson,
  LiveSession,
  PaymentProvider,
  Plan,
  PlatformSettings,
  Program,
  Role,
  Submission,
  User,
} from "./types";
import { createSeedState, SEED_VERSION } from "./seed";
import {
  activeSubscription,
  courseLessons,
  findLesson,
  getCourse,
  getEnrollment,
  getProgram,
  getUser,
  hasCourseAccess,
  slugify,
  uid,
} from "./utils";

const STORAGE_KEY = "plan-demo-state-v1";

type ToastTone = "success" | "info" | "error";

interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

interface DemoContextValue {
  state: DemoState;
  hydrated: boolean;
  currentUser: User | null;
  toast: (message: string, tone?: ToastTone) => void;

  login: (userId: string) => void;
  loginByRole: (role: Role) => string | null;
  logout: () => void;
  signup: (input: { name: string; email: string }) => string;
  updateProfile: (patch: Partial<Pick<User, "name" | "headline" | "location" | "bio">>) => void;
  addUser: (input: {
    name: string;
    email: string;
    role: Role;
    institutionId?: string;
    headline?: string;
  }) => User;
  updateUser: (
    id: string,
    patch: Partial<Pick<User, "role" | "institutionId" | "headline">>,
  ) => void;
  refundTransaction: (id: string) => void;
  updateInstitution: (
    id: string,
    patch: Partial<Pick<Institution, "status" | "revenueShare" | "tagline" | "description">>,
  ) => void;

  startCourse: (courseId: string) => Enrollment | null;
  purchaseCourse: (courseId: string, provider: PaymentProvider) => Enrollment | null;
  purchaseProgram: (programId: string, provider: PaymentProvider) => void;
  subscribe: (planId: string, billing: "monthly" | "annual", provider: PaymentProvider) => void;
  cancelSubscription: () => void;
  reactivateSubscription: () => void;

  setLessonComplete: (courseId: string, lessonId: string, complete: boolean) => void;
  setLastLesson: (courseId: string, lessonId: string) => void;
  submitAssignment: (input: {
    courseId: string;
    lessonId: string;
    text: string;
    link?: string;
    fileName?: string;
  }) => void;
  gradeSubmission: (id: string, grade: number, feedback: string) => void;

  createDraftCourse: (input: {
    title: string;
    institutionId: string;
    tutorId: string;
    category?: string;
    mode?: DeliveryMode;
    price?: number;
  }) => Course;
  saveCourse: (course: Course) => void;
  deleteCourse: (id: string) => void;
  setCourseStatus: (id: string, status: CourseStatus) => void;

  saveProgram: (program: Program) => void;
  deleteProgram: (id: string) => void;

  addLiveSession: (input: Omit<LiveSession, "id">) => void;
  deleteLiveSession: (id: string) => void;

  addInstitution: (input: {
    name: string;
    tagline: string;
    description?: string;
    accent?: string;
    revenueShare?: number;
  }) => void;

  addPost: (input: { text: string; group: string; courseId?: string }) => void;
  togglePostLike: (postId: string) => void;
  addReply: (postId: string, text: string) => void;

  updatePlan: (planId: string, patch: Partial<Plan>) => void;
  updateSettings: (patch: Partial<PlatformSettings>) => void;
  runPayouts: () => void;
  markPayoutPaid: (id: string) => void;

  markAllNotificationsRead: () => void;
  toggleSavedCourse: (courseId: string) => void;
  resetDemo: () => void;
}

const DemoContext = createContext<DemoContextValue | null>(null);

function notify(
  userId: string,
  title: string,
  body: string,
  kind: AppNotification["kind"],
): AppNotification {
  return { id: uid("n"), userId, title, body, date: new Date().toISOString(), read: false, kind };
}

function certificateCode() {
  const chars = "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";
  let tail = "";
  for (let i = 0; i < 6; i += 1) tail += chars[Math.floor(Math.random() * chars.length)];
  return `PLAN-${new Date().getFullYear()}-${tail}`;
}

const COVER_BY_CATEGORY: Record<string, string> = {
  Design: "/images/design.jpg",
  "Data & AI": "/images/data.jpg",
  "Business & Marketing": "/images/marketing.jpg",
  Engineering: "/images/frontend.jpg",
  "Health & Society": "/images/health.jpg",
  "Science & Climate": "/images/climate.jpg",
};

const ACCENTS = ["#5B4BFF", "#0E9F6E", "#F97316", "#2563EB", "#E0532F", "#16A34A"];

function addMonths(date: Date, months: number) {
  const d = new Date(date);
  d.setUTCMonth(d.getUTCMonth() + months);
  return d;
}

export function DemoProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState<DemoState>(() => createSeedState());
  const [hydrated, setHydrated] = useState(false);
  const [toasts, setToasts] = useState<ToastItem[]>([]);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw) as DemoState;
        if (parsed && parsed.version === SEED_VERSION && Array.isArray(parsed.courses)) {
          setState(parsed);
        } else {
          window.localStorage.removeItem(STORAGE_KEY);
        }
      }
    } catch {
      // Corrupted demo state falls back to the seed.
    }
    setHydrated(true);
  }, []);

  useEffect(() => {
    if (!hydrated) return;
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      // Storage can be unavailable in private browsing; the demo still works in memory.
    }
  }, [state, hydrated]);

  const toast = useCallback((message: string, tone: ToastTone = "success") => {
    const id = uid("toast");
    setToasts((prev) => [...prev.slice(-2), { id, message, tone }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 3600);
  }, []);

  const currentUser = useMemo(
    () => state.users.find((u) => u.id === state.currentUserId) ?? null,
    [state.users, state.currentUserId],
  );

  const login = (userId: string) => {
    setState((prev) => ({ ...prev, currentUserId: userId }));
  };

  const loginByRole = (role: Role) => {
    const map: Record<Role, string> = {
      student: "u-amara",
      tutor: "u-daniel",
      admin: "u-zainab",
    };
    const id = map[role];
    login(id);
    return id;
  };

  const logout = () => {
    setState((prev) => ({ ...prev, currentUserId: null }));
  };

  const signup = ({ name, email }: { name: string; email: string }) => {
    const id = `u-${Date.now().toString(36)}`;
    const user: User = {
      id,
      name: name.trim() || "New learner",
      email: email.trim() || "learner@planode.demo",
      role: "student",
      headline: "New learner",
      location: "Earth",
      bio: "Just joined Planode. Excited to start learning.",
    };
    const welcome = notify(
      id,
      "Welcome to Planode",
      "Your learning account is ready. Explore courses, join a live class and meet the community.",
      "system",
    );
    setState((prev) => ({
      ...prev,
      users: [...prev.users, user],
      notifications: [welcome, ...prev.notifications],
      currentUserId: id,
    }));
    return id;
  };

  const updateProfile = (patch: Partial<Pick<User, "name" | "headline" | "location" | "bio">>) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === prev.currentUserId ? { ...u, ...patch } : u)),
    }));
  };

  const addUser = (input: {
    name: string;
    email: string;
    role: Role;
    institutionId?: string;
    headline?: string;
  }): User => {
    const user: User = {
      id: uid("u"),
      name: input.name.trim() || "New member",
      email: input.email.trim() || `member-${Date.now()}@planode.demo`,
      role: input.role,
      headline:
        input.headline?.trim() ||
        (input.role === "tutor"
          ? "Tutor & course creator"
          : input.role === "admin"
            ? "Platform administrator"
            : "Lifelong learner"),
      location: "Remote",
      bio:
        input.role === "tutor"
          ? "Practical, project-based teaching with live feedback."
          : "Learning something new on Planode.",
      institutionId: input.role === "tutor" ? input.institutionId : undefined,
    };
    setState((prev) => ({ ...prev, users: [...prev.users, user] }));
    return user;
  };

  const updateUser = (
    id: string,
    patch: Partial<Pick<User, "role" | "institutionId" | "headline">>,
  ) => {
    setState((prev) => ({
      ...prev,
      users: prev.users.map((u) => (u.id === id ? { ...u, ...patch } : u)),
    }));
  };

  const refundTransaction = (id: string) => {
    const trx = state.transactions.find((t) => t.id === id);
    if (!trx || trx.status !== "paid") return;
    const note = notify(
      trx.userId,
      "Payment refunded",
      `${trx.description} was refunded to your original payment method. Reference ${trx.reference}.`,
      "billing",
    );
    setState((prev) => ({
      ...prev,
      transactions: prev.transactions.map((t) =>
        t.id === id ? { ...t, status: "refunded" as const } : t,
      ),
      notifications: [note, ...prev.notifications],
    }));
  };

  const updateInstitution = (
    id: string,
    patch: Partial<Pick<Institution, "status" | "revenueShare" | "tagline" | "description">>,
  ) => {
    setState((prev) => ({
      ...prev,
      institutions: prev.institutions.map((inst) =>
        inst.id === id ? { ...inst, ...patch } : inst,
      ),
    }));
  };

  const startCourse = (courseId: string): Enrollment | null => {
    const course = getCourse(state, courseId);
    const user = currentUser;
    if (!course || !user) return null;
    const existing = getEnrollment(state, user.id, course.id);
    if (existing) return existing;
    if (!hasCourseAccess(state, course, user.id)) return null;
    const firstLesson = courseLessons(course)[0]?.lesson.id;
    const enrollment: Enrollment = {
      id: uid("e"),
      userId: user.id,
      courseId: course.id,
      enrolledAt: new Date().toISOString(),
      source: course.price === 0 ? "free" : activeSubscription(state, user.id) ? "subscription" : "seed",
      completedLessonIds: [],
      lastLessonId: firstLesson,
    };
    const welcome = notify(
      user.id,
      "You're enrolled",
      `${course.title} is now in My courses. Your first lesson is ready when you are.`,
      "system",
    );
    setState((prev) => ({
      ...prev,
      enrollments: [...prev.enrollments, enrollment],
      notifications: [welcome, ...prev.notifications],
    }));
    return enrollment;
  };

  const purchaseCourse = (courseId: string, provider: PaymentProvider): Enrollment | null => {
    const course = getCourse(state, courseId);
    const user = currentUser;
    if (!course || !user) return null;
    const existing = getEnrollment(state, user.id, course.id);
    if (existing) return existing;
    const now = new Date().toISOString();
    const trx = {
      id: uid("trx"),
      userId: user.id,
      description: course.title,
      amount: course.price,
      provider,
      status: "paid" as const,
      date: now,
      reference: `${provider.slice(0, 2).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      courseId: course.id,
      institutionId: course.institutionId,
    };
    const enrollment: Enrollment = {
      id: uid("e"),
      userId: user.id,
      courseId: course.id,
      enrolledAt: now,
      source: "purchase",
      completedLessonIds: [],
      lastLessonId: courseLessons(course)[0]?.lesson.id,
    };
    const note = notify(
      user.id,
      "Payment received — you're in",
      `${course.title} is unlocked. Start with the first lesson whenever you're ready.`,
      "billing",
    );
    setState((prev) => ({
      ...prev,
      transactions: [trx, ...prev.transactions],
      enrollments: [...prev.enrollments, enrollment],
      notifications: [note, ...prev.notifications],
    }));
    return enrollment;
  };

  const purchaseProgram = (programId: string, provider: PaymentProvider) => {
    const program = getProgram(state, programId);
    const user = currentUser;
    if (!program || !user) return;
    const now = new Date().toISOString();
    const trx = {
      id: uid("trx"),
      userId: user.id,
      description: program.title,
      amount: program.price,
      provider,
      status: "paid" as const,
      date: now,
      reference: `${provider.slice(0, 2).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      programId: program.id,
      institutionId: program.institutionId,
    };
    const newEnrollments: Enrollment[] = [];
    for (const courseId of program.courseIds) {
      if (getEnrollment(state, user.id, courseId)) continue;
      const course = getCourse(state, courseId);
      if (!course) continue;
      newEnrollments.push({
        id: uid("e"),
        userId: user.id,
        courseId,
        enrolledAt: now,
        source: "program",
        completedLessonIds: [],
        lastLessonId: courseLessons(course)[0]?.lesson.id,
      });
    }
    const note = notify(
      user.id,
      "Your program is unlocked",
      `${program.title} is ready. All ${program.courseIds.length} courses are now in My courses.`,
      "billing",
    );
    setState((prev) => ({
      ...prev,
      transactions: [trx, ...prev.transactions],
      enrollments: [...prev.enrollments, ...newEnrollments],
      notifications: [note, ...prev.notifications],
    }));
  };

  const subscribe = (planId: string, billing: "monthly" | "annual", provider: PaymentProvider) => {
    const plan = state.plans.find((p) => p.id === planId);
    const user = currentUser;
    if (!plan || !user) return;
    const now = new Date();
    const nowIso = now.toISOString();
    const renews = billing === "annual" ? addMonths(now, 12) : addMonths(now, 1);
    const amount = billing === "annual" ? plan.annualPrice : plan.monthlyPrice;
    const trx = {
      id: uid("trx"),
      userId: user.id,
      description: `${plan.name} subscription — ${billing}`,
      amount,
      provider,
      status: "paid" as const,
      date: nowIso,
      reference: `${provider.slice(0, 2).toUpperCase()}-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
      planId: plan.id,
    };
    const subscription = {
      id: uid("sub"),
      userId: user.id,
      planId: plan.id,
      billing,
      status: "active" as const,
      provider,
      startedAt: nowIso,
      renewsAt: renews.toISOString(),
      cancelAtPeriodEnd: false,
    };
    const note = notify(
      user.id,
      `${plan.name} is active`,
      `You now have access to ${plan.includesLiveCohorts ? "every course and live cohort" : "all self-paced courses"}. Explore the catalog and start learning.`,
      "billing",
    );
    setState((prev) => ({
      ...prev,
      subscriptions: [
        ...prev.subscriptions.map((s) =>
          s.userId === user.id && s.status === "active" ? { ...s, status: "cancelled" as const } : s,
        ),
        subscription,
      ],
      transactions: [trx, ...prev.transactions],
      notifications: [note, ...prev.notifications],
    }));
  };

  const cancelSubscription = () => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.userId === prev.currentUserId && s.status === "active"
          ? { ...s, cancelAtPeriodEnd: true }
          : s,
      ),
    }));
  };

  const reactivateSubscription = () => {
    setState((prev) => ({
      ...prev,
      subscriptions: prev.subscriptions.map((s) =>
        s.userId === prev.currentUserId && s.status === "active"
          ? { ...s, cancelAtPeriodEnd: false }
          : s,
      ),
    }));
  };

  const setLessonComplete = (courseId: string, lessonId: string, complete: boolean) => {
    const course = getCourse(state, courseId);
    const user = currentUser;
    if (!course || !user) return;
    const enrollment = getEnrollment(state, user.id, course.id);
    if (!enrollment) return;
    const validIds = courseLessons(course).map(({ lesson }) => lesson.id);
    if (!validIds.includes(lessonId)) return;
    const nextCompleted = complete
      ? Array.from(new Set([...enrollment.completedLessonIds, lessonId])).filter((id) => validIds.includes(id))
      : enrollment.completedLessonIds.filter((id) => id !== lessonId && validIds.includes(id));

    let nextCerts = state.certificates;
    let certificateId = enrollment.certificateId;
    let newNotification: AppNotification | null = null;
    const alreadyHasCert =
      state.certificates.some((c) => c.userId === user.id && c.courseId === course.id) ||
      Boolean(certificateId);

    if (nextCompleted.length === validIds.length && !alreadyHasCert) {
      const cert: Certificate = {
        id: uid("cert"),
        code: certificateCode(),
        userId: user.id,
        courseId: course.id,
        title: course.title,
        institutionId: course.institutionId,
        issuedAt: new Date().toISOString(),
      };
      nextCerts = [cert, ...state.certificates];
      certificateId = cert.id;
      newNotification = notify(
        user.id,
        "Your certificate is ready",
        `You completed ${course.title}. Certificate ${cert.code} is verified and ready to share.`,
        "certificate",
      );
      toast(`Certificate unlocked — ${course.title}`, "success");
    }

    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) =>
        e.id === enrollment.id
          ? { ...e, completedLessonIds: nextCompleted, certificateId, lastLessonId: lessonId }
          : e,
      ),
      certificates: nextCerts,
      notifications: newNotification ? [newNotification, ...prev.notifications] : prev.notifications,
    }));
  };

  const setLastLesson = (courseId: string, lessonId: string) => {
    const user = currentUser;
    if (!user) return;
    setState((prev) => ({
      ...prev,
      enrollments: prev.enrollments.map((e) =>
        e.userId === user.id && e.courseId === courseId ? { ...e, lastLessonId: lessonId } : e,
      ),
    }));
  };

  const submitAssignment = (input: {
    courseId: string;
    lessonId: string;
    text: string;
    link?: string;
    fileName?: string;
  }) => {
    const user = currentUser;
    if (!user) return;
    const course = getCourse(state, input.courseId);
    if (!course) return;
    const existing = state.submissions.find(
      (s) => s.userId === user.id && s.lessonId === input.lessonId && s.courseId === input.courseId,
    );
    const now = new Date().toISOString();
    let nextSubmissions: Submission[];
    if (existing) {
      nextSubmissions = state.submissions.map((s) =>
        s.id === existing.id
          ? {
              ...s,
              text: input.text,
              link: input.link?.trim() || undefined,
              fileName: input.fileName?.trim() || undefined,
              submittedAt: now,
              status: "submitted" as const,
              grade: undefined,
              feedback: undefined,
              gradedAt: undefined,
              gradedBy: undefined,
            }
          : s,
      );
    } else {
      const created: Submission = {
        id: uid("sub"),
        lessonId: input.lessonId,
        courseId: input.courseId,
        userId: user.id,
        text: input.text,
        link: input.link?.trim() || undefined,
        fileName: input.fileName?.trim() || undefined,
        submittedAt: now,
        status: "submitted",
      };
      nextSubmissions = [created, ...state.submissions];
    }
    const lesson = findLesson(course, input.lessonId)?.lesson;
    const tutorNote = notify(
      course.tutorId,
      "New submission to review",
      `${user.name} submitted “${lesson?.title ?? "an assignment"}” in ${course.title}.`,
      "grade",
    );
    setState((prev) => ({
      ...prev,
      submissions: nextSubmissions,
      notifications: [tutorNote, ...prev.notifications],
    }));
  };

  const gradeSubmission = (id: string, grade: number, feedback: string) => {
    const submission = state.submissions.find((s) => s.id === id);
    if (!submission) return;
    const course = getCourse(state, submission.courseId);
    const clamped = Math.max(0, Math.min(100, Math.round(grade)));
    const lesson = course ? findLesson(course, submission.lessonId)?.lesson : null;
    const note = notify(
      submission.userId,
      "Feedback is ready",
      `${course?.title ?? "Your course"} · ${lesson?.title ?? "Assignment"}: ${clamped}/100. ${feedback.trim().slice(0, 110)}`,
      "grade",
    );
    setState((prev) => ({
      ...prev,
      submissions: prev.submissions.map((s) =>
        s.id === id
          ? {
              ...s,
              status: "graded",
              grade: clamped,
              feedback: feedback.trim(),
              gradedAt: new Date().toISOString(),
              gradedBy: prev.currentUserId ?? undefined,
            }
          : s,
      ),
      notifications: [note, ...prev.notifications],
    }));
  };

  const createDraftCourse = (input: {
    title: string;
    institutionId: string;
    tutorId: string;
    category?: string;
    mode?: DeliveryMode;
    price?: number;
  }): Course => {
    const title = input.title.trim() || "Untitled course";
    const base = slugify(title) || "untitled-course";
    let id = base;
    let suffix = 2;
    while (state.courses.some((c) => c.id === id)) {
      id = `${base}-${suffix}`;
      suffix += 1;
    }
    const institution = state.institutions.find((i) => i.id === input.institutionId);
    const category = input.category ?? "Design";
    const now = new Date().toISOString();
    const firstLesson: Lesson = {
      id: `${id}-l1`,
      title: "Welcome to the course",
      type: "video",
      durationMin: 6,
      preview: true,
      summary: "Introduce yourself and set up the first win for your learners.",
      keyPoints: ["Share what learners will build", "Explain how to get help", "Set expectations for the first week"],
    };
    const course: Course = {
      id,
      slug: id,
      title,
      subtitle: "A new course ready to be shaped.",
      description:
        "Describe the transformation learners will experience. What will they be able to do at the end that they cannot do today?",
      institutionId: input.institutionId,
      tutorId: input.tutorId,
      category,
      level: "Beginner",
      language: "English",
      mode: input.mode ?? "self-paced",
      price: input.price ?? 49,
      subscriptionIncluded: true,
      durationWeeks: 4,
      hoursPerWeek: 3,
      rating: 0,
      reviews: 0,
      students: 0,
      cover: COVER_BY_CATEGORY[category] ?? "/images/design.jpg",
      accent: institution?.accent ?? "#5B4BFF",
      outcomes: ["Add the first outcome learners will achieve", "Add a second outcome", "Add a third outcome"],
      skills: [category, "Project-based learning"],
      modules: [
        {
          id: `${id}-m1`,
          title: "Getting started",
          summary: "Shape the first week of your course.",
          lessons: [firstLesson],
        },
      ],
      status: "draft",
      featured: false,
      certificateTitle: `Certificate in ${title}`,
      createdAt: now,
      updatedAt: now,
    };
    setState((prev) => ({ ...prev, courses: [course, ...prev.courses] }));
    return course;
  };

  const saveCourse = (course: Course) => {
    setState((prev) => {
      const exists = prev.courses.some((c) => c.id === course.id);
      const nextCourse = { ...course, updatedAt: new Date().toISOString() };
      return {
        ...prev,
        courses: exists
          ? prev.courses.map((c) => (c.id === course.id ? nextCourse : c))
          : [nextCourse, ...prev.courses],
      };
    });
  };

  const deleteCourse = (id: string) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.filter((c) => c.id !== id),
      liveSessions: prev.liveSessions.filter((s) => s.courseId !== id),
      enrollments: prev.enrollments.filter((e) => e.courseId !== id),
      programs: prev.programs.map((p) => ({
        ...p,
        courseIds: p.courseIds.filter((courseId) => courseId !== id),
      })),
    }));
  };

  const setCourseStatus = (id: string, status: CourseStatus) => {
    setState((prev) => ({
      ...prev,
      courses: prev.courses.map((c) =>
        c.id === id ? { ...c, status, updatedAt: new Date().toISOString() } : c,
      ),
    }));
  };

  const saveProgram = (program: Program) => {
    setState((prev) => {
      const exists = prev.programs.some((p) => p.id === program.id);
      return {
        ...prev,
        programs: exists
          ? prev.programs.map((p) => (p.id === program.id ? program : p))
          : [program, ...prev.programs],
      };
    });
  };

  const deleteProgram = (id: string) => {
    setState((prev) => ({ ...prev, programs: prev.programs.filter((p) => p.id !== id) }));
  };

  const addLiveSession = (input: Omit<LiveSession, "id">) => {
    const session: LiveSession = { ...input, id: uid("s") };
    const course = getCourse(state, input.courseId);
    const learnerIds = Array.from(
      new Set(
        state.enrollments.filter((e) => e.courseId === input.courseId).map((e) => e.userId),
      ),
    );
    const notes = learnerIds.map((userId) =>
      notify(
        userId,
        "New live class scheduled",
        `${course?.title ?? "Your course"} · ${input.title} on ${new Date(input.startsAt).toLocaleDateString("en-US", { month: "short", day: "numeric", timeZone: "UTC" })}.`,
        "live",
      ),
    );
    setState((prev) => ({
      ...prev,
      liveSessions: [...prev.liveSessions, session].sort((a, b) => a.startsAt.localeCompare(b.startsAt)),
      notifications: [...notes, ...prev.notifications],
    }));
  };

  const deleteLiveSession = (id: string) => {
    setState((prev) => ({ ...prev, liveSessions: prev.liveSessions.filter((s) => s.id !== id) }));
  };

  const addInstitution = (input: {
    name: string;
    tagline: string;
    description?: string;
    accent?: string;
    revenueShare?: number;
  }) => {
    const name = input.name.trim();
    if (!name) return;
    const base = slugify(name) || "institution";
    let slug = base;
    let n = 2;
    while (state.institutions.some((i) => i.slug === slug)) {
      slug = `${base}-${n}`;
      n += 1;
    }
    const accent = input.accent || ACCENTS[state.institutions.length % ACCENTS.length];
    const initials = name
      .split(" ")
      .filter(Boolean)
      .slice(0, 2)
      .map((w) => w[0]?.toUpperCase())
      .join("");
    const inst: Institution = {
      id: slug,
      name,
      slug,
      tagline: input.tagline.trim() || "A new partner on Planode.",
      description:
        input.description?.trim() ||
        `${name} is a partner institution on Planode, offering practical courses and verified certificates.`,
      initials: initials || "IN",
      accent,
      soft: `${accent}1A`,
      revenueShare: Math.max(0, Math.min(1, input.revenueShare ?? 0.7)),
      status: "active",
      joined: new Date().toISOString().slice(0, 10),
    };
    setState((prev) => ({ ...prev, institutions: [...prev.institutions, inst] }));
  };

  const addPost = (input: { text: string; group: string; courseId?: string }) => {
    const user = currentUser;
    if (!user || !input.text.trim()) return;
    const post = {
      id: uid("post"),
      authorId: user.id,
      group: input.group || "Career Club",
      courseId: input.courseId,
      text: input.text.trim(),
      likes: [],
      replies: [],
      createdAt: new Date().toISOString(),
    };
    setState((prev) => ({ ...prev, posts: [post, ...prev.posts] }));
  };

  const togglePostLike = (postId: string) => {
    const user = currentUser;
    if (!user) return;
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              likes: p.likes.includes(user.id)
                ? p.likes.filter((id) => id !== user.id)
                : [...p.likes, user.id],
            }
          : p,
      ),
    }));
  };

  const addReply = (postId: string, text: string) => {
    const user = currentUser;
    if (!user || !text.trim()) return;
    const target = state.posts.find((p) => p.id === postId);
    const note =
      target && target.authorId !== user.id
        ? notify(target.authorId, "New reply in your thread", `${user.name} replied in ${target.group}.`, "community")
        : null;
    setState((prev) => ({
      ...prev,
      posts: prev.posts.map((p) =>
        p.id === postId
          ? {
              ...p,
              replies: [
                ...p.replies,
                { id: uid("reply"), authorId: user.id, text: text.trim(), createdAt: new Date().toISOString() },
              ],
            }
          : p,
      ),
      notifications: note ? [note, ...prev.notifications] : prev.notifications,
    }));
  };

  const updatePlan = (planId: string, patch: Partial<Plan>) => {
    setState((prev) => ({
      ...prev,
      plans: prev.plans.map((p) => (p.id === planId ? { ...p, ...patch } : p)),
    }));
  };

  const updateSettings = (patch: Partial<PlatformSettings>) => {
    setState((prev) => ({
      ...prev,
      settings: {
        ...prev.settings,
        ...patch,
        paymentProviders: {
          ...prev.settings.paymentProviders,
          ...(patch.paymentProviders ?? {}),
        },
      },
    }));
  };

  const runPayouts = () => {
    const scheduled = state.payouts.filter((p) => p.status === "scheduled");
    if (scheduled.length === 0) {
      toast("No scheduled payouts to run.", "info");
      return;
    }
    const now = new Date().toISOString();
    const total = scheduled.reduce((sum, p) => sum + p.amount, 0);
    const note = notify(
      "u-zainab",
      "Payouts sent",
      `${scheduled.length} institution payouts totalling ${new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(total)} were released.`,
      "billing",
    );
    setState((prev) => ({
      ...prev,
      payouts: prev.payouts.map((p) =>
        p.status === "scheduled"
          ? {
              ...p,
              status: "paid" as const,
              paidAt: now,
              reference: `PO-${new Date().getFullYear()}-${p.institutionId.slice(0, 2).toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`,
            }
          : p,
      ),
      settings: { ...prev.settings, lastPayoutRun: now },
      notifications: [note, ...prev.notifications],
    }));
  };

  const markPayoutPaid = (id: string) => {
    const now = new Date().toISOString();
    setState((prev) => ({
      ...prev,
      payouts: prev.payouts.map((p) =>
        p.id === id
          ? {
              ...p,
              status: "paid" as const,
              paidAt: now,
              reference: `PO-${new Date().getFullYear()}-${p.institutionId.slice(0, 2).toUpperCase()}-${Math.floor(Math.random() * 9000 + 1000)}`,
            }
          : p,
      ),
    }));
  };

  const markAllNotificationsRead = () => {
    setState((prev) => ({
      ...prev,
      notifications: prev.notifications.map((n) =>
        n.userId === prev.currentUserId ? { ...n, read: true } : n,
      ),
    }));
  };

  const toggleSavedCourse = (courseId: string) => {
    setState((prev) => ({
      ...prev,
      savedCourseIds: prev.savedCourseIds.includes(courseId)
        ? prev.savedCourseIds.filter((id) => id !== courseId)
        : [...prev.savedCourseIds, courseId],
    }));
  };

  const resetDemo = () => {
    try {
      window.localStorage.removeItem(STORAGE_KEY);
    } catch {
      // ignore
    }
    setState(createSeedState());
    setHydrated(true);
    toast("Demo data has been reset.", "info");
  };

  const value: DemoContextValue = {
    state,
    hydrated,
    currentUser,
    toast,
    login,
    loginByRole,
    logout,
    signup,
    updateProfile,
    addUser,
    updateUser,
    refundTransaction,
    updateInstitution,
    startCourse,
    purchaseCourse,
    purchaseProgram,
    subscribe,
    cancelSubscription,
    reactivateSubscription,
    setLessonComplete,
    setLastLesson,
    submitAssignment,
    gradeSubmission,
    createDraftCourse,
    saveCourse,
    deleteCourse,
    setCourseStatus,
    saveProgram,
    deleteProgram,
    addLiveSession,
    deleteLiveSession,
    addInstitution,
    addPost,
    togglePostLike,
    addReply,
    updatePlan,
    updateSettings,
    runPayouts,
    markPayoutPaid,
    markAllNotificationsRead,
    toggleSavedCourse,
    resetDemo,
  };

  return (
    <DemoContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed bottom-5 right-5 z-[120] flex w-[min(360px,calc(100vw-2.5rem))] flex-col gap-2">
        {toasts.map((t) => (
          <button
            type="button"
            key={t.id}
            onClick={() => setToasts((prev) => prev.filter((x) => x.id !== t.id))}
            className="pointer-events-auto flex items-start gap-3 rounded-2xl border border-line bg-white px-4 py-3 text-left text-sm font-medium text-ink shadow-[0_12px_30px_-24px_rgba(20,20,43,0.28)]"
          >
            {t.tone === "success" ? (
              <CheckCircle2 className="mt-0.5 size-5 shrink-0 text-emerald-500" />
            ) : t.tone === "error" ? (
              <AlertCircle className="mt-0.5 size-5 shrink-0 text-rose-500" />
            ) : (
              <Info className="mt-0.5 size-5 shrink-0 text-indigo-500" />
            )}
            <span className="leading-snug">{t.message}</span>
          </button>
        ))}
      </div>
    </DemoContext.Provider>
  );
}

export function useDemo() {
  const ctx = useContext(DemoContext);
  if (!ctx) throw new Error("useDemo must be used inside DemoProvider");
  return ctx;
}
