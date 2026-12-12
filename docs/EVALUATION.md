# Evaluation
Local run on Node v24.24.0: 31/31 new deterministic commercial tests passed, plus 6/6 legacy financial tests. Test names encode expected outcomes; assertions verify actual results. Run `npm test` and `npm run build`.
The included browser-v2.py checks a full deal journey, state persistence, exports, account draft, chapter routes across viewports, legacy baseline, and static downloads. Local Chromium wrapper exists but its executable is absent; this suite has not been certified as passed. Install a working Playwright browser and run against a local server or set BASE_URL.
No independent participant results or Lighthouse score are claimed.
