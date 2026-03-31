import { logoutAction } from "@/actions/auth"
import Link from "next/link"
import {
  deleteDecisionAction,
  deleteLifeUpdateAction,
  resetLifeModelAction,
} from "@/actions/settings"
import { PwaInstallCard } from "@/components/pwa-install-card"
import { WorkspaceShell } from "@/components/workspace-shell"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { listDecisionDomains } from "@/lib/clearchoice/profile"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { requireUser } from "@/lib/server/auth"

export const dynamic = "force-dynamic"

export default async function SettingsPage() {
  const user = await requireUser()
  const profile = await requireLifeProfileForUser(user.id)

  return (
    <WorkspaceShell currentPath="/settings" userName={user.name}>
      <div className="space-y-8">
        <header className="space-y-4">
          <div className="text-xs tracking-[0.22em] uppercase text-muted-foreground">
            Settings and privacy
          </div>
          <h1 className="max-w-3xl text-4xl italic leading-[1.04] tracking-tight text-foreground md:text-6xl">
            User-controlled by design.
          </h1>
          <p className="max-w-3xl text-sm leading-7 text-muted-foreground md:text-base md:leading-8">
            Sensitive context stays user-controlled. Delete updates, remove decisions, reset the model, or sign out at any time.
          </p>
        </header>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">Account controls</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
              <p>Email: {user.email}</p>
              <p>Current profile name: {profile.displayName || user.name || "Not set"}</p>
              <p>Sensitive data is only used to maintain your life model and decision history.</p>

              <Link href="/profile/edit">
                <Button variant="outline" className="w-full rounded-full sm:w-auto">
                  Edit life model
                </Button>
              </Link>

              <form action={logoutAction}>
                <Button variant="outline" className="w-full rounded-full sm:w-auto">
                  Log out
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-5">
            <PwaInstallCard />

            <Card className="border-none bg-card/70">
              <CardHeader>
                <CardTitle className="text-2xl italic text-foreground md:text-3xl">Danger zone</CardTitle>
                <CardDescription>
                  These actions remove data. Use them intentionally.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="rounded-[1rem] border border-destructive/20 bg-destructive/8 px-4 py-4">
                  <div className="text-sm text-foreground">Reset onboarding data</div>
                  <p className="mt-2 text-sm leading-6 text-muted-foreground">
                    Deletes the current life profile, all updates, all decisions, and all snapshots.
                  </p>
                  <form action={resetLifeModelAction} className="mt-4">
                    <Button variant="destructive" className="w-full rounded-full sm:w-auto">
                      Reset life model
                    </Button>
                  </form>
                </div>
              </CardContent>
            </Card>
          </div>
        </section>

        <section className="grid gap-5 xl:grid-cols-2">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">Delete updates</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {profile.updates.length ? (
                profile.updates.map((update) => (
                  <div key={update.id} className="rounded-[1rem] bg-muted/50 px-4 py-4">
                    <div className="text-sm text-foreground">{update.parsedSummary}</div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">{update.rawInput}</p>
                    <form action={deleteLifeUpdateAction.bind(null, update.id)} className="mt-4">
                      <Button variant="outline" size="sm">
                        Delete update
                      </Button>
                    </form>
                  </div>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                  No updates stored yet.
                </div>
              )}
            </CardContent>
          </Card>

          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">Delete decisions</CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {profile.decisions.length ? (
                profile.decisions.map((decision) => (
                  <div key={decision.id} className="rounded-[1rem] bg-muted/50 px-4 py-4">
                    <div className="text-sm text-foreground">{decision.title}</div>
                    <p className="mt-2 text-xs leading-5 text-muted-foreground">
                      {listDecisionDomains(decision.domainTags)}
                    </p>
                    <form action={deleteDecisionAction.bind(null, decision.id)} className="mt-4">
                      <Button variant="outline" size="sm">
                        Delete decision
                      </Button>
                    </form>
                  </div>
                ))
              ) : (
                <div className="rounded-[1rem] bg-muted/40 px-4 py-4 text-sm text-muted-foreground">
                  No decisions stored yet.
                </div>
              )}
            </CardContent>
          </Card>
        </section>
      </div>
    </WorkspaceShell>
  )
}
