import { DecisionWorkbench } from "@/components/decision-workbench"
import { WorkspaceShell } from "@/components/workspace-shell"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"

export const dynamic = "force-dynamic"

export default async function NewDecisionPage() {
  const user = await requireUser()
  await requireLifeProfileForUser(user.id)

  return (
    <WorkspaceShell currentPath="/decisions/new" userName={user.name}>
      <DecisionWorkbench />
    </WorkspaceShell>
  )
}
