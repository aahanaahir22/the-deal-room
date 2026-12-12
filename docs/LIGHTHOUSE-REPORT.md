# Lighthouse audit
Use a clean Chromium profile and mobile Lighthouse. The CI audit runs against the local served build; a separate production audit can use the public URL. Record all four categories, exact URL, Lighthouse version and date. Targets: performance 95+, accessibility 100, best practices 100, SEO 100. No results are claimed before a successful audit.

Initial measured CI build (not public URL): Lighthouse 12.8.2, mobile defaults, 2026-12-12 11:10:46 UTC, http://127.0.0.1:8765/. Performance 98, accessibility 100, best practices 96, SEO 100. [Run](https://github.com/aahanaahir22/the-deal-room/actions/runs/48967104061). Public production measurement pending.

## Production audit
Lighthouse 12.8.2, mobile defaults, 2026-12-12 11:21:57 UTC, public URL https://the-deal-room-sigma.vercel.app/ (release commit 52bd572). Performance 100; Accessibility 100; Best practices 100; SEO 100. [Public production report and JSON artifact](https://github.com/aahanaahir22/the-deal-room/actions/runs/48967992665). The first production audit attempt failed before producing scores; the rerun after deployment succeeded. These are measurements of the landing page under the audit environment, not guarantees of performance for all devices or individual interactive chapters.
Final pre-release CI-served build: 99 / 100 / 100 / 100. [Final regression and audit](https://github.com/aahanaahir22/the-deal-room/actions/runs/48967872094). Initial audits had a favicon 404; an explicit favicon and lazy simulator module loading resolved the best-practices issue and reduced initial page work.
