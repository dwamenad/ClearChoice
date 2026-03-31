# ClearChoice

![Next.js](https://img.shields.io/badge/Next.js-16.2.1-111111?logo=nextdotjs)
![TypeScript](https://img.shields.io/badge/TypeScript-5.x-3178C6?logo=typescript&logoColor=white)
![Prisma](https://img.shields.io/badge/Prisma-ORM-2D3748?logo=prisma&logoColor=white)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-required-4169E1?logo=postgresql&logoColor=white)
![PWA](https://img.shields.io/badge/Mobile-PWA-0A0F18)

ClearChoice is a personal risk evaluator and decision-support web app. It builds a structured model of a user's life across work, finances, relationships, health, goals, and behavioral tendencies, then evaluates future decisions against that model instead of treating choices in isolation.

The product is intentionally not a budgeting app, not a journal, and not a chat-first assistant. It is a private, structured decision layer with interpretable scoring and explicit uncertainty.

## Screenshots

<table>
  <tr>
    <td><img src="./docs/screenshots/web-home.png" alt="ClearChoice web landing page" /></td>
    <td><img src="./docs/screenshots/web-login.png" alt="ClearChoice web login screen" /></td>
  </tr>
  <tr>
    <td align="center"><em>Web landing</em></td>
    <td align="center"><em>Web login</em></td>
  </tr>
  <tr>
    <td><img src="./docs/screenshots/mobile-home.png" alt="ClearChoice mobile landing page" width="320" /></td>
    <td><img src="./docs/screenshots/mobile-login.png" alt="ClearChoice mobile login screen" width="320" /></td>
  </tr>
  <tr>
    <td align="center"><em>Mobile landing</em></td>
    <td align="center"><em>Mobile login</em></td>
  </tr>
</table>

## Why use this tool

- Evaluate choices against your actual life context, not isolated pros and cons.
- See where a decision improves the system and where it creates fragility.
- Keep a living model current through confirmed life updates.
- Review past decisions with the exact life snapshot used at the time.
- Use interpretable, rule-based scores instead of opaque "AI says so" output.
- Install the app on mobile as a PWA for a cleaner, app-like workflow.

## Installation

### Prerequisites

- Node.js and npm
- PostgreSQL

### Local setup

```bash
git clone https://github.com/dwamenad/ClearChoice.git
cd ClearChoice
npm install
cp .env.example .env
```

Then set at minimum:

```text
DATABASE_URL=postgresql://...
```

If you want Google sign-in, also set:

```text
APP_URL=http://localhost:3000
GOOGLE_CLIENT_ID=...
GOOGLE_CLIENT_SECRET=...
```

For local Google OAuth, add this redirect URI in Google Cloud:

```text
http://localhost:3000/auth/google/callback
```

### Database bootstrapping

```bash
npm run prisma:generate
npm run db:push
npm run db:seed
```

### Start the app

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Environment variables

| Variable | Required | Purpose |
| --- | --- | --- |
| `DATABASE_URL` | Yes | PostgreSQL connection for auth, profiles, updates, decisions, and snapshots |
| `APP_URL` | For Google OAuth | Base URL used in OAuth callback flow |
| `GOOGLE_CLIENT_ID` | Optional | Enables Google sign-in |
| `GOOGLE_CLIENT_SECRET` | Optional | Enables Google sign-in |

## Quick start

### Fastest local workflow

This is the shortest path from fresh clone to a working ClearChoice workspace:

```bash
npm install
cp .env.example .env
npm run prisma:generate
npm run db:push
npm run db:seed
npm run dev
```

Then:

1. Sign in with the seeded demo account or create a new account.
2. Complete onboarding to build the initial life model.
3. Add a life update in natural language and confirm the structured interpretation.
4. Evaluate a decision and review the score drivers, fragility, and questions to answer.
5. Open the saved decision detail page and use the scenario lab.

### Demo account

After seeding:

- Email: `demo@clearchoice.app`
- Password: `demo12345`

### Routes you will use first

| Route | Purpose |
| --- | --- |
| `/` | Product landing page |
| `/signup` | Create account |
| `/login` | Log in |
| `/onboarding` | Build the initial life model |
| `/dashboard` | Review current model state, confidence, and stale areas |
| `/updates/new` | Add a natural-language life update |
| `/decisions/new` | Evaluate a decision |
| `/history` | Review prior decisions and updates |
| `/settings` | Privacy, deletion, reset, and install controls |

## Daily workflows

### Build the initial life model

- capture work, finance, relationship, health, goals, and tendency data
- use sliders and structured inputs instead of a freeform questionnaire
- save directly into the persistent life profile

### Keep the model current

- write updates in natural language such as "my rent increased" or "my stress has been high"
- review the parser's structured interpretation
- confirm before the model changes

### Evaluate a decision

- enter the decision title, context, timeframe, urgency, domain tags, and optional pros or cons
- review the net assessment, domain consequences, fragility, safer conditions, and open questions
- inspect the factors driving Life Stability, Adaptive Capacity, Decision Fragility, and Goal Alignment

### Review history and outcomes

- revisit saved decisions with the exact life snapshot used at evaluation time
- compare what the model predicted with what actually happened
- record whether the outcome was better, worse, different, or too soon to tell

## Mobile app

ClearChoice now supports an installable mobile PWA flow:

- manifest and icon set
- service worker registration
- offline fallback page
- install prompt support on compatible browsers
- iOS "Add to Home Screen" guidance in Settings

On supported mobile browsers, the app can be installed and launched in standalone mode. On iPhone and iPad, use Safari's `Share` menu and choose `Add to Home Screen`.

## Product surface

### Landing and auth

- product positioning around context-aware decision support
- email and password auth
- optional Google OAuth

### Onboarding and profile editing

- multi-step onboarding wizard
- direct profile editing route for fuller model refreshes
- stale-domain refresh links from the dashboard

### Dashboard

- Life Stability Score
- Adaptive Capacity Score
- model confidence
- domain summaries
- recent updates
- recent decisions

### Update parser

- natural-language update intake
- structured interpretation preview
- explicit confirmation before persistence

### Decision lab

- interpretable decision evaluation
- factor-based explanation layer
- saved decision detail pages
- scenario simulator for stress testing alternate conditions

### History and privacy

- decision history
- update history
- outcome reflections
- deletion controls
- full model reset

## Architecture

### Stack

- Next.js App Router
- TypeScript
- Tailwind CSS
- shadcn/ui primitives
- Prisma
- PostgreSQL
- Zod

### Data model

The Prisma schema models:

- `User`
- `OAuthAccount`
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

### Scoring and evaluation

`src/lib/clearchoice/scoring.ts` currently provides:

- Life Stability Score
- Adaptive Capacity Score
- Decision Fragility Score
- Goal Alignment Score
- score drivers for explanation
- scenario simulation for alternate conditions

The MVP scoring system is deliberately rule-based and interpretable. It is designed to expose structural pressure, not to simulate certainty.

### AI boundaries

AI use is intentionally constrained:

- life updates are parsed into structured changes
- structured interpretations must be user-confirmed before saving
- decision output stays grounded in profile state, rule-based scoring, and explicit uncertainty

`src/lib/clearchoice/update-parser.ts` is the main extension point for future model-backed parsing.

## Verification

### Build and lint

```bash
npm run lint
npm run build
```

### Manual QA passes worth running

- sign up and log in with email and password
- sign in with Google if OAuth is configured
- complete onboarding on desktop and mobile widths
- add a life update and confirm the parser preview
- evaluate a decision and open the saved detail page
- use the scenario simulator
- delete an update and a decision from Settings
- install the PWA from a mobile browser

## Notes

- ClearChoice is decision support, not medical, legal, or financial advice.
- The app explicitly separates facts, inferences, and uncertainty.
- Authenticated flows require a reachable PostgreSQL instance at runtime.
- Legacy loan comparison routes remain in the repo, but the current product direction is the life-modeling and decision-support app.
