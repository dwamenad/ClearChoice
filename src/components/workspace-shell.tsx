import { AppHeader } from "@/components/app-header"
import { CommandPalette } from "@/components/command-palette"
import { MobileWorkspaceNav } from "@/components/mobile-workspace-nav"
import { WorkspaceSidebar } from "@/components/workspace-sidebar"

type WorkspaceShellProps = {
  currentPath: string
  userName?: string | null
  showMobileNav?: boolean
  children: React.ReactNode
}

export function WorkspaceShell({
  currentPath,
  userName,
  showMobileNav = true,
  children,
}: WorkspaceShellProps) {
  return (
    <div className="min-h-screen bg-background text-foreground">
      <a
        href="#workspace-main"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-[100] focus:rounded-full focus:bg-primary focus:px-4 focus:py-2 focus:text-sm focus:text-primary-foreground focus:outline-none"
      >
        Skip to workspace content
      </a>
      <AppHeader currentPath={currentPath} authenticated userName={userName} />
      <div className="mx-auto flex w-full max-w-[1600px]">
        <WorkspaceSidebar currentPath={currentPath} />
        <main
          id="workspace-main"
          tabIndex={-1}
          className="min-w-0 flex-1 px-4 py-6 pb-28 outline-none md:px-8 md:py-8 md:pb-8 lg:px-10"
        >
          {children}
        </main>
      </div>
      {showMobileNav ? <MobileWorkspaceNav currentPath={currentPath} /> : null}
      <CommandPalette />
    </div>
  )
}
