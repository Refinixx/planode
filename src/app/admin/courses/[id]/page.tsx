"use client";

import { useParams } from "next/navigation";
import { AppShell } from "@/components/app/AppShell";
import { CourseEditor } from "@/components/admin/CourseEditor";

export default function AdminCourseEditorPage() {
  const params = useParams();
  const id = String(params?.id ?? "");
  return (
    <AppShell workspace="admin">
      <CourseEditor courseId={id} workspace="admin" />
    </AppShell>
  );
}
