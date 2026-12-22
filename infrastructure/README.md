# Infrastructure and local development

This directory documents future environment and deployment design. No resources, containers or production credentials are created in the architecture phase.

## Local environment

Plan a Docker Compose development profile for one Python API, React/Vite client and PostgreSQL. Use a mock monitoring adapter, deterministic fake AI provider and simulated infrastructure adapter. Local incidents must follow the same policy and workflow path as future AWS integrations without cloud credentials.

## Environment configuration

`.env.example` contains non-secret local names only. Planned categories include environment, database URL, region, provider selection, write enablement, automation enablement, identity/session settings and log level. Load secrets from a developer secret store or deployment secret manager; never commit values. Fail closed when write settings are missing or invalid.

## AWS integration prerequisites

Before enabling AWS reads, document account/region allowlist, log and metric scope, CloudTrail event access, retention, redaction, network egress, role assumption and audit. Keep investigation role read-only. Executor role is separate and limited to the selected registered action and resources. Do not provision or grant these roles in this phase.

## Deployment/security design

One backend service initially; frontend static hosting is a deployment choice. Define IAM trust and permission boundaries, TLS, session protection, database encryption/backups, audit retention, structured logs, health checks, alerting and secret rotation before production. A global kill switch must be independently operable and enforced by every write path.

## Future deliverables

Compose plan/config, local mock seed scenario, container build, CI workflows, AWS role templates only after review, runbooks and environment-specific configuration. No Kubernetes or extra queue is planned absent a demonstrated need.
