import Link from "next/link";
import {
  ArrowUpRight,
  BadgeCheck,
  BookOpen,
  Instagram,
  Linkedin,
  Mail,
  Sparkles,
  Star,
  Twitter,
  Video,
  Youtube,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { InstallAppButton } from "@/components/site/InstallAppButton";

const COLUMNS = [
  {
    title: "Learn",
    links: [
      { label: "Browse courses", href: "/courses" },
      { label: "Certificates", href: "/programs" },
      { label: "Institutions", href: "/institutions" },
      { label: "Community", href: "/community" },
      { label: "Pricing", href: "/pricing" },
    ],
  },
  {
    title: "Company",
    links: [
      { label: "About us", href: "/about" },
      { label: "Learner stories", href: "/stories" },
      { label: "Help centre", href: "/help" },
      { label: "Community guidelines", href: "/community/guidelines" },
      { label: "Verify a certificate", href: "/verify" },
    ],
  },
  {
    title: "For institutions",
    links: [
      { label: "Become a partner", href: "/partners" },
      { label: "Revenue share & payouts", href: "/partners#payouts" },
      { label: "Tutor studio", href: "/studio" },
      { label: "Admin workspace", href: "/admin" },
    ],
  },
];

const SOCIALS = [
  { label: "LinkedIn", href: "https://www.linkedin.com", icon: Linkedin },
  { label: "Twitter", href: "https://twitter.com", icon: Twitter },
  { label: "Instagram", href: "https://www.instagram.com", icon: Instagram },
  { label: "YouTube", href: "https://www.youtube.com", icon: Youtube },
];

const PROGRESS_ROWS = [
  { cover: "/images/design.jpg", title: "Design Sprint", meta: "Week 3 of 6", pct: 68, color: "#2E9B61" },
  { cover: "/images/ai.jpg", title: "AI Workflow", meta: "Lesson 5 of 8", pct: 62, color: "#5B4BFF" },
];

export function SiteFooter() {
  return (
    <footer className="bg-white px-5 pb-10 pt-12 sm:px-8">
      <div className="mx-auto max-w-[1320px] overflow-hidden rounded-[36px] border border-line bg-white shadow-[0_14px_40px_-34px_rgba(35,26,90,0.18)] sm:rounded-[40px]">
        {/* CTA card */}
        <div className="p-3 sm:p-4">
          <div className="relative overflow-hidden rounded-[28px] bg-[#0e7a53] text-white sm:rounded-[32px]">
            <div className="pointer-events-none absolute -left-24 -top-40 size-[440px] rounded-full border border-white/15" />
            <div className="pointer-events-none absolute -left-8 -top-24 size-[300px] rounded-full border border-dashed border-white/20" />
            <div className="pointer-events-none absolute -right-28 -top-48 size-[680px] rounded-full border border-white/12" />
            <div className="pointer-events-none absolute -bottom-56 right-[8%] size-[480px] rounded-full border border-white/12" />
            <div className="pointer-events-none absolute -bottom-40 left-[30%] size-[280px] rounded-full border border-white/10" />
            <div className="dot-grid-light pointer-events-none absolute inset-0 opacity-[0.14]" />

            <div className="relative grid grid-cols-1 items-center gap-8 px-6 py-9 sm:px-9 sm:py-10 lg:grid-cols-[1.02fr_0.98fr] lg:gap-4 lg:px-14 lg:py-12">
              <div className="max-w-[540px]">
                <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/12 px-3.5 py-1.5 text-[10px] font-extrabold uppercase tracking-[0.16em] text-white/90 backdrop-blur">
                  <Sparkles className="size-3.5" /> Start learning today
                </span>
                <h2 className="font-display mt-5 text-balance text-[30px] font-extrabold leading-[1.08] text-white sm:text-[38px] lg:text-[44px]">
                  Start learning{" "}
                  <span className="display-italic text-[1.15em] font-normal text-white">free</span> today.
                  <span className="mt-1 block font-bold text-white/85">
                    Your next chapter starts{" "}
                    <span className="display-italic text-[1.18em] font-normal text-white">here.</span>
                  </span>
                </h2>
                <p className="mt-4 max-w-[420px] text-sm leading-relaxed text-white/75 sm:text-[15px]">
                  The first step to your next chapter takes less than a minute — explore courses,
                  join live classes and earn certificates from institutions that lead their fields.
                </p>

                <div className="mt-7 flex flex-wrap items-center gap-3">
                  <Link
                    href="/courses"
                    className="group inline-flex items-center gap-3 rounded-2xl bg-[#0F1B16] px-4 py-3 text-white shadow-[0_10px_24px_-18px_rgba(4,35,20,0.7)] transition hover:-translate-y-0.5 hover:bg-[#0A1410]"
                  >
                    <BookOpen className="size-6 shrink-0" />
                    <span className="text-left leading-tight">
                      <span className="block text-[9px] font-extrabold uppercase tracking-[0.16em] text-white/55">Explore on web</span>
                      <span className="mt-0.5 block text-sm font-extrabold">Start learning free</span>
                    </span>
                  </Link>
                  <Link
                    href="/pricing"
                    className="group inline-flex items-center gap-3 rounded-2xl bg-[#0F1B16] px-4 py-3 text-white shadow-[0_10px_24px_-18px_rgba(4,35,20,0.7)] transition hover:-translate-y-0.5 hover:bg-[#0A1410]"
                  >
                    <Sparkles className="size-6 shrink-0 text-amber" />
                    <span className="text-left leading-tight">
                      <span className="block text-[9px] font-extrabold uppercase tracking-[0.16em] text-white/55">Unlock live cohorts</span>
                      <span className="mt-0.5 block text-sm font-extrabold">Get All Access</span>
                    </span>
                  </Link>
                </div>

                <div className="mt-5 flex flex-wrap items-center gap-x-5 gap-y-1.5 text-[11px] font-semibold text-white/65">
                  <span className="inline-flex items-center gap-1.5"><Star className="size-3.5 fill-amber text-amber" strokeWidth={0} /> 4.9 from 12,400+ reviews</span>
                  <span className="inline-flex items-center gap-1.5"><BadgeCheck className="size-3.5" /> Verified certificates included</span>
                </div>
              </div>

              {/* Device mockup */}
              <div className="relative mx-auto h-[330px] w-full max-w-[470px] sm:h-[350px] lg:mx-0 lg:justify-self-end">
                <div className="absolute right-0 top-0 w-[82%] max-w-[352px] rotate-[2.5deg] rounded-[34px] border-[5px] border-white bg-white p-2.5 shadow-[0_10px_24px_-22px_rgba(4,35,20,0.25)]">
                  <div className="overflow-hidden rounded-[26px] bg-[#F7FAF8] p-4 text-ink">
                    <div className="flex items-center gap-2.5">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src="/images/amara.jpg" alt="" className="size-9 rounded-full object-cover" />
                      <div className="min-w-0">
                        <p className="text-[10px] font-bold text-muted">Hello, Amara</p>
                        <p className="truncate text-xs font-extrabold text-ink">Ready for today&apos;s lesson?</p>
                      </div>
                      <span className="ml-auto inline-flex size-8 shrink-0 items-center justify-center rounded-full bg-white text-[#1D7F4F] shadow-sm">
                        <BadgeCheck className="size-4" />
                      </span>
                    </div>

                    <div className="mt-4 rounded-2xl bg-white p-3.5 shadow-[0_10px_24px_-22px_rgba(15,23,42,0.3)]">
                      <div className="flex items-start justify-between gap-3">
                        <div>
                          <p className="text-[9px] font-extrabold uppercase tracking-[0.14em] text-muted">Weekly goal</p>
                          <p className="font-display mt-1 text-[30px] font-extrabold leading-none text-ink">
                            310 <span className="text-xs font-bold text-muted">min</span>
                          </p>
                        </div>
                        <span className="rounded-full bg-[#E7F6EF] px-2.5 py-1 text-[10px] font-extrabold text-[#087A5B]">+18%</span>
                      </div>
                      <div className="mt-3.5 flex h-11 items-end gap-1.5">
                        {[38, 58, 44, 72, 55, 88, 66].map((h, i) => (
                          <span
                            key={i}
                            className="flex-1 rounded-t-md"
                            style={{
                              height: `${h}%`,
                              background: i === 5 ? "#2E9B61" : i === 6 ? "#B9E3CE" : "#E4F1EA",
                            }}
                          />
                        ))}
                      </div>
                      <div className="mt-1.5 flex justify-between text-[8px] font-bold uppercase tracking-wider text-muted">
                        <span>M</span><span>T</span><span>W</span><span>T</span><span>F</span><span>S</span><span>S</span>
                      </div>
                    </div>

                    <div className="mt-3 space-y-2">
                      {PROGRESS_ROWS.map((row) => (
                        <div key={row.title} className="flex items-center gap-2.5 rounded-2xl bg-white px-2.5 py-2.5">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={row.cover} alt="" className="size-9 shrink-0 rounded-xl object-cover" />
                          <div className="min-w-0 flex-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="truncate text-[11px] font-extrabold text-ink">{row.title}</p>
                              <span className="shrink-0 text-[10px] font-extrabold" style={{ color: row.color }}>{row.pct}%</span>
                            </div>
                            <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-[#EEF2F0]">
                              <div className="h-full rounded-full" style={{ width: `${row.pct}%`, background: row.color }} />
                            </div>
                            <p className="mt-1 text-[9px] font-semibold text-muted">{row.meta}</p>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                <div className="absolute bottom-0 left-0 z-10 w-[42%] max-w-[168px] -rotate-[4deg] overflow-hidden rounded-[30px] border-[5px] border-white bg-white shadow-[0_10px_24px_-22px_rgba(4,35,20,0.25)]">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-[24px] bg-[#EFE9FF]">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src="/images/people/portrait-1.jpg" alt="" className="h-full w-full object-cover object-[50%_24%]" />
                    <div className="absolute inset-0 bg-gradient-to-t from-[#0F2A1E]/75 via-transparent to-transparent" />
                    <div className="absolute inset-x-3 bottom-3">
                      <p className="text-[9px] font-extrabold uppercase tracking-[0.12em] text-white/70">Learning now</p>
                      <p className="mt-0.5 text-xs font-extrabold leading-tight text-white">Design Sprint · Week 3</p>
                    </div>
                  </div>
                </div>

                <div className="glass animate-float absolute -left-2 top-7 z-20 flex items-center gap-2 rounded-2xl border border-white/70 px-3 py-2.5 text-ink shadow-float">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#E7F6EF] text-[#087A5B]">
                    <Video className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">Live class</span>
                    <span className="block text-xs font-extrabold">Google Meet · Today</span>
                  </span>
                </div>

                <div className="glass animate-float-slow absolute right-0 top-[57%] z-20 hidden items-center gap-2 rounded-2xl border border-white/70 px-3 py-2.5 text-ink shadow-float sm:flex">
                  <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#8A5A00]">
                    <BadgeCheck className="size-4" />
                  </span>
                  <span>
                    <span className="block text-[9px] font-extrabold uppercase tracking-[0.1em] text-muted">Certificate</span>
                    <span className="block text-xs font-extrabold">Product Design</span>
                  </span>
                </div>

                <Sparkles className="absolute right-[8%] top-[4%] size-6 text-white/70" />
                <span className="absolute -bottom-2 right-8 size-12 rounded-[16px] bg-amber/90 shadow-sm" />
                <span className="absolute bottom-[8%] right-[30%] size-5 rounded-full bg-white/70" />
              </div>
            </div>
          </div>
        </div>

        {/* Footer columns */}
        <div className="px-6 pb-8 pt-10 sm:px-9 sm:pb-10 sm:pt-12 lg:px-14 lg:pb-12 lg:pt-14">
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-[260px_minmax(0,1fr)] lg:gap-12 xl:grid-cols-[290px_minmax(0,1fr)] xl:gap-16">
            {/* Brand */}
            <div>
              <Logo size="lg" />
              <p className="mt-5 max-w-[270px] text-[13px] leading-relaxed text-[#57606A]">
                A world-class learning marketplace for practical skills, live classes and verified
                certificates from institutions that care about what happens next.
              </p>
              <p className="mt-6 inline-flex items-center gap-2 rounded-full bg-canvas px-3 py-1.5 text-[11px] font-bold text-ink-soft">
                <span className="size-1.5 rounded-full bg-primary" /> Learn without limits
              </p>
            </div>

            {/* Link columns + contact */}
            <div className="grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-2 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.08fr)_minmax(0,1.12fr)_220px] xl:gap-x-8">
              {COLUMNS.map((col) => (
                <div key={col.title}>
                  <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-ink">{col.title}</h3>
                  <ul className="mt-5 space-y-3.5">
                    {col.links.map((link) => (
                      <li key={link.label}>
                        <Link
                          href={link.href}
                          className="whitespace-nowrap text-[13px] font-medium text-[#57606A] transition hover:text-ink"
                        >
                          {link.label}
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              ))}

              <div className="col-span-2 sm:col-span-1 xl:col-span-1">
                <h3 className="text-[13px] font-bold uppercase tracking-[0.08em] text-ink">Get in touch</h3>
                <p className="mt-5 text-[13px] leading-relaxed text-[#57606A]">
                  Questions or feedback?
                  <br />
                  We&apos;d love to hear from you.
                </p>
                <a
                  href="mailto:hello@planode.com"
                  className="mt-4 inline-flex items-center gap-2 whitespace-nowrap text-[13px] font-semibold text-ink transition hover:text-primary"
                >
                  <Mail className="size-4 shrink-0 text-primary" /> hello@planode.com
                </a>
                <div className="mt-6 flex items-center gap-2">
                  {SOCIALS.map((social) => {
                    const Icon = social.icon;
                    return (
                      <a
                        key={social.label}
                        href={social.href}
                        target="_blank"
                        rel="noreferrer"
                        aria-label={social.label}
                        className="inline-flex size-9 items-center justify-center rounded-full border border-line text-ink-soft transition hover:-translate-y-0.5 hover:border-ink hover:bg-ink hover:text-white"
                      >
                        <Icon className="size-4" />
                      </a>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>

          {/* Legal bar */}
          <div className="mt-12 flex flex-col gap-3 border-t border-line pt-6 text-xs font-medium text-muted sm:flex-row sm:items-center sm:justify-between">
            <p>© 2026 Planode learning. Demo experience — all data is illustrative.</p>
            <div className="flex flex-wrap items-center gap-x-5 gap-y-2">
              <InstallAppButton variant="footer" />
              <Link href="/terms" className="transition hover:text-ink">Terms of Service</Link>
              <Link href="/privacy" className="transition hover:text-ink">Privacy Policy</Link>
              <Link href="/help" className="inline-flex items-center gap-1 transition hover:text-ink">
                Help centre <ArrowUpRight className="size-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
