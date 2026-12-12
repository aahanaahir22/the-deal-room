# The Deal Room
A public, self-contained simulated enterprise sales engagement by Aahana Ahir. Northline Distribution Group is fictional; all commercial terms and financial projections are illustrative.
## Run
Node 24 or newer: `npm test` and `npm run build`. Serve with `python -m http.server 8765` from this folder and open localhost:8765. No secrets, paid API, authentication or database.
## Experience
Fourteen chapters: account research, prioritized opportunity, buying committee, MEDDPICC/SPIN discovery, scoped product narrative, RFQ demo, ROI, category-level competition, proposal, negotiation, mutual action plan, customer success and executive brief. The resource library contains fifteen-slide pitch (editable PPTX and PDF) and twelve concise commercial documents.
## Calculation
Annual modeled labor value = monthly RFQ volume × minutes saved ÷ 60 × loaded labor rate × 12. Cost = first-year subscription + implementation. ROI = (value − cost) / cost; payback = upfront cost/monthly modeled value. Base: 300 RFQs, 15 minutes, $40 hourly, $18,000 annual and $6,000 implementation => $36,000 labor value, $24,000 cost, $12,000 net, 50% ROI, 8 months payback, 200 RFQs break-even. Released capacity is not necessarily cash savings.
## Architecture
Static semantic HTML, vanilla ES modules and CSS transitions; scenario data in app.js; pure financial calculations in model.js; local storage for simulated checklists. Resources are static, no data leaves the browser.
## Evidence and limits
FreeZone scope based on https://github.com/aahanaahir22/freezoneb2b and its documented marketplace MVP. Enterprise security, integrations, actual supplier onboarding and payment readiness are open dependencies. No real deal, customer, revenue, or certification is claimed. No real orders are placed. Competitor comparison is deliberately category-level.

## Live production
https://the-deal-room-sigma.vercel.app/

## Verification
- 6/6 financial-model unit tests passed; JavaScript syntax checks passed.
- Public deployment opened successfully. Live browser checks confirmed three ROI scenarios, stakeholder selection, rejected late-delivery offer, compliant offer handoff, objection feedback, discount escalation, milestone persistence and presentation navigation.
- Local Playwright runner could not launch the missing Chromium binary. The browser test is included for future automated runs; mobile and Lighthouse scores are not claimed.

## Pastel editorial redesign
The experience uses 14 individual hash-addressed chapter scenes, a page wipe transition, animated editorial illustrations, cursor and parallax effects, a persistent chapter navigator, fluid breakpoints and reduced-motion support. Verified all 14 live chapter routes; confirmed one visible chapter and no horizontal overflow at the tested desktop viewport. Financial inputs and the hero business-case chart share the same model.

## 2.0 commercial decision lab
Start at [Live Deal Simulator](https://the-deal-room-sigma.vercel.app/#simulator) or [Account dossiers](https://the-deal-room-sigma.vercel.app/#research). Five fictional scenarios share the same evidence-based transition engine while maintaining separate browser-local state. Unlike the original checklist, MEDDPICC evidence, budget, technical review, business case, exact revision approvals and procurement gates control actual progression. A loss, postponement or disqualification is legitimate. The ROI model handles adoption, realization, implementation delay, recurring costs and term/discount. Reports are editable HTML, printable to PDF.
Verification: 37/37 deterministic tests and syntax build passed; [browser regression CI](https://github.com/aahanaahir22/the-deal-room/actions/runs/48965366331) passed the full deal workflow and 16 routes at three viewport sizes. Independent testing and Lighthouse measurement remain pending.

Three illustrative prospect dossiers use official public sources; they are not actual accounts or verified buying intent. No outreach is sent. The legacy chapters and static pitch resources remain available.
- [Architecture](docs/ARCHITECTURE.md)
- [Sales methodology](docs/SALES-METHODOLOGY.md)
- [Scenarios](docs/SCENARIOS.md)
- [Account research](docs/ACCOUNT-RESEARCH.md)
- [Financial model](docs/FINANCIAL-MODEL.md)
- [Negotiation rules](docs/NEGOTIATION-RULES.md)
- [Evaluation](docs/EVALUATION.md)
- [Recruiter guide](docs/RECRUITER-GUIDE.md)
- [Independent evaluation materials](docs/PEER-EVALUATION.md)
- [Release notes](docs/RELEASE-NOTES.md)

## 2.1 commercial decision lab
Seven separate stakeholder confidence models; six connected negotiation rounds per case; structured reciprocal commitment rules; exact revision snapshots covering payment, scope, pilot, renewal and support; 36-month cost and realized capacity view; adoption-delay sensitivity matrix; 17 on-demand commercial PDF resources. The original 37 tests remain and 50 further tests cover the new modules. Run `npm test` and `npm run build`. The downloadable pitch deck uses the adoption-adjusted Northline case (5.2% modeled year-one ROI), distinct from the original theoretical 50% example.
- [Stakeholder model](docs/STAKEHOLDER-MODEL.md)
- [PDF generation](docs/DOCUMENT-GENERATION.md)
- [Lighthouse methodology](docs/LIGHTHOUSE-REPORT.md)

Captured during the passing browser regression, not a design mockup:

![Actual stakeholder relationship network](docs/screenshots/stakeholder-network.jpg)

**Verified release:** [87/87 automated logic tests plus browser QA](https://github.com/aahanaahir22/the-deal-room/actions/runs/48967872094). Public mobile-profile Lighthouse (12.8.2, 12 December 2026): [100 performance, 100 accessibility, 100 best practices, 100 SEO](https://github.com/aahanaahir22/the-deal-room/actions/runs/48967992665). Scope: public landing-page measurement, not every interactive chapter. Independent reviewer study remains pending; see [protocol](docs/PEER-EVALUATION.md) and [recording worksheet](docs/peer-evaluation-record.csv).
