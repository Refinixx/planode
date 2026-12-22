import { CalendarDays, CheckCircle2, MessageCircle, UsersRound } from "lucide-react";
import { CommunityFeed } from "@/components/community/CommunityFeed";
import { cn } from "@/lib/utils";

export function CommunityPanel({ className }: { className?: string }) {
  return (
    <div
      id="discussions"
      className={cn(
        "scroll-mt-28 overflow-hidden rounded-[22px] border border-[#D0D7DE] bg-white shadow-[0_1px_3px_rgba(31,35,40,0.06)]",
        className,
      )}
    >
      {/* Repository-style top bar */}
      <div className="border-b border-[#D8DEE6] bg-[#F6F8FA] px-4 pt-4 sm:px-6">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="flex items-center gap-2 text-sm">
            <span className="inline-flex size-7 items-center justify-center rounded-lg bg-[#161B22] text-white">
              <UsersRound className="size-4" />
            </span>
            <span className="font-extrabold text-[#0D1117]">Planode</span>
            <span className="text-[#8C959F]">/</span>
            <span className="font-semibold text-[#57606A]">community</span>
            <span className="ml-1 hidden rounded-full border border-[#D0D7DE] bg-white px-2 py-0.5 text-[10px] font-bold text-[#57606A] sm:inline">
              Public
            </span>
          </div>
          <nav className="no-scrollbar -mb-px flex gap-1 overflow-x-auto text-xs font-bold text-[#57606A]" aria-label="Community sections">
            <a href="#discussions" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-t-lg border-b-2 border-[#FD8C73] px-3 py-2.5 text-[#0D1117]">
              <MessageCircle className="size-3.5" /> Discussions
            </a>
            <a href="#groups" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-t-lg border-b-2 border-transparent px-3 py-2.5 transition hover:text-[#0D1117]">
              <UsersRound className="size-3.5" /> Groups
            </a>
            <a href="#live-events" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-t-lg border-b-2 border-transparent px-3 py-2.5 transition hover:text-[#0D1117]">
              <CalendarDays className="size-3.5" /> Live events
            </a>
            <a href="#guidelines" className="inline-flex items-center gap-1.5 whitespace-nowrap rounded-t-lg border-b-2 border-transparent px-3 py-2.5 transition hover:text-[#0D1117]">
              <CheckCircle2 className="size-3.5" /> Guidelines
            </a>
          </nav>
        </div>
      </div>

      <div className="p-4 sm:p-5 lg:p-6">
        <CommunityFeed />
      </div>
    </div>
  );
}
