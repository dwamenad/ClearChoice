import { UpdateComposer } from "@/components/update-composer"
import { WorkspaceShell } from "@/components/workspace-shell"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"

export const dynamic = "force-dynamic"

export default async function NewUpdatePage() {
  const user = await requireUser()
  await requireLifeProfileForUser(user.id)

  return (
    <WorkspaceShell currentPath="/updates/new" userName={user.name}>
      <UpdateComposer />
    </WorkspaceShell>
  )
}
