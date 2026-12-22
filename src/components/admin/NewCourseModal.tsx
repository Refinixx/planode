"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, BookOpen, Sparkles } from "lucide-react";
import { FieldLabel, Modal, inputClass } from "@/components/ui";
import { Select } from "@/components/ui/Select";
import { useDemo } from "@/lib/store";
import { CATEGORY_META } from "@/lib/seed";
import type { DeliveryMode } from "@/lib/types";
import { cn } from "@/lib/utils";

export function NewCourseModal({
  open,
  onClose,
  workspace,
}: {
  open: boolean;
  onClose: () => void;
  workspace: "admin" | "studio";
}) {
  const router = useRouter();
  const { state, currentUser, createDraftCourse, toast } = useDemo();
  const tutors = state.users.filter((u) => u.role === "tutor");
  const [title, setTitle] = useState("");
  const [institutionId, setInstitutionId] = useState("");
  const [tutorId, setTutorId] = useState("");
  const [category, setCategory] = useState("Design");
  const [mode, setMode] = useState<DeliveryMode>("self-paced");
  const [price, setPrice] = useState("49");

  useEffect(() => {
    if (!open || !currentUser) return;
    setTitle("");
    setCategory("Design");
    setMode("self-paced");
    setPrice("49");
    const defaultTutor =
      currentUser.role === "tutor" ? currentUser.id : (tutors[0]?.id ?? "");
    setTutorId(defaultTutor);
    const tutor = state.users.find((u) => u.id === defaultTutor);
    setInstitutionId(
      currentUser.role === "tutor" && currentUser.institutionId
        ? currentUser.institutionId
        : (tutor?.institutionId ?? state.institutions[0]?.id ?? ""),
    );
  }, [open]); // eslint-disable-line react-hooks/exhaustive-deps

  if (!currentUser) return null;

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (currentUser.role === "tutor" && !currentUser.institutionId) {
      toast("Your tutor account needs an institution assignment first. Ask an admin to grant tutor access.", "error");
      return;
    }
    if (title.trim().length < 3) {
      toast("Give your course a title with at least 3 characters.", "error");
      return;
    }
    if (!institutionId || !tutorId) {
      toast("Choose an institution and a tutor for this course.", "error");
      return;
    }
    const course = createDraftCourse({
      title: title.trim(),
      institutionId,
      tutorId,
      category,
      mode,
      price: Math.max(0, Number(price) || 0),
    });
    toast("Draft course created. Shape the details next.", "success");
    onClose();
    router.push(`/${workspace}/courses/${course.id}`);
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create a new course"
      description="Start with the basics. You can refine modules, pricing, schedule and certificate details in the course editor."
      size="lg"
    >
      <form onSubmit={submit} className="space-y-4">
        <div>
          <FieldLabel htmlFor="new-course-title">Course title</FieldLabel>
          <div className="relative">
            <BookOpen className="pointer-events-none absolute left-4 top-1/2 size-4 -translate-y-1/2 text-muted" />
            <input
              id="new-course-title"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. Brand Strategy for Early-Stage Startups"
              className={cn(inputClass, "pl-11")}
              autoFocus
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <FieldLabel htmlFor="new-course-institution">Offering institution</FieldLabel>
            <Select
              id="new-course-institution"
              value={institutionId}
              onChange={setInstitutionId}
              ariaLabel="Institution"
              disabled={currentUser.role === "tutor"}
              options={state.institutions.map((inst) => ({ value: inst.id, label: inst.name }))}
            />
            {currentUser.role === "tutor" && (
              <p className="mt-1.5 text-[11px] font-semibold text-muted">
                {currentUser.institutionId
                  ? "You have tutor access under this institution — your course, modules and lessons are published under its name."
                  : "No institution assigned yet. Ask an admin to grant your tutor access under an institution."}
              </p>
            )}
          </div>
          <div>
            <FieldLabel htmlFor="new-course-tutor">Instructor</FieldLabel>
            <Select
              id="new-course-tutor"
              value={tutorId}
              onChange={setTutorId}
              ariaLabel="Instructor"
              disabled={currentUser.role === "tutor"}
              placeholder="No instructors available"
              options={tutors.map((t) => ({ value: t.id, label: t.name }))}
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div>
            <FieldLabel htmlFor="new-course-category">Subject</FieldLabel>
            <Select
              id="new-course-category"
              value={category}
              onChange={setCategory}
              ariaLabel="Subject"
              options={Object.keys(CATEGORY_META)}
            />
          </div>
          <div>
            <FieldLabel htmlFor="new-course-mode">Format</FieldLabel>
            <Select
              id="new-course-mode"
              value={mode}
              onChange={(next) => setMode(next as DeliveryMode)}
              ariaLabel="Format"
              options={[
                { value: "self-paced", label: "Self-paced" },
                { value: "hybrid", label: "Hybrid" },
                { value: "live-cohort", label: "Live cohort" },
              ]}
            />
          </div>
          <div>
            <FieldLabel htmlFor="new-course-price">Price (USD)</FieldLabel>
            <div className="relative">
              <span className="pointer-events-none absolute left-4 top-1/2 -translate-y-1/2 text-sm font-extrabold text-muted">$</span>
              <input
                id="new-course-price"
                type="number"
                min={0}
                value={price}
                onChange={(e) => setPrice(e.target.value)}
                className={cn(inputClass, "pl-8")}
              />
            </div>
          </div>
        </div>

        <div className="flex items-start gap-2.5 rounded-2xl bg-canvas px-4 py-3 text-xs font-semibold leading-relaxed text-ink-soft">
          <Sparkles className="mt-0.5 size-4 shrink-0 text-primary" />
          The course starts as a private draft with a starter “Getting started” module. Add lessons, upload recordings, set timeframes and publish when it&apos;s ready.
        </div>

        <div className="flex flex-col-reverse gap-2.5 pt-1 sm:flex-row sm:justify-end">
          <button type="button" onClick={onClose} className="inline-flex items-center justify-center rounded-full border border-line px-5 py-3 text-sm font-bold text-ink transition hover:border-ink">
            Cancel
          </button>
          <button type="submit" className="group inline-flex items-center justify-center gap-2 rounded-full bg-primary px-5 py-3 text-sm font-bold text-white transition hover:bg-primary-deep">
            Create draft & open editor <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
          </button>
        </div>
      </form>
    </Modal>
  );
}
