"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowRight,
  ArrowUpRight,
  BadgeCheck,
  BrainCircuit,
  CalendarDays,
  ChevronDown,
  Code2,
  HeartPulse,
  Leaf,
  Megaphone,
  Menu,
  MessageCircle,
  Palette,
  PlayCircle,
  Sparkles,
  Star,
  UsersRound,
  Video,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { InstallAppButton } from "@/components/site/InstallAppButton";
import { Avatar } from "@/components/ui";
import { CATEGORY_META } from "@/lib/seed";
import { useDemo } from "@/lib/store";
import { roleHome } from "@/lib/roles";
import { cn, money } from "@/lib/utils";

type MenuKey = "courses" | "programs" | "institutions" | "community";

const CATEGORY_ICONS: Record<string, LucideIcon> = {
  Design: Palette,
  "Data & AI": BrainCircuit,
  "Business & Marketing": Megaphone,
  Engineering: Code2,
  "Health & Society": HeartPulse,
  "Science & Climate": Leaf,
};

const COMMUNITY_LINKS: { href: string; label: string; description: string; icon: LucideIcon; bg: string; fg: string }[] = [
  {
    href: "/community#discussions",
    label: "Discussions",
    description: "Ask questions and swap feedback",
    icon: MessageCircle,
    bg: "#F1ECFF",
    fg: "#4F3FE8",
  },
  {
    href: "/community#groups",
    label: "Study groups",
    description: "Find your people by subject",
    icon: UsersRound,
    bg: "#E7F6EF",
    fg: "#087A5B",
  },
  {
    href: "/community#live-events",
    label: "Live events",
    description: "Classes, clinics and office hours",
    icon: CalendarDays,
    bg: "#FFE9DA",
    fg: "#B23A17",
  },
  {
    href: "/#stories",
    label: "Learner stories",
    description: "Real people, real next chapters",
    icon: Star,
    bg: "#FFF3D6",
    fg: "#8A5A00",
  },
];

export function SiteHeader() {
  const pathname = usePathname();
  const { state, currentUser } = useDemo();
  const [openMenu, setOpenMenu] = useState<MenuKey | null>(null);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [mobileSection, setMobileSection] = useState<MenuKey | null>(null);
  const [scrolled, setScrolled] = useState(false);
  const navRef = useRef<HTMLElement | null>(null);
  const progressRef = useRef<HTMLSpanElement | null>(null);

  useEffect(() => {
    let frame = 0;
    const update = () => {
      frame = 0;
      const y = window.scrollY || document.documentElement.scrollTop || 0;
      setScrolled(y > 16);
      const max = document.documentElement.scrollHeight - window.innerHeight;
      const progress = max > 0 ? Math.min(1, Math.max(0, y / max)) : 0;
      if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress.toFixed(4)})`;
    };
    const onScroll = () => {
      if (!frame) frame = window.requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    return () => {
      if (frame) window.cancelAnimationFrame(frame);
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("resize", onScroll);
    };
  }, []);

  useEffect(() => {
    setOpenMenu(null);
    setMobileOpen(false);
    setMobileSection(null);
  }, [pathname]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpenMenu(null);
        setMobileOpen(false);
      }
    };
    const onPointerDown = (e: PointerEvent) => {
      if (navRef.current && !navRef.current.contains(e.target as Node)) {
        setOpenMenu(null);
      }
    };
    document.addEventListener("keydown", onKey);
    document.addEventListener("pointerdown", onPointerDown);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("pointerdown", onPointerDown);
    };
  }, []);

  useEffect(() => {
    document.body.style.overflow = mobileOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [mobileOpen]);

  const closeAll = () => {
    setOpenMenu(null);
    setMobileOpen(false);
    setMobileSection(null);
  };

  const published = state.courses.filter((c) => c.status === "published");
  const categories = Object.keys(CATEGORY_META).filter((name) =>
    published.some((c) => c.category === name),
  );
  const allCategories = categories.length > 0 ? categories : Object.keys(CATEGORY_META);
  const programs = state.programs.filter((p) => p.status === "published").slice(0, 3);
  const institutions = state.institutions;

  const isActive = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const triggerClass = (active: boolean, open: boolean) =>
    cn(
      "inline-flex items-center gap-1 rounded-full px-3.5 py-2 text-sm font-semibold transition xl:px-4",
      active || open ? "bg-[#F4F6F8] text-ink" : "text-[#4B5563] hover:bg-[#F4F6F8] hover:text-ink",
    );

  const dropdownShell =
    "animate-fade-up absolute left-1/2 top-full z-50 -translate-x-1/2 pt-3";

  const panelClass =
    "rounded-[26px] border border-line bg-white p-2.5 shadow-[0_12px_28px_-22px_rgba(15,23,42,0.22)]";

  return (
    <header
      data-scrolled={scrolled ? "true" : "false"}
      className={cn(
        "sticky top-0 z-50 border-b transition-[background-color,border-color,box-shadow] duration-300",
        scrolled
          ? "border-line/80 bg-white/95 shadow-[0_10px_30px_-24px_rgba(20,20,43,0.22)]"
          : "border-transparent bg-white/85",
      )}
    >
      <div
        className={cn(
          "relative mx-auto flex max-w-[1320px] items-center gap-4 px-4 transition-[height] duration-300 sm:px-6 lg:px-8",
          scrolled ? "h-[62px]" : "h-[72px]",
        )}
      >
        <Logo
          size="md"
          className={cn("origin-left transition-transform duration-300", scrolled && "scale-[0.93]")}
        />

        {/* Desktop navigation */}
        <nav
          ref={navRef}
          aria-label="Main navigation"
          className="relative mx-auto hidden h-full items-center gap-0.5 lg:flex"
          onMouseLeave={() => setOpenMenu(null)}
        >
          {/* Courses mega menu */}
          <div className="relative flex h-full items-center" onPointerEnter={(e) => e.pointerType === "mouse" && setOpenMenu("courses")}>
            <button
              type="button"
              aria-expanded={openMenu === "courses"}
              aria-haspopup="true"
              onClick={() => setOpenMenu(openMenu === "courses" ? null : "courses")}
              className={triggerClass(isActive("/courses"), openMenu === "courses")}
            >
              Courses
              <ChevronDown className={cn("size-3.5 transition duration-200", openMenu === "courses" && "rotate-180")} />
            </button>
            {openMenu === "courses" && (
              <div className={dropdownShell}>
                <div className={cn(panelClass, "w-[min(830px,calc(100vw-3rem))]")}>
                  <div className="grid grid-cols-1 gap-2 lg:grid-cols-[1.5fr_0.9fr]">
                    <div className="grid grid-cols-1 gap-1 p-1 sm:grid-cols-2">
                      {allCategories.map((name) => {
                        const meta = CATEGORY_META[name];
                        const Icon = CATEGORY_ICONS[name] ?? Sparkles;
                        const count = published.filter((c) => c.category === name).length;
                        return (
                          <Link
                            key={name}
                            href={`/courses?category=${encodeURIComponent(name)}`}
                            onClick={closeAll}
                            className="group flex items-start gap-3 rounded-2xl p-3 transition hover:bg-[#F6F8FA]"
                          >
                            <span
                              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl"
                              style={{ background: meta.soft, color: meta.color }}
                            >
                              <Icon className="size-5" />
                            </span>
                            <span className="min-w-0 flex-1">
                              <span className="flex items-center justify-between gap-2">
                                <span className="text-sm font-extrabold text-ink group-hover:text-primary-deep">{name}</span>
                                <span className="shrink-0 text-[10px] font-bold text-muted">{count} courses</span>
                              </span>
                              <span className="mt-0.5 block text-xs leading-relaxed text-muted">{meta.blurb}</span>
                            </span>
                          </Link>
                        );
                      })}
                    </div>

                    <div className="relative flex flex-col overflow-hidden rounded-[20px] bg-[#F6F4FF] p-5">
                      <div className="dot-grid pointer-events-none absolute inset-0 opacity-25" />
                      <div className="relative">
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1 text-[10px] font-extrabold uppercase tracking-[0.12em] text-primary-deep">
                          <Sparkles className="size-3" /> Find your next move
                        </span>
                        <h3 className="font-display mt-4 text-balance text-2xl font-extrabold leading-[1.08] text-ink">
                          Learn a skill you can use this quarter.
                        </h3>
                        <p className="mt-2 text-xs leading-relaxed text-ink-soft">
                          Short courses, live cohorts and verified certificates from institutions that lead their fields.
                        </p>
                      </div>
                      <div className="relative mt-5 space-y-1">
                        {[
                          { label: "Browse all courses", href: "/courses", meta: `${published.length} courses` },
                          { label: "Self-paced courses", href: "/courses?mode=self-paced", meta: "Start anytime" },
                          { label: "Live cohorts", href: "/courses?mode=live-cohort", meta: "Fixed dates" },
                          { label: "Hybrid learning", href: "/courses?mode=hybrid", meta: "Recorded + live" },
                        ].map((item) => (
                          <Link
                            key={item.href}
                            href={item.href}
                            onClick={closeAll}
                            className="flex items-center justify-between gap-2 rounded-xl bg-white/75 px-3 py-2.5 text-xs font-bold text-ink transition hover:bg-white"
                          >
                            <span>{item.label}</span>
                            <span className="text-[10px] font-semibold text-muted">{item.meta}</span>
                          </Link>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="mt-1 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-line px-3 py-3 text-[11px] font-semibold text-muted">
                    <span className="inline-flex items-center gap-1.5"><PlayCircle className="size-3.5 text-primary" /> Prerecorded lessons</span>
                    <span className="inline-flex items-center gap-1.5"><Video className="size-3.5 text-[#0E9F6E]" /> Google Meet-ready live classes</span>
                    <span className="inline-flex items-center gap-1.5"><BadgeCheck className="size-3.5 text-[#B23A17]" /> Verified certificates</span>
                    <Link href="/programs" onClick={closeAll} className="ml-auto inline-flex items-center gap-1 font-extrabold text-primary transition hover:text-primary-deep">
                      Professional certificates <ArrowUpRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Programs menu */}
          <div className="relative flex h-full items-center" onPointerEnter={(e) => e.pointerType === "mouse" && setOpenMenu("programs")}>
            <button
              type="button"
              aria-expanded={openMenu === "programs"}
              aria-haspopup="true"
              onClick={() => setOpenMenu(openMenu === "programs" ? null : "programs")}
              className={triggerClass(isActive("/programs"), openMenu === "programs")}
            >
              Programs
              <ChevronDown className={cn("size-3.5 transition duration-200", openMenu === "programs" && "rotate-180")} />
            </button>
            {openMenu === "programs" && (
              <div className={dropdownShell}>
                <div className={cn(panelClass, "w-[410px]")}>
                  <div className="flex items-center justify-between px-3 pb-2 pt-2.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Professional certificates</p>
                    <span className="rounded-full bg-[#F4F6F8] px-2.5 py-1 text-[10px] font-bold text-muted">Bundle &amp; save</span>
                  </div>
                  <div className="space-y-1">
                    {programs.length === 0 && (
                      <p className="rounded-2xl bg-[#F6F8FA] px-4 py-4 text-xs font-semibold text-muted">
                        New professional certificates are being prepared by our partner institutions.
                      </p>
                    )}
                    {programs.map((program) => {
                      const inst = institutions.find((i) => i.id === program.institutionId);
                      return (
                        <Link
                          key={program.id}
                          href={`/programs/${program.slug}`}
                          onClick={closeAll}
                          className="group flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-[#F6F8FA]"
                        >
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img src={program.cover} alt="" className="h-12 w-16 shrink-0 rounded-xl object-cover" />
                          <span className="min-w-0 flex-1">
                            <span className="block truncate text-sm font-extrabold text-ink group-hover:text-primary-deep">{program.title}</span>
                            <span className="mt-0.5 block truncate text-[11px] font-semibold text-muted">
                              {inst?.name ?? "Planode partner"} · {program.durationWeeks} weeks · {money(program.price)}
                            </span>
                          </span>
                          <ArrowUpRight className="size-3.5 shrink-0 text-muted transition group-hover:text-primary" />
                        </Link>
                      );
                    })}
                  </div>
                  <div className="mt-1 border-t border-line px-3 py-3">
                    <Link href="/programs" onClick={closeAll} className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary transition hover:text-primary-deep">
                      View all programs <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Institutions menu */}
          <div className="relative flex h-full items-center" onPointerEnter={(e) => e.pointerType === "mouse" && setOpenMenu("institutions")}>
            <button
              type="button"
              aria-expanded={openMenu === "institutions"}
              aria-haspopup="true"
              onClick={() => setOpenMenu(openMenu === "institutions" ? null : "institutions")}
              className={triggerClass(isActive("/institutions"), openMenu === "institutions")}
            >
              Institutions
              <ChevronDown className={cn("size-3.5 transition duration-200", openMenu === "institutions" && "rotate-180")} />
            </button>
            {openMenu === "institutions" && (
              <div className={dropdownShell}>
                <div className={cn(panelClass, "w-[390px]")}>
                  <div className="flex items-center justify-between px-3 pb-2 pt-2.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">The partner campus</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-[#087A5B]"><BadgeCheck className="size-3.5" /> Verified partners</span>
                  </div>
                  <div data-lenis-prevent className="scroll-slim max-h-[320px] space-y-1 overflow-y-auto">
                    {institutions.map((inst) => (
                      <Link
                        key={inst.id}
                        href={`/institutions/${inst.slug}`}
                        onClick={closeAll}
                        className="group flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-[#F6F8FA]"
                      >
                        <span
                          className="font-display inline-flex size-10 shrink-0 items-center justify-center rounded-xl text-[11px] font-extrabold"
                          style={{ background: inst.soft, color: inst.accent }}
                        >
                          {inst.initials}
                        </span>
                        <span className="min-w-0 flex-1">
                          <span className="block truncate text-sm font-extrabold text-ink group-hover:text-primary-deep">{inst.name}</span>
                          <span className="mt-0.5 block truncate text-[11px] font-semibold text-muted">{inst.tagline}</span>
                        </span>
                        <ArrowUpRight className="size-3.5 shrink-0 text-muted transition group-hover:text-primary" />
                      </Link>
                    ))}
                  </div>
                  <div className="mt-1 border-t border-line px-3 py-3">
                    <Link href="/institutions" onClick={closeAll} className="inline-flex items-center gap-1.5 text-xs font-extrabold text-primary transition hover:text-primary-deep">
                      Explore all institutions <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Community menu */}
          <div className="relative flex h-full items-center" onPointerEnter={(e) => e.pointerType === "mouse" && setOpenMenu("community")}>
            <button
              type="button"
              aria-expanded={openMenu === "community"}
              aria-haspopup="true"
              onClick={() => setOpenMenu(openMenu === "community" ? null : "community")}
              className={triggerClass(isActive("/community"), openMenu === "community")}
            >
              Community
              <ChevronDown className={cn("size-3.5 transition duration-200", openMenu === "community" && "rotate-180")} />
            </button>
            {openMenu === "community" && (
              <div className={dropdownShell}>
                <div className={cn(panelClass, "w-[380px]")}>
                  <div className="flex items-center justify-between px-3 pb-2 pt-2.5">
                    <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#B0447A]">Planode Community</p>
                    <span className="inline-flex items-center gap-1 text-[10px] font-bold text-muted"><UsersRound className="size-3.5" /> 48k+ learners</span>
                  </div>
                  <div className="space-y-1">
                    {COMMUNITY_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          href={item.href}
                          onClick={closeAll}
                          className="group flex items-center gap-3 rounded-2xl p-2.5 transition hover:bg-[#F6F8FA]"
                        >
                          <span className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl" style={{ background: item.bg, color: item.fg }}>
                            <Icon className="size-[18px]" />
                          </span>
                          <span className="min-w-0 flex-1">
                            <span className="block text-sm font-extrabold text-ink group-hover:text-[#B0447A]">{item.label}</span>
                            <span className="mt-0.5 block text-[11px] font-semibold text-muted">{item.description}</span>
                          </span>
                          <ArrowRight className="size-3.5 shrink-0 text-muted transition group-hover:translate-x-0.5 group-hover:text-[#B0447A]" />
                        </Link>
                      );
                    })}
                  </div>
                  <div className="mt-1 border-t border-line px-3 py-3">
                    <Link href="/community" onClick={closeAll} className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#B0447A] transition hover:text-[#8E2B5F]">
                      Open the community home <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </div>
              </div>
            )}
          </div>

          <Link
            href="/pricing"
            onClick={closeAll}
            onPointerEnter={(e) => e.pointerType === "mouse" && setOpenMenu(null)}
            className={triggerClass(isActive("/pricing"), false)}
          >
            Pricing
          </Link>
        </nav>

        {/* Auth actions */}
        <div className="ml-auto flex items-center gap-2 lg:ml-0">
          <span className="hidden lg:block">
            <InstallAppButton variant="icon" />
          </span>
          {currentUser ? (
            <Link
              href={roleHome(currentUser.role)}
              className="group hidden items-center gap-2 rounded-full bg-ink py-1.5 pl-4 pr-1.5 text-sm font-bold text-white transition hover:bg-primary sm:inline-flex"
            >
              Dashboard
              <Avatar user={currentUser} size={32} />
            </Link>
          ) : (
            <>
              <Link
                href="/login"
                className="hidden rounded-full px-4 py-2.5 text-sm font-bold text-ink-soft transition hover:bg-[#F4F6F8] hover:text-ink sm:inline-flex"
              >
                Log in
              </Link>
              <Link
                href="/signup"
                className="hidden items-center gap-1.5 rounded-full bg-primary px-5 py-2.5 text-sm font-bold text-white shadow-[0_10px_24px_-12px_rgba(91,75,255,0.9)] transition hover:bg-primary-deep sm:inline-flex"
              >
                Sign up
              </Link>
            </>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
            className="inline-flex size-10 items-center justify-center rounded-full border border-line bg-white text-ink transition hover:bg-[#F6F8FA] lg:hidden"
          >
            {mobileOpen ? <X className="size-5" /> : <Menu className="size-5" />}
          </button>
        </div>

        {/* Mobile menu */}
        {mobileOpen && (
          <>
            <button
              type="button"
              aria-label="Close menu"
              onClick={() => setMobileOpen(false)}
              className="absolute inset-x-0 top-full z-40 h-[calc(100vh-72px)] cursor-default bg-ink/30 backdrop-blur-[2px] lg:hidden"
            />
            <div data-lenis-prevent className="animate-fade-up absolute inset-x-0 top-full z-50 max-h-[calc(100vh-72px)] overflow-y-auto border-b border-line bg-white px-4 pb-6 pt-3 shadow-[0_12px_28px_-24px_rgba(15,23,42,0.22)] lg:hidden">
              <div className="mx-auto max-w-[1320px]">
                {/* Courses accordion */}
                <MobileAccordion
                  label="Courses"
                  open={mobileSection === "courses"}
                  onToggle={() => setMobileSection(mobileSection === "courses" ? null : "courses")}
                >
                  <div className="grid grid-cols-2 gap-1">
                    {allCategories.map((name) => {
                      const meta = CATEGORY_META[name];
                      const Icon = CATEGORY_ICONS[name] ?? Sparkles;
                      return (
                        <Link
                          key={name}
                          href={`/courses?category=${encodeURIComponent(name)}`}
                          onClick={closeAll}
                          className="flex items-center gap-2.5 rounded-xl px-2.5 py-2.5 transition hover:bg-[#F6F8FA]"
                        >
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg" style={{ background: meta.soft, color: meta.color }}>
                            <Icon className="size-4" />
                          </span>
                          <span className="text-xs font-extrabold text-ink">{name}</span>
                        </Link>
                      );
                    })}
                  </div>
                  <div className="mt-2 grid grid-cols-2 gap-1.5 border-t border-line pt-3">
                    <Link href="/courses" onClick={closeAll} className="rounded-xl bg-[#F6F8FA] px-3 py-2.5 text-xs font-bold text-ink">Browse all courses</Link>
                    <Link href="/courses?mode=live-cohort" onClick={closeAll} className="rounded-xl bg-[#F6F8FA] px-3 py-2.5 text-xs font-bold text-ink">Live cohorts</Link>
                  </div>
                </MobileAccordion>

                {/* Programs accordion */}
                <MobileAccordion
                  label="Programs"
                  open={mobileSection === "programs"}
                  onToggle={() => setMobileSection(mobileSection === "programs" ? null : "programs")}
                >
                  <div className="space-y-1">
                    {programs.map((program) => (
                      <Link key={program.id} href={`/programs/${program.slug}`} onClick={closeAll} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-[#F6F8FA]">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img src={program.cover} alt="" className="h-10 w-14 shrink-0 rounded-lg object-cover" />
                        <span className="min-w-0 flex-1 text-xs font-extrabold leading-snug text-ink">{program.title}</span>
                      </Link>
                    ))}
                    <Link href="/programs" onClick={closeAll} className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-extrabold text-primary">
                      View all programs <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </MobileAccordion>

                {/* Institutions accordion */}
                <MobileAccordion
                  label="Institutions"
                  open={mobileSection === "institutions"}
                  onToggle={() => setMobileSection(mobileSection === "institutions" ? null : "institutions")}
                >
                  <div className="space-y-1">
                    {institutions.map((inst) => (
                      <Link key={inst.id} href={`/institutions/${inst.slug}`} onClick={closeAll} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-[#F6F8FA]">
                        <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg text-[10px] font-extrabold" style={{ background: inst.soft, color: inst.accent }}>{inst.initials}</span>
                        <span className="min-w-0 flex-1 truncate text-xs font-extrabold text-ink">{inst.name}</span>
                      </Link>
                    ))}
                    <Link href="/institutions" onClick={closeAll} className="inline-flex items-center gap-1.5 px-2 py-2 text-xs font-extrabold text-primary">
                      Explore all institutions <ArrowRight className="size-3.5" />
                    </Link>
                  </div>
                </MobileAccordion>

                {/* Community accordion */}
                <MobileAccordion
                  label="Community"
                  open={mobileSection === "community"}
                  onToggle={() => setMobileSection(mobileSection === "community" ? null : "community")}
                >
                  <div className="space-y-1">
                    {COMMUNITY_LINKS.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link key={item.href} href={item.href} onClick={closeAll} className="flex items-center gap-3 rounded-xl p-2 transition hover:bg-[#F6F8FA]">
                          <span className="inline-flex size-8 shrink-0 items-center justify-center rounded-lg" style={{ background: item.bg, color: item.fg }}><Icon className="size-4" /></span>
                          <span className="text-xs font-extrabold text-ink">{item.label}</span>
                        </Link>
                      );
                    })}
                  </div>
                </MobileAccordion>

                <Link href="/pricing" onClick={closeAll} className="flex items-center justify-between border-b border-line px-3 py-3.5 text-sm font-bold text-ink">
                  Pricing <ArrowUpRight className="size-4 text-muted" />
                </Link>

                <div className="mt-4 grid gap-2">
                  {currentUser ? (
                    <Link href={roleHome(currentUser.role)} onClick={closeAll} className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3.5 text-sm font-bold text-white">
                      Open dashboard <Avatar user={currentUser} size={24} />
                    </Link>
                  ) : (
                    <>
                      <Link href="/signup" onClick={closeAll} className="rounded-full bg-primary px-5 py-3.5 text-center text-sm font-bold text-white">
                        Sign up free
                      </Link>
                      <Link href="/login" onClick={closeAll} className="rounded-full border border-line px-5 py-3.5 text-center text-sm font-bold text-ink">
                        Log in
                      </Link>
                    </>
                  )}
                  <InstallAppButton variant="menu" onBeforeOpen={closeAll} />
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      <span
        ref={progressRef}
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute inset-x-0 bottom-[-1px] h-[2px] origin-left scale-x-0 bg-gradient-to-r from-primary via-[#8B6BFF] to-coral transition-opacity duration-300",
          scrolled ? "opacity-100" : "opacity-0",
        )}
      />
    </header>
  );
}

function MobileAccordion({
  label,
  open,
  onToggle,
  children,
}: {
  label: string;
  open: boolean;
  onToggle: () => void;
  children: React.ReactNode;
}) {
  return (
    <div className="border-b border-line">
      <button
        type="button"
        onClick={onToggle}
        aria-expanded={open}
        className="flex w-full items-center justify-between px-3 py-3.5 text-left text-sm font-bold text-ink"
      >
        {label}
        <ChevronDown className={cn("size-4 text-muted transition duration-200", open && "rotate-180")} />
      </button>
      {open && <div className="animate-fade-up pb-3">{children}</div>}
    </div>
  );
}
