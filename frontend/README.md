# Frontend

Planned React, TypeScript, Vite and Tailwind dashboard. No UI is implemented in this architecture phase.

## Routes

- `/incidents`: active/history list, severity, status, service, occurrence count and filters.
- `/incidents/:incidentId`: timeline, evidence references, investigation report, hypotheses/uncertainty, proposal/dry-run, approval controls and execution/verification.
- `/automation`: contract list and detail with exact scope, expiry, uses, status and revocation.
- `/audit`: authorized searchable action history and actor/result evidence.

## Components and states

Expected components include application shell/navigation, incident table, severity/status badges, timeline, evidence viewer, hypothesis panel, proposal/risk panel, dry-run limitations panel, approval/rejection dialog, verification status, contract editor/revoker and audit table. Represent loading, empty, partial data, stale evidence, denied, expired, conflict, error and success states explicitly. Approval UI must display the exact immutable action, parameters, resource scope, risk and expiration and require an explicit user action.

## API dependencies

Use typed clients generated from or checked against FastAPI OpenAPI when available. Planned dependencies: incident list/detail, report/evidence, proposal/dry-run, approval/rejection, execution/verification, contracts and audit. The server remains authoritative for permissions and policy; hide/disable affordances for usability only.

## Ownership and tests

Frontend owns presentation, navigation, accessible interaction and client-side display validation. It must not own workflow state transitions or authorization. Use Vitest and Testing Library for components, states, and exact approval payload display; mock API responses including denial/timeout. Add browser-level workflow tests when the backend contract stabilizes. No secret is shipped to the browser.
