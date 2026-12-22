import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Globe2,
  MessageCircle,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FaqExplorer } from "@/components/site/FaqExplorer";
import { Reveal } from "@/components/ui/Reveal";
import { FAQS, FAQ_CATEGORIES, type FaqCategoryId } from "@/lib/faqs";

/**
 * Shared FAQ layout used on every page with FAQs.
 * The left intro container pins beneath the header while the right-hand FAQ
 * explorer (search, category bar and accordion) scrolls normally with the page.
 */
export function FaqSection({
  defaultCategory = "getting-started",
  id = "faq",
}: {
  defaultCategory?: FaqCategoryId;
  id?: string;
}) {
  return (
    <section id={id} className="relative bg-white py-20 sm:py-24 lg:py-28">
      {/* Just a couple of soft animated circles on the white backdrop */}
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob-drift absolute -left-24 top-10 size-[380px] rounded-full bg-[#FFE4D6]/70" />
        <div className="spin-slow absolute -right-28 top-1/3 size-[420px] rounded-full border-dashed border-[40px] border-primary/10" />
        <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.06]" />
      </div>

      <div className="relative mx-auto w-full max-w-[1320px] px-5 sm:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-[0.76fr_1.24fr] lg:gap-12">
          {/* Pinned left intro */}
          <div className="min-w-0 lg:sticky lg:top-[96px] lg:self-start">
            <Reveal>
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Questions, answered</p>
              <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
                Everything you might be{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">wondering.</span>
              </h2>
              <p className="mt-4 max-w-md text-base leading-relaxed text-ink-soft">
                Browse by category or search across every question. The same {FAQS.length} answers appear
                across Planode — the team is one message away if you still need a hand.
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft">
                  <ShieldCheck className="size-4 text-mint" /> Secure payments
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft">
                  <Globe2 className="size-4 text-primary" /> USD · global access
                </span>
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-4 py-2.5 text-xs font-bold text-ink-soft">
                  <Building2 className="size-4 text-coral" /> Institution payouts
                </span>
              </div>

              <div className="mt-7 flex items-center gap-3 rounded-[22px] border border-line bg-white p-3 shadow-card">
                <div className="flex -space-x-2.5">
                  {[
                    "/images/people/portrait-1.jpg",
                    "/images/people/portrait-2.jpg",
                    "/images/people/portrait-3.jpg",
                  ].map((src) => (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      key={src}
                      src={src}
                      alt=""
                      loading="lazy"
                      className="size-10 rounded-full border-2 border-white object-cover"
                    />
                  ))}
                  <span className="inline-flex size-10 items-center justify-center rounded-full border-2 border-white bg-mint-soft text-[#087A5B]">
                    <MessageCircle className="size-4" />
                  </span>
                </div>
                <div className="min-w-0">
                  <p className="flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    <span className="relative flex size-2">
                      <span className="absolute inline-flex size-full animate-ping rounded-full bg-emerald-400 opacity-60" />
                      <span className="relative inline-flex size-2 rounded-full bg-emerald-500" />
                    </span>
                    Support online
                  </p>
                  <p className="text-xs font-extrabold text-ink">Real people, real answers</p>
                </div>
              </div>

              <div className="mt-7 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm font-extrabold">
                <Link
                  href="/help"
                  className="group inline-flex items-center gap-1.5 text-primary transition hover:text-primary-deep"
                >
                  Visit the help centre
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
                <Link href="/verify" className="inline-flex items-center gap-1.5 text-ink-soft transition hover:text-ink">
                  Verify a certificate
                </Link>
              </div>

              <p className="mt-6 inline-flex items-center gap-1.5 text-[11px] font-bold text-muted">
                <Sparkles className="size-3.5 text-primary" /> {FAQS.length} answers · {FAQ_CATEGORIES.length} categories
              </p>
            </Reveal>
          </div>

          {/* FAQ explorer scrolls with the page */}
          <div className="min-w-0">
            <Reveal delay={100}>
              <FaqExplorer defaultCategory={defaultCategory} />
            </Reveal>
          </div>
        </div>
      </div>
    </section>
  );
}
