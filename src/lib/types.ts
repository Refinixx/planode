export type Role = "student" | "tutor" | "admin";

export type DeliveryMode = "self-paced" | "live-cohort" | "hybrid";

export type LessonType = "video" | "reading" | "quiz" | "assignment" | "live";

export type CourseStatus = "published" | "draft" | "review";

export type PaymentProvider = "paystack" | "stripe" | "flutterwave";

export type LiveProvider = "google-meet" | "zoom" | "external";

export interface User {
  id: string;
  name: string;
  email: string;
  role: Role;
  avatar?: string;
  headline: string;
  location: string;
  bio: string;
  institutionId?: string;
}

export interface Institution {
  id: string;
  name: string;
  slug: string;
  tagline: string;
  description: string;
  initials: string;
  accent: string;
  soft: string;
  revenueShare: number;
  status: "active" | "pending";
  joined: string;
}

export interface QuizQuestion {
  id: string;
  prompt: string;
  options: string[];
  correctIndex: number;
  explanation?: string;
}

export interface AssignmentInfo {
  brief: string;
  points: number;
  dueDate?: string;
  submissionType: "text" | "text-link" | "file";
}

export interface Lesson {
  id: string;
  title: string;
  type: LessonType;
  durationMin: number;
  preview?: boolean;
  summary?: string;
  body?: string[];
  keyPoints?: string[];
  quiz?: QuizQuestion[];
  assignment?: AssignmentInfo;
  /** Demo-only record of an uploaded recording file name. */
  videoFile?: string;
}

export interface Module {
  id: string;
  title: string;
  summary?: string;
  lessons: Lesson[];
}

export interface Course {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  institutionId: string;
  tutorId: string;
  category: string;
  level: "Beginner" | "Intermediate" | "Advanced";
  language: string;
  mode: DeliveryMode;
  price: number;
  subscriptionIncluded: boolean;
  durationWeeks: number;
  hoursPerWeek: number;
  startDate?: string;
  endDate?: string;
  enrollmentDeadline?: string;
  capacity?: number;
  rating: number;
  reviews: number;
  students: number;
  cover: string;
  accent: string;
  outcomes: string[];
  skills: string[];
  modules: Module[];
  status: CourseStatus;
  featured: boolean;
  certificateTitle: string;
  createdAt: string;
  updatedAt: string;
}

export interface Program {
  id: string;
  slug: string;
  title: string;
  subtitle: string;
  description: string;
  institutionId: string;
  courseIds: string[];
  price: number;
  durationWeeks: number;
  level: "Beginner" | "Intermediate" | "Advanced";
  certificateTitle: string;
  cover: string;
  accent: string;
  featured: boolean;
  status: CourseStatus;
  students: number;
  rating: number;
  outcomes: string[];
}

export interface LiveSession {
  id: string;
  courseId: string;
  title: string;
  startsAt: string;
  durationMin: number;
  provider: LiveProvider;
  joinUrl: string;
  host: string;
  recordingUrl?: string;
}

export interface Enrollment {
  id: string;
  userId: string;
  courseId: string;
  enrolledAt: string;
  source: "subscription" | "purchase" | "program" | "free" | "seed";
  completedLessonIds: string[];
  lastLessonId?: string;
  certificateId?: string;
}

export interface Certificate {
  id: string;
  code: string;
  userId: string;
  courseId?: string;
  programId?: string;
  title: string;
  institutionId: string;
  issuedAt: string;
}

export interface Submission {
  id: string;
  lessonId: string;
  courseId: string;
  userId: string;
  text: string;
  link?: string;
  fileName?: string;
  submittedAt: string;
  status: "submitted" | "graded";
  grade?: number;
  feedback?: string;
  gradedAt?: string;
  gradedBy?: string;
}

export interface Plan {
  id: string;
  name: string;
  tagline: string;
  monthlyPrice: number;
  annualPrice: number;
  description: string;
  features: string[];
  includesLiveCohorts: boolean;
  popular: boolean;
  active: boolean;
}

export interface Subscription {
  id: string;
  userId: string;
  planId: string;
  billing: "monthly" | "annual";
  status: "active" | "cancelled";
  provider: PaymentProvider;
  startedAt: string;
  renewsAt: string;
  cancelAtPeriodEnd: boolean;
}

export interface Transaction {
  id: string;
  userId: string;
  description: string;
  amount: number;
  provider: PaymentProvider;
  status: "paid" | "pending" | "refunded";
  date: string;
  reference: string;
  courseId?: string;
  programId?: string;
  planId?: string;
  institutionId?: string;
}

export interface Payout {
  id: string;
  institutionId: string;
  period: string;
  gross: number;
  rate: number;
  amount: number;
  status: "scheduled" | "paid";
  scheduledFor: string;
  paidAt?: string;
  reference?: string;
}

export interface CommunityReply {
  id: string;
  authorId: string;
  text: string;
  createdAt: string;
}

export interface CommunityPost {
  id: string;
  authorId: string;
  group: string;
  courseId?: string;
  text: string;
  likes: string[];
  replies: CommunityReply[];
  createdAt: string;
}

export interface AppNotification {
  id: string;
  userId: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
  kind: "live" | "grade" | "certificate" | "billing" | "community" | "system";
}

export interface PlatformSettings {
  paymentProviders: Record<PaymentProvider, boolean>;
  payoutDay: number;
  platformFeePercent: number;
  googleMeetConnected: boolean;
  autoPayouts: boolean;
  payoutProvider: string;
  lastPayoutRun?: string;
}

export interface MonthlyMetric {
  month: string;
  revenue: number;
  enrollments: number;
}

export interface DemoState {
  version: number;
  currentUserId: string | null;
  users: User[];
  institutions: Institution[];
  courses: Course[];
  programs: Program[];
  liveSessions: LiveSession[];
  enrollments: Enrollment[];
  submissions: Submission[];
  certificates: Certificate[];
  plans: Plan[];
  subscriptions: Subscription[];
  transactions: Transaction[];
  payouts: Payout[];
  posts: CommunityPost[];
  notifications: AppNotification[];
  savedCourseIds: string[];
  settings: PlatformSettings;
  monthlyMetrics: MonthlyMetric[];
}
