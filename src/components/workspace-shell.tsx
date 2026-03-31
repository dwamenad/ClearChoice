import { AppHeader } from "@/components/app-header"
import { WorkspaceSidebar } from "@/components/workspace-sidebar"

type WorkspaceShellProps = {
  currentPath: string
  userName?: string | null
  children: React.ReactNode
}

export function WorkspaceShell({
  currentPath,
  userName,
  children,
}: WorkspaceShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <AppHeader currentPath={currentPath} authenticated userName={userName} />
      <div className="mx-auto flex w-full max-w-[1600px]">
        <WorkspaceSidebar currentPath={currentPath} />
        <main className="min-w-0 flex-1 px-5 py-8 md:px-8 lg:px-10">{children}</main>
      </div>
    </div>
  )
}
