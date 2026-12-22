"use client";

import { AppShell } from "@/components/app/AppShell";
import { LiveSessionsView } from "@/components/app/LiveSessionsView";

export default function AdminLivePage() {
  return (
    <AppShell workspace="admin">
      <LiveSessionsView scope="admin" />
    </AppShell>
  );
}
