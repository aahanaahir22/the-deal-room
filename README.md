# The Deal Room — Evidence before commitment

**Enterprise sales, technical pre-sales and commercial decision modeling.** An evidence-first practice lab by Aahana Ahir: qualify an opportunity, challenge its economics, negotiate terms and decide whether to proceed, renegotiate, postpone or disqualify.

[Live recruiter experience](https://the-deal-room-sigma.vercel.app/) · [Commercial intelligence lab](https://the-deal-room-sigma.vercel.app/lab) · [Full academy](https://the-deal-room-sigma.vercel.app/studio#simulator) · [Private workspace](https://the-deal-room-sigma.vercel.app/workspace) · [Release verification and boundaries](docs/ENTERPRISE-RELEASE.md)

## Review in two minutes

| Capability | Reviewable evidence |
|---|---|
| Sales qualification and discovery | [Public decision challenge](https://the-deal-room-sigma.vercel.app/) and [commercial intelligence lab](https://the-deal-room-sigma.vercel.app/lab) |
| Commercial finance | [Editable Excel workbook](reports/Deal_Room_Financial_Model.xlsx) · [2,036 numerical comparisons against the financial engine](reports/Deal_Room_Financial_Model.json) |
| Technical pre-sales and approval controls | [Architecture](docs/ARCHITECTURE.md) · [Release verification and boundaries](docs/ENTERPRISE-RELEASE.md) |
| Reproducibility | 162 local deterministic tests; [CI and deployment runs](https://github.com/aahanaahir22/the-deal-room/actions). |

Practice accounts, scenarios and model results are fictional or hypothetical. Independent peer evaluations remain pending.

## Shared commercial opportunity review

[Open the opportunity review](https://the-deal-room-sigma.vercel.app/revenue/) · [Shared training contract](https://github.com/aahanaahir22/zero-to-pipeline/tree/main/revops)

The public workflow uses the same versioned fictional opportunity snapshot as Zero to Pipeline. Eight weighted qualification factors, technical/delivery vetoes, stale and overdue risk checks and conservative/base/optimistic weighted forecasts lead to a downloadable practice handoff. No approval, CRM record update or real deal is claimed. The existing role-based private proposal workflow remains separate. Salesforce verification is shared with Zero to Pipeline and requires an authorized test org.

## Experiences

- **Public challenge:** six guided decisions across five fictional accounts, with contextual outcomes and a downloadable hash-linked decision record. No login.
- **Commercial intelligence lab:** five fictional Deal Autopsy cases with evidence and baseline comparison, eight scripted stakeholder personas, six interview tracks, proposal economics comparison, local CSV pipeline analytics and source-linked account research. Reports remain local. No live AI or CRM account is configured.
- **Sales academy:** the original 16 chapter interactive case study, MEDDPICC/SPIN discovery, seven buying-committee roles, six negotiation rounds, original model and 17 generated PDF resources.
- **Private workspace:** invite-only deal access, local handle/password sign-in, persistent opportunity records when a dedicated Postgres database is configured, evidence, exact-revision reviews by separate roles, buyer-visible publication, milestones, comments and pilot evaluation. Limited pilot: not a general-purpose CRM, legal contracting system or certified enterprise service.

## Finance

The new model uses month-indexed cash schedule assumptions, adoption ramp and separate cash realization, buyer TCO, seller contribution, discounted capacity NPV, sustainable payback, 12–60-month forecast, two-input sensitivity and seeded uncertainty. [Editable Excel workbook](reports/Deal_Room_Financial_Model.xlsx) · [Formula reconciliation](reports/Deal_Room_Financial_Model.json).

All five scenarios and model inputs are fictional/hypothetical. Capitalized labor capacity is not observed cash savings; simulation-derived positive-NPV proportions are not calibrated win probabilities. The original 50% illustrative example remains available in the academy, distinct from the new adoption-ramp case.

## Run locally

Node 24 + Python 3:

```bash
npm ci --ignore-scripts
npm test
npm run build
python -m http.server 8765
```

Open the root page or studio.html. The static server does not run the workspace API; you need a serverless deployment and a dedicated Postgres database to use it. See [API and deployment](docs/ENTERPRISE-RELEASE.md). For browser tests install Playwright and Chromium, then run `BASE_URL=http://127.0.0.1:8765 python browser-enterprise.py` plus `python browser-v2.py` and `BASE_URL=http://127.0.0.1:8765 python browser-lab.py`.

[Commercial intelligence release matrix and boundaries](docs/INTELLIGENCE-RELEASE.md)

## Verification

- 162 local deterministic tests (128 retained, 34 new in intelligence release 4.0).
- Workbook: 2,036 numeric comparisons against the new financial engine, four configurations, tolerance 1e-6.
- Browser and deployment results are recorded in [GitHub Actions](https://github.com/aahanaahir22/the-deal-room/actions). Passing local rules tests do not prove hosted authentication or database behavior.
- Independent peer evaluations are pending. No real deal, customer, revenue, or certification claimed.

[Release 2.1 archive](docs/RELEASE-2.1-ARCHIVE.md) · [Technical architecture](docs/ARCHITECTURE.md) · [Prior independent reviewer protocol](docs/PEER-EVALUATION.md) · [Sourced account research](docs/ACCOUNT-RESEARCH.md)

