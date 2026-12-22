"use client";

import { AppShell } from "@/components/app/AppShell";
import { SettingsView } from "@/components/app/SettingsView";

export default function StudioSettingsPage() {
  return (
    <AppShell workspace="studio">
      <SettingsView variant="studio" />
    </AppShell>
  );
}
