# Architecture

## System shape

Start as a modular monolith: one Python backend deployment, explicit in-process module interfaces, and a separately built browser client. A module owns its business rules and persistence access. Shared DTOs are canonicalized in `docs/api-contracts.md`; implementation may later generate or centralize Pydantic representations. API handlers authenticate, validate and delegate. The incident coordinator sequences workflows but does not decide whether an action is safe. Remediation enforces that policy at the write boundary.

```mermaid
flowchart TB
  subgraph External[External systems and untrusted inputs]
    Alert[Monitoring alerts]
    CW[CloudWatch logs and metrics]
    CT[CloudTrail changes]
    Model[Bedrock provider]
    Cloud[AWS resources]
  end
  subgraph Backend[Python modular monolith: trusted policy code]
    API[FastAPI: auth, request validation]
    Inc[Incidents: lifecycle coordinator]
    Mon[Monitoring: normalize, collect, deduplicate]
    Inv[Investigation: evidence correlation, hypotheses]
    Auto[Automation: scoped contract decisions]
    Rem[Remediation: allowlist, approval, execution, verify]
    Notif[Notifications: provider interface]
    API --> Inc
    Mon --> Inc
    Inc --> Mon
    Inc --> Inv
    Inc --> Rem
    Inc --> Notif
    Auto --> Rem
  end
  UI[React dashboard] --> API
  Alert --> Mon
  Mon --> CW
  Inv --> CW
  Inv --> CT
  Inv --> Model
  Rem -->|restricted adapter only| Cloud
  Inc --> DB[(PostgreSQL)]
```

## Module responsibilities and dependencies

| Module | Owns | May call | Must not own |
|---|---|---|---|
| Monitoring | Ingestion, normalization, evidence references, deduplication | Provider read adapters; incidents trigger interface | Diagnosis, approval or writes |
| Incidents | Records, transitions, timeline, orchestration, persistence ports | Monitoring, investigation, remediation, notifications | Provider-specific remediation policy |
| Investigation | Evidence correlation, structured hypotheses and recommendations | Monitoring evidence ports, change-history adapter, AI provider | Approval or infrastructure writes |
| Remediation | Action registry, policy checks, approval validation, execute and verify | Restricted provider adapter; incident audit port | Arbitrary model-supplied commands |
| Automation | Contract lifecycle, scope, expiry, counters, revocation | Incidents and remediation policy interface | Direct infrastructure execution or safety bypass |
| Notifications | Message formatting/routing and delivery result | Provider adapter | Incident truth or authorization |
| API | Authenticated HTTP boundary and response mapping | Incident/remediation/automation application interfaces | Business workflows or direct database writes |
| Frontend | Operator views and user interactions | Versioned API | Authorization decisions |

Dependencies point inward through typed interfaces. Avoid circular module imports: incidents coordinates; modules return results/events. Database access is through module-owned repositories; shared records are not updated through another module’s tables. Audit events are append-oriented and associated with the action flow.

## Trust boundaries

1. Alert payloads, logs, metrics labels, CloudTrail details and resource metadata are untrusted; parse, bound and sanitize them.
2. Model output is untrusted and advisory. Validate schema, evidence references and action identifiers; never treat text as permission.
3. Browser/API callers are untrusted until authenticated and authorized by a server-side role check.
4. Remediation is a privileged boundary. Separate read-only investigation credentials from narrowly scoped write credentials and revalidate on every execution.
5. Provider APIs can fail or return stale signals. Persist state and use explicit timeouts, bounded retries and verification.

## Incident lifecycle

```mermaid
stateDiagram-v2
  [*] --> DETECTED
  DETECTED --> INVESTIGATING
  INVESTIGATING --> AWAITING_APPROVAL: eligible proposal
  INVESTIGATING --> ESCALATED: unknown / unsafe / evidence insufficient
  AWAITING_APPROVAL --> REJECTED: human rejects
  AWAITING_APPROVAL --> REMEDIATING: exact valid approval
  AWAITING_APPROVAL --> EXPIRED: approval window elapsed
  REMEDIATING --> VERIFYING: execution accepted
  REMEDIATING --> ESCALATED: failure / uncertain result
  VERIFYING --> RESOLVED: all postconditions pass
  VERIFYING --> ESCALATED: timeout or checks fail
  REJECTED --> [*]
  EXPIRED --> [*]
  RESOLVED --> [*]
  ESCALATED --> [*]
```

Repeated alerts attach to an active incident when a deterministic configured deduplication key and bounded time window match. Concurrent independent failures create separate incident records; resource/action idempotency keys prevent conflicting duplicate writes. Correlation policy and conflict handling require implementation decisions.

## Module interaction

```mermaid
sequenceDiagram
  participant S as Alert source
  participant M as Monitoring
  participant I as Incidents
  participant V as Investigation
  participant A as Automation
  participant R as Remediation
  participant H as Human via API/UI
  participant P as Provider adapter
  S->>M: alert payload
  M->>M: validate, normalize, deduplicate
  M->>I: IncidentEvent + evidence references
  I->>V: investigate incident/evidence window
  V-->>I: evidence-linked report and candidates
  I->>R: candidate proposal for deterministic policy checks
  A-->>R: scoped contract decision, if matching
  R->>P: preconditions and dry-run/simulation
  R-->>H: exact proposal and limitations (human path)
  H->>R: approve/reject exact proposal
  R->>P: one idempotent restricted execution
  R->>P: health signals and action postconditions
  R-->>I: execution and verification results
  I->>I: transition, append timeline/audit references
```

## Deployment and scaling

Local development should run backend, frontend and PostgreSQL in Docker, with a mock monitoring/provider adapter and scripted AI provider. AWS deployment shape is not selected. Begin with one backend process and ordinary horizontal scaling only once concurrency and scheduler/lease requirements are known. Step Functions is an evaluation option if durable waits, long-running orchestration or operational visibility justify its added AWS coupling; it is not required initially.

## Technology compatibility

The requested stack fits a modular monolith: FastAPI exposes OpenAPI; Pydantic validates requests and model outputs; SQLAlchemy/Alembic supports PostgreSQL persistence; Boto3 isolates AWS clients; React/Vite and Vitest support the dashboard. Pin compatible versions at implementation time. Keep Bedrock behind an interface so local tests use deterministic fakes. Authentication choice and notification provider are unresolved. No runtime dependency tree is created in this phase.
