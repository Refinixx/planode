import Link from "next/link";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  CreditCard,
  Mail,
  MessageSquare,
  ShieldCheck,
  Sparkles,
  Video,
} from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { HelpHero } from "@/components/site/LightHero";
import { FaqSection } from "@/components/site/FaqSection";
import { Reveal } from "@/components/ui/Reveal";

const TOPICS = [
  {
    icon: BookOpen,
    title: "Courses & learning",
    text: "Modules, live classes, assignments and grading.",
    tint: "bg-primary-soft text-primary-deep",
    href: "#faq-explorer",
  },
  {
    icon: CreditCard,
    title: "Plans & payments",
    text: "USD pricing, Paystack, Stripe and Flutterwave.",
    tint: "bg-[#FFF3D6] text-[#A46A00]",
    href: "#faq-explorer",
  },
  {
    icon: BadgeCheck,
    title: "Certificates",
    text: "How certificates are issued and verified.",
    tint: "bg-mint-soft text-[#087A5B]",
    href: "/verify",
  },
  {
    icon: Video,
    title: "Live classes",
    text: "Google Meet, external links and calendar sync.",
    tint: "bg-[#FFE9DA] text-[#B23A17]",
    href: "#faq-explorer",
  },
];

export default function HelpPage() {
  return (
    <PublicShell>
      <HelpHero />

      <section className="mx-auto max-w-[1320px] px-5 pt-10 sm:px-8">
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {TOPICS.map((topic, index) => {
            const Icon = topic.icon;
            return (
              <Reveal key={topic.title} delay={index * 70} className="h-full">
                <Link
                  href={topic.href}
                  className="card-lift group flex h-full flex-col rounded-[28px] border border-line bg-white p-6 shadow-card"
                >
                  <div className="flex items-start justify-between">
                    <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${topic.tint}`}>
                      <Icon className="size-5" />
                    </span>
                    <ArrowUpRight className="size-4 text-muted transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5 group-hover:text-ink" />
                  </div>
                  <h2 className="font-display mt-5 text-lg font-extrabold leading-tight text-ink">{topic.title}</h2>
                  <p className="mt-1.5 text-sm leading-relaxed text-ink-soft">{topic.text}</p>
                </Link>
              </Reveal>
            );
          })}
        </div>
      </section>

      <FaqSection id="faq-explorer" defaultCategory="getting-started" />

      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-24">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[32px] border border-line bg-white p-7 shadow-card sm:flex-row sm:items-center sm:p-9">
            <div className="flex items-start gap-4">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]">
                <BadgeCheck className="size-6" />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-ink">Checking a credential?</h2>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-soft">
                  Enter the credential ID printed on any Planode certificate to confirm the recipient,
                  institution and issue date.
                </p>
              </div>
            </div>
            <Link
              href="/verify"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
            >
              Verify a certificate
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
