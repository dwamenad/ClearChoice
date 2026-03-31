import { OnboardingWizard } from "@/components/onboarding-wizard"
import { WorkspaceShell } from "@/components/workspace-shell"
import { toOnboardingInput } from "@/lib/clearchoice/profile"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"

export const dynamic = "force-dynamic"

const stepIds = ["work", "finance", "relationships", "health", "goals", "tendencies"] as const

type ProfileEditPageProps = {
  searchParams: Promise<{ step?: string | string[] }>
}

export default async function ProfileEditPage({ searchParams }: ProfileEditPageProps) {
  const user = await requireUser()
  const profile = await requireLifeProfileForUser(user.id)
  const params = await searchParams
  const requestedStep = Array.isArray(params.step) ? params.step[0] : params.step
  const initialStepId = stepIds.includes((requestedStep ?? "") as (typeof stepIds)[number])
    ? ((requestedStep ?? "work") as (typeof stepIds)[number])
    : undefined

  return (
    <WorkspaceShell currentPath="/profile/edit" userName={user.name} showMobileNav={false}>
      <div className="space-y-8">
        <header className="space-y-4">
          <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
            Edit profile
          </div>
          <h1 className="max-w-3xl text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-6xl">
            Refresh the life model directly.
          </h1>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
            Use this when a domain needs a cleaner refresh than a quick update.
          </p>
        </header>

        <OnboardingWizard
          mode="edit"
          initialStepId={initialStepId}
          initialValue={toOnboardingInput(profile)}
        />
      </div>
    </WorkspaceShell>
  )
}
