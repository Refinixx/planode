"use client";

import { AppShell } from "@/components/app/AppShell";
import { CommunityOrbitHero } from "@/components/community/CommunityOrbitHero";
import { CommunityPanel } from "@/components/community/CommunityPanel";

export default function LearnCommunityPage() {
  return (
    <AppShell workspace="learn">
      <CommunityOrbitHero compact />

      <section className="mt-8">
        <div className="mx-auto mb-6 max-w-2xl text-center">
          <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-primary">
            Built for belonging
          </p>
          <h2 className="font-display mt-2.5 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-ink sm:text-[38px]">
            Dedicated space for conversations.
          </h2>
          <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-muted">
            Ask questions, share work in progress and get thoughtful feedback from peers and
            mentors — all in one calm, focused feed.
          </p>
        </div>
        <CommunityPanel />
      </section>
    </AppShell>
  );
}
