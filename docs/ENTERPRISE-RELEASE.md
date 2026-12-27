# Enterprise edition 3.0: implementation and verification

## Release scope
The public site introduces a six-step guided decision challenge, five fictional account choices, evidence ledger export, locally hosted OFL fonts, accessible no-login navigation, and a month-indexed financial lab. The original academy is preserved at studio.html with legacy hash links redirected by the new homepage. Private workspace implementation is separate and requires its own Neon database and Vercel environment configuration.

### Verification record
- Original tests: 87 of 87. New tests: 41 of 41 (finance boundary cases, reconciliation, seeded uncertainty, technical veto, role separation, stale revisions, buyer projection, tenant scope, ledger tamper detection and proposal-specific pilot thresholds and invalidation of prior authorization and pilot results). These run in Node, not against the deployed database.
- Workbook: 2,036 numerical comparisons in four configurations versus the JS model. Formula model, no customer actuals. Native Excel desktop recalc and print preview have not been independently tested.
- Browser regression: `browser-enterprise.py`, plus existing `browser-v2.py`; the original suite runs on Chromium and the enterprise suite runs across Chromium, Firefox and WebKit. Review the actual Actions run rather than assuming a pass. Real-device and manual assistive-technology audits remain pending.
- Independent reviewer protocol from 2.1 remains available. No independent commercial pilot or revenue outcome confirmed.

## Hosted preview verification (2026-12-27)
- A dedicated Neon preview branch was migrated with seven application tables; the hosted API responded configured. Production was untouched at this checkpoint.
- Five separate synthetic accounts (owner, technical, finance, procurement, buyer) registered through the hosted browser. The owner signed out and back in; the same two synthetic opportunities persisted. All ten required discovery fields, technical verification, V1, three distinct approvals, publication, scoped pilot authorization and pilot threshold evaluation succeeded.
- Duplicate reviewer approval was rejected. The buyer only saw the invited opportunity, published terms and shared message; a second deal, private comment and seller ledger were excluded. Direct GET of the other deal returned `Deal not found`. The 20-event decision chain verified in-browser.
- The preview exposed a stale pilot authorization label after contradictory evidence. The subsequent patch adds explicit invalidation and fail-closed buyer projection, with six automated regressions. These records are synthetic test evidence, never customer outcomes.

## Model definitions
Month 1 is the initial invoice (model time zero), with subsequent months numbered chronologically. Annual fees are paid monthly, quarterly or annually in advance, tax placeholder and fixed currency multiplier are explicit, upfront implementation, training and integration are charged at month 1; benefits start after delay and ramp linearly. Buyer realized capacity = RFQs × released minutes / 60 × labor rate × adoption × realization × ramp. Actual cash benefit is a distinct user-controlled share, default zero. Seller contribution is receipts less modeled delivery, monthly infrastructure/support and sales commission. It is not GAAP gross profit. NPV discounts modeled economic capacity net at the monthly fraction of the annual discount rate; sustainable payback means no later modeled cumulative economic deficit in the selected horizon. Subscription/support are assumed to continue during the entire selected horizon, while TCV separately uses the selected initial contract term; renewal is a hypothetical assumption. No IRR, legal or accounting advice, or investment recommendation. The uncertainty lab uses independently sampled clipped uniform shocks, seed 42, 500 runs by default. It is explicitly not calibrated from actuals.

## Workspace architecture
```mermaid
flowchart LR
 A[Public browser challenge] --> B[Pure decision and finance modules]
 C[Private workspace] --> D[Same-origin /api/workspace]
 D --> E[Session and org/deal access checks]
 E --> B
 E --> F[Postgres with CAS mutation]
 F --> G[Hash-linked decision ledger]
```
- Tables: dr_users, dr_orgs, dr_members, dr_deals, dr_sessions, dr_invites, dr_limits. Apply additive migration `migrations/001_workspace.sql` in a dedicated project, first on isolated preview. Set `DEAL_ROOM_DATABASE_URL` as server-side sensitive env, scoped separately for preview/production.
- Use a Vercel deployment providing HTTPS. Public home and academy do not require a database. On an unconfigured release the API fails closed with 503.
- Handles/passwords: scrypt salt and digest; 12+ chars; opaque 32-byte session tokens, hashed in DB; 8h expiry, HttpOnly Secure SameSite Strict cookies. Invite tokens hashed, one-time, 24h; manual sharing, no email verification or password recovery. Account onboarding is a limited pilot, not an identity-provider integration.
- Organization owners and sellers can create/revise deals. Finance, technical and procurement must be different authorized users to each approve the same revision hash. Technical reviewer alone sets technical scope status. Approval gates require verified discovery, technical readiness, adequate budget, nonnegative year-one capacity case and seller margin threshold. Any evidence, technical gate or proposal edit clears prior approvals, publication, current pilot outcome and evaluation; a changed mandatory technical requirement also clears the technical sign-off. Disqualification clears the same current fields. Old evaluation events remain in the hash-linked ledger. Buyer projection fails closed if the published revision is no longer fully approved. Currency and all thresholds are illustrative configurable product policy except 20% contribution floor and 15% max discount, which are demo policy.
- Seller can publish only the current fully approved revision. Buyer invitations are scoped to one deal; buyer-facing projection excludes internal evidence, approvals, ledger, seller costs and internal comments. Buyer may add shared comments. Owner can revoke unused invites and team membership. Concurrent mutations use version checks plus current membership predicates. Reviewers cannot approve stale revisions or self-approve. Pilot success reads exact approved revision criteria. Decision history is hash-linked, useful to detect changes to an exported chain but not independently anchored or immutable against a privileged database operator.
- Every database query uses parameters. The function requires same-origin POST and bounded JSON, applies per-IP and login throttles, and suppresses raw database errors. No secrets are shipped in front-end code. No documents or PII should be uploaded to this limited pilot; preview uses a dedicated database and scoped read-write application role, separate from schema ownership; this is not row-level security or an independent security assessment.

### Pending before a production-grade claim
Production activation requires successful preview regression and migration of the separate empty production database. Full live member-revocation, cross-organization and concurrent mutation testing; managed identity/email verification and reset, account deletion/data export, database RLS, privacy/retention and recovery, real-device and independent security testing; buyer document attachments, CRM and calendar integrations, broader scenario catalog, live customer pilot, AI assistant, pipeline forecasting calibrated on actual deals, independent research refresh and dedicated new video/pitch. Synthetic QA is kept on the isolated preview branch and is not evidence of customer adoption. No external messages were sent. Existing static pitch PDFs remain as historical material.

### API
GET /api/workspace returns the authorized user's organizations and opportunities; GET /api/workspace?id=UUID returns the scoped deal projection. POST JSON actions: register, login, logout, create, invite, revoke-invites, members, revoke-member, mutate. Mutations require deal ID and expected version; event and payload are validated server side. All JSON requests must be same-origin. Reviewer roles use separate accounts and manually shared invites. Endpoint is a bounded pilot API, not a public developer API.
