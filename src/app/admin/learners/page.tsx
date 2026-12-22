"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import {
  Award,
  BookOpen,
  Building2,
  CheckCircle2,
  CreditCard,
  GraduationCap,
  Mail,
  MapPin,
  Plus,
  Search,
  ShieldCheck,
  Star,
  UserPlus,
  Users,
  X,
} from "lucide-react";
import { AppShell } from "@/components/app/AppShell";
import { Avatar, EmptyState, FieldLabel, Modal, Pill, Progress, inputClass } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { useDemo } from "@/lib/store";
import type { Role, User } from "@/lib/types";
import {
  activeSubscription,
  certificatesForUser,
  cn,
  compact,
  courseLessons,
  enrollmentProgress,
  getCourse,
  getInstitution,
  money,
  planForSubscription,
} from "@/lib/utils";

type RoleFilter = "student" | "tutor" | "admin" | "all";

export default function AdminLearnersPage() {
  const { state, addUser, toast } = useDemo();
  const [roleFilter, setRoleFilter] = useState<RoleFilter>("student");
  const [query, setQuery] = useState("");
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [addOpen, setAddOpen] = useState(false);
  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newRole, setNewRole] = useState<Role>("tutor");
  const [newInstitution, setNewInstitution] = useState(state.institutions[0]?.id ?? "");
  const [newHeadline, setNewHeadline] = useState("");

  useEffect(() => {
    const role = new URLSearchParams(window.location.search).get("role");
    if (role === "tutor" || role === "student" || role === "admin" || role === "all") {
      setRoleFilter(role);
    }
  }, []);

  const openAddPerson = (role: Role = "tutor") => {
    setNewName("");
    setNewEmail("");
    setNewRole(role);
    setNewInstitution(state.institutions[0]?.id ?? "");
    setNewHeadline("");
    setAddOpen(true);
  };

  const submitPerson = (e: React.FormEvent) => {
    e.preventDefault();
    if (newName.trim().length < 2) {
      toast("Enter the person's full name.", "error");
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(newEmail.trim())) {
      toast("Enter a valid email address.", "error");
      return;
    }
    if (newRole === "tutor" && !newInstitution) {
      toast("Choose the institution this tutor will teach under.", "error");
      return;
    }
    addUser({
      name: newName,
      email: newEmail,
      role: newRole,
      institutionId: newRole === "tutor" ? newInstitution : undefined,
      headline: newHeadline,
    });
    setRoleFilter(newRole);
    toast(
      newRole === "tutor"
        ? `${newName.trim()} now has tutor access under ${state.institutions.find((i) => i.id === newInstitution)?.name ?? "their institution"}.`
        : `${newName.trim()} added as ${newRole === "admin" ? "an administrator" : "a learner"}.`,
      "success",
    );
    setAddOpen(false);
  };

  const allUsers = state.users;
  const counts: Record<Role, number> = {
    student: allUsers.filter((u) => u.role === "student").length,
    tutor: allUsers.filter((u) => u.role === "tutor").length,
    admin: allUsers.filter((u) => u.role === "admin").length,
  };

  const filtered = allUsers
    .filter((u) => (roleFilter === "all" ? true : u.role === roleFilter))
    .filter((u) => {
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return `${u.name} ${u.email} ${u.headline} ${u.location}`.toLowerCase().includes(q);
    });

  const studentCount = counts.student;
  const activeSubs = state.subscriptions.filter((s) => s.status === "active").length;
  const certificates = state.certificates.length;
  const selected = allUsers.find((u) => u.id === selectedId) ?? null;

  const TABS: { key: RoleFilter; label: string; count: number }[] = [
    { key: "student", label: "Learners", count: counts.student },
    { key: "tutor", label: "Tutors", count: counts.tutor },
    { key: "admin", label: "Admins", count: counts.admin },
    { key: "all", label: "Everyone", count: allUsers.length },
  ];

  return (
    <AppShell workspace="admin">
      <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">People & access</p>
          <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">Learners & tutors</h1>
          <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">
            Everyone on the Planode campus — learners, tutors and administrators. Open a profile to manage
            roles, plans, courses and tutor access under an institution.
          </p>
        </div>
        <button
          type="button"
          onClick={() => openAddPerson("tutor")}
          className="inline-flex w-fit items-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
        >
          <UserPlus className="size-4" /> Add person
        </button>
      </div>

      <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {[
          { label: "Learners", value: studentCount, hint: "Registered student accounts", icon: Users, bg: "bg-primary-soft", fg: "text-primary-deep" },
          { label: "Active subscriptions", value: activeSubs, hint: "Paying members in the demo", icon: CreditCard, bg: "bg-mint-soft", fg: "text-[#087A5B]" },
          { label: "Tutors", value: counts.tutor, hint: "Across 4 partner institutions", icon: GraduationCap, bg: "bg-[#FFE9DA]", fg: "text-[#B23A17]" },
          { label: "Certificates issued", value: certificates, hint: "Verified credentials earned", icon: Award, bg: "bg-[#FFF3D6]", fg: "text-[#8A5A00]" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div key={s.label} className="rounded-[26px] border border-line bg-white p-5 shadow-card">
              <div className="flex items-center justify-between">
                <span className={`inline-flex size-11 items-center justify-center rounded-2xl ${s.bg} ${s.fg}`}><Icon className="size-5" /></span>
                <span className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">{s.label}</span>
              </div>
              <p className="font-display mt-4 text-3xl font-extrabold leading-none text-ink">{s.value}</p>
              <p className="mt-1.5 text-xs font-semibold text-muted">{s.hint}</p>
            </div>
          );
        })}
      </div>

      <div className="mb-5 flex flex-col gap-3 rounded-[26px] border border-line bg-white p-3 shadow-card lg:flex-row lg:items-center lg:justify-between">
        <div className="no-scrollbar flex gap-1.5 overflow-x-auto">
          {TABS.map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setRoleFilter(t.key)}
              className={cn(
                "inline-flex shrink-0 items-center gap-2 rounded-full px-4 py-2.5 text-sm font-bold transition",
                roleFilter === t.key ? "bg-ink text-white" : "text-ink-soft hover:bg-canvas hover:text-ink",
              )}
            >
              {t.label}
              <span className={cn("rounded-full px-1.5 py-0.5 text-[10px] font-extrabold", roleFilter === t.key ? "bg-white/15 text-white" : "bg-canvas text-muted")}>
                {t.count}
              </span>
            </button>
          ))}
        </div>
        <div className="relative sm:w-[280px]">
          <Search className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search people…"
            aria-label="Search people"
            className="w-full rounded-full border border-line bg-canvas/60 py-2.5 pl-10 pr-4 text-sm font-semibold text-ink placeholder:text-muted focus:border-primary focus:bg-white focus:outline-none"
          />
        </div>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Users className="size-5" />}
          title="No people match that search"
          text="Try another name, email or role tab."
          action={<button type="button" onClick={() => { setQuery(""); setRoleFilter("all"); }} className="rounded-full bg-ink px-5 py-3 text-sm font-bold text-white">Show everyone</button>}
        />
      ) : (
        <div className="overflow-hidden rounded-[28px] border border-line bg-white shadow-card">
          <div className="scroll-slim overflow-x-auto">
            <table className="w-full min-w-[860px] border-collapse text-left">
              <thead>
                <tr className="border-b border-line bg-canvas/40 text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">
                  <th className="px-5 py-4 font-extrabold sm:px-6">Person</th>
                  <th className="px-4 py-4 font-extrabold">Role</th>
                  <th className="px-4 py-4 font-extrabold">Plan</th>
                  <th className="px-4 py-4 font-extrabold">Courses</th>
                  <th className="px-4 py-4 font-extrabold">Certificates</th>
                  <th className="px-5 py-4 text-right font-extrabold sm:px-6">Profile</th>
                </tr>
              </thead>
              <tbody>
                {filtered.map((u) => {
                  const sub = activeSubscription(state, u.id);
                  const plan = planForSubscription(state, sub);
                  const enrolled = state.enrollments.filter((e) => e.userId === u.id).length;
                  const certs = certificatesForUser(state, u.id).length;
                  const owned = state.courses.filter((c) => c.tutorId === u.id).length;
                  return (
                    <tr key={u.id} className="border-b border-line/70 last:border-0">
                      <td className="px-5 py-4 sm:px-6">
                        <div className="flex items-center gap-3">
                          <Avatar user={u} size={40} />
                          <div className="min-w-0">
                            <p className="truncate text-sm font-extrabold text-ink">{u.name}</p>
                            <p className="truncate text-[11px] font-semibold text-muted">{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td className="px-4 py-4">
                        <Pill tone={u.role === "admin" ? "primary" : u.role === "tutor" ? "amber" : "neutral"}>
                          {u.role === "admin" ? "Admin" : u.role === "tutor" ? "Tutor" : "Learner"}
                        </Pill>
                      </td>
                      <td className="px-4 py-4">
                        {u.role === "student" ? (
                          plan && sub ? (
                            <div>
                              <p className="text-xs font-extrabold text-ink">{plan.name}</p>
                              <p className="mt-0.5 text-[10px] font-semibold text-muted">{sub.billing} · {sub.cancelAtPeriodEnd ? "ending" : "active"}</p>
                            </div>
                          ) : (
                            <span className="text-xs font-semibold text-muted">No active plan</span>
                          )
                        ) : (
                          <span className="text-xs font-semibold text-muted">{u.institutionId ? getInstitution(state, u.institutionId)?.name : "Planode HQ"}</span>
                        )}
                      </td>
                      <td className="px-4 py-4 text-xs font-bold text-ink-soft">
                        {u.role === "student" ? `${enrolled} enrolled` : u.role === "tutor" ? `${owned} teaching` : "—"}
                      </td>
                      <td className="px-4 py-4 text-xs font-bold text-ink-soft">{u.role === "student" ? certs : "—"}</td>
                      <td className="px-5 py-4 text-right sm:px-6">
                        <button
                          type="button"
                          onClick={() => setSelectedId(u.id)}
                          className="rounded-full border border-line bg-white px-4 py-2 text-xs font-bold text-ink-soft transition hover:border-ink hover:text-ink"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Profile modal */}
      <Modal open={Boolean(selected)} onClose={() => setSelectedId(null)} size="lg" title="Profile">
        {selected && <ProfileDetail user={selected} />}
      </Modal>

      {/* Add person modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Add a person"
        description="Create a learner, tutor or administrator account. Tutors are granted access under the institution you choose."
        size="lg"
      >
        <form onSubmit={submitPerson} className="space-y-4">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="add-person-name">Full name</FieldLabel>
              <input
                id="add-person-name"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="e.g. Ada Nwosu"
                className={inputClass}
                autoFocus
              />
            </div>
            <div>
              <FieldLabel htmlFor="add-person-email">Email address</FieldLabel>
              <input
                id="add-person-email"
                type="email"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                placeholder="ada@planode.demo"
                className={inputClass}
              />
            </div>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <FieldLabel htmlFor="add-person-role">Role</FieldLabel>
              <Select
                id="add-person-role"
                value={newRole}
                onChange={(next) => setNewRole(next as Role)}
                ariaLabel="Role"
                options={[
                  { value: "student", label: "Learner" },
                  { value: "tutor", label: "Tutor" },
                  { value: "admin", label: "Administrator" },
                ]}
              />
            </div>
            {newRole === "tutor" ? (
              <div>
                <FieldLabel htmlFor="add-person-institution">Teaching institution</FieldLabel>
                <Select
                  id="add-person-institution"
                  value={newInstitution}
                  onChange={setNewInstitution}
                  ariaLabel="Teaching institution"
                  options={state.institutions.map((inst) => ({ value: inst.id, label: inst.name }))}
                />
              </div>
            ) : (
              <div>
                <FieldLabel htmlFor="add-person-headline">Headline (optional)</FieldLabel>
                <input
                  id="add-person-headline"
                  value={newHeadline}
                  onChange={(e) => setNewHeadline(e.target.value)}
                  placeholder={newRole === "admin" ? "Platform operations" : "Learning something new"}
                  className={inputClass}
                />
              </div>
            )}
          </div>
          {newRole === "tutor" && (
            <div>
              <FieldLabel htmlFor="add-person-headline-2">Headline (optional)</FieldLabel>
              <input
                id="add-person-headline-2"
                value={newHeadline}
                onChange={(e) => setNewHeadline(e.target.value)}
                placeholder="e.g. Product design mentor & course creator"
                className={inputClass}
              />
              <p className="mt-2 flex items-start gap-2 rounded-2xl bg-mint-soft/60 px-3.5 py-3 text-[11px] font-semibold leading-relaxed text-ink-soft">
                <ShieldCheck className="mt-0.5 size-3.5 shrink-0 text-[#087A5B]" />
                Tutor access lets this person open the Tutor studio and create courses, modules and lessons
                under the selected institution. An admin can change their access at any time.
              </p>
            </div>
          )}
          <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setAddOpen(false)}
              className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep"
            >
              <Plus className="size-4" />
              {newRole === "tutor" ? "Grant tutor access" : "Create account"}
            </button>
          </div>
        </form>
      </Modal>
    </AppShell>
  );
}

function ProfileDetail({ user }: { user: User }) {
  const { state, updateUser, toast } = useDemo();
  const sub = activeSubscription(state, user.id);
  const plan = planForSubscription(state, sub);
  const enrollments = state.enrollments.filter((e) => e.userId === user.id);
  const certs = certificatesForUser(state, user.id);
  const courses = state.courses.filter((c) => c.tutorId === user.id);
  const inst = getInstitution(state, user.institutionId);
  const [roleDraft, setRoleDraft] = useState<Role>(user.role);
  const [instDraft, setInstDraft] = useState(user.institutionId ?? state.institutions[0]?.id ?? "");

  useEffect(() => {
    setRoleDraft(user.role);
    setInstDraft(user.institutionId ?? state.institutions[0]?.id ?? "");
  }, [user.id, user.role, user.institutionId, state.institutions]);

  const saveAccess = () => {
    if (roleDraft === "tutor" && !instDraft) {
      toast("Choose an institution for this tutor.", "error");
      return;
    }
    updateUser(user.id, {
      role: roleDraft,
      institutionId: roleDraft === "tutor" ? instDraft : undefined,
    });
    const instName = state.institutions.find((i) => i.id === instDraft)?.name;
    toast(
      roleDraft === "tutor"
        ? `${user.name} now has tutor access under ${instName ?? "the selected institution"}.`
        : `${user.name}'s role updated to ${roleDraft === "admin" ? "administrator" : "learner"}.`,
      "success",
    );
  };

  return (
    <div>
      <div className="flex flex-col gap-5 sm:flex-row sm:items-start">
        <Avatar user={user} size={84} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="font-display text-2xl font-extrabold text-ink">{user.name}</h2>
            <Pill tone={user.role === "admin" ? "primary" : user.role === "tutor" ? "amber" : "neutral"}>{user.role}</Pill>
          </div>
          <p className="mt-0.5 text-sm font-bold text-ink-soft">{user.headline}</p>
          <div className="mt-3 flex flex-wrap gap-x-5 gap-y-2 text-xs font-semibold text-muted">
            <span className="inline-flex items-center gap-1.5"><Mail className="size-3.5" /> {user.email}</span>
            <span className="inline-flex items-center gap-1.5"><MapPin className="size-3.5" /> {user.location}</span>
            {inst && <span className="inline-flex items-center gap-1.5"><GraduationCap className="size-3.5" /> {inst.name}</span>}
          </div>
          <p className="mt-3 text-sm leading-relaxed text-ink-soft">{user.bio}</p>
        </div>
      </div>

      {/* Role & institution access */}
      <div className="mt-6 rounded-[24px] border border-line bg-canvas/50 p-4">
        <p className="flex items-center gap-2 text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">
          <ShieldCheck className="size-3.5" /> Role & access control
        </p>
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
          <div>
            <FieldLabel htmlFor="access-role">Role</FieldLabel>
            <Select
              id="access-role"
              value={roleDraft}
              onChange={(next) => setRoleDraft(next as Role)}
              ariaLabel="Role"
              options={[
                { value: "student", label: "Learner" },
                { value: "tutor", label: "Tutor" },
                { value: "admin", label: "Administrator" },
              ]}
            />
          </div>
          {roleDraft === "tutor" ? (
            <div>
              <FieldLabel htmlFor="access-institution">Teaching institution</FieldLabel>
              <Select
                id="access-institution"
                value={instDraft}
                onChange={setInstDraft}
                ariaLabel="Teaching institution"
                options={state.institutions.map((item) => ({ value: item.id, label: item.name }))}
              />
            </div>
          ) : (
            <div className="hidden sm:block" />
          )}
          <button
            type="button"
            onClick={saveAccess}
            className="inline-flex items-center justify-center gap-2 rounded-full bg-ink px-5 py-3 text-sm font-bold text-white transition hover:bg-primary"
          >
            <CheckCircle2 className="size-4" /> Save access
          </button>
        </div>
        <p className="mt-2 text-[11px] font-medium leading-relaxed text-muted">
          Tutor access lets this person create courses, modules and lessons under their assigned
          institution, grade work and schedule live classes. Admins keep full platform control.
        </p>
      </div>

      {user.role === "student" && (
        <>
          <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-3">
            <div className="rounded-2xl bg-canvas p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Current plan</p>
              <p className="mt-1 font-display text-lg font-extrabold text-ink">{plan ? plan.name : "None"}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-muted">{sub ? `${sub.billing} · ${money(sub.billing === "annual" ? plan?.annualPrice ?? 0 : plan?.monthlyPrice ?? 0)}` : "No active subscription"}</p>
            </div>
            <div className="rounded-2xl bg-canvas p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Courses enrolled</p>
              <p className="mt-1 font-display text-lg font-extrabold text-ink">{enrollments.length}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-muted">Across partner institutions</p>
            </div>
            <div className="rounded-2xl bg-canvas p-4">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.12em] text-muted">Certificates earned</p>
              <p className="mt-1 font-display text-lg font-extrabold text-ink">{certs.length}</p>
              <p className="mt-0.5 text-[11px] font-semibold text-muted">Verified credentials</p>
            </div>
          </div>

          <div className="mt-6">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Learning progress</p>
            <div className="mt-3 space-y-3">
              {enrollments.length === 0 && <p className="rounded-2xl bg-canvas p-4 text-xs font-semibold text-muted">Not enrolled in any courses yet.</p>}
              {enrollments.map((e) => {
                const course = getCourse(state, e.courseId);
                if (!course) return null;
                const p = enrollmentProgress(e, course);
                return (
                  <div key={e.id} className="rounded-2xl border border-line p-3.5">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img src={course.cover} alt="" className="size-10 shrink-0 rounded-xl object-cover" />
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-xs font-extrabold text-ink">{course.title}</p>
                        <p className="mt-0.5 text-[11px] font-semibold text-muted">{p.completed} of {p.total} lessons · {e.source}</p>
                      </div>
                      <span className="text-xs font-extrabold text-primary">{p.percent}%</span>
                    </div>
                    <Progress value={p.percent} className="mt-3" />
                  </div>
                );
              })}
            </div>
          </div>

          {certs.length > 0 && (
            <div className="mt-6">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Certificates</p>
              <div className="mt-3 space-y-2">
                {certs.map((c) => (
                  <Link key={c.id} href={`/certificates/${c.code}`} className="flex items-center justify-between gap-3 rounded-2xl bg-mint-soft/60 px-4 py-3 transition hover:bg-mint-soft">
                    <div className="min-w-0">
                      <p className="truncate text-xs font-extrabold text-ink">{c.title}</p>
                      <p className="mt-0.5 text-[11px] font-semibold text-muted">{c.code} · issued {new Date(c.issuedAt).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", timeZone: "UTC" })}</p>
                    </div>
                    <Award className="size-4 shrink-0 text-[#087A5B]" />
                  </Link>
                ))}
              </div>
            </div>
          )}
        </>
      )}

      {user.role === "tutor" && (
        <div className="mt-6">
          <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-primary">Courses taught</p>
          <div className="mt-3 space-y-3">
            {courses.map((c) => (
              <Link key={c.id} href={`/admin/courses/${c.id}`} className="flex items-center gap-3 rounded-2xl border border-line p-3 transition hover:border-line-strong">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={c.cover} alt="" className="size-12 shrink-0 rounded-xl object-cover" />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-xs font-extrabold text-ink">{c.title}</p>
                  <p className="mt-0.5 text-[11px] font-semibold text-muted">{compact(c.students)} learners · ★ {c.rating.toFixed(1)} · {money(c.price)}</p>
                </div>
                <BookOpen className="size-4 shrink-0 text-primary" />
              </Link>
            ))}
            {courses.length === 0 && <p className="rounded-2xl bg-canvas p-4 text-xs font-semibold text-muted">No courses assigned yet.</p>}
          </div>
        </div>
      )}
    </div>
  );
}
