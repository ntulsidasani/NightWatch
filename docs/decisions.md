# Architecture decisions

Status key: **Accepted** is the working baseline for implementation; **Open** needs a decision before the affected feature is built.

## Accepted baseline

| ID | Decision | Reason / consequence |
|---|---|---|
| ADR-001 | Begin with a modular monolith | Keeps deployment and operations simple while defining internal ownership. Split only for a concrete scaling, isolation or availability need. |
| ADR-002 | Python backend owns workflows, policy and writes | Prevents frontend or AI provider from becoming a safety authority. |
| ADR-003 | Investigation is read-only and AI advisory | Model results require deterministic validation and cannot grant consent. |
| ADR-004 | Infrastructure changes are disabled by default | Local and initial deployments can operate safely in investigation-only mode. |
| ADR-005 | Remediation is the sole infrastructure write boundary | All execution paths share allowlist, validation, approval, idempotency and verification controls. |
| ADR-006 | Use canonical versioned contract documentation and UTC timestamps | Prevents divergent module representations and ambiguous ordering. |
| ADR-007 | Support a simulated local workflow before real AWS | Demonstrates end-to-end behavior without paid resources or production access. |
| ADR-008 | Start orchestration in Python; evaluate Step Functions later | Avoids premature service coupling; durable long-running workflows may justify a later decision. |
| ADR-009 | Bedrock is accessed behind a provider abstraction | Enables deterministic local fakes and future provider choices. |

## Open decisions requiring owner approval

| Topic | Decision needed | Needed by |
|---|---|---|
| Authentication | Session/OIDC provider, identity lifecycle and role mapping | API/dashboard milestone |
| First notification | Select one initial provider and delivery semantics | Monitoring/incident MVP |
| Deduplication | Canonical event key, grouping window, late/repeated event policy | Monitoring milestone |
| Severity | Source mapping and escalation thresholds | Incident records |
| Initial action catalog | Which exact actions/resources are candidates, if any; each needs a risk review | Remediation milestone |
| Approval expiry | TTL, approver roles, separation-of-duties and reapproval conditions | Remediation milestone |
| Automation policy | Maximum contract lifetime/uses, eligible signals and approver role | Automation milestone |
| Persistence | Retention, evidence storage/redaction, deletion and backup policy | Before production data |
| AWS topology | Accounts, regions, role assumption, network and deployment environment | AWS integration |
| Workflow engine | Criteria and operational tradeoffs for Step Functions | Before long-running orchestration |
| API evolution | Compatibility window and deprecation policy for v1 contracts | Before external consumers |

No real infrastructure action is approved by this document. Capture future changes here with context, alternatives, consequences, status and date.
