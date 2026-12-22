import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Briefcase, MapPin, Quote, Sparkles, Star } from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { StoriesHero } from "@/components/site/LightHero";
import { ReviewsMarquee } from "@/components/site/ReviewsMarquee";
import { Reveal } from "@/components/ui/Reveal";
import { Avatar } from "@/components/ui";

const STORIES = [
  {
    name: "Amara Okafor",
    avatar: "/images/amara.jpg",
    location: "Lagos, Nigeria",
    course: "Product Design Sprint",
    institution: "Yoka-Learn",
    image: "/images/design.jpg",
    quote:
      "I came for a certificate and left with a portfolio piece I am genuinely proud to show. The live critique changed how I talk about my work.",
    outcome: "Now building her first product design portfolio",
    href: "/courses/product-design-sprint",
  },
  {
    name: "Liam Chen",
    avatar: "/images/liam.jpg",
    location: "Singapore",
    course: "Frontend Engineering with React",
    institution: "Helix Institute of Technology",
    image: "/images/frontend.jpg",
    quote:
      "The code review clinic felt like pair-programming with a senior engineer. I shipped a real app before the course even ended.",
    outcome: "Shipped his first production-ready app",
    href: "/courses/frontend-engineering-react",
  },
  {
    name: "Sofia Ramirez",
    avatar: "/images/sofia.jpg",
    location: "Madrid, Spain",
    course: "Digital Marketing & Growth",
    institution: "Meridian Business School",
    image: "/images/marketing.jpg",
    quote:
      "Every assignment fed straight into a project I was already working on. The feedback was specific, kind and exactly what my idea needed.",
    outcome: "Launched her first freelance positioning project",
    href: "/programs/product-design-certificate",
  },
  {
    name: "Aisha Bello",
    avatar: "/images/aisha.jpg",
    location: "Abuja, Nigeria",
    course: "Public Health Leadership",
    institution: "Northbridge University",
    image: "/images/health.jpg",
    quote:
      "The policy lab gave me language and frameworks I now use in community health meetings. I finished with a brief my team actually adopted.",
    outcome: "Presented a policy brief her health team adopted",
    href: "/courses/public-health-leadership",
  },
  {
    name: "Maya Patel",
    avatar: "/images/maya.jpg",
    location: "Nairobi, Kenya",
    course: "Data Analytics with Python & SQL",
    institution: "Helix Institute of Technology",
    image: "/images/data.jpg",
    quote:
      "I went from messy spreadsheets to a dashboard my manager actually uses in Monday stand-ups. The live labs made SQL finally click.",
    outcome: "Turned raw data into her team's weekly dashboard",
    href: "/courses/data-analytics-python-sql",
  },
  {
    name: "Daniel Mensah",
    avatar: "/images/daniel.jpg",
    location: "Accra, Ghana",
    course: "AI for Productivity",
    institution: "Yoka-Learn",
    image: "/images/ai.jpg",
    quote:
      "The workflow clinic helped me cut a three-hour weekly report down to 40 minutes — with better checks and far less guesswork.",
    outcome: "Built an AI workflow that saves five hours a week",
    href: "/courses/ai-for-productivity",
  },
];

export default function StoriesPage() {
  return (
    <PublicShell>
      <StoriesHero />

      <ReviewsMarquee />

      <section className="mx-auto max-w-[1320px] px-5 pt-20 sm:px-8 lg:pt-24">
        <Reveal>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Featured journeys</p>
              <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
                Skills that changed the{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">work they do.</span>
              </h2>
            </div>
            <p className="max-w-sm text-sm leading-relaxed text-ink-soft md:pb-1.5 md:text-right">
              Every story starts with one course and a few focused weeks. Explore the courses behind
              them.
            </p>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {STORIES.map((story, index) => (
            <Reveal key={story.name} delay={(index % 3) * 90} className="h-full">
              <article className="card-lift group flex h-full flex-col overflow-hidden rounded-[30px] border border-line bg-white p-3 shadow-card">
                <div className="media-anim relative aspect-[16/10] overflow-hidden rounded-[22px] bg-canvas">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={story.image} alt="" loading="lazy" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/70 via-ink/10 to-transparent" />
                  <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink backdrop-blur">
                    <MapPin className="size-3 text-primary" /> {story.location}
                  </span>
                  <div className="absolute inset-x-4 bottom-4 text-white">
                    <p className="text-[10px] font-bold uppercase tracking-[0.14em] text-white/70">{story.institution}</p>
                    <p className="font-display mt-0.5 text-base font-extrabold leading-tight">{story.course}</p>
                  </div>
                </div>

                <div className="flex flex-1 flex-col px-2 pb-2 pt-5">
                  <Quote className="size-5 text-primary/60" />
                  <p className="mt-3 text-sm leading-relaxed text-ink-soft">“{story.quote}”</p>
                  <div className="mt-5 flex items-start gap-2 rounded-2xl bg-canvas px-3 py-2.5">
                    <BadgeCheck className="mt-0.5 size-4 shrink-0 text-mint" />
                    <p className="text-xs font-bold leading-relaxed text-ink">{story.outcome}</p>
                  </div>
                  <div className="mt-auto pt-5">
                    <div className="flex items-center justify-between gap-3 border-t border-line pt-4">
                      <div className="flex min-w-0 items-center gap-2.5">
                        <Avatar src={story.avatar} name={story.name} size={36} />
                        <div className="min-w-0">
                          <p className="truncate text-[13px] font-extrabold text-ink">{story.name}</p>
                          <span className="flex items-center gap-0.5" aria-label="5 out of 5 stars">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className="size-3 fill-amber text-amber" strokeWidth={0} />
                            ))}
                          </span>
                        </div>
                      </div>
                      <Link
                        href={story.href}
                        aria-label={`View the course behind ${story.name}'s story`}
                        className="inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-ink text-white transition group-hover:bg-primary"
                      >
                        <ArrowUpRight className="size-4" />
                      </Link>
                    </div>
                  </div>
                </div>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      <section className="mx-auto max-w-[1320px] px-5 py-20 sm:px-8 lg:py-24">
        <Reveal>
          <div className="relative overflow-hidden rounded-[40px] border border-line bg-white p-6 shadow-card sm:p-10 lg:p-14">
            <div className="blob-drift pointer-events-none absolute -left-20 -top-24 size-72 rounded-full bg-primary-soft" />
            <div className="spin-slow pointer-events-none absolute -bottom-28 right-1/4 size-64 rounded-full border-dashed border-[30px] border-[#FFE2D2]" />
            <div className="relative grid grid-cols-1 items-center gap-10 lg:grid-cols-[1.05fr_0.95fr]">
              <div>
                <p className="inline-flex items-center gap-2 text-xs font-extrabold uppercase tracking-[0.18em] text-primary">
                  <Briefcase className="size-3.5" /> Your story starts here
                </p>
                <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[44px]">
                  What will you build{" "}
                  <span className="display-italic text-[1.12em] font-normal text-primary">next?</span>
                </h2>
                <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
                  Browse courses from vetted institutions, start with a preview lesson and join a
                  community learning alongside you.
                </p>
                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/courses"
                    className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-6 py-4 text-sm font-bold text-white transition hover:bg-primary"
                  >
                    <Sparkles className="size-4" /> Explore courses
                    <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                  </Link>
                  <Link
                    href="/signup"
                    className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-6 py-4 text-sm font-bold text-ink transition hover:border-ink"
                  >
                    Create free account
                  </Link>
                </div>
              </div>

              <div className="relative mx-auto h-[250px] w-full max-w-[420px] sm:h-[280px]">
                <div className="media-anim absolute right-0 top-0 h-[88%] w-[80%] rotate-[2deg] overflow-hidden rounded-[32px] border-[6px] border-white bg-canvas shadow-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src="/images/people/group-4.jpg"
                    alt="Planode learners celebrating together"
                    className="h-full w-full object-cover object-[46%_42%]"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                </div>
                <div className="media-anim absolute bottom-0 left-0 aspect-[4/5] w-[38%] -rotate-[5deg] overflow-hidden rounded-[26px] border-[5px] border-white bg-canvas shadow-soft">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src="/images/people/portrait-6.jpg" alt="A Planode learner smiling" className="h-full w-full object-cover object-[50%_20%]" />
                </div>
                <div className="glass animate-float absolute bottom-[16%] right-0 z-20 flex items-center gap-2 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float">
                  <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep">
                    <Sparkles className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                      Next chapter
                    </span>
                    <span className="block text-xs font-extrabold text-ink">Starts with one course</span>
                  </span>
                </div>
              </div>
            </div>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
