# Integration plan

## Example: payment service returns HTTP 500

1. Monitoring validates the alert envelope, normalizes service/resource/time and calculates a configured deduplication key.
2. Incidents attaches a repeat to a matching open incident or creates a new `DETECTED` record with a durable event reference.
3. Investigation asks monitoring/provider read interfaces for bounded logs and metrics around the incident window, and queries recent deployment/infrastructure changes through a change-history interface.
4. The AI provider receives bounded, provenance-labelled evidence and returns a schema-validated report. Facts, hypotheses, confidence and unresolved evidence are distinct.
5. The report may nominate a candidate action. Remediation checks that identifier and exact parameters against its registry, resource scope, current preconditions and policy.
6. Remediation performs a genuine provider dry run where available; otherwise it reports validation/simulation and limitations. No proposal is executable solely because the model recommended it.
7. The API exposes proposal details. An authenticated authorized human approves or rejects the exact immutable proposal version. Approval is persisted and bound to its parameter/resource digest.
8. Before writing, remediation checks the kill switch, approval, action allowlist, current preconditions and idempotency key again. A recurring contract may supply policy authorization only when valid and must pass the same write checks.
9. Restricted adapter executes within timeout/retry bounds. Result is persisted before returning; uncertain provider outcomes are reconciled by idempotency key or escalated.
10. Verification evaluates fresh monitoring signals and action-specific postconditions. Only passing checks resolve the incident.
11. Incidents records transitions and audit references; Notifications sends appropriate alert, approval, outcome or escalation messages.
12. After review, an engineer may create a proposed narrowly scoped automation contract; a separate explicit approval activates it.

## Module interaction diagram

```mermaid
flowchart LR
  Source --> Monitoring --> Incidents
  Monitoring -->|evidence port| Investigation
  Incidents --> Investigation
  Investigation -->|report/candidate| Incidents
  Incidents --> Remediation
  Automation -->|contract decision| Remediation
  API -->|approve / reject| Remediation
  Remediation -->|restricted calls| Adapter[Mock or AWS adapter]
  Adapter --> Remediation
  Remediation -->|execution / verification| Incidents
  Incidents --> Notifications
  UI[Frontend] <--> API
  API --> Incidents
```

## Sequence diagram

```mermaid
sequenceDiagram
  autonumber
  participant Alert as Alert source
  participant Mon as Monitoring
  participant Inc as Incidents
  participant Inv as Investigation
  participant Rem as Remediation
  participant API as API/UI
  participant Adapter as Mock/AWS adapter
  Alert->>Mon: trigger
  Mon->>Mon: normalize + dedupe
  Mon->>Inc: event and evidence references
  Inc->>Inv: request investigation
  Inv->>Mon: fetch bounded evidence
  Inv-->>Inc: report with provenance and uncertainty
  Inc->>Rem: candidate + evidence context
  Rem->>Adapter: precondition and dry-run request
  Adapter-->>Rem: result + dry-run capability detail
  Rem-->>API: immutable proposal
  API->>Rem: authenticated approve/reject
  Rem->>Rem: validate digest, role, kill switch, single-use
  Rem->>Adapter: idempotent restricted execution
  Adapter-->>Rem: execution result
  Rem->>Adapter: fresh health + resource postconditions
  Adapter-->>Rem: verification evidence
  Rem-->>Inc: outcome
  Inc->>Inc: persist transition and audit references
```

## State transitions

```mermaid
stateDiagram-v2
  [*] --> DETECTED
  DETECTED --> INVESTIGATING
  INVESTIGATING --> AWAITING_APPROVAL: safe proposal available
  INVESTIGATING --> ESCALATED: no safe or confident path
  AWAITING_APPROVAL --> REMEDIATING: approval valid and exact
  AWAITING_APPROVAL --> REJECTED: rejected
  AWAITING_APPROVAL --> EXPIRED: deadline
  REMEDIATING --> VERIFYING: outcome known
  REMEDIATING --> ESCALATED: failure/ambiguous
  VERIFYING --> RESOLVED: checks pass
  VERIFYING --> ESCALATED: fail/stale/timeout
```

## API contracts

Canonical schemas and error envelope are in [api-contracts.md](api-contracts.md). API handlers expose incident list/detail/timeline, report/evidence references, proposals and dry-run results, approval/rejection, execution/verification history and contract management. Use authenticated actor context; never accept actor identity from an untrusted request body. HTTP resources are versioned under `/api/v1`; wire schemas carry `schema_version`.

## Database ownership

Incidents owns incident records, status transitions and timeline references. Monitoring owns normalized ingestion/deduplication state. Investigation owns report metadata and evidence references (subject to retention/redaction policy). Remediation owns proposal, approval, execution and verification records. Automation owns contract records and usage state. Notifications owns delivery attempts/status. Modules expose application/repository interfaces; no other module writes their tables. Use transactions for each module’s invariants and outbox-like delivery only if later justified; no broker is required now.

## Errors, retries and execution ordering

Use typed errors with stable codes such as `VALIDATION_ERROR`, `NOT_FOUND`, `CONFLICT`, `FORBIDDEN`, `POLICY_DENIED`, `PROVIDER_UNAVAILABLE`, `TIMEOUT`, `STALE_EVIDENCE` and `INTERNAL_ERROR`. Return request/correlation IDs and safe messages; never leak provider secrets. Retry only bounded transient read or idempotent operations with backoff. Do not blindly retry an ambiguous write; reconcile by idempotency key or escalate. Persist state transitions and audit evidence around side effects. Approval is consumed atomically before execution; recovery verification follows execution and precedes `RESOLVED`.

## Simultaneous incidents and repeated alerts

Deduplicate repeat events through a deterministic source/service/resource/signature key plus a configurable time window. Attach repeats to an open incident while incrementing occurrence count and preserving each event reference. Do not merge solely by message text. Distinct incidents can investigate concurrently. Before execution, acquire a resource/action scoped lease or equivalent database constraint; reject or queue conflicting writes. Repeated execution for the same idempotency key returns the recorded result. Correlation thresholds, lock expiry and behavior for a repeat arriving during verification remain open decisions.

## Mocking and integration testing

Use deterministic fake alert, log/metric/change-history, AI, notification and infrastructure adapters. The local demonstration must exercise the same module policy and orchestration path as AWS adapters. Integration scenarios cover duplicate alerts, two simultaneous unrelated incidents, same-resource conflict, evidence unavailable, injection-bearing logs, malformed AI reports, approval mismatch/replay/expiry, dry-run unsupported, provider timeout after write, kill switch, contract revocation and verification failure. These are planned tests, not present test results.

## Deployment architecture

Initial local shape: frontend, one backend and PostgreSQL, with in-process mock adapters. Production AWS shape is TBD; prefer a single backend deployment, read-only integrations and separately scoped executor credentials. Docker and GitHub Actions are planned. No resources are provisioned by this scaffold.
