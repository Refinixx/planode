export type FaqCategoryId =
  | "getting-started"
  | "courses"
  | "live-classes"
  | "certificates-payments"
  | "programs"
  | "institutions";

export interface FaqCategory {
  id: FaqCategoryId;
  name: string;
  blurb: string;
}

export interface FaqEntry {
  q: string;
  a: string;
  category: FaqCategoryId;
}

export const FAQ_CATEGORIES: FaqCategory[] = [
  {
    id: "getting-started",
    name: "Getting started",
    blurb: "Accounts, plans and finding your way around Planode.",
  },
  {
    id: "courses",
    name: "Courses & learning",
    blurb: "How modules, recorded lessons and assignments work.",
  },
  {
    id: "live-classes",
    name: "Live classes & calendar",
    blurb: "Scheduling, Google Meet, recordings and calendar sync.",
  },
  {
    id: "certificates-payments",
    name: "Certificates & payments",
    blurb: "Verification, USD pricing, subscriptions and refunds.",
  },
  {
    id: "programs",
    name: "Programs & bundles",
    blurb: "Professional certificates, bundles and graduate outcomes.",
  },
  {
    id: "institutions",
    name: "Institutions & partners",
    blurb: "Publishing courses, grading and automated payouts.",
  },
];

export const FAQS: FaqEntry[] = [
  // Getting started
  {
    category: "getting-started",
    q: "What is Planode?",
    a: "Planode is a learning marketplace and learning platform in one place. Learners discover courses from vetted universities, business schools and practitioner-led academies, then study recorded lessons, join live classes, submit assignments and earn verified certificates. Institutions get their own workspace to publish and manage everything.",
  },
  {
    category: "getting-started",
    q: "How do I create an account?",
    a: "Choose Sign up in the header and create a free learner account with your name and email. To explore quickly, the Log in page also has one-click demo accounts for a learner, a tutor and a platform administrator so you can preview every workspace.",
  },
  {
    category: "getting-started",
    q: "Is Planode free to explore?",
    a: "You can browse the full catalog, view course outlines and sample lessons, read the community and verify certificates without paying. To unlock complete courses you can either join a membership plan (Learner or All Access) or purchase an individual course or professional certificate bundle.",
  },
  {
    category: "getting-started",
    q: "What is the difference between Learner and All Access?",
    a: "Learner gives you unlimited self-paced courses and certificates. All Access adds live cohort seats, mentor feedback, live labs and every professional certificate bundle. All prices are in USD and you can cancel anytime from Billing.",
  },
  {
    category: "getting-started",
    q: "Which devices can I use?",
    a: "Planode is fully responsive and works in modern desktop and mobile browsers. Your enrollments, progress, assignments and certificates stay in sync because they live with your learner account.",
  },

  // Courses & learning
  {
    category: "courses",
    q: "Who teaches the courses on Planode?",
    a: "Every course is created and taught by a vetted partner institution — universities, business schools and practitioner-led academies. On the demo campus you can explore Yoka-Learn, Helix Institute of Technology, Northbridge University and Meridian Business School. The institution's name appears on the course and on your certificate.",
  },
  {
    category: "courses",
    q: "How are courses structured?",
    a: "Courses are made of ordered modules, and each module contains lessons: prerecorded videos, readings, downloadable resources, auto-graded quizzes, graded assignments and live classes. Institutions build this curriculum in their workspace, setting durations, preview lessons, due dates and completion requirements.",
  },
  {
    category: "courses",
    q: "How long does a course take?",
    a: "Every course page shows an estimated duration in weeks alongside recommended hours per week, plus the combined length of all lessons. Self-paced courses can be started whenever you like; live cohorts also list exact start and end dates and any enrollment deadline.",
  },
  {
    category: "courses",
    q: "Can I learn at my own pace?",
    a: "Yes. Self-paced courses are available immediately and you decide when to study. Hybrid courses combine self-paced recorded lessons with scheduled live sessions, while live cohorts follow a fixed calendar with deadlines and classes.",
  },
  {
    category: "courses",
    q: "How do assignments and grading work?",
    a: "Assignment lessons include a brief, points and a due date. Submit a written response, a link to your work or a file; your tutor sees it in their grading queue, returns a grade out of 100 and writes feedback. The grade and feedback appear instantly on the assignment page. Submitting an assignment marks that lesson complete.",
  },

  // Live classes & calendar
  {
    category: "live-classes",
    q: "How do live classes work?",
    a: "Institutions schedule live sessions inside each cohort with a date, time (UTC), duration, host and join link. Sessions appear in your learner calendar and on your dashboard. Join with one click in Google Meet or an external platform such as Zoom when the host prefers it.",
  },
  {
    category: "live-classes",
    q: "What if I miss a live class?",
    a: "Don't worry. When your institution uploads a recording it appears inside the live lesson so you can catch up on your own schedule. Your progress, notes and assignments stay in one place, and the class stays on your calendar for reference.",
  },
  {
    category: "live-classes",
    q: "Can I add a live class to my own calendar?",
    a: "Yes. Every session card has an Add to calendar button that downloads a standard .ics file with the title, time, duration and join link, so it drops straight into Google Calendar, Outlook or Apple Calendar.",
  },
  {
    category: "live-classes",
    q: "Does Planode work with Google Meet?",
    a: "Live classes are built around Google Meet-ready scheduling. The workspace generates a Meet-formatted link and learners can join from their calendar. In production the platform connects to Google Calendar with OAuth to create real Meet conferences and invitations; if a host prefers another tool, any external link can be used instead.",
  },
  {
    category: "live-classes",
    q: "Where can I see all my upcoming classes?",
    a: "Open Calendar in your learner workspace. It shows a live, interactive month view with colored dots for class days, a selected-day timeline and quick links to join or add sessions to your own calendar. Upcoming classes are also highlighted on your dashboard.",
  },

  // Certificates & payments
  {
    category: "certificates-payments",
    q: "Are certificates included in my plan?",
    a: "Yes. Every course and professional certificate bundle includes a verified certificate of completion, whether you pay through a membership or buy the course directly. Complete all required lessons, quizzes and assignments to unlock it.",
  },
  {
    category: "certificates-payments",
    q: "How do I verify a certificate?",
    a: "Every certificate carries a unique credential ID, for example PLAN-2026-8F3K2A. Open Verify a certificate from the footer and enter that code to see the public verification page, which confirms the recipient, institution, program and issue date.",
  },
  {
    category: "certificates-payments",
    q: "Which payment methods are supported?",
    a: "Planode prices everything in USD and supports Paystack, Stripe and Flutterwave at checkout. In this demo, payments are simulated so no card is charged. In production, verified provider webhooks activate access, renewals and receipts automatically.",
  },
  {
    category: "certificates-payments",
    q: "What happens if I cancel my subscription?",
    a: "You keep full access until the end of your current billing period. After that your subscription simply won't renew — your progress stays saved and every certificate you have already earned remains valid and shareable forever.",
  },
  {
    category: "certificates-payments",
    q: "Can I buy just one course instead of subscribing?",
    a: "Yes. Every course page shows a one-time USD price alongside the membership option, and professional certificate bundles can also be bought directly. Choose a single course if that is all you need, or pick All Access when you want to explore across institutions.",
  },

  // Programs & bundles
  {
    category: "programs",
    q: "What is a professional certificate program?",
    a: "A professional certificate program bundles two connected courses into one focused learning path. You follow a recommended sequence, build portfolio-ready projects and graduate with a single professional certificate issued by the partner institution.",
  },
  {
    category: "programs",
    q: "How long do I have to finish a program?",
    a: "Each course in the bundle has its own schedule. Self-paced courses can be started whenever you like, while live cohorts have fixed dates shown on the course page. Most learners complete a two-course certificate in 10–14 weeks alongside work.",
  },
  {
    category: "programs",
    q: "Do I get one certificate or two?",
    a: "You earn a course certificate for each course you complete, plus a professional certificate for the program once every required course is finished. The program certificate carries its own verification code and public verification page.",
  },
  {
    category: "programs",
    q: "Can I buy the courses separately instead of the bundle?",
    a: "Yes. You can enroll in each course on its own. The bundle price is lower than buying both separately, and All Access includes every course and professional certificate bundle on Planode.",
  },
  {
    category: "programs",
    q: "What if I already completed one of the courses?",
    a: "Your progress counts. You only need to complete the remaining courses in the bundle to qualify for the professional certificate, and any certificates you have already earned stay valid.",
  },

  // Institutions & partners
  {
    category: "institutions",
    q: "Can my institution offer courses through Planode?",
    a: "Yes. Partner institutions receive a dedicated workspace to publish courses, upload prerecorded modules, schedule live classes, create assignments and track learners. Platform admins approve courses before they appear in the public catalog.",
  },
  {
    category: "institutions",
    q: "Who uploads the prerecorded course modules?",
    a: "The school or institution offering the course does. Tutors and institution admins build modules and lessons in the curriculum editor and upload recordings through Planode. Planode handles hosting, transcoding and secure playback, then issues the certificate under the institution's name.",
  },
  {
    category: "institutions",
    q: "How do revenue share and automated payouts work?",
    a: "Each institution has an agreed revenue share, for example 70% of attributed course and program sales. On the monthly payout day, Planode automatically calculates each partner's share from paid orders and sends the payout through the configured rail, with a reconciliation reference stored in the payout register.",
  },
  {
    category: "institutions",
    q: "How do institutions manage assignments and live classes?",
    a: "The institution workspace includes a grading queue where tutors read submissions, grade out of 100 and return feedback. A classes view lets them schedule Google Meet, Zoom or external sessions; learners see them instantly in their calendar and receive notifications.",
  },
  {
    category: "institutions",
    q: "How do communities work?",
    a: "Every learner can join course groups and community discussions, share work in progress, ask questions, like posts and reply to threads. Mentors can join replies with a badge, and institutions can use the space for announcements and study circles alongside their courses.",
  },
];

export function faqsByCategory(category: FaqCategoryId) {
  return FAQS.filter((item) => item.category === category);
}

export function categoryById(id: FaqCategoryId) {
  return FAQ_CATEGORIES.find((c) => c.id === id);
}
