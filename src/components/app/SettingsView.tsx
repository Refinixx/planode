"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  Bell,
  Camera,
  CheckCircle2,
  LogOut,
  Mail,
  MapPin,
  RefreshCw,
  Save,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import { Avatar, FieldLabel, Modal, Pill, inputClass } from "@/components/ui";
import { useDemo } from "@/lib/store";
import { roleLabel } from "@/lib/roles";
import { cn } from "@/lib/utils";
import type { Role } from "@/lib/types";

function Toggle({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (v: boolean) => void;
  label: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={() => onChange(!checked)}
      className={cn(
        "relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition",
        checked ? "bg-primary" : "bg-line-strong",
      )}
    >
      <span
        className={cn(
          "inline-block size-[18px] rounded-full bg-white shadow-sm transition",
          checked ? "translate-x-[22px]" : "translate-x-[3px]",
        )}
      />
    </button>
  );
}

const PREF_ITEMS = [
  { key: "live", label: "Live class reminders", hint: "A nudge 24 hours and 1 hour before each session" },
  { key: "assignments", label: "Assignment deadlines", hint: "Reminders before due dates and when grades are released" },
  { key: "community", label: "Community replies", hint: "When someone replies to your post or mentions you" },
  { key: "product", label: "New courses & picks", hint: "Occasional course recommendations based on what you learn" },
] as const;

export function SettingsView({
  variant,
  extra,
}: {
  variant: "learn" | "studio" | "admin";
  extra?: React.ReactNode;
}) {
  const { currentUser, updateProfile, resetDemo, logout, toast } = useDemo();
  const router = useRouter();
  const [name, setName] = useState("");
  const [headline, setHeadline] = useState("");
  const [location, setLocation] = useState("");
  const [bio, setBio] = useState("");
  const [prefs, setPrefs] = useState({ live: true, assignments: true, community: true, product: false });
  const [resetOpen, setResetOpen] = useState(false);

  useEffect(() => {
    if (!currentUser) return;
    setName(currentUser.name);
    setHeadline(currentUser.headline);
    setLocation(currentUser.location);
    setBio(currentUser.bio);
  }, [currentUser?.id]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!currentUser) return null;

  const title = variant === "learn" ? "Account settings" : variant === "studio" ? "Studio settings" : "Platform settings";
  const copy =
    variant === "learn"
      ? "Keep your learner profile fresh and choose how Planode stays in touch."
      : variant === "studio"
        ? "Manage how you appear to learners and how teaching updates reach you."
        : "Your administrator profile, notifications and workspace controls.";

  const saveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (name.trim().length < 2) {
      toast("Please enter your full name.", "error");
      return;
    }
    updateProfile({
      name: name.trim(),
      headline: headline.trim() || currentUser.headline,
      location: location.trim() || currentUser.location,
      bio: bio.trim(),
    });
    toast("Profile updated.", "success");
  };

  const handleReset = () => {
    setResetOpen(false);
    resetDemo();
    router.push("/");
  };

  return (
    <div>
      <div className="mb-6">
        <p className="text-xs font-extrabold uppercase tracking-[0.16em] text-primary">{variant === "admin" ? "System" : "Account"}</p>
        <h1 className="font-display mt-1.5 text-3xl font-extrabold leading-tight text-ink sm:text-[36px]">{title}</h1>
        <p className="mt-1.5 max-w-2xl text-sm leading-relaxed text-muted">{copy}</p>
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[minmax(0,1fr)_320px]">
        <div className="min-w-0 space-y-6">
          {/* Profile */}
          <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-primary-soft text-primary-deep"><UserRound className="size-4" /></span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-ink">Profile</h2>
                <p className="text-xs font-semibold text-muted">This is how you appear across Planode.</p>
              </div>
            </div>

            <form onSubmit={saveProfile} className="mt-6">
              <div className="flex flex-col gap-5 sm:flex-row sm:items-center">
                <div className="relative w-fit">
                  <Avatar user={currentUser} size={84} />
                  <button
                    type="button"
                    onClick={() => toast("Photo uploads are disabled in this demo.", "info")}
                    aria-label="Change profile photo"
                    className="absolute -bottom-1 -right-1 inline-flex size-8 items-center justify-center rounded-full border-2 border-white bg-ink text-white transition hover:bg-primary"
                  >
                    <Camera className="size-3.5" />
                  </button>
                </div>
                <div className="min-w-0">
                  <p className="font-display text-xl font-extrabold text-ink">{currentUser.name}</p>
                  <p className="mt-0.5 text-sm font-semibold text-muted">{currentUser.email}</p>
                  <div className="mt-2 flex flex-wrap gap-2">
                    <Pill tone="primary">{roleLabel(currentUser.role as Role)}</Pill>
                    <Pill tone="neutral">Demo account</Pill>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <FieldLabel htmlFor="settings-name">Full name</FieldLabel>
                  <div className="relative">
                    <UserRound className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                    <input id="settings-name" value={name} onChange={(e) => setName(e.target.value)} className={cn(inputClass, "pl-11")} />
                  </div>
                </div>
                <div>
                  <FieldLabel htmlFor="settings-email" hint="Demo · read-only">Email address</FieldLabel>
                  <div className="relative">
                    <Mail className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                    <input id="settings-email" value={currentUser.email} readOnly className={cn(inputClass, "cursor-not-allowed bg-canvas/60 pl-11 text-muted")} />
                  </div>
                </div>
                <div>
                  <FieldLabel htmlFor="settings-headline">Headline</FieldLabel>
                  <input id="settings-headline" value={headline} onChange={(e) => setHeadline(e.target.value)} className={inputClass} placeholder="e.g. Product designer in the making" />
                </div>
                <div>
                  <FieldLabel htmlFor="settings-location">Location</FieldLabel>
                  <div className="relative">
                    <MapPin className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
                    <input id="settings-location" value={location} onChange={(e) => setLocation(e.target.value)} className={cn(inputClass, "pl-11")} placeholder="City, country" />
                  </div>
                </div>
                <div className="sm:col-span-2">
                  <FieldLabel htmlFor="settings-bio" hint={`${bio.length}/240`}>Short bio</FieldLabel>
                  <textarea
                    id="settings-bio"
                    value={bio}
                    onChange={(e) => setBio(e.target.value.slice(0, 240))}
                    rows={3}
                    className="w-full resize-none rounded-2xl border border-line bg-white px-4 py-3 text-sm font-medium leading-relaxed text-ink placeholder:text-muted focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10"
                    placeholder="A sentence or two about what you're learning or teaching."
                  />
                </div>
              </div>

              <div className="mt-5 flex justify-end">
                <button type="submit" className="inline-flex items-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep">
                  <Save className="size-4" /> Save profile
                </button>
              </div>
            </form>
          </section>

          {extra}

          {/* Notifications */}
          <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-[#FFF3D6] text-[#8A5A00]"><Bell className="size-4" /></span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-ink">Notifications</h2>
                <p className="text-xs font-semibold text-muted">Choose what lands in your inbox. In-app notifications stay on.</p>
              </div>
            </div>
            <div className="mt-5 divide-y divide-line">
              {PREF_ITEMS.map((item) => (
                <div key={item.key} className="flex items-center justify-between gap-4 py-4">
                  <div>
                    <p className="text-sm font-extrabold text-ink">{item.label}</p>
                    <p className="mt-0.5 text-xs font-semibold text-muted">{item.hint}</p>
                  </div>
                  <Toggle
                    checked={prefs[item.key]}
                    onChange={(v) => setPrefs((prev) => ({ ...prev, [item.key]: v }))}
                    label={item.label}
                  />
                </div>
              ))}
            </div>
            <div className="mt-4 flex justify-end">
              <button
                type="button"
                onClick={() => toast("Notification preferences saved.", "success")}
                className="inline-flex items-center gap-2 rounded-full border border-line bg-white px-5 py-3 text-sm font-bold text-ink transition hover:border-ink"
              >
                <Save className="size-4" /> Save preferences
              </button>
            </div>
          </section>

          {/* Security */}
          <section className="rounded-[28px] border border-line bg-white p-6 shadow-card sm:p-7">
            <div className="flex items-center gap-2.5">
              <span className="inline-flex size-9 items-center justify-center rounded-xl bg-mint-soft text-[#087A5B]"><ShieldCheck className="size-4" /></span>
              <div>
                <h2 className="font-display text-xl font-extrabold text-ink">Security</h2>
                <p className="text-xs font-semibold text-muted">Login and account protection.</p>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div className="rounded-2xl bg-canvas p-4">
                <p className="text-sm font-extrabold text-ink">Password</p>
                <p className="mt-1 text-xs font-semibold text-muted">Last changed when this demo account was created.</p>
                <button
                  type="button"
                  onClick={() => toast("Password reset links are not sent in the demo.", "info")}
                  className="mt-3 text-xs font-extrabold text-primary transition hover:text-primary-deep"
                >
                  Send password reset link →
                </button>
              </div>
              <div className="rounded-2xl bg-canvas p-4">
                <p className="text-sm font-extrabold text-ink">Two-step verification</p>
                <p className="mt-1 text-xs font-semibold text-muted">Extra protection for your account. Available with real auth in production.</p>
                <span className="mt-3 inline-flex items-center gap-1.5 rounded-full bg-white px-3 py-1.5 text-[11px] font-bold text-[#087A5B] ring-1 ring-line">
                  <CheckCircle2 className="size-3.5" /> Recommended
                </span>
              </div>
            </div>
          </section>
        </div>

        {/* Side rail */}
        <aside className="space-y-5 xl:sticky xl:top-24">
          <div className="rounded-[28px] bg-ink p-5 text-white">
            <div className="dot-grid-light pointer-events-none absolute inset-0 rounded-[28px] opacity-20" />
            <div className="relative">
              <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-white/45">Signed in as</p>
              <div className="mt-3 flex items-center gap-3">
                <Avatar user={currentUser} size={46} />
                <div className="min-w-0">
                  <p className="truncate text-sm font-extrabold">{currentUser.name}</p>
                  <p className="truncate text-[11px] font-semibold text-white/55">{currentUser.email}</p>
                </div>
              </div>
              <div className="mt-4 flex flex-wrap gap-2">
                <Pill tone="outline" className="border-white/15 bg-white/10 text-white">{roleLabel(currentUser.role as Role)}</Pill>
                <Pill tone="outline" className="border-white/15 bg-white/10 text-white">{variant === "learn" ? "Learner workspace" : variant === "studio" ? "Tutor studio" : "Admin workspace"}</Pill>
              </div>
              <div className="mt-5 grid gap-2">
                <Link href="/login" onClick={() => logout()} className="inline-flex items-center justify-center gap-2 rounded-full bg-white px-4 py-2.5 text-xs font-bold text-ink transition hover:bg-primary hover:text-white">
                  Switch demo account
                </Link>
                <button
                  type="button"
                  onClick={() => {
                    logout();
                    router.push("/");
                  }}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/20 bg-white/5 px-4 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  <LogOut className="size-3.5" /> Log out
                </button>
              </div>
            </div>
          </div>

          <div className="rounded-[28px] border border-line bg-white p-5 shadow-card">
            <div className="flex items-center justify-between">
              <h3 className="font-display text-lg font-extrabold text-ink">Demo data</h3>
              <RefreshCw className="size-4 text-muted" />
            </div>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              Everything in this demo is saved in your browser. You can reset courses, grades, enrollments and payouts back to their original state at any time.
            </p>
            <button
              type="button"
              onClick={() => setResetOpen(true)}
              className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border border-line px-4 py-2.5 text-xs font-bold text-ink-soft transition hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
            >
              <RefreshCw className="size-3.5" /> Reset demo data
            </button>
          </div>

          <div className="rounded-[28px] bg-[#FFE9DA] p-5">
            <p className="text-[10px] font-extrabold uppercase tracking-[0.14em] text-[#B23A17]">A note on privacy</p>
            <p className="mt-2 text-xs leading-relaxed text-ink-soft">
              Production will connect to Supabase Auth and Postgres with row-level security. This prototype never sends your data anywhere.
            </p>
          </div>
        </aside>
      </div>

      <Modal
        open={resetOpen}
        onClose={() => setResetOpen(false)}
        title="Reset all demo data?"
        description="This clears your enrollments, progress, submissions, new courses and settings in this browser and restores the original demo content."
        size="sm"
      >
        <div className="flex flex-col-reverse gap-2.5 sm:flex-row sm:justify-end">
          <button type="button" onClick={() => setResetOpen(false)} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            Keep my changes
          </button>
          <button type="button" onClick={handleReset} className="inline-flex items-center justify-center rounded-full bg-rose-600 px-5 py-3 text-sm font-bold text-white transition hover:bg-rose-700">
            Reset everything
          </button>
        </div>
      </Modal>
    </div>
  );
}
