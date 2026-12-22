import Link from "next/link";
import { Award, BadgeCheck, CalendarDays, Play, Star, UsersRound, Video } from "lucide-react";
import { Logo } from "@/components/brand";

export function AuthLayout({
  children,
  footerText,
  footerHref,
  footerLink,
}: {
  children: React.ReactNode;
  footerText: string;
  footerHref: string;
  footerLink: string;
}) {
  return (
    <div className="relative min-h-screen overflow-hidden bg-white px-3 py-3 sm:px-5 sm:py-5">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
        <div className="blob-drift absolute -left-32 top-10 size-[360px] rounded-full bg-[#FFE2C6]/70" />
        <div className="spin-slow absolute -bottom-36 right-0 size-[400px] rounded-full border-[44px] border-primary/10" />
      </div>

      <div className="relative mx-auto grid min-h-[calc(100vh-1.5rem)] max-w-[1320px] grid-cols-1 overflow-hidden rounded-[36px] border border-white/80 bg-white shadow-soft sm:min-h-[calc(100vh-2.5rem)] lg:grid-cols-[0.95fr_1.05fr]">
        {/* Visual side — modern white editorial */}
        <aside className="relative hidden overflow-hidden border-r border-line bg-[#faf9ff] p-10 text-ink lg:flex lg:flex-col lg:justify-between xl:p-12">
          <div className="dot-grid pointer-events-none absolute inset-0 opacity-[0.14]" />
          <div className="blob-drift pointer-events-none absolute -right-20 top-10 size-72 rounded-full bg-primary-soft" />
          <div className="pointer-events-none absolute -left-16 bottom-0 size-64 rounded-full bg-[#FFE2C6]/70" />
          <div className="pointer-events-none absolute right-10 top-24 size-14 rotate-12 rounded-[18px] bg-amber/80 shadow-sm" />
          <div className="pointer-events-none absolute bottom-32 left-10 size-10 rounded-full bg-[#D7F36B]/80" />

          <div className="relative">
            <Logo tone="dark" size="lg" href="/" />
            <div className="mt-10 max-w-md">
              <span className="inline-flex items-center gap-2 rounded-full border border-line bg-white/90 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.14em] text-ink-soft shadow-sm backdrop-blur">
                <Star className="size-3.5 fill-amber text-amber" strokeWidth={0} /> 4.9 from 12,400+ reviews
              </span>
              <h1 className="font-display mt-5 text-balance text-4xl font-extrabold leading-[1.04] text-ink xl:text-[44px]">
                The best investment is in what you know how to do{" "}
                <span className="display-italic text-[1.12em] font-normal text-primary">next.</span>
              </h1>
              <p className="mt-4 max-w-sm text-base leading-relaxed text-ink-soft">
                Learn from institutions that lead their fields. Build real projects, join live classes
                and earn certificates the world can verify.
              </p>
            </div>
          </div>

          <div className="relative mt-10">
            <div className="relative mx-auto w-full max-w-[400px]">
              {/* Real people photo card */}
              <div className="media-anim relative aspect-[16/11] overflow-hidden rounded-[30px] border-[5px] border-white bg-canvas shadow-card">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src="/images/people/group-3.jpg"
                  alt="Planode learners collaborating in a live workshop"
                  className="h-full w-full object-cover object-[46%_42%]"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-ink/80 via-ink/10 to-transparent" />
                <span className="absolute left-4 top-4 inline-flex items-center gap-1.5 rounded-full bg-white/92 px-3 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.1em] text-ink shadow-sm backdrop-blur">
                  <Video className="size-3.5 text-primary" /> Live class · Google Meet
                </span>
                <div className="absolute inset-x-5 bottom-14 text-white">
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/75">
                    Product Design Sprint
                  </p>
                  <p className="font-display mt-1 text-lg font-extrabold leading-tight">
                    Live critique: wireframes to prototype
                  </p>
                  <div className="mt-2 flex items-center gap-4 text-[11px] font-semibold text-white/85">
                    <span className="inline-flex items-center gap-1.5">
                      <CalendarDays className="size-3.5" /> Jan 6, 2027
                    </span>
                    <span>5:00 PM UTC</span>
                  </div>
                </div>
              </div>

              {/* Mentor chip */}
              <div className="glass animate-float absolute -bottom-6 left-2 z-20 flex items-center gap-2.5 rounded-2xl border border-white/80 px-3 py-2.5 shadow-float">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src="/images/daniel.jpg" alt="" className="size-9 rounded-full object-cover" />
                <div className="min-w-0">
                  <p className="text-xs font-extrabold leading-tight text-ink">Daniel Mensah</p>
                  <p className="text-[10px] font-semibold text-muted">Yoka-Learn · Lead mentor</p>
                </div>
                <span className="ml-2 inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-ink text-white">
                  <Play className="ml-0.5 size-3.5 fill-current" />
                </span>
              </div>

              <div className="glass animate-float-slow absolute -right-4 -top-6 z-20 hidden items-center gap-2.5 rounded-2xl border border-white/80 px-3.5 py-2.5 text-ink shadow-float xl:flex">
                <span className="inline-flex size-8 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#A46A00]">
                  <Award className="size-4" />
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted">
                    Certificate unlocked
                  </p>
                  <p className="text-xs font-extrabold">Product Design · Yoka-Learn</p>
                </div>
              </div>

              <div className="glass animate-float-slow absolute -bottom-6 -right-4 z-20 hidden items-center gap-2.5 rounded-2xl border border-white/80 px-3.5 py-2.5 text-ink shadow-float xl:flex">
                <span className="inline-flex size-8 items-center justify-center rounded-xl bg-mint-soft text-[#087A5B]">
                  <BadgeCheck className="size-4" />
                </span>
                <div>
                  <p className="text-[10px] font-extrabold uppercase tracking-[0.1em] text-muted">
                    Verified credential
                  </p>
                  <p className="text-xs font-extrabold">PLAN-2026-8F3K2A</p>
                </div>
              </div>
            </div>

            <div className="mt-12 flex items-center gap-4 border-t border-line pt-6">
              <div className="flex -space-x-2.5">
                {["/images/amara.jpg", "/images/liam.jpg", "/images/sofia.jpg", "/images/aisha.jpg"].map((src) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img key={src} src={src} alt="" className="size-9 rounded-full border-2 border-white object-cover shadow-sm" />
                ))}
              </div>
              <p className="text-xs font-semibold leading-relaxed text-muted">
                <span className="font-extrabold text-ink">48,000+ learners</span> from 90 countries are
                already learning on Planode.
              </p>
            </div>
          </div>
        </aside>

        {/* Form side */}
        <section className="flex min-w-0 flex-col">
          <div className="flex items-center justify-between gap-4 p-5 sm:px-8 sm:py-6 lg:px-10">
            <div className="lg:hidden">
              <Logo />
            </div>
            <Link href="/" className="hidden text-sm font-bold text-ink-soft transition hover:text-ink lg:inline-flex">
              ← Back to website
            </Link>
            <p className="text-sm font-semibold text-ink-soft">
              {footerText}{" "}
              <Link href={footerHref} className="font-extrabold text-primary transition hover:text-primary-deep">
                {footerLink}
              </Link>
            </p>
          </div>
          <div className="flex flex-1 items-center justify-center px-5 pb-10 sm:px-8 lg:px-12">
            <div className="w-full max-w-[500px]">{children}</div>
          </div>
          <div className="hidden items-center justify-center gap-2 px-8 pb-5 text-[11px] font-semibold text-muted lg:flex">
            <UsersRound className="size-3.5" /> Demo environment · no real credentials or payments are processed
          </div>
        </section>
      </div>
    </div>
  );
}
