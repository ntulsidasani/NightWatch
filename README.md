# NightWatch

**Investigate production incidents, recommend safe fixes, and verify recovery with human control.**

NightWatch is a planned incident investigation and autonomous remediation platform. Production failures require engineers to gather alerts, logs, metrics and change history, diagnose causes, choose a fix, verify recovery and record what happened. NightWatch is designed to coordinate that work and reduce repeated toil while keeping risky changes under explicit policy and human control.

> **Repository status:** this repository is an architecture scaffold. The application and its integrations are not implemented.

## Proposed capabilities

- Normalize monitoring alerts and deduplicate repeated events.
- Correlate logs, metrics, deployments and infrastructure changes.
- Produce evidence-linked root cause hypotheses with uncertainty clearly stated.
- Recommend only registered, schema-validated remediation actions.
- Validate and dry-run proposals, request human approval, execute once, and verify postconditions.
- Support scoped, expiring and revocable automation contracts for recurring incidents.
- Provide an incident dashboard, audit history, notifications and a safe simulated local demo.

## Architecture

The first version is a Python modular monolith. A thin FastAPI API serves a React client. Incident coordination owns lifecycle and persistence interfaces; investigation is advisory; remediation is the sole infrastructure write boundary; automation grants narrow policy decisions but cannot bypass remediation checks. Provider adapters isolate AWS and AI services. PostgreSQL is the proposed shared persistence technology, accessed through module-owned repositories.

```mermaid
flowchart LR
  Sources[Alert sources / CloudWatch] --> M[Monitoring]
  M --> I[Incidents / coordinator]
  I --> X[Investigation]
  X --> C[Evidence-backed report]
  C --> R[Remediation policy + allowlist]
  A[Automation contracts] --> R
  U[Authenticated engineer] --> API[FastAPI API]
  API --> I
  API --> R
  R -->|approval required by default| U
  R -->|restricted adapter| AWS[AWS / mock infrastructure]
  AWS --> V[Verification]
  V --> I
  I --> N[Notifications]
  API <--> UI[React dashboard]
  I --> DB[(PostgreSQL)]
```

## Planned stack

| Area | Initial choice |
|---|---|
| Backend/API | Python, FastAPI, Pydantic |
| AI | Amazon Bedrock behind a provider interface |
| Frontend | React, TypeScript, Vite, Tailwind CSS |
| Persistence | PostgreSQL, SQLAlchemy, Alembic |
| Cloud evidence | Boto3, CloudWatch, CloudTrail |
| Workflow | Python orchestration initially; evaluate Step Functions against concrete operational needs |
| Testing / delivery | Pytest, Vitest, Docker, GitHub Actions, OpenAPI |

## Repository map

```text
backend/app/api/                       Thin authenticated API boundary
backend/app/core/                      Shared configuration and cross-cutting primitives
backend/app/modules/{incidents,monitoring,investigation,remediation,automation,notifications}/
frontend/                              Dashboard plan and future React application
infrastructure/                        Local, AWS, IAM and deployment guidance
tests/                                 Cross-module integration and workflow strategy
docs/                                  Requirements, architecture, contracts, safety and roadmap
```

Each module README defines ownership, interfaces, dependencies and tests. Start with [requirements](docs/requirements.md), [architecture](docs/architecture.md), [safety](docs/safety.md), and [contribution rules](CONTRIBUTING.md).

## Planned incident workflow

An alert is normalized and deduplicated; an incident is created or updated; evidence is gathered and investigated; a report contains hypotheses and citations; an allowlisted action is proposed and checked; a human approves the exact proposal; restricted execution is idempotent; postconditions and monitoring signals establish recovery; all outcomes are audited and notified. Unknown, unsafe or unverifiable cases escalate.

## Security philosophy

Investigation-only is the default. AI text is untrusted advice and cannot authorize actions. Infrastructure changes require an explicit registry, exact parameter and resource binding, policy checks, a validated approval record, idempotency and recovery verification. A global kill switch disables all write paths. See [safety](docs/safety.md).

## Documentation

- [Requirements](docs/requirements.md) · [Architecture](docs/architecture.md) · [Decisions](docs/decisions.md)
- [Safety](docs/safety.md) · [Integration plan](docs/integration.md) · [API contracts](docs/api-contracts.md)
- [Development roadmap](docs/development-roadmap.md)
- Module guides: [incidents](backend/app/modules/incidents/README.md), [monitoring](backend/app/modules/monitoring/README.md), [investigation](backend/app/modules/investigation/README.md), [remediation](backend/app/modules/remediation/README.md), [automation](backend/app/modules/automation/README.md), [notifications](backend/app/modules/notifications/README.md)
- [Backend](backend/README.md) · [Frontend](frontend/README.md) · [Infrastructure](infrastructure/README.md) · [Tests](tests/README.md)

## Development approach

Milestone 1 is this architecture scaffold. Implement incident records and monitoring normalization next, with mock adapters before AWS. See the [roadmap](docs/development-roadmap.md) for prerequisites and parallel work. Local demo requirements will use simulated incidents and mock infrastructure; no paid cloud account should be needed for the core demonstration.

## Inspiration and attribution

NightWatch is independently organized and does not copy source from [Beacon](https://github.com/Prashant-thakur77/Beacon). Its public README describes evidence-backed change correlation, a strict remediation allowlist, dry runs, explicit consent, idempotent execution, postcondition verification, scoped expiring contracts, escalation and local simulation. We use those safety and workflow ideas as architectural references while choosing NightWatch’s own interfaces, names and human approval model. The linked Beacon repository is MIT licensed; this scaffold contains no Beacon source.
