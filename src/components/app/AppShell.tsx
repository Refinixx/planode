"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Award,
  Bell,
  BookOpen,
  Building2,
  CalendarDays,
  CheckCheck,
  ChevronDown,
  ClipboardCheck,
  ClipboardList,
  Compass,
  CreditCard,
  DollarSign,
  GraduationCap,
  Layers,
  LayoutDashboard,
  Library,
  LogOut,
  Menu,
  MessageSquare,
  Search,
  Settings,
  ShieldCheck,
  UsersRound,
  Video,
  Wallet,
  X,
  type LucideIcon,
} from "lucide-react";
import { Logo } from "@/components/brand";
import { Avatar } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { roleHome, roleLabel, workspaceLabel } from "@/lib/roles";
import { cn, formatDate, getInstitution, timeAgo } from "@/lib/utils";
import type { AppNotification } from "@/lib/types";

type Workspace = "learn" | "studio" | "admin";

interface NavItem {
  label: string;
  href: string;
  icon: LucideIcon;
  exact?: boolean;
  badge?: number;
}

interface NavGroup {
  label: string;
  items: NavItem[];
}

const WORKSPACE_META: Record<
  Workspace,
  {
    icon: LucideIcon;
    label: string;
    sub: string;
    activeClass: string;
    chipClass: string;
    heroClass: string;
    iconClass: string;
  }
> = {
  learn: {
    icon: GraduationCap,
    label: "Learner space",
    sub: "Courses, progress & certificates",
    activeClass: "bg-primary text-white shadow-[0_8px_18px_-14px_rgba(91,75,255,0.45)]",
    chipClass: "bg-primary-soft text-primary-deep",
    heroClass: "from-[#F1EDFF] via-white to-[#FFF8F2]",
    iconClass: "bg-primary-soft text-primary-deep",
  },
  studio: {
    icon: BookOpen,
    label: "Tutor studio",
    sub: "Create, teach & earn",
    activeClass: "bg-[#0B7A5B] text-white shadow-[0_8px_18px_-14px_rgba(11,122,91,0.45)]",
    chipClass: "bg-mint-soft text-[#087A5B]",
    heroClass: "from-[#E7F9F1] via-white to-[#F7FBF4]",
    iconClass: "bg-mint-soft text-[#087A5B]",
  },
  admin: {
    icon: ShieldCheck,
    label: "Admin HQ",
    sub: "Full platform control",
    activeClass: "bg-ink text-white shadow-[0_8px_18px_-14px_rgba(20,20,43,0.4)]",
    chipClass: "bg-ink/5 text-ink",
    heroClass: "from-[#EEECF8] via-white to-[#F6F7FB]",
    iconClass: "bg-ink text-white",
  },
};

function notificationIcon(kind: AppNotification["kind"]) {
  switch (kind) {
    case "live":
      return <Video className="size-4" />;
    case "grade":
      return <ClipboardCheck className="size-4" />;
    case "certificate":
      return <Award className="size-4" />;
    case "billing":
      return <CreditCard className="size-4" />;
    case "community":
      return <UsersRound className="size-4" />;
    default:
      return <Bell className="size-4" />;
  }
}

export function AppShell({
  workspace,
  children,
}: {
  workspace: Workspace;
  children: React.ReactNode;
}) {
  const { state, hydrated, currentUser, logout, markAllNotificationsRead } = useDemo();
  const pathname = usePathname();
  const router = useRouter();
  const [mobileOpen, setMobileOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [query, setQuery] = useState("");

  const allowed =
    workspace === "learn"
      ? currentUser?.role === "student"
      : workspace === "studio"
        ? currentUser?.role === "tutor" || currentUser?.role === "admin"
        : currentUser?.role === "admin";

  useEffect(() => {
    if (!hydrated) return;
    if (!currentUser) {
      router.replace(`/login?next=${encodeURIComponent(pathname)}`);
      return;
    }
    if (!allowed) {
      router.replace(roleHome(currentUser.role));
    }
  }, [hydrated, currentUser, allowed, pathname, router]);

  useEffect(() => {
    setMobileOpen(false);
    setBellOpen(false);
    setUserOpen(false);
  }, [pathname]);

  const pendingGrading = useMemo(() => {
    if (!currentUser) return 0;
    if (workspace === "studio") {
      return state.submissions.filter((s) => {
        if (s.status !== "submitted") return false;
        if (currentUser.role === "admin") return true;
        return state.courses.find((c) => c.id === s.courseId)?.tutorId === currentUser.id;
      }).length;
    }
    return 0;
  }, [state.submissions, state.courses, currentUser, workspace]);

  const nav: NavGroup[] = useMemo(() => {
    if (workspace === "learn") {
      return [
        {
          label: "My learning",
          items: [
            { label: "Overview", href: "/learn", icon: LayoutDashboard, exact: true },
            { label: "My courses", href: "/learn/courses", icon: Library },
            { label: "Assignments", href: "/learn/assignments", icon: ClipboardList },
            { label: "Live classes & calendar", href: "/learn/calendar", icon: CalendarDays },
            { label: "Certificates", href: "/learn/certificates", icon: Award },
          ],
        },
        {
          label: "Explore & connect",
          items: [
            { label: "Explore catalog", href: "/courses", icon: Compass },
            { label: "Community Q&A", href: "/learn/community", icon: MessageSquare },
          ],
        },
        {
          label: "Account",
          items: [
            { label: "Billing & plan", href: "/learn/billing", icon: CreditCard },
            { label: "Settings", href: "/learn/settings", icon: Settings },
          ],
        },
      ];
    }
    if (workspace === "studio") {
      return [
        {
          label: "Teaching",
          items: [
            { label: "Overview", href: "/studio", icon: LayoutDashboard, exact: true },
            { label: "My courses", href: "/studio/courses", icon: Library },
            { label: "Students", href: "/studio/students", icon: UsersRound },
            { label: "Assignments & grading", href: "/studio/grading", icon: ClipboardCheck, badge: pendingGrading },
            { label: "Live classes", href: "/studio/classes", icon: Video },
          ],
        },
        {
          label: "Business",
          items: [{ label: "Earnings & payouts", href: "/studio/earnings", icon: Wallet }],
        },
        {
          label: "Account",
          items: [{ label: "Studio settings", href: "/studio/settings", icon: Settings }],
        },
      ];
    }
    return [
      {
        label: "Command centre",
        items: [
          { label: "Dashboard", href: "/admin", icon: LayoutDashboard, exact: true },
          { label: "Payments & orders", href: "/admin/payments", icon: DollarSign },
        ],
      },
      {
        label: "Content",
        items: [
          { label: "Courses", href: "/admin/courses", icon: Library },
          { label: "Programs", href: "/admin/programs", icon: Layers },
          { label: "Live classes", href: "/admin/live", icon: Video },
          { label: "Assignments", href: "/admin/assignments", icon: ClipboardCheck, badge: pendingGrading },
        ],
      },
      {
        label: "People & partners",
        items: [
          { label: "Learners & tutors", href: "/admin/learners", icon: UsersRound },
          { label: "Institutions", href: "/admin/institutions", icon: Building2 },
        ],
      },
      {
        label: "Revenue",
        items: [
          { label: "Plans & pricing", href: "/admin/subscriptions", icon: CreditCard },
          { label: "Institution payouts", href: "/admin/payouts", icon: Wallet },
        ],
      },
      {
        label: "System",
        items: [{ label: "Website & settings", href: "/admin/settings", icon: Settings }],
      },
    ];
  }, [workspace, pendingGrading]);

  const notifications = useMemo(() => {
    if (!currentUser) return [];
    return state.notifications
      .filter((n) => n.userId === currentUser.id)
      .sort((a, b) => b.date.localeCompare(a.date));
  }, [state.notifications, currentUser]);
  const unread = notifications.filter((n) => !n.read).length;

  if (!hydrated || !currentUser || !allowed) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-white">
        <div className="flex flex-col items-center gap-3">
          <span className="wordmark animate-pulse text-4xl text-ink">Planode</span>
          <p className="text-sm font-semibold text-muted">Opening your workspace…</p>
        </div>
      </div>
    );
  }

  const isActive = (item: NavItem) =>
    item.exact ? pathname === item.href : pathname === item.href || pathname.startsWith(`${item.href}/`);

  const searchBase = workspace === "learn" ? "/courses" : workspace === "studio" ? "/studio/courses" : "/admin/courses";
  const settingsHref = workspace === "learn" ? "/learn/settings" : workspace === "studio" ? "/studio/settings" : "/admin/settings";
  const homeHref = workspace === "learn" ? "/learn" : workspace === "studio" ? "/studio" : "/admin";
  const meta = WORKSPACE_META[workspace];
  const WorkspaceIcon = meta.icon;
  const tutorInstitution =
    workspace === "studio" ? getInstitution(state, currentUser.institutionId) : null;
  const metaLine =
    workspace === "studio"
      ? tutorInstitution?.name ?? "No institution assigned yet"
      : workspace === "admin"
        ? "Every course, payment, payout & partner"
        : "Your courses, certificates & community";

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    router.push(q ? `${searchBase}?q=${encodeURIComponent(q)}` : searchBase);
  };

  const handleLogout = () => {
    logout();
    router.push("/");
  };

  return (
    <div className="min-h-screen bg-white">
      {mobileOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          className="fixed inset-0 z-40 bg-ink/40 backdrop-blur-sm lg:hidden"
          onClick={() => setMobileOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={cn(
          "fixed inset-y-0 left-0 z-50 flex w-[272px] flex-col border-r border-line bg-white transition-transform duration-300 lg:translate-x-0",
          mobileOpen ? "translate-x-0 shadow-2xl" : "-translate-x-full",
        )}
      >
        <div className="flex h-[76px] shrink-0 items-center justify-between px-6">
          <Logo href={homeHref} size="md" />
          <button
            type="button"
            onClick={() => setMobileOpen(false)}
            className="inline-flex size-9 items-center justify-center rounded-full border border-line text-ink-soft lg:hidden"
            aria-label="Close navigation"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="px-4">
          <div className={cn("relative overflow-hidden rounded-[22px] border border-line bg-gradient-to-br p-3.5", meta.heroClass)}>
            <div className="flex items-center gap-2.5">
              <span className={cn("inline-flex size-9 shrink-0 items-center justify-center rounded-xl shadow-sm", meta.iconClass)}>
                <WorkspaceIcon className="size-4" />
              </span>
              <div className="min-w-0">
                <p className="truncate text-xs font-extrabold text-ink">{meta.label}</p>
                <p className="truncate text-[11px] font-semibold text-muted">{meta.sub}</p>
              </div>
            </div>
            <p className="mt-2.5 flex items-start gap-1.5 text-[11px] font-semibold leading-snug text-ink-soft">
              {workspace === "studio" ? (
                <Building2 className="mt-0.5 size-3.5 shrink-0 text-[#087A5B]" />
              ) : workspace === "admin" ? (
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-ink" />
              ) : (
                <GraduationCap className="mt-0.5 size-3.5 shrink-0 text-primary" />
              )}
              <span className="truncate">{metaLine}</span>
            </p>
          </div>
        </div>

        <nav data-lenis-prevent className="scroll-slim mt-5 flex-1 overflow-y-auto px-4 pb-5">
          {nav.map((group) => (
            <div key={group.label} className="mb-6 last:mb-0">
              <p className="mb-2 px-3 text-[10px] font-extrabold uppercase tracking-[0.18em] text-muted">
                {group.label}
              </p>
              <div className="space-y-1">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  const active = isActive(item);
                  return (
                    <Link
                      key={item.href}
                      href={item.href}
                      className={cn(
                        "flex items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-bold transition",
                        active
                          ? meta.activeClass
                          : "text-ink-soft hover:bg-canvas hover:text-ink",
                      )}
                    >
                      <Icon className="size-[18px] shrink-0" />
                      <span className="flex-1">{item.label}</span>
                      {typeof item.badge === "number" && item.badge > 0 && (
                        <span
                          className={cn(
                            "inline-flex min-w-6 items-center justify-center rounded-full px-1.5 py-0.5 text-[10px] font-extrabold",
                            active ? "bg-white/20 text-white" : "bg-[#FFF1D6] text-[#8A5A00]",
                          )}
                        >
                          {item.badge}
                        </span>
                      )}
                    </Link>
                  );
                })}
              </div>
            </div>
          ))}
        </nav>

        <div className="shrink-0 border-t border-line p-4">
          <div className="mb-3 flex items-center gap-3">
            <Avatar user={currentUser} size={38} />
            <div className="min-w-0 flex-1">
              <p className="truncate text-sm font-extrabold text-ink">{currentUser.name}</p>
              <p className="truncate text-[11px] font-semibold text-muted">{currentUser.email}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Link
              href="/login"
              onClick={() => logout()}
              className="flex-1 rounded-full border border-line px-3 py-2 text-center text-[11px] font-bold text-ink-soft transition hover:border-ink hover:text-ink"
            >
              Switch account
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              aria-label="Log out"
              className="inline-flex size-9 items-center justify-center rounded-full border border-line text-ink-soft transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <LogOut className="size-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Main column */}
      <div className="lg:pl-[272px]">
        <header className="sticky top-0 z-30 border-b border-line/70 bg-white/90">
          <div className="flex h-[72px] items-center gap-3 px-4 sm:px-6 lg:px-8">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation"
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-full border border-line bg-white text-ink lg:hidden"
            >
              <Menu className="size-5" />
            </button>

            <span className={cn("hidden shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.1em] lg:inline-flex", meta.chipClass)}>
              <WorkspaceIcon className="size-3.5" /> {meta.label}
            </span>

            <form onSubmit={handleSearch} className="relative hidden min-w-0 flex-1 sm:block sm:max-w-md">
              <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={
                  workspace === "learn"
                    ? "Search the course catalog…"
                    : workspace === "studio"
                      ? "Search your courses…"
                      : "Search courses, people, institutions…"
                }
                aria-label="Search"
                className="h-11 w-full rounded-full border border-line bg-white pl-10 pr-4 text-sm font-semibold text-ink shadow-[0_1px_0_rgba(20,20,43,0.02)] placeholder:font-medium placeholder:text-[#9c9cb2] focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
              />
            </form>

            <div className="ml-auto flex items-center gap-2">
              {/* Notifications */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setBellOpen((v) => !v);
                    setUserOpen(false);
                  }}
                  aria-label="Notifications"
                  aria-haspopup="menu"
                  aria-expanded={bellOpen}
                  className="relative inline-flex size-11 items-center justify-center rounded-full border border-line bg-white text-ink-soft transition hover:border-ink hover:text-ink"
                >
                  <Bell className="size-[18px]" />
                  {unread > 0 && (
                    <span className="absolute right-2.5 top-2.5 inline-flex size-2.5 rounded-full border-2 border-white bg-coral" />
                  )}
                </button>

                {bellOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close notifications"
                      className="fixed inset-0 z-10 cursor-default"
                      onClick={() => setBellOpen(false)}
                    />
                    <div className="dropdown-panel origin-top-right absolute right-0 top-[calc(100%+12px)] z-20 w-[min(370px,calc(100vw-2rem))] rounded-[26px] border border-line bg-white p-2.5 shadow-[0_26px_64px_-26px_rgba(20,20,43,0.42)]">
                      <div className="flex items-center justify-between px-3 py-2">
                        <div>
                          <p className="text-sm font-extrabold text-ink">Notifications</p>
                          <p className="text-[11px] font-semibold text-muted">
                            {unread > 0 ? `${unread} unread` : "You're all caught up"}
                          </p>
                        </div>
                        {unread > 0 && (
                          <button
                            type="button"
                            onClick={markAllNotificationsRead}
                            className="inline-flex items-center gap-1.5 rounded-full bg-canvas px-3 py-1.5 text-[11px] font-bold text-ink-soft transition hover:bg-primary-soft hover:text-primary-deep"
                          >
                            <CheckCheck className="size-3.5" /> Mark all read
                          </button>
                        )}
                      </div>
                      <div data-lenis-prevent className="scroll-slim max-h-[360px] space-y-1 overflow-y-auto">
                        {notifications.length === 0 ? (
                          <p className="px-3 py-6 text-center text-sm text-muted">No notifications yet.</p>
                        ) : (
                          notifications.slice(0, 8).map((n) => (
                            <div
                              key={n.id}
                              className={cn(
                                "flex gap-3 rounded-2xl px-3 py-3",
                                n.read ? "bg-white" : "bg-canvas",
                              )}
                            >
                              <span
                                className={cn(
                                  "mt-0.5 inline-flex size-8 shrink-0 items-center justify-center rounded-xl",
                                  n.read ? "bg-canvas text-muted" : "bg-primary-soft text-primary-deep",
                                )}
                              >
                                {notificationIcon(n.kind)}
                              </span>
                              <div className="min-w-0">
                                <p className="text-[13px] font-extrabold leading-snug text-ink">{n.title}</p>
                                <p className="mt-0.5 text-xs leading-relaxed text-ink-soft">{n.body}</p>
                                <p className="mt-1 text-[11px] font-semibold text-muted">{timeAgo(n.date)}</p>
                              </div>
                              {!n.read && <span className="mt-1.5 size-2 shrink-0 rounded-full bg-coral" />}
                            </div>
                          ))
                        )}
                      </div>
                    </div>
                  </>
                )}
              </div>

              {/* User menu */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => {
                    setUserOpen((v) => !v);
                    setBellOpen(false);
                  }}
                  aria-haspopup="menu"
                  aria-expanded={userOpen}
                  className="inline-flex items-center gap-2 rounded-full border border-line bg-white py-1.5 pl-1.5 pr-2.5 text-left transition hover:border-line-strong sm:pr-3"
                >
                  <Avatar user={currentUser} size={34} />
                  <span className="hidden min-w-0 sm:block">
                    <span className="block max-w-[130px] truncate text-xs font-extrabold leading-tight text-ink">
                      {currentUser.name}
                    </span>
                    <span className="block text-[10px] font-semibold text-muted">{roleLabel(currentUser.role)}</span>
                  </span>
                  <ChevronDown className="hidden size-3.5 text-muted sm:block" />
                </button>

                {userOpen && (
                  <>
                    <button
                      type="button"
                      aria-label="Close account menu"
                      className="fixed inset-0 z-10 cursor-default"
                      onClick={() => setUserOpen(false)}
                    />
                    <div className="dropdown-panel origin-top-right absolute right-0 top-[calc(100%+12px)] z-20 w-64 rounded-[24px] border border-line bg-white p-2.5 shadow-[0_26px_64px_-26px_rgba(20,20,43,0.42)]">
                      <div className="flex items-center gap-3 rounded-2xl bg-canvas p-3">
                        <Avatar user={currentUser} size={40} />
                        <div className="min-w-0">
                          <p className="truncate text-sm font-extrabold text-ink">{currentUser.name}</p>
                          <p className="truncate text-[11px] font-semibold text-muted">{currentUser.email}</p>
                        </div>
                      </div>
                      <div className="mt-2 space-y-0.5">
                        <Link
                          href={settingsHref}
                          onClick={() => setUserOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink-soft transition hover:bg-canvas hover:text-ink"
                        >
                          <Settings className="size-4" /> Account settings
                        </Link>
                        <Link
                          href="/login"
                          onClick={() => logout()}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink-soft transition hover:bg-canvas hover:text-ink"
                        >
                          <UsersRound className="size-4" /> Switch demo account
                        </Link>
                        <Link
                          href="/"
                          onClick={() => setUserOpen(false)}
                          className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-ink-soft transition hover:bg-canvas hover:text-ink"
                        >
                          <Building2 className="size-4" /> Back to website
                        </Link>
                        <button
                          type="button"
                          onClick={handleLogout}
                          className="flex w-full items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-bold text-rose-600 transition hover:bg-rose-50"
                        >
                          <LogOut className="size-4" /> Log out
                        </button>
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          </div>
        </header>

        <main className="mx-auto w-full max-w-[1420px] px-4 pb-16 pt-6 sm:px-6 lg:px-8 lg:pt-7">
          {children}
        </main>
      </div>
    </div>
  );
}

export function DashboardTopline({
  title,
  subtitle,
  actions,
}: {
  title: string;
  subtitle?: string;
  actions?: React.ReactNode;
}) {
  return (
    <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
      <div>
        <h1 className="font-display text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">{title}</h1>
        {subtitle && <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{subtitle}</p>}
      </div>
      {actions && <div className="flex shrink-0 flex-wrap items-center gap-2">{actions}</div>}
    </div>
  );
}
