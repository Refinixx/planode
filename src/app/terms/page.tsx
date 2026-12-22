import Link from "next/link";
import { FileText, ShieldCheck } from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";

const SECTIONS = [
  {
    title: "1. Demo terms",
    body: [
      "This site is a product demonstration of Planode, a multi-institution learning marketplace. All courses, institutions, instructors, ratings, certificates and financial figures shown here are illustrative.",
      "No real payment is processed, no real credential is issued and no contract is formed by using this demo.",
    ],
  },
  {
    title: "2. Using Planode",
    body: [
      "You may explore the catalog, enroll in demo courses, join live-class pages, submit demo assignments and join community discussions. Please keep community posts respectful, relevant and free of personal or confidential information.",
      "We may remove content or restrict access where needed to keep the demo safe and useful for everyone.",
    ],
  },
  {
    title: "3. Payments and subscriptions",
    body: [
      "Checkout screens simulate successful payments through Paystack, Stripe and Flutterwave. No card is charged and no mandate is created.",
      "In a production service, prices would be shown in USD, renewal and cancellation terms would be disclosed before purchase, and verified provider webhooks would activate access. You would keep certificates you have already earned after cancelling.",
    ],
  },
  {
    title: "4. Certificates",
    body: [
      "Demo certificates are verified only against this browser's demo data. The seeded credential PLAN-2026-8F3K2A exists for demonstration. A production certificate would be issued by the named institution through Planode and would be verifiable against the credential registry.",
    ],
  },
  {
    title: "5. Institution partners",
    body: [
      "Partner institutions are responsible for their course content, teaching quality and any credentials they authorise. Automated payouts follow the revenue-share agreement recorded for each institution.",
    ],
  },
];

export default function TermsPage() {
  return (
    <PublicShell>
      <section className="px-3 pt-4 sm:px-5">
        <div className="mx-auto max-w-[1120px]">
          <div className="relative overflow-hidden rounded-[36px] border border-line bg-white p-7 shadow-card sm:p-10 lg:p-12">
            <div className="dot-grid pointer-events-none absolute inset-0 opacity-20" />
            <div className="pointer-events-none absolute -right-20 -top-24 size-72 rounded-full bg-primary-soft" />
            <div className="relative">
              <nav className="mb-7 flex items-center gap-2 text-xs font-semibold text-muted" aria-label="Breadcrumb">
                <Link href="/" className="transition hover:text-ink">Home</Link>
                <span>/</span>
                <span className="text-ink">Terms of Service</span>
              </nav>
              <span className="inline-flex items-center gap-2 rounded-full bg-primary-soft px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-primary-deep">
                <FileText className="size-3.5" /> Legal
              </span>
              <h1 className="font-display mt-4 text-4xl font-extrabold leading-[1.04] text-ink sm:text-5xl">Terms of Service</h1>
              <p className="mt-3 text-sm font-semibold text-muted">Last updated: December 2026 · Demo terms</p>

              <div className="mt-8 space-y-7">
                {SECTIONS.map((s) => (
                  <div key={s.title}>
                    <h2 className="font-display text-xl font-extrabold text-ink">{s.title}</h2>
                    {s.body.map((p) => (
                      <p key={p} className="mt-2.5 text-[15px] leading-[1.8] text-ink-soft">{p}</p>
                    ))}
                  </div>
                ))}
                <div className="flex items-start gap-3 rounded-[22px] bg-[#F6F8FA] p-4">
                  <ShieldCheck className="mt-0.5 size-5 shrink-0 text-mint" />
                  <p className="text-xs leading-relaxed text-ink-soft">
                    Questions about these terms? Email <a href="mailto:hello@planode.com" className="font-bold text-ink underline decoration-line underline-offset-4">hello@planode.com</a> or read our <Link href="/privacy" className="font-bold text-primary">Privacy Policy</Link>.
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
