import Link from "next/link";
import {
  ArrowRight,
  BadgeCheck,
  CheckCircle2,
  ChevronRight,
  GraduationCap,
  Heart,
  Lightbulb,
  MessageCircle,
  Sparkles,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/utils";

function AvatarNode({
  src,
  name,
  size = 44,
  count,
  countIcon: CountIcon = MessageCircle,
  delay,
  className,
}: {
  src: string;
  name: string;
  size?: number;
  count?: string;
  countIcon?: LucideIcon;
  delay?: string;
  className?: string;
}) {
  return (
    <div
      className={cn("absolute z-[2] hidden flex-col items-center gap-1.5", className)}
      style={delay ? { animationDelay: delay } : undefined}
    >
      <span className="inline-flex rounded-full border-[3px] border-white bg-white shadow-[0_16px_30px_-14px_rgba(15,23,42,0.35)]">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={src} alt={name} className="rounded-full object-cover" style={{ width: size, height: size }} />
      </span>
      {count && (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#D8DEE6] bg-white px-2 py-0.5 text-[10px] font-bold text-[#57606A] shadow-sm">
          <CountIcon className="size-3" /> {count}
        </span>
      )}
    </div>
  );
}

function IconNode({
  icon: Icon,
  count,
  countIcon: CountIcon,
  tone = "neutral",
  delay,
  className,
}: {
  icon: LucideIcon;
  count?: string;
  countIcon?: LucideIcon;
  tone?: "neutral" | "amber" | "purple";
  delay?: string;
  className?: string;
}) {
  const tones = {
    neutral: "bg-white text-[#24292F]",
    amber: "bg-[#FFF3D6] text-[#A16207]",
    purple: "bg-[#F1ECFF] text-[#5B4BFF]",
  };
  return (
    <div
      className={cn("absolute z-[2] hidden flex-col items-center gap-1.5", className)}
      style={delay ? { animationDelay: delay } : undefined}
    >
      <span className={cn("inline-flex items-center justify-center rounded-full border border-[#E4E8EE] shadow-[0_14px_28px_-14px_rgba(15,23,42,0.3)]", tones[tone])} style={{ width: 48, height: 48 }}>
        <Icon className="size-5" />
      </span>
      {count && (
        <span className="inline-flex items-center gap-1 rounded-full border border-[#D8DEE6] bg-white px-2 py-0.5 text-[10px] font-bold text-[#57606A] shadow-sm">
          {CountIcon && <CountIcon className="size-3" />} {count}
        </span>
      )}
    </div>
  );
}

export function CommunityOrbitHero({ compact = false }: { compact?: boolean }) {
  return (
    <section
      className={cn(
        "relative overflow-hidden",
        compact
          ? "rounded-[32px] border border-[#DDE3EA] bg-[radial-gradient(ellipse_at_50%_42%,#FFFFFF_0%,#F7F8FA_46%,#EEF1F4_100%)]"
          : "border-b border-[#E5E9EF] bg-[radial-gradient(ellipse_at_50%_42%,#FFFFFF_0%,#F7F8FA_46%,#EEF1F4_100%)]",
      )}
    >
      <div
        className={cn(
          "relative mx-auto flex max-w-[1320px] items-center justify-center px-5",
          compact ? "min-h-[420px] py-12 sm:min-h-[450px]" : "min-h-[630px] py-20 sm:min-h-[690px] lg:min-h-[720px]",
        )}
      >
        {/* Concentric orbit rings */}
        <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
          <div className="absolute left-1/2 top-1/2 size-[430px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E2E7ED] sm:size-[600px] lg:size-[760px] xl:size-[880px]" />
          <div className="absolute left-1/2 top-1/2 size-[610px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-dashed border-[#DDE3EA] sm:size-[860px] lg:size-[1060px] xl:size-[1220px]" />
          <div className="absolute left-1/2 top-1/2 size-[820px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#E6EAF0] sm:size-[1140px] lg:size-[1380px] xl:size-[1580px]" />
          <div className="absolute left-1/2 top-1/2 size-[1080px] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#EDF0F4] sm:size-[1480px] lg:size-[1780px] xl:size-[2020px]" />
          <div className="absolute left-1/2 top-1/2 size-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-white/80 blur-3xl sm:size-[560px]" />
        </div>

        {/* Orbiting people & activity */}
        <AvatarNode src="/images/amara.jpg" name="Amara" count="12" className="left-[4.5%] top-[29%] xl:flex" />
        <IconNode icon={GraduationCap} count="4" tone="purple" className="animate-float left-[7%] top-[13%] lg:flex" />

        {!compact && (
          <>
            <AvatarNode src="/images/daniel.jpg" name="Daniel" size={42} count="24" countIcon={Heart} className="animate-float-slow left-[16.5%] top-[22%] xl:flex" delay="0.8s" />
            <IconNode icon={Lightbulb} count="4" tone="amber" className="left-[14%] top-[64%] xl:flex" />
            <AvatarNode src="/images/aisha.jpg" name="Aisha" size={38} count="17" countIcon={BadgeCheck} className="left-[22%] top-[82%] xl:flex" />
            <div className="absolute left-[7.5%] top-[78%] z-[3] hidden items-center gap-1.5 rounded-full border border-[#A7E3BF] bg-[#ECFDF3] px-3 py-1.5 text-[11px] font-extrabold text-[#1A7F37] shadow-[0_12px_24px_-16px_rgba(22,163,74,0.7)] lg:flex">
              <CheckCircle2 className="size-3.5" /> Marked as answered
            </div>
          </>
        )}

        <IconNode icon={Heart} count="35" className="animate-float-slow left-[3.5%] top-[56%] xl:flex" delay="0.4s" />

        <IconNode icon={MessageCircle} count="10" countIcon={Heart} className="animate-float right-[5%] top-[24%] lg:flex xl:right-[4.5%]" />
        <AvatarNode src="/images/sofia.jpg" name="Sofia" size={44} count="32" className="animate-float-slow right-[13%] top-[12%] xl:flex" delay="1.1s" />
        <IconNode icon={Lightbulb} count="4" tone="amber" className="right-[5%] top-[47%] xl:flex" />
        <AvatarNode src="/images/liam.jpg" name="Liam" size={42} count="68" className="right-[14%] top-[60%] lg:flex" />
        <span className="absolute right-[5.5%] top-[74%] z-[2] hidden size-12 items-center justify-center rounded-full border border-[#BBF7D0] bg-[#F0FDF4] text-[#16A34A] shadow-[0_14px_28px_-14px_rgba(22,163,74,0.5)] lg:flex">
          <BadgeCheck className="size-5" />
        </span>
        <div className="absolute bottom-[8%] right-[23%] z-[2] hidden items-center gap-2 xl:flex">
          <Sparkles className="size-8 text-amber" />
          <span className="size-2.5 rounded-full bg-amber/60" />
        </div>
        <div className="absolute left-[28%] top-[16%] z-[2] hidden items-center gap-1.5 xl:flex">
          <Sparkles className="size-5 text-[#B0447A]/60" />
          <span className="size-2 rounded-full bg-[#B0447A]/30" />
        </div>

        {/* Center content */}
        <div className={cn("relative z-10 mx-auto text-center", compact ? "max-w-[700px]" : "max-w-[780px]")}>
          <span className="inline-flex items-center gap-2 rounded-full border border-[#E4E8EE] bg-white/85 px-3.5 py-1.5 text-[11px] font-extrabold uppercase tracking-[0.16em] text-[#B0447A] backdrop-blur">
            <span className="size-1.5 rounded-full bg-[#B0447A]" /> Planode Community
          </span>
          <h1
            className={cn(
              "font-display mt-5 text-balance font-extrabold leading-[1.02] tracking-[-0.045em] text-[#0D1117]",
              compact ? "text-4xl sm:text-5xl lg:text-[54px]" : "text-[42px] sm:text-6xl lg:text-[78px]",
            )}
          >
            {compact ? (
              <>
                You don&apos;t have to learn{" "}
                <span className="display-italic text-[1.12em] font-normal text-[#B0447A]">alone.</span>
              </>
            ) : (
              <>
                The home for
                <br className="hidden sm:block" /> curious{" "}
                <span className="display-italic text-[1.12em] font-normal text-[#B0447A]">learners.</span>
              </>
            )}
          </h1>
          <p className={cn("mx-auto mt-5 max-w-[580px] leading-relaxed text-[#57606A]", compact ? "text-sm sm:text-base" : "text-base sm:text-[18px]")}>
            Ask questions, share work in progress and build connections that outlast the course —
            all right next to your learning.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-2.5">
            <a
              href="#discussions"
              className="group inline-flex items-center gap-2 rounded-xl bg-[#161B22] px-6 py-3.5 text-sm font-bold text-white shadow-[0_8px_18px_-14px_rgba(13,17,23,0.35)] transition hover:-translate-y-0.5 hover:bg-black"
            >
              {compact ? "Join the conversation" : "Explore discussions"}
              <ArrowRight className="size-4 transition group-hover:translate-x-0.5" />
            </a>
            {compact ? (
              <Link
                href="/learn/courses"
                className="inline-flex items-center gap-1.5 rounded-xl border border-[#D8DEE6] bg-white/80 px-4 py-3.5 text-sm font-bold text-[#24292F] transition hover:border-[#B8C0CC] hover:bg-white"
              >
                Back to my courses <ChevronRight className="size-4" />
              </Link>
            ) : (
              <a
                href="#guidelines"
                className="inline-flex items-center gap-1.5 rounded-xl px-4 py-3.5 text-sm font-bold text-[#24292F] transition hover:bg-white/80"
              >
                Community guidelines <ChevronRight className="size-4" />
              </a>
            )}
          </div>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <div className="flex -space-x-2">
              {["/images/amara.jpg", "/images/sofia.jpg", "/images/liam.jpg", "/images/aisha.jpg"].map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" className="size-7 rounded-full border-2 border-white object-cover" />
              ))}
            </div>
            <p className="text-xs font-semibold text-[#57606A]">
              <span className="font-extrabold text-[#0D1117]">48,000+ learners</span> · 5 groups · mentors online daily
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
