import WorkspaceGuard from "@/components/app/WorkspaceGuard";

export default function StudioLayout({ children }: { children: React.ReactNode }) {
  return <WorkspaceGuard workspace="studio">{children}</WorkspaceGuard>;
}
