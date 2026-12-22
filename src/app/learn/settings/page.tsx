"use client";

import { AppShell } from "@/components/app/AppShell";
import { SettingsView } from "@/components/app/SettingsView";

export default function LearnSettingsPage() {
  return (
    <AppShell workspace="learn">
      <SettingsView variant="learn" />
    </AppShell>
  );
}
