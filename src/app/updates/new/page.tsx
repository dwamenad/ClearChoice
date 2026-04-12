import { Suspense } from "react"

import { UpdateComposer } from "@/components/update-composer"
import { WorkspaceShell } from "@/components/workspace-shell"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"

function UpdateComposerFallback() {
  return <div className="min-h-[28rem] animate-pulse rounded-[1.5rem] bg-muted/30" aria-hidden />
}

export default async function NewUpdatePage() {
  const user = await requireUser()
  await requireLifeProfileForUser(user.id)

  return (
    <WorkspaceShell currentPath="/updates/new" userName={user.name}>
      <Suspense fallback={<UpdateComposerFallback />}>
        <UpdateComposer />
      </Suspense>
    </WorkspaceShell>
  )
}
