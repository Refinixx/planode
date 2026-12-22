import Link from "next/link";
import { ArrowRight, BadgeCheck, Building2, Check, Globe2, HelpCircle, ShieldCheck, Star } from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { HeroAvatars, HeroBreadcrumb, HeroPill, HeroShell } from "@/components/site/LightHero";
import { PricingSection } from "@/components/site/PricingSection";
import { FaqSection } from "@/components/site/FaqSection";
import { Reveal } from "@/components/ui/Reveal";

const INCLUDED = [
  "Unlimited access to every course in your plan",
  "Verified certificates with public verification links",
  "Courses and live classes from vetted institutions",
  "Community groups, study circles and peer feedback",
  "USD pricing with Paystack, Stripe or Flutterwave",
  "Cancel anytime — earned certificates never expire",
];

export default function PricingPage() {
  return (
    <PublicShell>
      <HeroShell glow="lavender">
        <div className="relative px-6 py-12 text-center sm:px-10 sm:py-16 lg:py-20">
          {/* Left floating real-people card */}
          <div className="pointer-events-none absolute left-5 top-1/2 hidden w-[190px] -translate-y-1/2 xl:block">
            <div className="animate-float relative -rotate-[5deg]">
              <div className="media-anim aspect-[4/5] overflow-hidden rounded-[32px] border-[6px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/portrait-2.jpg"
                  alt="A Planode learner ready to start a live cohort"
                  className="h-full w-full object-cover object-[50%_22%]"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-transparent to-transparent" />
                <div className="absolute inset-x-4 top-4 text-left text-white">
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/75">
                    Learn live
                  </p>
                  <p className="font-display mt-0.5 text-sm font-extrabold leading-tight">
                    Cohorts &amp; mentor feedback
                  </p>
                </div>
              </div>
              <div className="glass absolute -bottom-4 -right-5 flex rotate-[5deg] items-center gap-2 rounded-2xl border border-white/80 px-3 py-2 shadow-float">
                <span className="inline-flex size-8 items-center justify-center rounded-xl bg-mint-soft text-[#087A5B]">
                  <BadgeCheck className="size-4" />
                </span>
                <span className="text-left">
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                    Included
                  </span>
                  <span className="block text-[11px] font-extrabold text-ink">Certificates</span>
                </span>
              </div>
            </div>
          </div>

          {/* Right floating real-people card */}
          <div className="pointer-events-none absolute right-5 top-1/2 hidden w-[190px] -translate-y-1/2 xl:block">
            <div className="animate-float-slow relative rotate-[4deg]">
              <div className="media-anim aspect-[4/5] overflow-hidden rounded-[32px] border-[6px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/portrait-5.jpg"
                  alt="A Planode learner studying at her own pace"
                  className="h-full w-full object-cover object-[50%_22%]"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-ink/60 via-transparent to-transparent" />
                <div className="absolute inset-x-4 top-4 text-left text-white">
                  <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-white/75">
                    Learn on your terms
                  </p>
                  <p className="font-display mt-0.5 text-sm font-extrabold leading-tight">
                    Self-paced or live cohorts
                  </p>
                </div>
              </div>
              <div className="glass absolute -bottom-4 -left-5 flex rotate-[-4deg] items-center gap-2 rounded-2xl border border-white/80 px-3 py-2 shadow-float">
                <span className="inline-flex size-8 items-center justify-center rounded-xl bg-primary-soft text-primary-deep">
                  <Star className="size-4 fill-current" strokeWidth={0} />
                </span>
                <span className="text-left">
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">
                    Loved by learners
                  </span>
                  <span className="block text-[11px] font-extrabold text-ink">4.9 from 12,400+ reviews</span>
                </span>
              </div>
            </div>
          </div>

          <div className="relative z-10 mx-auto max-w-3xl">
            <Reveal>
              <HeroBreadcrumb crumb="Pricing" center />
              <HeroPill icon={Globe2}>Simple, global pricing in USD</HeroPill>
              <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[58px]">
                Invest in skills. Pay for progress, not{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">pressure.</span>
              </h1>
              <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
                Choose self-paced learning or unlock the full campus with live cohorts and mentor
                feedback. Every plan includes verified certificates and the freedom to cancel anytime.
              </p>

              <div className="mt-7 flex flex-wrap items-center justify-center gap-2">
                {["USD pricing", "Paystack", "Stripe", "Flutterwave", "Cancel anytime"].map((item) => (
                  <span
                    key={item}
                    className="inline-flex items-center gap-1.5 rounded-full border border-line bg-white/85 px-3.5 py-2 text-xs font-bold text-ink-soft"
                  >
                    <Check className="size-3.5 text-[#087A5B]" strokeWidth={3} /> {item}
                  </span>
                ))}
              </div>

              <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
                <HeroAvatars
                  srcs={["/images/amara.jpg", "/images/liam.jpg", "/images/sofia.jpg", "/images/aisha.jpg"]}
                />
                <p className="flex items-center gap-2 text-xs font-semibold text-muted">
                  <Star className="size-4 fill-amber text-amber" strokeWidth={0} />
                  <span>
                    <span className="font-extrabold text-ink">4.9/5</span> from 12,400+ reviews ·{" "}
                    <span className="font-extrabold text-ink">48,000+ learners</span>
                  </span>
                </p>
              </div>
            </Reveal>
          </div>
        </div>
      </HeroShell>

      <div className="pt-8">
        <PricingSection />
      </div>

      <section className="mx-auto max-w-[1320px] px-5 pt-16 sm:px-8">
        <Reveal>
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-3">
          <div className="rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-7">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]">
              <ShieldCheck className="size-5" />
            </span>
            <h2 className="font-display mt-5 text-xl font-extrabold text-ink">What every plan includes</h2>
            <ul className="mt-4 space-y-3">
              {INCLUDED.map((item) => (
                <li key={item} className="flex items-start gap-2.5 text-sm font-semibold text-ink-soft">
                  <Check className="mt-0.5 size-4 shrink-0 text-mint" strokeWidth={3} /> {item}
                </li>
              ))}
            </ul>
          </div>
          <div className="rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-7">
            <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
              <HelpCircle className="size-5" />
            </span>
            <h2 className="font-display mt-5 text-xl font-extrabold text-ink">Can I buy just one course?</h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-soft">
              Yes. Every course page shows a one-time price alongside the membership option. Buy a single course if
              that is all you need, or choose All Access when you want to explore across institutions.
            </p>
            <Link href="/courses" className="group mt-5 inline-flex items-center gap-2 text-sm font-extrabold text-primary">
              Browse courses <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
          <div className="relative overflow-hidden rounded-[30px] border border-line bg-[#faf9ff] p-6 shadow-card sm:p-7">
            <div className="pointer-events-none absolute -right-12 -top-12 size-48 rounded-full bg-primary/15" />
            <div className="relative">
              <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                <Building2 className="size-5" />
              </span>
              <h2 className="font-display mt-5 text-xl font-extrabold text-ink">For institutions &amp; teams</h2>
              <p className="mt-3 text-sm leading-relaxed text-ink-soft">
                Offer courses under your institution&apos;s brand, manage cohorts and assignments in one workspace, and
                receive automated monthly payouts with a transparent revenue share.
              </p>
              <Link
                href="/login"
                className="group mt-5 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2.5 text-xs font-extrabold text-white transition hover:bg-primary"
              >
                Explore the admin demo <ArrowRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
        </Reveal>
      </section>

      <FaqSection id="faq" defaultCategory="certificates-payments" />
    </PublicShell>
  );
}
