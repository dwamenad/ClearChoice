import { Suspense } from "react"

import { DecisionWorkbench } from "@/components/decision-workbench"
import { WorkspaceShell } from "@/components/workspace-shell"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"

function DecisionWorkbenchFallback() {
  return <div className="min-h-[28rem] animate-pulse rounded-[1.5rem] bg-muted/30" aria-hidden />
}

export default async function NewDecisionPage() {
  const user = await requireUser()
  await requireLifeProfileForUser(user.id)

  return (
    <WorkspaceShell currentPath="/decisions/new" userName={user.name}>
      <Suspense fallback={<DecisionWorkbenchFallback />}>
        <DecisionWorkbench />
      </Suspense>
    </WorkspaceShell>
  )
}
