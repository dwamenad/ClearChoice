# ClearChoice

ClearChoice is a production-minded MVP for a personal risk evaluator and decision-support system.

It builds a structured model of a user’s life across work, finances, relationships, health, goals, and behavioral tendencies, then uses that model to evaluate future decisions in context.

This is intentionally not a budgeting app, not a journal, and not a chat-first assistant.

## What is included

- Email/password authentication with salted password hashing and DB-backed sessions
- Optional Google OAuth sign-in using the same session layer
- Installable mobile PWA with app manifest, offline fallback, and install prompt support
- Multi-step onboarding flow for building the initial life model
- Life model dashboard with:
  - Life Stability Score
  - Adaptive Capacity Score
  - domain summaries
  - model confidence / recency
  - stale-area refresh prompts
  - recent updates
  - recent decisions
- Direct profile editing flow for refreshing the structured life model after onboarding
- Natural-language update flow with structured interpretation preview and explicit confirmation
- Decision evaluation flow with:
  - net assessment
  - domain-by-domain consequence breakdown
  - what improves
  - what becomes more fragile
  - what the user may be underestimating
  - safer conditions
  - questions to answer before acting
- Scenario simulator on decision detail pages for stress-testing saved decisions against alternate conditions
- Decision detail page with transparent factors, facts vs inferences, and outcome reflection
- History page for prior decisions and life updates
- Settings/privacy page with deletion and reset controls
- Prisma schema, seed data, and rule-based scoring logic

## Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui primitives
- Prisma
- PostgreSQL
- Zod

## Routes

- `/` landing page
- `/login`
- `/signup`
- `/onboarding`
- `/profile/edit`
- `/dashboard`
- `/updates/new`
- `/decisions/new`
- `/decisions/[decisionId]`
- `/history`
- `/settings`

Legacy loan-specific routes now redirect into the new product flow.

## Local setup

1. Install dependencies:

```bash
npm install
```

2. Configure the database:

```bash
cp .env.example .env
```

Then set `DATABASE_URL`.

If you want Google sign-in, also set:

- `APP_URL`
- `GOOGLE_CLIENT_ID`
- `GOOGLE_CLIENT_SECRET`

Create the OAuth client in Google Cloud and add this redirect URI:

```text
http://localhost:3000/auth/google/callback
```

For production, replace the host with your deployed app URL.

3. Generate Prisma client and push schema:

```bash
npm run prisma:generate
npm run db:push
```

4. Seed the demo workspace:

```bash
npm run db:seed
```

5. Start the app:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

## Demo account

After seeding:

- Email: `demo@clearchoice.app`
- Password: `demo12345`

## Useful scripts

```bash
npm run dev
npm run lint
npm run build
npm run prisma:generate
npm run db:push
npm run db:seed
```

## Mobile app behavior

ClearChoice now includes a PWA layer for mobile:

- installable on supported browsers
- standalone app shell on phones
- home screen icon support
- offline fallback page if navigation fails without a connection

On iPhone or iPad, use Safari's `Share` menu and choose `Add to Home Screen`.

## Architecture notes

### Data model

The Prisma schema models:

- `User`
- `Session`
- `LifeProfile`
- `WorkProfile`
- `FinanceProfile`
- `RelationshipProfile`
- `HealthRoutineProfile`
- `GoalProfile`
- `BehavioralTendenciesProfile`
- `LifeUpdate`
- `Decision`
- `DecisionAnalysis`
- `ScoreBreakdown`
- `LifeSnapshot`

### Scoring approach

The MVP scoring engine is rule-based and deliberately interpretable.

- `src/lib/clearchoice/scoring.ts`
  - computes Life Stability Score
  - computes Adaptive Capacity Score
  - computes Decision Fragility Score
  - estimates Goal Alignment Score
  - returns factor drivers for every major score

The engine is designed to surface structural pressure, not to simulate certainty.

### Update parsing

- `src/lib/clearchoice/update-parser.ts`
  - converts a natural-language update into suggested structured changes
  - always produces a reviewable interpretation before persistence
  - is intentionally constrained and auditable for MVP

This is the right extension point for a future LLM-backed parser.

### Decision evaluation

- `src/actions/decisions.ts`
- `src/lib/clearchoice/scoring.ts`
- `src/lib/server/clearchoice-data.ts`

The decision flow stores:

- the user input
- the analysis
- the score breakdown
- a life snapshot used at the time of evaluation

### Auth and sessions

- `src/lib/server/auth.ts`

Auth uses:

- email/password credentials
- optional Google OAuth
- salted password hashing
- HTTP-only cookie sessions
- DB-backed session records

## Future extension points

- richer LLM-assisted update parsing with stronger extraction confidence metadata
- scenario forecasting for counterfactual decision analysis
- longitudinal pattern learning from outcome reflections
- advisor or collaborative review surfaces
- external integrations for calendars, banking, or task systems

## Notes

- ClearChoice is decision support, not medical, legal, or financial advice.
- The product avoids fake precision and explicitly separates facts, inferences, and uncertainty.
- In the current Codex environment, the app builds cleanly without a live DB, but the authenticated flows require a reachable PostgreSQL instance at runtime.
