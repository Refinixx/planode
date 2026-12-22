"use client";

import { useParams } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { CourseEditor } from "@/components/admin/CourseEditor";

export default function StudioCourseEditorPage() {
  const params = useParams();
  const id = String(params?.id ?? "");
  return (
    <AppShell workspace="studio">
      <CourseEditor courseId={id} workspace="studio" />
    </AppShell>
  );
}
