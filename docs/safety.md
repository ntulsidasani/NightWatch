# Safety and security model

This document defines mandatory architecture constraints for any future implementation. It does not certify an implementation.

## A. Read-only default

Initial operation is investigation-only. Infrastructure-changing capabilities remain disabled unless an explicit deployment configuration enables them. The default `.env.example` sets `ALLOW_INFRASTRUCTURE_WRITES=false` and `AUTOMATION_ENABLED=false`. Missing, malformed or unavailable configuration must fail closed. No production credentials belong in the repository.

## B. Explicit action allowlist

Only statically registered action identifiers may be considered. Every action has a strict Pydantic parameter schema, resource scope, preconditions, timeout, retry budget, expected postconditions and rollback/escalation description. AI output can name a candidate but cannot define a new action or provide unrestricted shell commands. Reject unknown fields, resources, parameters and unsupported actions.

## C. Exact approval gate

Approval is a server-validated record bound to proposal ID and version, action ID, canonical parameter digest, exact affected resources, incident, approver identity/role, decision and expiry. Any proposal mutation invalidates prior approval. The approval endpoint rechecks authorization and policy immediately before execution. AI-generated prose, UI state or a generic “yes” signal is not consent. Concurrent approval consumption is atomic and single-use.

## D. Dry run and truthful limitations

Use provider-native dry-run with the same restricted execution identity where the provider truly supports it. Otherwise run validation/simulation and label it as such; record which effects and permissions were not proven. Revalidate preconditions immediately before execution because a prior dry run may be stale.

## E. Least privilege

Use separate read-only roles for monitoring/investigation and a narrowly scoped executor identity for registered writes. Restrict account, region, resource tags/IDs and operations. Do not let the API process or AI provider hold broad credentials. Audit role assumptions and deny by default.

## F. Idempotency and concurrency

Require a stable idempotency key bound to incident, proposal/action, resource scope and version. Persist an execution state/lease and consume approval atomically. Retries return the recorded result or resume a safe phase; they must not repeat a completed side effect. Detect concurrent conflicting actions on the same resource and queue or escalate rather than race.

## G. Verification

Verify signals after execution time and require action-specific postconditions. Define bounded polling, freshness and timeout rules. A provider API success is only execution evidence, not recovery proof. If checks disagree, are stale or cannot be read, report uncertain and escalate; do not claim resolved.

## H. Emergency disablement

Provide a centrally enforced kill switch checked at proposal, approval, contract evaluation and immediately before every write. It must stop all automatic and human-approved write execution paths, be fail-closed, observable, auditable and operable without the dashboard. Define who can reset it and how in deployment runbooks.

## I. Recurring automation contracts

Contracts explicitly bind failure signature, tenant/account, resources, action, parameter constraints, preconditions, creator/approver, expiry, maximum uses and revocation state. Revalidate the trigger and all safety rules on each use. No contract broadens action scope or bypasses dry-run, idempotency, kill switch or verification. Expire and revoke atomically; record each match and use.

## J. Auditability

Append auditable events for evidence references, proposal version/digest, policy decision, dry-run type/result, approver identity, execution identity, idempotency key, provider outcome, verification signals and escalation. Protect audit storage from ordinary update/delete paths, restrict access, define retention/redaction and distinguish integrity hashes from cryptographic signatures. Never store credentials or unnecessary raw sensitive logs.

## K. Untrusted data and prompt injection

Treat logs, metric labels, metadata, alerts, provider error text and model explanations as hostile content. Bound size and parsing, redact secrets/PII where policy requires, preserve provenance, and delimit data passed to a model as quoted evidence. Model output is parsed against a strict schema and evidence references must resolve to collected evidence. Never execute text from logs or model output. Do not let retrieved content alter system policy or tool privileges.

## Additional controls

- Authenticate and authorize every API operation with server-side RBAC; record who approved or revoked.
- Protect approval and contract endpoints against CSRF/replay where applicable; use TLS and secure session handling.
- Bound provider calls, payload sizes, costs, concurrency, timeouts and retries.
- Use structured error codes without leaking secrets; keep safe degradation read-only.
- Test denial cases, replay, concurrent consumption, expired contracts, kill-switch activation, stale evidence and failed verification with mocks.
- Local demo defaults to simulated infrastructure and deterministic AI; assert that no network/cloud write adapter can be selected accidentally.
