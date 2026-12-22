# From demo to production (Supabase + PostgreSQL)

The demo in this folder stores everything in the browser so it runs without credentials. This guide maps the demo to the production backend defined in [`schema.sql`](./schema.sql).

## 1. Create the project

1. Create a Supabase project.
2. In the SQL editor, run `supabase/schema.sql`. It creates enums, tables, triggers, indexes and row-level security policies.
3. Enable Email auth (and Google OAuth if desired) in Supabase Auth.
4. Copy `.env.example` to `.env.local` and fill in your keys.

```bash
npm install @supabase/supabase-js @supabase/ssr
```

## 2. Environment variables

| Variable | Used for |
|---|---|
| `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY` | Browser/server Supabase clients (auth, public catalog, community, own data) |
| `SUPABASE_SERVICE_ROLE_KEY` | Server-only: enrollment grants, billing webhooks, grading, certificates, payouts |
| `PAYSTACK_SECRET_KEY`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `FLUTTERWAVE_SECRET_KEY` | Checkout sessions and webhook verification |
| `MUX_TOKEN_ID`, `MUX_TOKEN_SECRET` (or Cloudflare Stream) | Video upload, transcoding and signed playback |
| `GOOGLE_CLIENT_ID`, `GOOGLE_CLIENT_SECRET` | Google OAuth for Calendar/Meet (`conferenceData`) |
| `RESEND_API_KEY` | Transactional email and reminders |
| `NEXT_PUBLIC_SITE_URL` | Redirect URLs, certificate links |

Never expose the service role key or provider secrets to the browser.

## 3. Data model decisions worth keeping

- **Course vs offering.** `courses` holds reusable content; `course_offerings` holds delivery mode, price, dates, enrollment window, capacity and access window. Enrollments point to an offering and course. This is what lets one course run as a self-paced offering and multiple live cohorts.
- **Money in cents.** `price_cents`, `amount_cents`, `gross_cents` are integers in USD. Format with `Intl.NumberFormat` at the edge.
- **Deadlines per offering.** `assignments` describes the work; `assignment_deadlines` sets the date for each cohort.
- **Quiz answers stay server-side.** `quiz_questions` and `quiz_options` are only readable by staff. Grade attempts inside a server action/RPC using the service role; never send `is_correct` to the learner before submission.
- **Orders → payments → webhook events.** Create an `orders` row before checkout. Activate access only after a verified webhook, recorded uniquely in `payment_events(provider, provider_event_id)` for idempotency. Cancellation/refund processing updates `subscriptions`/`orders` and revokes an entitlement if needed.
- **Payouts.** `payouts` is unique per institution + period. Calculate gross attributed sales from paid orders (courses/programs attributed via `institution_id`; subscriptions pooled per partner agreement) and apply `institutions.revenue_share`. Keep `platform_settings` for payout day, fee and provider.

## 4. Auth and roles

- `profiles` rows are created by the `on_auth_user_created` trigger from `auth.users`.
- Roles: `student`, `tutor`, `institution_admin`, `finance`, `admin`.
- Tutors are scoped through `courses.tutor_id`; institution staff through `institution_members`; platform admins through `profiles.role = 'admin'`.
- Replace the demo's `loginByRole()` with Supabase Auth. Server-side helpers should call `supabase.auth.getUser()` and read the profile role — never trust a role sent by the client.
- RLS lets anyone read published catalog content, community content and valid certificates, while limiting billing, grading, payouts and audit logs to owners/staff. All privileged writes (enrollments, subscription activation, grading, certificate issuing, payouts) should use server handlers with the service role after verifying the caller.

## 5. Migrating the demo logic

| Demo function (`src/lib/store.tsx`) | Production behavior |
|---|---|
| `purchaseCourse`, `subscribe`, `purchaseProgram` | Create pending order → provider checkout → webhook marks paid → server grants enrollment/subscription |
| `hasCourseAccess` | Server entitlement check: enrollment exists & active, or active subscription covering offering mode (`plans.includes_live_cohorts` or `offering.delivery_mode = 'self_paced'`) |
| `setLessonComplete` | Upsert `lesson_progress`; when all required lessons + passed quizzes + graded assignments are complete, issue certificate server-side |
| `submitAssignment` / `gradeSubmission` | Insert/update `submissions`; tutors/admins update grade + feedback; notify learner |
| `addLiveSession` | Insert `live_sessions`; for Google Meet call Calendar API with `conferenceData.createRequest` and store `calendar_event_id`, `join_url`; send invitations/notifications |
| `runPayouts` / `markPayoutPaid` | Scheduled job computes payouts → provider transfer/Connect → webhook marks paid and stores transfer reference |
| LocalStorage seed | Seeded SQL / admin-created records; keep `src/lib/seed.ts` as fixture data for tests and local UI development |

## 6. Google Meet

For production real meetings:

1. Create a Google Cloud project and enable the Google Calendar API.
2. Configure OAuth consent screen (Workspace/internal or external with verification as needed).
3. Request `https://www.googleapis.com/auth/calendar.events` (and offline access if the host connects once).
4. When scheduling a session, create an event with `conferenceData: { createRequest: { requestId, conferenceSolutionKey: { type: "hangoutsMeet" } } }` and `conferenceDataVersion=1`.
5. Save `hangoutLink` as `live_sessions.join_url` and the event id as `calendar_event_id`.
6. Webhooks / Meet REST API can update attendance; manual and self check-in are already modelled in `live_attendance`.

Zoom or any other platform continues to work by storing the host's join URL with `provider = 'zoom' | 'external'`.

## 7. Video

- Upload from the course editor to a server route that requests a direct upload URL from Mux or Cloudflare Stream (via Supabase Storage if you prefer a staging bucket).
- Store the asset/playback ID on `lessons`; never expose raw storage URLs for paid content.
- Serve signed playback (short-lived tokens) only after `hasCourseAccess` passes.
- Store caption tracks and generated thumbnails; use webhooks to mark video processing ready.

## 8. Certificates

- Issue a row in `certificates` with a unique, hard-to-guess `code` only when completion requirements are met.
- Render PDFs server-side (e.g. Playwright or a PDF library) to a private bucket; `/certificates/[code]` reads by code with RLS permitting public verification and returns a short-lived PDF URL.
- Revoke by setting `revoked_at` (the public policy hides revoked credentials).

## 9. Scheduling & background jobs

- Reminder emails: live classes at 24h/1h; assignment deadlines at 48h/24h.
- Subscription lifecycle: renewal, dunning and access revocation at period end.
- Payout run on `payout_day` using platform timezone; statement emails to institutions.
- Certificate PDF generation and notification after issue.
- Search indexing (optional): Postgres full-text/trigram for the catalog initially, external search later.

## 10. Testing checklist for production

- Entitlement matrix: Learner vs All Access vs purchaser vs program bundle vs expired subscription.
- Payment webhooks: duplicates, retries, failed payment, refund, chargeback, currency and amount mismatch.
- Grading & completion: certificate only after required lessons + quizzes + graded assignments.
- Live sessions: timezone, DST, recording availability, attendance.
- Payouts: attribution, share rounding, negative adjustments/refunds, reconciliation.
- Security: RLS on every table, signed URLs, role checks in server actions, audit log on grade/refund/role/publish changes.
- Privacy: GDPR/NDPR-style export/delete, data processing terms, cookie consent, accessibility (WCAG 2.2 AA target).
