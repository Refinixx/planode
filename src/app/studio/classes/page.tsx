"use client";

import { AppShell } from "@/components/app/AppShell";
import { LiveSessionsView } from "@/components/app/LiveSessionsView";

export default function StudioClassesPage() {
  return (
    <AppShell workspace="studio">
      <LiveSessionsView scope="studio" />
    </AppShell>
  );
}
