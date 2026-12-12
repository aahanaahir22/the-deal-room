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
