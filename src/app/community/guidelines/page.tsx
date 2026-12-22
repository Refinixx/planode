import Link from "next/link";
import {
  ArrowRight,
  Ban,
  CheckCircle2,
  Flag,
  HeartHandshake,
  Lightbulb,
  Lock,
  MessageCircle,
  ShieldCheck,
  Sparkles,
  UsersRound,
} from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { GuidelinesHero } from "@/components/site/LightHero";
import { Reveal } from "@/components/ui/Reveal";

const PRINCIPLES = [
  {
    icon: HeartHandshake,
    title: "Be generous with feedback",
    text: "Critique the work, not the person. Ask a question before giving advice, be specific about what works and suggest one clear next step.",
    tint: "bg-[#FFE9DA] text-[#B23A17]",
  },
  {
    icon: Lightbulb,
    title: "Share work in progress",
    text: "Drafts, half-finished prototypes and honest questions are welcome here. That is how everyone learns faster.",
    tint: "bg-primary-soft text-primary-deep",
  },
  {
    icon: ShieldCheck,
    title: "Keep it safe and respectful",
    text: "No harassment, hate speech, threats, spam or self-promotion. Do not share another person's private information or paid course material.",
    tint: "bg-mint-soft text-[#087A5B]",
  },
  {
    icon: Lock,
    title: "Protect privacy",
    text: "Ask permission before reposting someone's work or screenshots. Keep personal details out of public threads.",
    tint: "bg-[#FFF3D6] text-[#A46A00]",
  },
];

const STEPS = [
  {
    n: "1",
    title: "Report",
    text: "Flag a post, reply or profile with the report action. Reports are private and reviewed by the Planode community team.",
  },
  {
    n: "2",
    title: "Review",
    text: "We check the report against these guidelines, usually within 24 hours, and may ask for context from the people involved.",
  },
  {
    n: "3",
    title: "Action",
    text: "Depending on severity we hide the content, send a reminder, limit posting or remove access. Serious harm is escalated immediately.",
  },
];

export default function CommunityGuidelinesPage() {
  return (
    <PublicShell>
      <GuidelinesHero />

      <section className="mx-auto max-w-[1320px] px-5 pt-14 sm:px-8 lg:pt-20">
        <Reveal>
          <div className="max-w-2xl">
            <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Our shared principles</p>
            <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[44px]">
              Four ideas behind every{" "}
              <span className="display-italic text-[1.12em] font-normal text-primary">conversation.</span>
            </h2>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {PRINCIPLES.map((item, index) => {
            const Icon = item.icon;
            return (
              <Reveal key={item.title} delay={index * 80} className="h-full">
                <div className="card-lift flex h-full items-start gap-5 rounded-[30px] border border-line bg-white p-6 shadow-card sm:p-8">
                  <span className={`inline-flex size-12 shrink-0 items-center justify-center rounded-2xl ${item.tint}`}>
                    <Icon className="size-5" />
                  </span>
                  <div>
                    <h3 className="font-display text-xl font-extrabold leading-tight text-ink">{item.title}</h3>
                    <p className="mt-2 text-sm leading-relaxed text-ink-soft">{item.text}</p>
                  </div>
                </div>
              </Reveal>
            );
          })}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 pt-16 sm:px-8 lg:pt-20">
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-[0.9fr_1.1fr]">
          <Reveal className="h-full">
            <div className="relative flex h-full flex-col overflow-hidden rounded-[36px] border border-line bg-[#faf9ff] p-7 text-ink shadow-card sm:p-9">
              <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.12]" />
              <div className="blob-drift pointer-events-none absolute -right-16 -top-16 size-64 rounded-full bg-primary-soft" />
              <div className="relative">
                <span className="inline-flex size-11 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                  <UsersRound className="size-5" />
                </span>
                <h2 className="font-display mt-6 text-balance text-3xl font-extrabold leading-[1.06] text-ink">
                  What good looks like in a{" "}
                  <span className="display-italic text-[1.12em] font-normal text-primary">thread.</span>
                </h2>
                <ul className="mt-6 space-y-3.5 text-sm font-semibold text-ink-soft">
                  {[
                    "Start with context: what are you trying to make or understand?",
                    "Celebrate someone else's progress when they share a win.",
                    "Link to sources when you share a claim or a resource.",
                    "Disagree with ideas — never with someone's identity.",
                  ].map((line) => (
                    <li key={line} className="flex items-start gap-2.5">
                      <CheckCircle2 className="mt-0.5 size-4 shrink-0 text-mint" /> {line}
                    </li>
                  ))}
                </ul>
                <Link
                  href="/community"
                  className="group mt-8 inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
                >
                  Join a conversation <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </Link>
              </div>
            </div>
          </Reveal>

          <Reveal delay={100} className="h-full">
            <div className="flex h-full flex-col rounded-[36px] border border-line bg-white p-7 shadow-card sm:p-9">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">How reporting works</p>
              <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.06] text-ink">
                Fair, fast and{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">private.</span>
              </h2>
              <div className="mt-7 space-y-4">
                {STEPS.map((step) => (
                  <div key={step.n} className="flex items-start gap-4 rounded-[24px] border border-line bg-canvas/50 p-4 sm:p-5">
                    <span className="font-display inline-flex size-10 shrink-0 items-center justify-center rounded-full bg-ink text-sm font-extrabold text-white">
                      {step.n}
                    </span>
                    <div>
                      <h3 className="font-display text-base font-extrabold text-ink">{step.title}</h3>
                      <p className="mt-1 text-sm leading-relaxed text-ink-soft">{step.text}</p>
                    </div>
                  </div>
                ))}
              </div>
              <p className="mt-6 flex items-start gap-2 text-xs leading-relaxed text-muted">
                <Ban className="mt-0.5 size-3.5 shrink-0 text-coral" />
                Content that breaks the law or threatens someone's safety is removed immediately and
                may be reported to the relevant authorities.
              </p>
            </div>
          </Reveal>
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-24">
        <Reveal>
          <div className="flex flex-col items-start justify-between gap-6 rounded-[32px] border border-line bg-white p-7 shadow-card sm:flex-row sm:items-center sm:p-9">
            <div className="flex items-start gap-4">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-primary-soft text-primary-deep">
                <MessageCircle className="size-6" />
              </span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-ink">Questions about these guidelines?</h2>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-soft">
                  Our community team is happy to talk through any situation before it becomes a
                  problem. Reach out any time.
                </p>
              </div>
            </div>
            <a
              href="mailto:hello@planode.com?subject=Community%20guidelines"
              className="group inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
            >
              <Sparkles className="size-4" /> Contact the team
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </a>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
