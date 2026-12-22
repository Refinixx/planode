import Link from "next/link";
import { ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";

const SECTIONS = [
  {
    title: "1. The short version",
    body: [
      "This demo stores everything locally in your browser using localStorage under the key plan-demo-state-v1. Nothing is sent to a Planode server, payment provider, video platform or email service.",
      "Use Settings → Reset demo data to clear every change you have made in this browser.",
    ],
  },
  {
    title: "2. What is stored",
    body: [
      "Your demo session may store the profile you create, course enrollments, lesson progress, assignment submissions, quiz answers, community posts and likes, simulated subscriptions and payments, and any courses, programs, institutions, live classes or settings created in the admin/tutor workspaces.",
      "Photos and course covers are bundled with the application; no personal data is attached to them.",
    ],
  },
  {
    title: "3. How data is used",
    body: [
      "Local data is used only to make the demo behave like a real learning platform across page reloads. It is not sold, shared or used for advertising.",
      "Clearing your browser storage or using Reset demo data removes it permanently from this device.",
    ],
  },
  {
    title: "4. Production privacy",
    body: [
      "A production version would use Supabase Auth and Postgres with row-level security, store files in private buckets with signed URLs, and keep payment secrets on the server only. It would also include access/export/deletion requests, retention schedules, processor agreements and cookie consent.",
    ],
  },
];

export default function PrivacyPage() {
  return (
    <PublicShell>
      <section className="px-3 pt-4 sm:px-5">
        <div className="mx-auto max-w-[1120px]">
          <div className="relative overflow-hidden rounded-[36px] border border-line bg-white p-7 shadow-card sm:p-10 lg:p-12">
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-20" />
            <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-mint-soft" />
            <div className="relative">
              <nav className="mb-7 flex items-center gap-2 text-xs font-semibold text-muted" aria-label="Breadcrumb">
                <Link href="/" className="transition hover:text-ink">Home</Link>
                <span>/</span>
                <span className="text-ink">Privacy Policy</span>
              </nav>
              <span className="inline-flex items-center gap-2 rounded-full bg-mint-soft px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-[#087A5B]">
                <ShieldCheck className="size-3.5" /> Privacy
              </span>
              <h1 className="font-display mt-4 text-4xl font-extrabold leading-[1.04] text-ink sm:text-5xl">Privacy Policy</h1>
              <p className="mt-3 text-sm font-semibold text-muted">Last updated: December 2026 · Demo privacy notice</p>

              <div className="mt-8 space-y-7">
                {SECTIONS.map((s) => (
                  <div key={s.title}>
                    <h2 className="font-display text-xl font-extrabold text-ink">{s.title}</h2>
                    {s.body.map((p) => (
                      <p key={p} className="mt-2.5 text-[15px] leading-[1.8] text-ink-soft">{p}</p>
                    ))}
                  </div>
                ))}
                <div className="rounded-[22px] bg-[#F6F8FA] p-4">
                  <p className="text-xs leading-relaxed text-ink-soft">
                    Need something cleared or have a privacy question? Email <a href="mailto:hello@planode.com" className="font-bold text-ink underline decoration-line underline-offset-4">hello@planode.com</a> or read our <Link href="/terms" className="font-bold text-primary">Terms of Service</Link>.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    </PublicShell>
  );
}
