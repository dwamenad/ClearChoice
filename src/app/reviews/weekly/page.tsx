import { WeeklyReviewComposer } from "@/components/weekly-review-composer"
import { WorkspaceShell } from "@/components/workspace-shell"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"


export default async function WeeklyReviewPage() {
  const user = await requireUser()
  await requireLifeProfileForUser(user.id)

  return (
    <WorkspaceShell currentPath="/reviews/weekly" userName={user.name}>
      <WeeklyReviewComposer />
    </WorkspaceShell>
  )
}
