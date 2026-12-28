# Commercial intelligence release 4.0

## Reviewer journey
Start at the original pink animated homepage. Run six public decision steps, then open the Commercial Intelligence Lab. On Atlas, inspect the hard technical veto; on Harbor, toggle the technical gate to blocked and compare against the captured baseline. Open the evidence matrix to record a claim and source. Practice a CFO or CTO conversation; download the competency record or printable report. Change proposed discount or scope economics, then explore the local pipeline. The original academy and private workspace remain available.

## Verification matrix

| Feature | Implementation and boundary |
| --- | --- |
| Deal Autopsy | Five fictional examples and custom evidence, 12 topic register, explicit evidence status and provenance, financial checks, prioritized recovery actions, baseline comparison, JSON/printable report. Advises, never grants approval. |
| Stakeholder simulator / interview mode | Eight scripted personas, six interview tracks, five-turn limit or three objectives, transparent evidence-based rubric, JSON and printable reports. No external AI provider configured. These are practice assessments, not hiring decisions. |
| Proposal comparison | Public A/B finance inputs; private exact revision hash, scope, exchange, pilot-criteria and financial deltas. Existing backend approval gates remain unchanged. |
| Pipeline and CRM | Local CSV parsing and validation, deduplication, as-of filtering, open-stage distribution, outcome count rate, frozen baseline holdout check and export. Synthetic fixture. Direct CRM OAuth/writeback/webhooks not configured or verified. No customer data leaves the browser. |
| Commercial analytics | Private deal activity derives counts, milestone completion and exact-current-revision approval elapsed time only from authorized records. Not an organization-wide analytics or forecasting product. |
| Account research | Original sourced public company facts, accessed dates from prior release, separate hypotheses, risks and questions; links to primary documents. Not freshly reverified. |
| Buyer workspace | Existing limited-pilot collaborative workspace retained. No confidential document storage; do not upload PII. |
| Monitoring | /api/health serves release liveness and commit without DB calls; configuration flag only, not proof of database readiness. Public audit workflow verifies intended commit before auditing. External uptime/alerting not configured. |
| Authentication | Existing limited-pilot handle/password, role-based access and session model retained. Managed identity, email verification, recovery, MFA and identity migration pending. |
| Database | No schema change. Existing scoped application role and isolated preview/production connections retained. RLS, independent recovery drill and broader hosted concurrency verification pending. |
| Accessibility | Labels, keyboard-focus outlines, reduced-motion preservation and five-width responsive cases; automated cross-browser tests in CI. Manual screen-reader/physical-device audit pending. |
| Independent validation | Updated peer-review protocol; no actual customer participation or revenue claims. |

## Architecture
```mermaid
flowchart LR
  H[Original public homepage] --> L[No-login lab]
  L --> A[Deterministic diagnosis]
  L --> C[Scripted persona rubric]
  L --> F[Existing finance engine]
  L --> P[Local CSV pipeline]
  L --> R[Source-backed research]
  L --> X[Local exports]
  W[Private workspace] --> U[Authorized API]
  U --> D[(Postgres)]
  W --> A
  W --> F
  W --> V[Exact revision compare / event analytics]
  U --> G[Existing approval gates and ledger]
```

## Model definitions and limitations
A missing, reported or hypothetical claim is not proof of a negative fact. Verified status without a claim and source is downgraded. User-entered evidence is not independently checked. Mandatory technical veto disqualifies the current scope, rather than recommending deception or ignoring a requirement. Economics use the same month-indexed model already reconciled against Excel; demo margin and discount thresholds are example policies, not universally applicable. The diagnostic recommendation is not approval or a probability.

Pipeline import expects exactly id,name,stage,amount,opened,closed,outcome. Stages: discovery, qualified, proposal, negotiation, closed won, closed lost. Amount is USD with no currency sign. Dates ISO YYYY-MM-DD. Outcome must agree with stage and a close date. A CSV is capped at 500 KB and 2,000 records. Snapshot-only: no historic stage transitions or as-of amounts; historical close outcomes cannot leak into an earlier date filter. A 90-day cutoff uses only prior closed outcomes to compute a constant rate; holdout uses later-opened and closed records. Brier score is mean squared probability error, not validation of a revenue forecast. Small samples are explicitly visible. No date-based revenue forecast is available because the dataset has no expected close dates.

## Run and verify
Run npm ci --ignore-scripts, npm test, npm run build. Start python -m http.server 8765. With Playwright installed, run browser-lab.py with BASE_URL=http://127.0.0.1:8765 and BROWSER_ENGINE=chromium, firefox or webkit. Existing browser-enterprise.py and browser-v2.py remain. The local Node result is 162 passing tests (128 previous + 34 new) on the release candidate. See GitHub Actions for actual hosted browser/Lighthouse checks. Preview must be verified before promoting. The public production audit intentionally fails if the exact production commit cannot be verified.

## Security and operational boundary
No new external AI, CRM or storage service transmits data. Public CSV and examples are local to memory. JSON and HTML downloads are generated locally, printable HTML escapes input. Data is not persisted in local storage. Local input must be non-confidential. Private buyers cannot see the new internal diagnosis, comparison or activity tabs and continue to receive the existing restricted API projection. No new database credentials or migrations. Health is a liveness endpoint, not a database or service-level guarantee. Logs must not include customer records or secrets. Operational recovery: test on an isolated preview; revert a release by promoting the previous known-good application commit, preserving the database. A full security review, independently verified backup restore, identity migration, bounded AI provider integration and authorized CRM sandbox are distinct follow-up work.
