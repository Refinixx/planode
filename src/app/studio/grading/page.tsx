"use client";

import { AppShell } from "@/components/app/AppShell";
import { GradingView } from "@/components/app/GradingView";

export default function StudioGradingPage() {
  return (
    <AppShell workspace="studio">
      <GradingView scope="studio" />
    </AppShell>
  );
}
