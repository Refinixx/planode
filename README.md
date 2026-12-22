# Planode — learn without limits

A complete, high-fidelity **interactive demo** of a multi-institution learning marketplace and LMS, built as a self-contained Next.js app. It brings together the marketplace structure of Coursera with the live-class, cohort, assignment, subscription and payout controls you asked for.

> **Brand & typography:** the site is **Planode**. Its wordmark is bold **Poppins** with a bold purple dot centred over the **n** in "Planode" (`src/components/brand.tsx`). Plain display and body text use **Poppins Bold/ExtraBold**, paired with slanted **Instrument Serif italic** accents in headlines. The type system lives in `src/app/globals.css`.

The demo runs entirely in the browser with seeded data stored in `localStorage`, and ships with a production-ready **Supabase / PostgreSQL schema** in `supabase/schema.sql` for the live build.

---

## Quick start

Requires Node.js 20+ (built and tested on Node 24).

```bash
npm install
npm run dev
# open http://localhost:3000
```

Production build:

```bash
npm run build
npm start
```

No environment variables are needed for the demo. All data is local to your browser. Use **Settings → Reset demo data** (or clear the `plan-demo-state-v1` localStorage key) to start fresh.

---

## Install as an app (PWA) & view it offline

Planode is an installable Progressive Web App, so it can be downloaded as an app and opened with or without the localhost server running.

- **Install** — open the production preview (`npm run build && npm start`) in Chrome or Edge and click the download icon in the header, or **Install app** in the mobile menu / footer. The dialog shows the browser's native **Install app** button when available, or step-by-step instructions for Chrome/Edge desktop, Android and iOS Safari.
- **View with localhost live or not** — while online, the service worker precaches every page and asset: all static routes plus the seeded course, programme, institution, certificate and workspace pages (255 URLs in total). After that, the installed app (or the site in the same browser) opens, reloads and navigates between pages even when `localhost` is stopped or the device is offline. Link clicks fall back to full cached navigations, any unsaved URL shows a friendly offline page, and an offline status pill appears when the browser loses connectivity.
- **Manifest & icons** — `src/app/manifest.ts` serves `/manifest.webmanifest` with standalone display, 192/512 + maskable icons, wide/mobile screenshots and shortcuts (Courses, Programs, Learn, Verify). `src/app/apple-icon.png` provides the iOS home-screen icon.
- **Build step** — `npm run build` runs `next build` and then `scripts/build-pwa.mjs`, which generates `public/sw.js` with a content-hashed cache version and the full precache list. Service-worker registration runs in production builds only (`npm run dev` stays uncached for hot reload). PWA install and offline features require `localhost` or HTTPS.

---

## Demo accounts

On `/login`, click any account card to enter instantly (any password works with email sign-in).

| Role | Name | Email | What's pre-seeded |
|---|---|---|---|
| **Learner** | Amara Okafor | `amara@planode.demo` | All Access annual plan, 2 courses in progress, 1 completed with certificate, assignments, live classes, community |
| **Tutor** | Daniel Mensah | `daniel@planode.demo` | Yoka-Learn tutor; 3 courses, 3 submissions waiting for feedback, 4 live classes, earnings view |
| **Admin** | Zainab Bello | `admin@planode.demo` | Full platform: courses, programs, live classes, grading, learners, plans, payouts, institutions, settings |

Sign up from `/signup` to create a brand-new learner and test the empty states, checkout and subscriptions from scratch.

---

## What to try (5-minute tour)

### As a learner
1. `/learn` — dashboard, continue learning, due assignments, live classes, active plan.
2. `/learn/courses/product-design-sprint` — course player with a simulated video, outline, readings, quiz, assignment and live-class lesson. Mark a lesson complete or pass a quiz and watch progress update. Finish every lesson to unlock a certificate.
3. `/courses` — search and filter the catalog by subject, level, format and institution.
4. `/courses/ux-research-usability` → **Enroll now** → `/checkout` — simulated USD checkout with Paystack, Stripe or Flutterwave.
5. `/pricing` — switch between **Learner** (self-paced) and **All Access** (live cohorts + everything).
6. `/learn/calendar` — live classes with join links and `.ics` calendar downloads.
7. `/learn/community` — post, like and reply in groups.
8. `/learn/certificates` → **View certificate** — public verification page (`/certificates/PLAN-2026-8F3K2A` is a seeded example).

### As a tutor
1. `/studio` — activity cards, course performance, grading queue, next live class.
2. `/studio/grading` — read a submission, return a grade and feedback; the learner receives it immediately in the demo store.
3. `/studio/courses/product-design-sprint` — the course editor: **Details**, **Curriculum** (modules, lessons, video upload, reading, quiz, assignment, live), **Pricing & schedule** (USD price, membership inclusion, dates, capacity, certificate).
4. `/studio/classes` — schedule a class, generate a Google Meet-formatted link, use Zoom or any external URL.
5. `/studio/earnings` — course sales and illustrative teaching share.

### As an admin
1. `/admin` — revenue chart, transactions, top courses, payout summary and grading queue.
2. `/admin/courses` → **New course** — create a draft, add a module and lesson, set price/timeframe, save and publish. It immediately appears in `/courses` and the public catalog.
3. `/admin/programs` — create/edit professional certificate bundles from connected courses.
4. `/admin/live` — schedule or remove live classes across all courses.
5. `/admin/assignments` — grade across all institutions.
6. `/admin/learners` — learners, tutors and admins with profile drawer.
7. `/admin/subscriptions` — edit plan prices/features, enable or disable payment providers.
8. `/admin/payouts` — review revenue share, mark payouts paid or run all scheduled payouts, configure payout day/automation.
9. `/admin/institutions` — view partner agreements and onboard a new institution.
10. `/admin/settings` — payments, Google Meet integration state, payout automation, notifications and demo reset.

---

## Requirement coverage

| Requirement | How the demo delivers it |
|---|---|
| Courses offered by multiple universities / institutions | 4 seeded partner institutions (Yoka-Learn, Helix Institute of Technology, Northbridge University, Meridian Business School), public institution pages, institution workspace scoping, add-institution admin flow |
| Institutions upload prerecorded modules through the platform | Role-based tutor/admin studio; course editor with modules and ordered lessons; video upload UI (demo stores filename); readings, quizzes, assignments and live lessons; records note where Mux / Cloudflare Stream fits |
| We issue the certificate; e.g. "offered through Yoka-Learn" | Auto-issued on 100% completion, institution-branded certificate page, unique credential code + public verification, course and professional-program certificates |
| Course durations & timeframes | Course-level duration weeks / hours per week; offering start, end and enrollment deadlines; capacity; auto-summed lesson minutes; page and cards show duration |
| Admin control of assignments, classes, online / prerecorded | Admin and tutor workspaces for curriculum, grading, live class scheduling (Google Meet-ready / Zoom / external), payments, plans and enrollment; learner-facing calendar and assignment submission |
| USD & international standard | All prices in USD (`Intl.NumberFormat`), English UI, UTC-stored sessions with timezone-aware display, global payment providers |
| Google for live calls, or external platforms like Zoom | Google Meet-ready scheduling with link generation and `.ics` downloads; Zoom and any external link supported; production notes for Google Calendar API / OAuth in `supabase/README.md` |
| Communities | `/community` public hub + `/learn/community` and lesson discussions: groups, posts, likes, replies, mentor badge, live-this-week rail |
| Payments: Paystack, Stripe, Flutterwave | Provider selection at checkout, per-provider admin toggles, USD totals, receipts in billing history, simulated success screens; webhooks/orders schema in `supabase/schema.sql` |
| Specializations / professional certificate bundles | `/programs`, program detail pages, bundle purchase (enrolls in every course), program editor in admin, included with All Access |
| Automated institution payouts | Payout register, per-institution revenue share, scheduled vs paid states, "Run scheduled payouts", payout-day/fee/automation settings |
| Course outline & student/tutor/admin account UIs | Player with sticky chapter outline, My Courses with calendar rail, learner dashboard, tutor studio, admin workspace, colourful activity cards and sidebar structure as in your patterns |
| Next.js + Supabase + Postgres | Next.js 16 (App Router, TypeScript, Tailwind v4) demo; production blueprint in `supabase/schema.sql` with enums, RLS, indexes and verification notes |
| Everything demo + zip | Zero external services required. Data seeded in `src/lib/seed.ts`, persisted to localStorage, shipped as a zip archive |

---

## Design direction

The UI translates your reference images into one consistent system:

- **Typography** — Poppins Bold/ExtraBold (plain display/body) combined with Instrument Serif italic at a slightly larger size for emphasized words in headlines. Both fonts are bundled locally via Fontsource.
- **Scrolling, motion & performance** — site-wide Lenis smooth scrolling (`src/components/providers/SmoothScroll.tsx`, `lerp: 0.15`) with eased anchor links, route-change handling, modal/mobile-menu scroll locking and `prefers-reduced-motion` support. A lightweight `Reveal` wrapper (opacity + transform only) animates sections into view. `MotionGate` pauses decorative animations (`mediaDrift`, `animate-float`, `blob-drift`, `spin-slow`, marquee rows) whenever they are off-screen, glass surfaces use no backdrop-filter blur, and the stack computes content visibility per frame with direct style writes — keeping scroll jank-free.
- **Installable PWA & offline app** — `PwaProvider` registers the generated service worker in production, captures `beforeinstallprompt`, detects standalone/installed mode and shows an offline status pill; `InstallAppButton` + `InstallAppDialog` expose install from the header, mobile menu and footer. The service worker precaches every route and asset (255 URLs), serves cached HTML for offline navigations and replies to offline RSC requests with an MPA-navigation flight payload, so offline link clicks work cleanly with no console errors while online visits stay network-first.
- **White canvas & balanced widths** — the entire site sits on a pure white background (`body`, headers, workspaces, auth and public shells). Every public section uses the same `max-w-[1320px]` shell with `px-5 sm:px-8` gutters; marquees alone stretch edge to edge at 100% viewport width. Decorative section gradients were replaced with flat white surfaces, solid pastel circles and dashed rotating rings.
- **Soft, clean cards** — drop shadows were reduced throughout and cards use white shells with pastel **circle** effects (no linear-gradient washes). Card art is alive via stronger `media-anim` motion (slow scale + pan) plus a crisp hover zoom; category tiles, calendar header, FAQ intro, story CTAs and hero collages now include real people photography.
- **Marketing pages** — bold dark display type, dotted coral underline, white bordered hero panels with animated circles, floating glass chips, playful geometric shapes and layered real-people photo collages. Inspired by the Adelfox / Wecare / Owlee references.
- **Homepage card reveal** — `ScrollStack` renders 5 course cards, one per screen, as a pinned scroll stack on a white background with a few visible animated circles/rings behind them. Every card is opaque and carries its own light-shade theme: coral (`#FFF4EC`), lavender (`#F3F0FF`), mint (`#F0FAF5`), sky (`#EEF5FF`) and amber (`#FFF8EA`), each with a matching border, tinted circles and chips. Each card's content and floating chips fade in quickly as the card rises into view — so incoming cards are readable while sliding and never show a blank face — stay fully visible while pinned, and fade out only once the next card has covered almost all of the previous one. A spacer after the last card lets the final pin release cleanly into the calendar section. Includes pointer-driven image tilt/parallax, progress dots, outcomes, metrics and course links.
- **Partner logo marquee** — `PartnerLogosMarquee` is a full-width (edge-to-edge) band with a continuously scrolling horizontal strip of partner identity lockups (icon emblem, name and tagline) that pauses on hover and is used on the homepage, About, Institutions and Partners pages. The logo set repeats automatically so each half of the track is always wider than the viewport, keeping the loop seamless with no empty gap on any screen size.
- **Interactive calendar** — `LiveCalendar` is a live, stateful month calendar: animated month transitions, staggered day reveal, event dots per course colour, selected-day timeline, Join class links, `.ics` downloads, "Today" and "Jump to next live class". Its homepage section now has a richer header with learner portraits, a motion photo tile and live-class chips, plus animated circles on the white background. It appears on the homepage, `/learn/calendar`, and the live-classes pages for tutors/admins.
- **Reviews marquee** — `ReviewsMarquee` is a full-width, white, gradient-free section with animated circles, ten student reviews from around the world in two infinite horizontal rows moving in opposite directions, and varied reviewer portraits (pause on hover, masked edges, reduced-motion safe). Each row measures its container and repeats the review set just enough that each half of the track always exceeds the viewport width (animation duration scales with the repeats for constant speed), so the card scroll runs endlessly with no blank space on mobile, desktop and ultrawide screens.
- **Modern white hero system** — every dark/video hero was replaced with white, editorial hero designs (collected in `src/components/site/LightHero.tsx` plus bespoke heroes in the catalog pages). Each page gets its own composition — split portrait + overlapping community photo (About), search-first help desk with support team photos (Help), mosaic of four different learner photos (Stories), classroom photo stack with payout cards (Partners), community photo strip (Guidelines), credential-card spotlight (Verify), fanned course photos with live search (Courses), certificate showcase (Programs), campus + classroom collage (Institutions) and centred side-portrait composition (Pricing). All use new diverse people photography from `public/images/people/` alongside the original imagery, visible solid circles and dashed rings, floating glass chips, `media-anim` photo motion, `animate-float` cards and `Reveal` entrances. The homepage dark feature panel / final CTA and the dark auth panel were also converted to white designs with human imagery and motion.
- **Consistent FAQ section** — `FaqSection` is shared by the homepage, `/help`, `/pricing` and program detail pages, wrapping `FaqExplorer` with identical intro, 30 questions and 6 categories (Getting started, Courses, Live classes, Payments, Programs, Institutions), each with 5 questions. It uses a two-column layout (`lg:grid-cols-[0.76fr_1.24fr]`): the left intro container is `position: sticky` at `top: 96px` and stays pinned while the right column scrolls. The right column holds the search box, a static 3-column category bar showing all six categories without clipping (2 columns on mobile) that scrolls away normally with the page, and a single-column animated accordion. Searching covers every answer and categories remain consistent page to page.
- **About us & moved section** — the old static "How it works" block was removed from the homepage and redesigned as an interactive three-step switcher inside `/about`, alongside a new mission section, values grid and animated hero. The institution card grid also moved off the homepage to `/institutions`, redesigned with animated cover art and modern cards.
- **Modern dropdowns everywhere** — every select across the public site, learner/tutor workspaces and admin HQ uses a shared `Select` component (`src/components/ui/Select.tsx`): a rounded trigger with a rotating chevron, and an animated listbox rendered in a portal with selected-state check, hover/keyboard highlight, typeahead, flip-up placement near the viewport edge, mobile full-width panels and stacking above modals. A visually hidden native `<select>` keeps the original ids, labels, values and form semantics. The workspace account and notification menus share the same elevated `dropdown-panel` motion.
- **Sticky header** — flat white bar with the Planode wordmark, centred navigation and advanced dropdown submenus: a Courses mega menu with subject shortcuts, a Programs list pulled from live data, an Institutions directory, a Community menu, keyboard/click/hover support and mobile accordions. **On scroll** (rAF-throttled) the header gains an elevated shadow, compacts from 72px to 62px with a subtle logo scale, and shows a scroll-progress bar along its bottom edge. Inspired by the Podcasta header reference.
- **Closing footer** — a white rounded panel with a flat deep-emerald CTA card ("Start learning free today", no gradient) containing two dark action badges and a layered learning-dashboard/portrait mockup, followed by a balanced, spacious brand block, three link columns (Learn, Company, For institutions) and a contact column with socials, then Terms, Privacy and Help centre. Every footer link resolves to a real page, including the new About us, Learner stories, Help centre, Community guidelines, Verify a certificate and Partner pages. Inspired by the Heilsa footer reference.
- **New public pages** — `/about` (mission, redesigned interactive How Planode works, values), `/stories` (review marquee plus featured learner stories), `/help` (support topics and the full FAQ explorer), `/partners` (benefits, revenue share & payouts example with `#payouts`, launch steps), `/verify` (live credential lookup against the demo registry) and `/community/guidelines`.
- **Community** — a clean GitHub Discussions-style orbit hero: light neutral canvas, concentric rings, floating learner avatars and reaction chips, bold centred headline, dark CTA, "Dedicated space for conversations." section and a repo-style community panel wrapping the live feed. Used on `/community` and in compact form inside `/learn/community`.
- **Role workspaces (Tutor LMS-inspired LMS concept)** — learners, tutors and admins each get their own distinct dashboard, sidebar identity, accent colour, navigation groups and content, modelled on Tutor LMS:
  - **Learner space** (violet accent): Overview, My courses, Assignments, Live classes & calendar, Certificates, Explore catalog, Community Q&A, Billing & plan, Settings — with a learning-space dashboard for progress, deadlines, live classes and recommendations.
  - **Tutor studio** (emerald accent): Overview, My courses (create a course under the tutor's institution, drag-free outline editor for modules, lessons, video upload, quizzes, assignments and live classes), Students (progress table per course), Assignments & grading, Live classes, Earnings & payouts, Studio settings. Tutors are scoped to the institution granted by an admin.
  - **Admin HQ** (ink accent): Dashboard, Payments & orders, Courses, Programs, Live classes, Assignments, Learners & tutors, Institutions, Plans & pricing, Institution payouts, Website & settings — full platform flow, including adding tutors, granting/changing tutor access under any institution, pausing partners, editing plans and providers, refunds and payouts.
- **Admin payments control** — `/admin/payments` gives admins gross/net/refunded/pending metrics, Paystack/Stripe/Flutterwave on/off switches, provider volumes, status/provider/search filters and a refund flow with confirmation modal that updates the ledger, notifies the learner and adjusts net revenue. Combined with `/admin/subscriptions`, `/admin/payouts` and settings, admins control the entire payment lifecycle.
- **Tokens** — defined in `src/app/globals.css` via Tailwind v4 `@theme`: `ink`, `canvas`, `primary` (`#5B4BFF`), `coral`, `amber`, `mint`, `sky`, `line`, plus radii, shadows and motion.
- **Logo** — `Planode` in Poppins Bold with a purple dot centred over the "n" (`src/components/brand.tsx`).
- **Fonts** — Poppins (400–800) + Instrument Serif via Fontsource (bundled locally, no Google Fonts request at runtime).
- **Icons** — Lucide.

### Page map

| Area | Routes |
|---|---|
| Public marketplace | `/`, `/courses`, `/courses/[slug]`, `/programs`, `/programs/[slug]`, `/institutions`, `/institutions/[slug]`, `/community`, `/community/guidelines`, `/pricing`, `/about`, `/stories`, `/help`, `/partners`, `/verify`, `/certificates/[code]`, `/checkout`, `/login`, `/signup`, `/terms`, `/privacy` |
| Learner workspace | `/learn`, `/learn/courses`, `/learn/courses/[slug]`, `/learn/assignments`, `/learn/calendar`, `/learn/community`, `/learn/certificates`, `/learn/billing`, `/learn/settings` |
| Tutor studio | `/studio`, `/studio/courses`, `/studio/courses/[id]`, `/studio/students`, `/studio/grading`, `/studio/classes`, `/studio/earnings`, `/studio/settings` |
| Admin workspace | `/admin`, `/admin/payments`, `/admin/courses`, `/admin/courses/[id]`, `/admin/programs`, `/admin/live`, `/admin/assignments`, `/admin/learners`, `/admin/subscriptions`, `/admin/payouts`, `/admin/institutions`, `/admin/settings` |

---

## Architecture

```
plan-demo/
├─ public/images/            Local cover photos, human hero photography, avatars (Unsplash)
├─ public/images/people/     Additional diverse portraits & team photos used across heroes/sections (Unsplash)
├─ public/icons/             PWA icons (192/512 + maskable 192/512)
├─ public/screenshots/       Wide & mobile app-store style screenshots for the install prompt
├─ public/sw.js              Generated offline service worker (built by scripts/build-pwa.mjs)
├─ scripts/
│  └─ build-pwa.mjs          Post-build PWA script: enumerates routes/assets and emits public/sw.js
├─ src/
│  ├─ app/                   App Router pages (public, auth, learn, studio, admin)
│  │  ├─ manifest.ts         Web app manifest (/manifest.webmanifest)
│  │  └─ apple-icon.png      iOS home-screen icon
│  ├─ components/
│  │  ├─ admin/              CourseEditor, NewCourseModal
│  │  ├─ app/                AppShell, GradingView, LiveSessionsView, SettingsView
│  │  ├─ auth/               AuthLayout
│  │  ├─ calendar/           LiveCalendar (interactive month grid + event timeline)
│  │  ├─ community/          CommunityOrbitHero, CommunityPanel, CommunityFeed
│  │  ├─ course/             CourseCard, ProgramCard
│  │  ├─ providers/          SmoothScroll (Lenis), MotionGate (off-screen animation pausing), PwaProvider
│  │  ├─ site/               SiteHeader, SiteFooter, PublicShell, PricingSection, LightHero,
│  │  │                      ScrollStack, ReviewsMarquee, PartnerLogosMarquee,
│  │  │                      FaqAccordion, FaqExplorer, FaqSection, InstallAppButton, InstallAppDialog
│  │  ├─ brand.tsx           Planode wordmark (purple dot on the n)
│  │  ├─ ui.tsx              Avatar, Pill, Modal, Progress, fields, EmptyState…
│  │  ├─ ui/Select.tsx       Modern accessible dropdown (trigger + portal listbox + hidden native select)
│  │  └─ ui/Reveal.tsx       Scroll-triggered section reveal wrapper
│  ├─ lib/
│  │  ├─ types.ts            Domain types
│  │  ├─ seed.ts             Deterministic seeded content
│  │  ├─ store.tsx           Demo store: auth, enrollments, purchases, grading, payouts, community, toasts
│  │  ├─ utils.ts            Formatting, entitlement logic, progress, calendar helpers
│  │  ├─ faqs.ts             30 FAQs across 6 categories
│  │  └─ roles.ts            Role workspace routing helpers
│  └─ app/globals.css        Design tokens, Poppins/Instrument Serif pairing, animations
├─ supabase/
│  ├─ schema.sql             Production PostgreSQL schema + RLS policies
│  └─ README.md              How to move from demo to Supabase + integrations
└─ .env.example              Env vars for the production wiring
```

### How the demo works

- `DemoProvider` (`src/lib/store.tsx`) holds all state in React context. The initial state comes from `createSeedState()` in `src/lib/seed.ts`.
- State is written to `localStorage` under `plan-demo-state-v1` after hydration. Reloading keeps your changes; **Reset demo data** restores the seed.
- **Entitlements** are computed in `hasCourseAccess()` (`src/lib/utils.ts`): an active plan that covers the delivery mode, an existing enrollment, a free course, or staff preview. Learner plan covers self-paced courses; All Access covers live cohorts and hybrid courses too.
- **Certificates** are issued by `setLessonComplete()` when every lesson in a course is complete (quiz passes and assignment submissions mark their lessons complete in the demo).
- **Checkout** is simulated: orders are recorded as paid transactions, enrollments are granted, and success screens link to the next step. No network calls are made to payment providers.
- **Lesson video** is a simulated player (there are no real lesson recordings in the demo); video uploads in the editor store the chosen filename. The production path is covered in `supabase/README.md`.
- **Live classes** use real provider home pages as safe demo join URLs; Google Meet-formatted links are generated locally. Real Meet creation needs Google OAuth + Calendar API.

### Demo limitations (intentional)

- No real authentication, file storage, payment charges, webhooks, email delivery or video streaming — all are represented by the UI, state and production schema.
- Live class "attendance" and automated email reminders are not simulated as background jobs; calendar downloads and in-app notifications are.
- Google Meet links are generated placeholders, not Google-created conferences.
- Payouts are marked paid locally; live transfers require provider onboarding/KYC and transfer APIs.
- Public certificate verification reads the local demo registry; production reads the `certificates` table by code.

---

## Production path (Supabase + Postgres)

`supabase/schema.sql` is the production blueprint: profiles, institutions, memberships, courses, offerings, modules, lessons, assignments/deadlines, quizzes, live sessions/attendance, programs, plans, subscriptions, orders, payment events, payouts, enrollments, progress, submissions, quiz attempts, certificates, community, notifications, settings and audit logs — with indexes, enums and row-level security.

See [`supabase/README.md`](supabase/README.md) for the step-by-step path:

1. Create a Supabase project and run `supabase/schema.sql`.
2. Add env vars from `.env.example`; wire Supabase Auth (email/password + Google) and replace local role picker with `profiles.role`.
3. Move demo state reads/writes into server actions / route handlers; keep entitlement, grading and payout logic server-side.
4. Replace simulated checkout with provider checkout sessions and verified webhooks (idempotent `payment_events`).
5. Upload course videos to Mux or Cloudflare Stream through Supabase Storage; store playback IDs and serve signed playback.
6. Connect Google OAuth + Calendar API `conferenceData` for real Meet links; keep external links for Zoom/other.
7. Generate certificate PDFs, store in a private bucket, and serve `/certificates/[code]` from Postgres.
8. Schedule payout runs + email reminders with cron/queues.

---

## Quality checks

The following was verified in a real browser against the demo before packaging:

- `next build` passes (strict TypeScript, all routes compile, including the six new public pages).
- Typography & brand pass: body/display computed as Poppins, `Planode` wordmark computed at weight 700 with a purple (`rgb(91, 75, 255)`) dot whose centre aligns exactly with the "n"; headline accents computed as Instrument Serif italic; Lenis active (`html.lenis`), smooth anchor scrolling verified via the "See how it works" link to `#how-it-works`.
- Scroll-stack pass: opaque pinned cards in five distinct light-shade theme backgrounds — coral `#FFF4EC`, lavender `#F3F0FF`, mint `#F0FAF5`, sky `#EEF5FF`, amber `#FFF8EA` — below the 72px header with matching borders, two animated circle accents per card and five animated circles/dashed rings in the white section backdrop. Incoming content is visible while sliding (opacity 1 mid-slide); outgoing content stays visible until covered. Logo marquee translated continuously (`marquee-left`) across the full 1440px viewport. Lenis smooth wheel scroll sampled incremental easing (614 → 763 → 811 → 936 → rest) and settled cleanly.
- Circle restraint pass: homepage hero uses the original `/images/hero.jpg` portrait while `/images/people/portrait-7.jpg` moved to the About hero; hero circles reduced to 2 per page, calendar 2, FAQ 3, reviews 2; the stack behind/inside cards keeps a few larger circles; review marquee and FAQ keep one dashed ring each.
- FAQ consistency pass: homepage, `/help`, `/pricing` and program detail all render the same 6 categories with 5 questions each and the same search placeholder (`Search 30 questions…`), with zero horizontal overflow at 1440px and 390px. On every FAQ page the left intro column computes `position: sticky` (visible at ~96px while the section scrolls) and the category bar computes `position: static` — it scrolls away with the page instead of sticking; all six category tabs fit without clipping in the right column.
- White canvas & marquee pass: `body`, `html`, page roots and all tested public pages compute to `rgb(255, 255, 255)`; both logo and review marquees measure the full viewport width; review rows animate in view and pause off-screen. Adaptive repeat verified at 390, 768, 1440, 1920, 2560 and 3840px: each half of the track is wider than the viewport (review sets 1/1/1/2/2/3, logo sets 1/1/1/2/2/3), duration scales with repeats, and content covers the viewport at every point of the loop; zero horizontal overflow at all widths.
- People & imagery pass: new Unsplash portraits/team photos live in `public/images/people/`; the homepage uses 11 distinct `/images/people/` sources (plus varied course/category covers), stories hero shows four different people/group photos, and all hero images load in Chrome.
- Calendar pass: selecting a day updates the timeline, next-month navigation and "Today" work, and mobile/desktop calendars render with no overflow.
- White-hero pass: every public hero (About, Stories, Help, Partners, Guidelines, Verify, Courses, Programs, Institutions, Pricing), plus the homepage feature bento, final CTA, and login/signup brand panel, renders on white (`rgb(255, 255, 255)`) with dark ink typography, solid pastel circles and dashed animated rings. All real human photos load, drift (`mediaDrift`) or float, and no section shows horizontal overflow at 1440px or 390px.
- Motion pass: both review marquee rows animate in opposite directions; opening FAQ #2 closes FAQ #1; hero photos drift and floating cards/rings animate (`mediaDrift`, `animate-float`, `animate-float-slow`, `spin-slow`); About's interactive step switcher updates its panel.
- New pages pass: `/about`, `/stories`, `/help`, `/community/guidelines`, `/verify`, `/partners` all return 200; `/verify` resolves `PLAN-2026-8F3K2A` to Amara Okafor / Meridian Business School with a link to the certificate; every footer link resolves and `/about` is linked from the footer.
- Admin flow: create draft course → add module + reading lesson → set price/timeframe → publish → verify public page/catalog → schedule live class with generated Meet link → grade submission → change plan pricing (reflected on `/pricing`) → run scheduled payouts → add institution → create professional certificate program.
- Tutor flow: sign in, review studio, return a grade and feedback.
- Learner flow: sign up → buy a course with Stripe (demo) → mark lesson complete → pass quiz → submit assignment → subscribe to Learner plan with Paystack (demo) → start a plan-included course → reload and confirm persistence → create a community post.
- Responsive checks at 1440px and 390px for public and workspace pages: zero horizontal overflow on the homepage, all new public pages, courses, course detail, programs, program detail, institutions, institution detail, community, pricing, login, signup and all learner/tutor/admin workspace pages.
- UI update pass: sticky header verified at y=0 after scrolling, all four desktop dropdowns open on hover and close on Escape, mobile menu accordion works, footer CTA/columns balanced at desktop and mobile, reduced shadows and white card shells verified.
- LMS & role pass (tested in real Google Chrome): learner, tutor and admin menus are distinct (3 unique navigation sets); tutor creates a course locked to their institution (Yoka-Learn), opens the editor, adds a module, saves changes and sees the student roster on `/studio/students`; admin adds a tutor under Helix Institute of Technology, verifies role/access control in the profile, and the new tutor signs in by email and lands in `/studio` with Helix shown. Admin refunds a paid order on `/admin/payments`; gross stays $1,884, net moves to $1,845 and refunded to $39 with a toast and Refunded status. Mobile overflow is 0 on the new admin pages.
- Stack, header & performance pass: incoming stack content is fully opaque (opacity 1) while the card is still 45% up the viewport; outgoing content stays at opacity 1 mid-slide and fades (0.49) only once the next card has covered all but ~10% of it; cards carry opaque per-theme pastel backgrounds (coral, lavender, mint, sky, amber). Scrolled header compacts, gains a shadow and shows its progress bar; off-screen float/media/marquee animations report `paused` while in-view animations run. Headless Chrome scroll sampling held a ~16.7ms median frame with no console errors after MotionGate/style optimisations.
- Dropdown pass (real Chrome): all 28 select controls across site (`/courses` sort + institution filter, community composer), learner/tutor workspaces (grading, live-class scheduler, community), and admin (payments provider filter, courses institution filter, programs modal, payout day, add-person/access modals, course editor details + pricing) use the new `Select`. Clicking options updates both the custom trigger and hidden native `<select>` (and native `selectOption` still drives the custom UI); keyboard open/arrow/enter, rapid selection, Escape (closes only the dropdown, keeping modals open) and typeahead all work. Panels stay inside the viewport, flip above near the bottom edge, stack above modals (z-index 130 vs 110), and render full-width on mobile (390px, zero overflow). Regression flows (`qa-flows`, `qa-prod-smoke`, `qa-selects`) pass with zero console errors.
- PWA & offline pass (real Chrome): manifest loads at `/manifest.webmanifest` with no errors and CDP installability reports only the automation-context "in-incognito" flag; all four PNG icons (192/512, any/maskable), apple-touch icon and wide/mobile screenshots return 200. The service worker activates and precaches 255 URLs (162 assets + 95 routes, including dynamic courses, programmes, institutions, certificates and workspaces). Install dialog opens from the header icon, footer link and mobile menu with zero overflow, and closes on Escape. With the network disabled, home reloads from cache, `/courses/product-design-sprint` loads with its imagery, Next `<Link>` navigation to `/pricing` works, an uncached URL shows the friendly offline page, and the offline pill appears then hides on reconnect. With the Next.js server process killed, cached `/`, `/programs/product-design-certificate`, `/learn/courses/ux-research-usability` (signed in as Amara) and `/help` still load, fonts/images resolve, and FAQ items still toggle — with zero console errors after the offline RSC fallback.
- Seeded certificate verifies at `/certificates/PLAN-2026-8F3K2A`.

---

## Credits & licenses

- Human photography & demo imagery from [Unsplash](https://unsplash.com) (local copies in `public/images/` and `public/images/people/`).
- Poppins and Instrument Serif via Fontsource (SIL Open Font License).
- Smooth scrolling by [Lenis](https://lenis.darkroom.engineering) (MIT License).
- Icons by [Lucide](https://lucide.dev) (ISC License).
- All institution names, people, courses, ratings and financials are fictional demo content.
