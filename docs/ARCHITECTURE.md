# Architecture
The static chapter router is preserved. The new modules use a reducer-like transition function and scenario-specific state, with financial modeling independent of rendering.
```mermaid
flowchart LR
  A[Scenario dossier] --> B[Discovery evidence]
  B --> C[Qualification gates]
  C --> D[Scoped solution review]
  D --> E[Versioned commercial terms]
  E --> F[Exact-revision approval]
  F --> G[Procurement approval]
  G --> H[Executive decision]
  H --> I[90-day pilot review]
  I --> J[Expansion gate]
```
The browser stores one simulation state per scenario locally. No backend, API key, real customer information or outbound communication is required. HTML exports contain escaped user input and can be printed/saved as PDF. This is an illustrative simulator, not a production CRM or contracting system.
