# Development roadmap

Dependencies are sequential where contracts or safety gates are shared; module-local work can proceed in parallel once those interfaces are baselined.

## Milestone 1 — Architecture and repository setup

- **Prerequisites:** none.
- **Modules:** all documentation owners.
- **Goals/deliverables:** requirements, boundaries, contracts, safety, contribution rules, roadmap and repo scaffold.
- **Acceptance:** every module has ownership/interfaces/tests; incident flow and trust boundaries are reviewable; no application functionality claimed.
- **Risks/dependencies:** unresolved auth, dedupe and action policy decisions. This milestone is represented by the current scaffold and still needs stakeholder review.

## Milestone 2 — Monitoring and incident records

- **Prerequisites:** confirm event/dedupe semantics and contract v1.
- **Modules:** Monitoring and Incidents in parallel; API skeleton can follow stable use cases.
- **Goals/deliverables:** normalized events, mock ingestion, repeat detection, persisted incident lifecycle and timeline.
- **Acceptance:** repeated event is traceable without duplicate workflows; independent incidents remain separate; transitions are versioned.
- **Risks/dependencies:** source identity, severity mapping, race handling and persistence retention.

## Milestone 3 — AI investigation

- **Prerequisites:** incident and evidence ports; data handling/redaction policy.
- **Modules:** Investigation alongside frontend read-only incident/evidence views.
- **Goals/deliverables:** bounded evidence correlation, fake provider, Bedrock adapter, structured report and citations.
- **Acceptance:** invalid model output is rejected; facts cite evidence; uncertainty and missing data are visible; prompt injection cannot authorize work.
- **Risks/dependencies:** sensitive log data, provider availability/cost and evidence freshness.

## Milestone 4 — Remediation safety

- **Prerequisites:** approved identity/approval model and candidate action review.
- **Modules:** Remediation and API approval endpoints; Automation can define contract interface but must not activate yet.
- **Goals/deliverables:** registry, validation, mock dry run, exact approval binding, kill switch and idempotent mock execution.
- **Acceptance:** default write disabled; invalid/replayed/mismatched approval and unknown action cannot execute; dry-run limitations are explicit.
- **Risks/dependencies:** action blast radius, provider dry-run semantics and atomic persistence.

## Milestone 5 — Dashboard

- **Prerequisites:** stable read and approval API contracts.
- **Modules:** Frontend with API owners in parallel.
- **Goals/deliverables:** incident list/detail, evidence, proposal, dry run and explicit approval/rejection states.
- **Acceptance:** user can understand facts vs hypotheses and exact approved payload; loading/error/denial/expiry states are covered.
- **Risks/dependencies:** authentication and accessibility.

## Milestone 6 — Verified remediation

- **Prerequisites:** safety review, approved action catalog, restricted test environment and role design.
- **Modules:** Remediation, Monitoring verifier ports, Incidents, Notifications.
- **Goals/deliverables:** restricted adapter, bounded execution, postcondition/health verification, audit and escalation.
- **Acceptance:** successful API call alone cannot resolve; ambiguous or failed check escalates; write permission is least privilege.
- **Risks/dependencies:** provider consistency, stale metrics, rollback limitations and credential isolation.

## Milestone 7 — Recurring incident automation

- **Prerequisites:** verified action and failure signatures, contract approval policy, kill switch and audit.
- **Modules:** Automation, Remediation, API/Frontend.
- **Goals/deliverables:** narrow contracts, expiry/use limits, revalidation, atomic revocation and emergency disablement.
- **Acceptance:** expired/revoked/exhausted/mismatched contract cannot authorize; every automatic run shares all remediation gates and is audited.
- **Risks/dependencies:** false signature matches and race between revocation and execution.

## Milestone 8 — Integration and deployment

- **Prerequisites:** mock end-to-end path and security review.
- **Modules:** all, with Infrastructure/CI work parallel to scenario hardening.
- **Goals/deliverables:** Docker local demo, Pytest/Vitest integration suites, GitHub Actions, selected AWS integration and deployment/runbooks.
- **Acceptance:** paid-cloud-free demo; documented AWS permissions; safety tests pass; backup, monitoring, secret and rollback practices are reviewed.
- **Risks/dependencies:** cost, account topology, availability and operational ownership.

## Parallel work guidance

After contract v1, Monitoring and incident state modeling can proceed in parallel. Frontend read-only views can follow the incident query contract. Investigation can build against fake evidence independently. Remediation can build against mock adapters once approval and action schemas are fixed. Automation should follow the remediation gates rather than race them. Cross-module changes require a contract owner and coordinated PRs per `CONTRIBUTING.md`.
