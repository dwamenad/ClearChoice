import { OnboardingWizard } from "@/components/onboarding-wizard"
import { WorkspaceShell } from "@/components/workspace-shell"
import { getLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"
import { toOnboardingInput } from "@/lib/clearchoice/profile"

export const dynamic = "force-dynamic"

export default async function OnboardingPage() {
  const user = await requireUser()
  const profile = await getLifeProfileForUser(user.id)

  return (
    <WorkspaceShell currentPath="/onboarding" userName={user.name} showMobileNav={false}>
      <div className="space-y-8">
        <header className="space-y-4">
          <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
            Onboarding
          </div>
          <h1 className="max-w-3xl text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-6xl">
            Map the current shape of your life.
          </h1>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
            Capture the current structure first so later decisions can be judged in context.
          </p>
        </header>

        <OnboardingWizard
          initialValue={profile ? toOnboardingInput(profile) : undefined}
        />
      </div>
    </WorkspaceShell>
  )
}
