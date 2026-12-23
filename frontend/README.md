# Frontend

NightWatch's responsive React, TypeScript, Vite, and Tailwind dashboard. The local demo uses deterministic display fixtures and never executes infrastructure actions. The API remains authoritative for permissions, policy, and workflow state.

## Run and verify

Requires Node.js 22+ and npm 10+.

```sh
npm ci
npm run dev
npm run build
npm test
```

Vite serves the application at `http://localhost:5173`. Production assets are generated under `dist/`. `Dockerfile` builds static assets and serves them with Nginx; `nginx.conf` supports client-side routes.

## Routes

- `/incidents`: active/history list, severity, status, service, occurrence count, text search, status and severity filters.
- `/incidents/:incidentId`: timeline, evidence references and freshness, report facts, hypotheses/uncertainty, proposal details, dry-run limitations, approval/rejection review, and lifecycle/verification state.
- `/automation`: contract scope, expiry, use limits, preconditions, status, and revocation affordance.
- `/audit`: searchable and filterable event, actor, subject, incident, request ID, and redacted details.

The app has shared loading, retryable error, empty, filtered-empty, partial report, stale evidence, denied, expired, conflict (through API error), and success/notice presentation. Layouts adapt to mobile widths and controls use labels and focus states.

## API configuration

Configuration is in `src/api.ts`, separate from page presentation:

- `VITE_API_MODE=mock` (default): deterministic local fixtures; approval and revocation requests are denied and no action is simulated.
- `VITE_API_MODE=api`: use the server.
- `VITE_API_BASE_URL`: optional browser-reachable API origin; requests append `/api/v1`.

The API client uses the documented v1 concepts and error envelope: incidents, incident detail, automation contract list/proposal/revocation, audit, and proposal approve/reject. It never sends actor identity and shows server errors without changing workflow state locally. The canonical contract schemas exist, but concrete endpoint paths, response envelopes, authentication integration, and OpenAPI generation await the backend/API implementation. The current remote paths are integration assumptions collected in `src/api.ts` and must be checked with the API owner before connecting a live deployment. No secret may be placed in a `VITE_` variable or shipped to the browser.

## Ownership and safety

The frontend owns navigation, display, accessible interaction, and basic input bounds. It does not authorize users, change workflow state, decide policy, or execute infrastructure operations. Approvals display the exact proposal ID/version, digest, parameters, resource scope, risk, and expiry. The authenticated backend must derive actor identity and revalidate every decision.

The current local mock displays proposals and contracts for UX review but deliberately refuses write requests. The contract editor only proposes a pending contract through the authenticated API; activation still requires separate backend authorization. The API README does not define contract approval request details, so no contract activation control is exposed.

## Integration checklist for API owners

The API README names these resources but does not specify concrete paths or response envelopes. The paths below are the frontend adapter's current proposal and need team confirmation before API mode is enabled.

| Operation | Expected request | Expected response |
| --- | --- | --- |
| `GET /api/v1/incidents` | Pagination/filter query parameters to be agreed | `{ "items": IncidentRecord[], "next_cursor?": string }` |
| `GET /api/v1/incidents/{incident_id}` | Opaque `inc_` ID | Current UI expects an aggregate `IncidentDetail`: incident, timeline, evidence, optional report/proposal/dry run, executions, and verification. Backend docs name these as resources but do not define an aggregate. |
| `GET /api/v1/automation/contracts` | Pagination/filter query parameters to be agreed | `{ "items": AutomationContract[], "next_cursor?": string }` |
| `POST /api/v1/automation/contracts/propose` | `schema_version`, failure signature, account/resource scope, action ID, parameter constraints, preconditions, start/expiry, use limit | `AutomationContract` in `PENDING_APPROVAL`; creator identity is server-derived. |
| `POST /api/v1/automation/contracts/{contract_id}/revoke` | `{ "version": number }` | Updated contract or `204`; revocation must be atomic and authorized. |
| `GET /api/v1/audit` | Bounded pagination and filters to be agreed | `{ "items": AuditEvent[], "next_cursor?": string }` |
| `POST /api/v1/remediation/proposals/{proposal_id}/approve` or `/reject` | `{ "schema_version":"1.0", "decision":"APPROVE"|"REJECT", "proposal_version":number, "parameter_digest":string, "comment?":string }` | Approval record or `204`; server verifies the exact current proposal and derives actor/role. |

All records use documented v1 schemas and uppercase statuses. API errors use the documented `{ "error": { "code", "message", "request_id", "retryable" } }` envelope. The backend must enforce authorization, optimistic version checks, approval expiry/replay rules, CSRF protections where applicable, and policy; client values never establish actor identity.

**Authentication needs confirmation:** the architecture leaves the identity/session provider open. The current adapter sends no bearer token and uses browser fetch's default same-origin credential mode. Before cross-origin API use, agree on the existing session or token mechanism, credential forwarding, allowed CORS origins, and CSRF handling. Do not add credentials to `VITE_` settings.

**Ports and settings:** Vite dev server and the Compose frontend use host port `5173`; PostgreSQL uses `5432`; the API is not present in this scaffold and `8000` is only a suggested local port, not a contract. `VITE_API_MODE` and `VITE_API_BASE_URL` are build-time browser settings. Compose uses `FRONTEND_PORT`, `POSTGRES_PORT`, `POSTGRES_DB`, `POSTGRES_USER`, and `POSTGRES_PASSWORD`. The root `.env.example` already documents backend categories such as `DATABASE_URL`, `AWS_REGION`, `AI_PROVIDER`, `ALLOW_INFRASTRUCTURE_WRITES`, and `AUTOMATION_ENABLED`; those are not consumed by this frontend-only stack.
