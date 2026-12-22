"use client";

import { AppShell } from "@/components/app/AppShell";
import { GradingView } from "@/components/app/GradingView";

export default function AdminAssignmentsPage() {
  return (
    <AppShell workspace="admin">
      <GradingView scope="admin" />
    </AppShell>
  );
}
