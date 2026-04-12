import Link from "next/link"
import { redirect } from "next/navigation"

import { logoutAction } from "@/actions/auth"
import {
  deleteDecisionAction,
  deleteLifeUpdateAction,
  resetLifeModelAction,
} from "@/actions/settings"
import {
  revokeAllSessionsAndSignOutAction,
  revokeOtherSessionsAction,
} from "@/actions/sessions"
import { PwaInstallCard } from "@/components/pwa-install-card"
import { PendingFormButton } from "@/components/pending-form-button"
import { RiskSettings } from "@/components/risk-settings"
import { WorkspaceShell } from "@/components/workspace-shell"
import { Button, buttonVariants } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { listDecisionDomains } from "@/lib/clearchoice/profile"
import { requireLifeProfileForUser } from "@/lib/server/clearchoice-data"
import { getSessionContext, listSessionsForUser } from "@/lib/server/auth"
import { cn } from "@/lib/utils"

export default async function SettingsPage() {
  const ctx = await getSessionContext()

  if (!ctx) {
    redirect("/login")
  }

  const { user, session: currentSession } = ctx
  const profile = await requireLifeProfileForUser(user.id)
  const sessions = await listSessionsForUser(user.id)
  const otherSessionCount = sessions.filter((s) => s.id !== currentSession.id).length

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
            Export your data, review active sign-ins, delete updates or decisions, reset the model, or sign out. Nothing
            here is irreversible except resetting the full model and wiping sessions.
          </p>
        </header>

        <section className="grid gap-5 xl:grid-cols-[minmax(0,0.95fr)_minmax(0,1.05fr)]">
          <Card className="border-none bg-card/70">
            <CardHeader>
              <CardTitle className="text-2xl italic text-foreground md:text-3xl">Account controls</CardTitle>
              <CardDescription>Identity and session for this workspace.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
              <p>Email: {user.email}</p>
              <p>Current profile name: {profile.displayName || user.name || "Not set"}</p>
              <p>
                Sessions expire after 14 days of the original sign-in. ClearChoice stores a hashed token, not your
                password, in the session table.
              </p>
              <p>
                Keyboard: press <span className="font-mono text-foreground">⌘K</span> or{" "}
                <span className="font-mono text-foreground">Ctrl K</span> from anywhere in the workspace to open the
                jump palette (routes and recent items). Use the header <span className="text-foreground">Jump…</span>{" "}
                control on wide screens.
              </p>

              <Link href="/profile/edit">
                <Button variant="outline" className="w-full rounded-full sm:w-auto">
                  Edit life model
                </Button>
              </Link>

              <form action={logoutAction}>
                <PendingFormButton variant="outline" className="w-full rounded-full sm:w-auto" pendingLabel="Signing out…">
                  Log out on this device
                </PendingFormButton>
              </form>
            </CardContent>
          </Card>

          <div className="space-y-5">
            <Card className="border-none bg-card/70">
              <CardHeader>
                <CardTitle className="text-2xl italic text-foreground md:text-3xl">Data export</CardTitle>
                <CardDescription>
                  Download a JSON snapshot of your life profile, updates, decisions, analyses, and saved views. Use it
                  for backups or moving tools—ClearChoice does not host a separate “data portability” portal.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4 text-sm leading-7 text-muted-foreground">
                <p>The file includes what you entered and generated scores; it does not include your password hash.</p>
                <a
                  href="/api/export-data"
                  download
                  className={cn(buttonVariants({ variant: "default", size: "default" }), "rounded-full")}
                >
                  Download data export
                </a>
              </CardContent>
            </Card>

            <Card className="border-none bg-card/70">
              <CardHeader>
                <CardTitle className="text-2xl italic text-foreground md:text-3xl">Active sessions</CardTitle>
                <CardDescription>
                  Each row is a browser or device that stayed signed in. “This session” is the one you are using now.
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <ul className="space-y-3 text-sm">
                  {sessions.map((row) => {
                    const isCurrent = row.id === currentSession.id
                    return (
                      <li
                        key={row.id}
                        className="rounded-[1rem] border ambient-line bg-muted/30 px-4 py-3 text-muted-foreground"
                      >
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <span className="text-foreground">
                            {isCurrent ? "This session" : "Other session"}
                          </span>
                          {isCurrent ? (
                            <span className="rounded-full bg-primary/15 px-2.5 py-0.5 text-xs text-primary">Active</span>
                          ) : null}
                        </div>
                        <p className="mt-2 text-xs leading-5">
                          Last seen {row.lastSeenAt.toLocaleString()} · Started {row.createdAt.toLocaleString()} · Expires{" "}
                          {row.expiresAt.toLocaleDateString()}
                        </p>
                      </li>
                    )
                  })}
                </ul>

                {otherSessionCount > 0 ? (
                  <form action={revokeOtherSessionsAction}>
                    <PendingFormButton type="submit" variant="outline" className="rounded-full" pendingLabel="Signing out others…">
                      Sign out all other devices ({otherSessionCount})
                    </PendingFormButton>
                  </form>
                ) : (
                  <p className="text-sm text-muted-foreground">No other active sessions.</p>
                )}

                <form action={revokeAllSessionsAndSignOutAction}>
                  <PendingFormButton
                    type="submit"
                    variant="destructive"
                    className="rounded-full"
                    pendingLabel="Signing out everywhere…"
                  >
                    Sign out everywhere
                  </PendingFormButton>
                </form>
                <p className="text-xs leading-5 text-muted-foreground">
                  Ends every session including this one. You will need to log in again on each device.
                </p>
              </CardContent>
            </Card>

            <RiskSettings
              initialValue={{
                stabilityImportance: profile.stabilityImportance,
                capacityImportance: profile.capacityImportance,
                fragilityImportance: profile.fragilityImportance,
              }}
            />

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
                    Deletes the current life profile, all updates, all decisions, and all snapshots. Your login account
                    stays, but you will walk through onboarding again.
                  </p>
                  <form action={resetLifeModelAction} className="mt-4">
                    <PendingFormButton variant="destructive" className="w-full rounded-full sm:w-auto" pendingLabel="Resetting…">
                      Reset life model
                    </PendingFormButton>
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
                      <PendingFormButton type="submit" variant="outline" size="sm" pendingLabel="Deleting…">
                        Delete update
                      </PendingFormButton>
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
                      <PendingFormButton type="submit" variant="outline" size="sm" pendingLabel="Deleting…">
                        Delete decision
                      </PendingFormButton>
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
