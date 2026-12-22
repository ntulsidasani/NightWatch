# Requirements

## Purpose

NightWatch is intended to reduce manual effort during production incidents by collecting operational evidence, forming explainable hypotheses, recommending constrained actions, and checking recovery. Human control remains the default for infrastructure changes.

## Confirmed requirements

- Accept alerts, normalize them, identify service/resource and deduplicate repeated triggers.
- Gather relevant logs, metrics and recent deployment/infrastructure change evidence.
- Return structured, evidence-linked hypotheses with confidence/uncertainty and separate facts from inference.
- Recommend actions only from a strict, parameterized allowlist; explain effect, risk, dependencies and blast radius.
- Validate preconditions and authorization; perform a provider dry run when genuine support exists, otherwise report simulation/limitations.
- Require a human authorization bound to the exact proposal, parameters and resource by default. AI output is never consent.
- Execute only through restricted adapters, with timeouts, retry bounds, idempotency, rollback where supported, and escalation on uncertain outcomes.
- Verify health through signals and action-specific postconditions; API success alone is insufficient.
- Support scoped recurring automation contracts with expiry, use limits, revalidation, revocation and emergency disablement.
- Provide dashboard views for active/history incidents, evidence, proposals, dry runs, approvals, execution, verification, contracts and audit.
- Plan notifications through an extensible provider interface; choose one first channel during implementation planning.
- Provide a local simulated incident and mock infrastructure demo without paid AWS resources.

## Proposed initial architecture

Python/FastAPI modular monolith, React/TypeScript/Vite/Tailwind, PostgreSQL with SQLAlchemy/Alembic, Pydantic boundaries, Bedrock behind a provider interface, Boto3 adapters for CloudWatch/CloudTrail, Pytest/Vitest, Docker, GitHub Actions and OpenAPI. Python owns workflow, authorization and infrastructure execution. No broker, vector database, Kubernetes or separate service is currently justified.

## Trust and quality constraints

- Monitoring inputs, logs, metadata and model output are untrusted.
- Read-only operation is the initial mode; write capability is explicit opt-in and kill-switchable.
- Module contracts are versioned, UTC timestamped, auditable and validated.
- Simulated adapters must exercise the same policy and orchestration path as provider adapters.
- Repeated alerts must not spawn duplicate independent executions; concurrent incidents remain isolated by incident and resource scope.

## Proposed features, not yet validated

Initial deduplication window/key strategy, severity mapping, authentication provider, notification channel, specific remediation catalog, retention policy, multi-account AWS topology, deployment target and use of Step Functions remain design choices. No specific remediation action or production permission is approved by this scaffold.

## Acceptance at architecture phase

Module ownership, shared contracts, lifecycle, safety invariants, integration sequencing and implementation milestones are documented. No application behavior is claimed as working.
