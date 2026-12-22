import WorkspaceGuard from "@/components/app/WorkspaceGuard";

export default function LearnLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceGuard workspace="learn">{children}</WorkspaceGuard>;
}
