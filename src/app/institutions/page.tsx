"use client";

import Link from "next/link";
import { ArrowRight, ArrowUpRight, BadgeCheck, Building2, GraduationCap, Sparkles } from "lucide-react";
import { PublicShell } from "@/components/site/PublicShell";
import { HeroAvatars, HeroBreadcrumb, HeroPill, HeroShell } from "@/components/site/LightHero";
import { PartnerLogosMarquee } from "@/components/site/PartnerLogosMarquee";
import { Reveal } from "@/components/ui/Reveal";
import { useDemo } from "@/lib/store";
import { compact } from "@/lib/utils";

export default function InstitutionsPage() {
  const { state } = useDemo();

  return (
    <PublicShell>
      <HeroShell glow="mint">
        <div className="grid grid-cols-1 items-center gap-10 px-6 py-10 sm:px-10 sm:py-14 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:px-14 lg:py-16">
          <div className="min-w-0">
            <Reveal>
              <HeroBreadcrumb crumb="Institutions" />
              <HeroPill icon={Building2} iconClassName="text-[#087A5B]">
                The partner campus
              </HeroPill>
              <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.02] text-ink sm:text-5xl lg:text-[58px]">
                Institutions that turn curiosity into{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">capability.</span>
              </h1>
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-ink-soft sm:text-lg">
                Planode partners with universities, business schools and practitioner-led academies
                who care about teaching quality and learner outcomes. Their name is on every course —
                and on every certificate.
              </p>
              <div className="mt-7 flex flex-wrap items-center gap-3">
                <a
                  href="#campus-list"
                  className="group inline-flex items-center gap-2.5 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
                >
                  Meet the campus
                  <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
                </a>
                <Link
                  href="/partners"
                  className="inline-flex items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3.5 text-sm font-bold text-ink transition hover:border-ink"
                >
                  Become a partner
                </Link>
              </div>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <HeroAvatars
                  srcs={["/images/aisha.jpg", "/images/daniel.jpg", "/images/grace.jpg", "/images/maya.jpg"]}
                />
                <p className="text-xs font-semibold leading-relaxed text-muted">
                  <span className="font-extrabold text-ink">4 vetted partner institutions</span>
                  <br />
                  40,000+ learners reached across 190+ countries.
                </p>
              </div>
            </Reveal>
          </div>

          <Reveal delay={120}>
            <div className="relative mx-auto h-[380px] w-full max-w-[510px] sm:h-[430px]">
              <div className="blob-drift absolute right-0 top-0 size-52 rounded-full bg-[#DFF7EE]" />
              <div className="absolute bottom-2 left-0 size-44 rounded-full bg-primary/20" />

              {/* Campus walk photo */}
              <div className="media-anim absolute right-0 top-2 h-[80%] w-[80%] rotate-[1.5deg] overflow-hidden rounded-[38px] border-[6px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/thumb-4519.jpg"
                  alt="Students walking toward their campus"
                  className="h-full w-full object-cover object-[50%_42%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/55 via-transparent to-transparent" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[10px] font-extrabold text-ink shadow-sm backdrop-blur">
                  <BadgeCheck className="size-3.5 text-mint" /> Verified partner campus
                </span>
                <div className="absolute inset-x-5 bottom-5 text-white">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/75">
                    On campus, online &amp; live
                  </p>
                  <p className="font-display mt-1 text-xl font-extrabold leading-tight">
                    Real faculty. Real classrooms.
                  </p>
                </div>
              </div>

              {/* Classroom photo */}
              <div className="media-anim absolute bottom-0 left-0 aspect-[5/4] w-[44%] -rotate-[4deg] overflow-hidden rounded-[28px] border-[6px] border-white bg-canvas shadow-soft">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/thumb-48165.jpg"
                  alt="A teacher leading a classroom session"
                  className="h-full w-full object-cover object-[52%_38%]"
                />
              </div>

              {/* Partner tiles */}
              <div className="glass animate-float-slow absolute left-0 top-[34%] z-20 hidden items-center gap-1.5 rounded-2xl border border-white/80 px-2.5 py-2 shadow-float sm:flex">
                {[
                  { t: "YL", bg: "#F3F0FF", c: "#5B4BFF" },
                  { t: "HX", bg: "#DFF7EE", c: "#087A5B" },
                  { t: "NB", bg: "#FFE9DA", c: "#B23A17" },
                  { t: "MB", bg: "#E8F0FF", c: "#1D4ED8" },
                ].map((tile) => (
                  <span
                    key={tile.t}
                    className="inline-flex size-8 items-center justify-center rounded-xl text-[10px] font-extrabold"
                    style={{ background: tile.bg, color: tile.c }}
                  >
                    {tile.t}
                  </span>
                ))}
              </div>

              <div className="glass animate-float absolute bottom-8 right-0 z-20 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float">
                <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep">
                  <GraduationCap className="size-4" />
                </span>
                <span>
                  <span className="block text-[9px] font-extrabold uppercase tracking-[0.12em] text-muted">
                    Partner campus
                  </span>
                  <span className="block text-xs font-extrabold text-ink">4 institutions · 10+ courses</span>
                </span>
              </div>

              <Sparkles className="absolute left-[46%] top-[36%] z-20 size-7 text-primary" />
            </div>
          </Reveal>
        </div>
      </HeroShell>

      <PartnerLogosMarquee institutions={state.institutions} />

      <section id="campus-list" className="mx-auto max-w-[1320px] scroll-mt-24 px-5 pt-16 sm:px-8 lg:pt-20">
        <Reveal>
          <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <p className="text-xs font-extrabold uppercase tracking-[0.18em] text-primary">Meet the campus</p>
              <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.04] text-ink sm:text-4xl lg:text-[46px]">
                Learn from institutions that lead their{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">fields.</span>
              </h2>
              <p className="mt-4 max-w-xl text-base leading-relaxed text-ink-soft">
                Every partner is vetted for teaching quality, real-world relevance and learner
                support. Explore their courses, certificates and the people behind them.
              </p>
            </div>
            <Link
              href="/partners"
              className="group inline-flex w-fit items-center gap-2 rounded-full border border-line-strong bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
            >
              Become a partner
              <ArrowUpRight className="size-4 transition group-hover:-translate-y-0.5 group-hover:translate-x-0.5" />
            </Link>
          </div>
        </Reveal>

        <div className="mt-10 grid grid-cols-1 gap-5 lg:grid-cols-2">
          {state.institutions.map((inst, index) => {
            const courses = state.courses.filter((c) => c.status === "published" && c.institutionId === inst.id);
            const programs = state.programs.filter((p) => p.status === "published" && p.institutionId === inst.id);
            const learners = courses.reduce((sum, c) => sum + c.students, 0);
            const cover = courses[0]?.cover ?? programs[0]?.cover ?? "/images/community.jpg";
            return (
              <Reveal key={inst.id} delay={(index % 2) * 100} className="h-full">
                <article className="card-lift group flex h-full flex-col overflow-hidden rounded-[34px] border border-line bg-white p-3 shadow-card">
                  <div className="media-anim relative aspect-[16/7] overflow-hidden rounded-[26px] bg-canvas sm:aspect-[16/6.4]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={cover} alt="" loading="lazy" className="h-full w-full object-cover" />
                    <div className="absolute inset-0 bg-gradient-to-t from-ink/85 via-ink/30 to-transparent" />
                    <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink backdrop-blur">
                      <BadgeCheck className="size-3.5 text-mint" /> Verified partner · since {new Date(inst.joined).getFullYear()}
                    </span>
                    <div className="absolute inset-x-5 bottom-5 flex items-end gap-3.5 text-white">
                      <span className="font-display inline-flex size-14 shrink-0 items-center justify-center rounded-[20px] border border-white/25 bg-white/15 text-lg font-extrabold backdrop-blur-md">
                        {inst.initials}
                      </span>
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold uppercase tracking-[0.16em] text-white/70">{inst.tagline}</p>
                        <h2 className="font-display mt-0.5 text-balance text-2xl font-extrabold leading-tight">
                          {inst.name}
                        </h2>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col px-3 pb-3 pt-5 sm:px-4 sm:pb-4">
                    <p className="text-sm leading-relaxed text-ink-soft">{inst.description}</p>

                    <div className="mt-6 grid grid-cols-3 gap-3">
                      <div className="rounded-2xl bg-canvas px-3 py-3">
                        <p className="font-display text-xl font-extrabold leading-none text-ink">{courses.length}</p>
                        <p className="mt-1 text-[11px] font-semibold text-muted">Courses</p>
                      </div>
                      <div className="rounded-2xl bg-canvas px-3 py-3">
                        <p className="font-display text-xl font-extrabold leading-none text-ink">{programs.length}</p>
                        <p className="mt-1 text-[11px] font-semibold text-muted">Certificates</p>
                      </div>
                      <div className="rounded-2xl bg-canvas px-3 py-3">
                        <p className="font-display text-xl font-extrabold leading-none text-ink">{compact(learners)}</p>
                        <p className="mt-1 text-[11px] font-semibold text-muted">Learners</p>
                      </div>
                    </div>

                    <div className="mt-auto pt-6">
                      <div className="flex flex-wrap items-center gap-x-5 gap-y-3 border-t border-line pt-5">
                        <Link
                          href={`/institutions/${inst.slug}`}
                          className="group/btn inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
                        >
                          Explore institution
                          <ArrowRight className="size-4 transition group-hover/btn:translate-x-0.5" />
                        </Link>
                        <Link
                          href={`/courses?institution=${inst.id}`}
                          className="inline-flex items-center gap-1.5 text-sm font-extrabold text-ink-soft transition hover:text-primary"
                        >
                          View courses <ArrowUpRight className="size-4" />
                        </Link>
                      </div>
                    </div>
                  </div>
                </article>
              </Reveal>
            );
          })}
        </div>

        <Reveal>
          <div className="mt-8 flex flex-col items-start justify-between gap-5 overflow-hidden rounded-[32px] border border-line bg-white p-7 shadow-card sm:flex-row sm:items-center sm:p-9">
            <div className="flex items-start gap-4">
              <span className="inline-flex size-12 shrink-0 items-center justify-center rounded-2xl bg-mint-soft text-[#087A5B]">
                <GraduationCap className="size-6" />
              </span>
              <div>
                <h3 className="font-display text-xl font-extrabold text-ink">Represent a university or institution?</h3>
                <p className="mt-1 max-w-xl text-sm leading-relaxed text-ink-soft">
                  Bring your courses to a global audience with a dedicated workspace, automated monthly
                  payouts and full control over cohorts, assignments and pricing.
                </p>
              </div>
            </div>
            <Link
              href="/partners"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white transition hover:bg-primary"
            >
              <Sparkles className="size-4" /> Partner with Planode
            </Link>
          </div>
        </Reveal>
      </section>
    </PublicShell>
  );
}
