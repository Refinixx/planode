import { CommunityOrbitHero } from "@/components/community/CommunityOrbitHero";
import { CommunityPanel } from "@/components/community/CommunityPanel";
import { PublicShell } from "@/components/site/PublicShell";
import { Reveal } from "@/components/ui/Reveal";

export default function CommunityPage() {
  return (
    <PublicShell>
      <CommunityOrbitHero />

      <section className="bg-white pb-16 pt-3 sm:pb-20">
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8">
          <Reveal>
          <div className="mx-auto max-w-2xl text-center">
            <p className="text-[11px] font-extrabold uppercase tracking-[0.18em] text-[#B0447A]">
              Built for belonging
            </p>
            <h2 className="font-display mt-3 text-balance text-3xl font-extrabold leading-[1.05] tracking-[-0.03em] text-[#0D1117] sm:text-[40px]">
              Dedicated space for conversations.
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-relaxed text-[#57606A] sm:text-base">
              Ask questions, share work in progress and get thoughtful feedback from peers and
              mentors — all in one calm, focused feed.
            </p>
          </div>
          </Reveal>

          <Reveal delay={100} className="mt-9">
            <CommunityPanel />
          </Reveal>
        </div>
      </section>
    </PublicShell>
  );
}
