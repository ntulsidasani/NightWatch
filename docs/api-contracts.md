# Shared API and data contracts

These are proposed canonical wire contracts, not implemented Pydantic classes. JSON examples are abbreviated where marked. All timestamps are RFC 3339 UTC with `Z`; IDs are opaque prefixed strings (`inc_`, `evt_`, `evd_`, `rep_`, `prop_`, `apr_`, `exe_`, `ver_`, `aut_`, `aud_`). Monetary, account and secret values must not appear unless explicitly required and protected.

## Conventions

- Every object has `schema_version: "1.0"`; incompatible changes increment the major version. Additive optional fields may increment a minor version recorded in changelog. Consumers reject unsupported major versions.
- API base path is `/api/v1`. Error shape: `{ "error": { "code": "POLICY_DENIED", "message": "Action is not permitted", "request_id": "req_...", "retryable": false } }`.
- Unknown fields are rejected at privileged boundaries. Lists are bounded and paginated. `null` means explicitly absent only where allowed; omission means not supplied.
- IDs are case-sensitive strings. UTC instants are immutable. Status enums are uppercase.

## IncidentEvent

**Owner:** Monitoring. **Producer:** alert adapter. **Consumers:** incidents, monitoring dedupe.

| Field | Type | Requirement / constraint |
|---|---|---|
| schema_version | string | Required, `1.x` |
| event_id | string | Required, `evt_` ID |
| source | string | Required, 1–128 chars |
| source_event_id | string | Optional, bounded external reference |
| occurred_at | datetime | Required UTC |
| received_at | datetime | Required UTC |
| service | string | Required, normalized identifier |
| resource_refs | array of ResourceRef | Required, may be empty only if `scope_unknown=true` |
| severity | enum | Required: `CRITICAL`, `HIGH`, `MEDIUM`, `LOW`, `UNKNOWN` |
| signal | object | Required bounded `{name, value?, unit?, dimensions}` |
| deduplication_key | string | Required opaque deterministic key; do not include secrets |
| evidence_refs | array of string | Optional monitoring evidence IDs |
| scope_unknown | boolean | Required |

Example: `{"schema_version":"1.0","event_id":"evt_01","source":"cloudwatch","occurred_at":"2026-01-01T00:00:00Z","received_at":"2026-01-01T00:00:03Z","service":"payments","resource_refs":[{"provider":"aws","account_ref":"acct_alias","region":"us-east-1","type":"service","id":"payments-api"}],"severity":"HIGH","signal":{"name":"http_5xx_rate","value":0.34,"unit":"ratio","dimensions":{}},"deduplication_key":"sha256:...","scope_unknown":false}`.

## IncidentRecord

**Owner:** Incidents. **Producer/consumer:** incident coordinator and API.

Fields: `schema_version` (string, required); `incident_id` (string `inc_`, required); `status` (enum required: `DETECTED`, `INVESTIGATING`, `AWAITING_APPROVAL`, `REMEDIATING`, `VERIFYING`, `RESOLVED`, `REJECTED`, `EXPIRED`, `ESCALATED`); `severity` (same enum); `service` (string); `resource_refs` (ResourceRef array); `first_seen_at`, `last_seen_at`, `created_at`, `updated_at` (UTC datetimes); `occurrence_count` (integer >=1); `event_ids`, `report_ids`, `proposal_ids`, `audit_event_ids` (arrays); `summary` (optional bounded plain text, untrusted); `version` (integer >=1 optimistic concurrency token). Example: `{"schema_version":"1.0","incident_id":"inc_01","status":"INVESTIGATING","severity":"HIGH","service":"payments","resource_refs":[],"first_seen_at":"2026-01-01T00:00:00Z","last_seen_at":"2026-01-01T00:00:00Z","created_at":"2026-01-01T00:00:00Z","updated_at":"2026-01-01T00:00:00Z","occurrence_count":1,"event_ids":["evt_01"],"report_ids":[],"proposal_ids":[],"audit_event_ids":[],"version":1}`. Inputs: events; outputs: status/timeline references. Consumers: API, modules, notifications. Summary must not be used as policy input.

## MonitoringEvidence

**Owner:** Monitoring. **Producers:** log/metric/change adapters. **Consumers:** investigation, incident timeline.

Fields: `schema_version`; `evidence_id` (`evd_`); `kind` enum `LOG_WINDOW|METRIC_SERIES|CHANGE_EVENT|ALERT|RESOURCE_STATE`; `source`; `collected_at` and `window_start/window_end` UTC; `resource_refs`; `query_ref` optional safe opaque reference; `content_ref` required opaque protected storage reference when content is external; `excerpt` optional bounded redacted untrusted text; `digest` optional content hash; `freshness` enum `FRESH|STALE|UNKNOWN`; `redactions` string array. No unrestricted raw payload requirement. Example: `{"schema_version":"1.0","evidence_id":"evd_01","kind":"CHANGE_EVENT","source":"cloudtrail","collected_at":"2026-01-01T00:02:00Z","window_start":"2025-12-31T23:00:00Z","window_end":"2026-01-01T00:02:00Z","resource_refs":[],"content_ref":"evidence://evd_01","freshness":"FRESH","redactions":[]}`. Producers are monitoring; investigation consumes. Treat excerpt as hostile and sensitive.

## InvestigationReport

**Owner:** Investigation. **Producer:** investigation service. **Consumers:** incidents, remediation, API.

Fields: `schema_version`; `report_id` (`rep_`); `incident_id`; `created_at` UTC; `status` enum `COMPLETE|PARTIAL|INSUFFICIENT_EVIDENCE|FAILED`; `evidence_refs` array; `facts` array of `{statement, evidence_refs[]}`; `hypotheses` array of RootCauseHypothesis; `candidate_proposals` array of RemediationProposal IDs or candidate objects; `limitations` array; `provider` string; `model_version` optional; `confidence_method` string optional. Example: `{"schema_version":"1.0","report_id":"rep_01","incident_id":"inc_01","created_at":"2026-01-01T00:04:00Z","status":"PARTIAL","evidence_refs":["evd_01"],"facts":[],"hypotheses":[],"candidate_proposals":[],"limitations":["Metrics window incomplete"],"provider":"mock"}`. Evidence IDs must resolve; report is advisory and cannot authorize actions.

## RootCauseHypothesis

**Owner:** Investigation. **Producer:** AI-assisted investigation. **Consumers:** report/API/operator.

Fields: `hypothesis_id` string; `statement` bounded string; `confidence` number [0,1] or `null`; `confidence_basis` bounded string; `supporting_evidence_refs` array required; `contradicting_evidence_refs` array; `assumptions` array; `classification` enum `FACT|HYPOTHESIS` (hypotheses must be `HYPOTHESIS`); `unresolved_questions` array. Example: `{"hypothesis_id":"hyp_01","statement":"A recent configuration change may have contributed","confidence":0.62,"confidence_basis":"Two correlated observations; not causal proof","supporting_evidence_refs":["evd_01"],"contradicting_evidence_refs":[],"assumptions":[],"classification":"HYPOTHESIS","unresolved_questions":["Confirm deployment health"]}`. Consumers must preserve uncertainty; no model claim is executable policy.

## RemediationProposal

**Owner:** Remediation. **Producer:** policy service using investigation candidate. **Consumers:** API, approval, automation, executor.

Fields: `schema_version`; `proposal_id` (`prop_`); `proposal_version` positive integer; `incident_id`; `action_id` registered string; `parameters` strict action-specific object; `resource_refs`; `effect` bounded text; `risk` bounded text; `blast_radius` bounded structured object; `evidence_refs`; `precondition_summary`; `created_at`, `expires_at` UTC; `status` enum `PROPOSED|DENIED|DRY_RUN_PASSED|DRY_RUN_LIMITED|APPROVED|REJECTED|EXECUTING|EXECUTED|VERIFIED|FAILED|EXPIRED`; `parameter_digest` string; `policy_decision` enum `ALLOW|DENY|REVIEW`. Example: `{"schema_version":"1.0","proposal_id":"prop_01","proposal_version":1,"incident_id":"inc_01","action_id":"registered.action","parameters":{},"resource_refs":[],"effect":"Expected effect","risk":"Potential impact","blast_radius":{"resource_count":1},"evidence_refs":["evd_01"],"precondition_summary":"Validated","created_at":"2026-01-01T00:05:00Z","expires_at":"2026-01-01T00:15:00Z","status":"PROPOSED","parameter_digest":"sha256:...","policy_decision":"REVIEW"}`. Model-supplied action/parameters are untrusted; registry schema controls validation. Proposal changes increment version and invalidate approval.

## DryRunResult

**Owner:** Remediation. **Producer:** policy/executor adapter. **Consumers:** API, approval decision and audit.

Fields: `dry_run_id` string; `proposal_id`; `proposal_version`; `mode` enum `PROVIDER_NATIVE|VALIDATION_ONLY|SIMULATION|UNAVAILABLE`; `status` enum `PASSED|FAILED|PARTIAL`; `checked_at` UTC; `provider` string; `checks` array `{name,status,detail?}`; `limitations` array; `execution_identity_ref` optional non-secret reference; `expires_at` UTC. Example: `{"dry_run_id":"dry_01","proposal_id":"prop_01","proposal_version":1,"mode":"SIMULATION","status":"PARTIAL","checked_at":"2026-01-01T00:06:00Z","provider":"mock","checks":[],"limitations":["Provider-native permission check unavailable"],"expires_at":"2026-01-01T00:11:00Z"}`. Never label simulation as provider-native dry run.

## ApprovalRecord

**Owner:** Remediation. **Producer:** authenticated API approval flow. **Consumers:** executor and audit.

Fields: `schema_version`; `approval_id` (`apr_`); `proposal_id`; `proposal_version`; `parameter_digest`; `resource_refs`; `incident_id`; `approver_id` authenticated identity; `approver_role`; `decision` enum `APPROVE|REJECT`; `decided_at`, `expires_at` UTC; `consumed_at` optional UTC; `request_id`; `comment` optional bounded text. Example: `{"schema_version":"1.0","approval_id":"apr_01","proposal_id":"prop_01","proposal_version":1,"parameter_digest":"sha256:...","resource_refs":[],"incident_id":"inc_01","approver_id":"user_01","approver_role":"incident_approver","decision":"APPROVE","decided_at":"2026-01-01T00:07:00Z","expires_at":"2026-01-01T00:12:00Z","request_id":"req_01"}`. Identity is server-derived; approval binds exact action through proposal digest and cannot be reused.

## ExecutionResult

**Owner:** Remediation. **Producer:** executor. **Consumers:** incidents, verification, API, audit.

Fields: `execution_id` (`exe_`); `proposal_id/version`; `approval_id` optional for contract-authorized execution with explicit authorization reference; `idempotency_key`; `action_id`; `resource_refs`; `status` enum `STARTED|SUCCEEDED|FAILED|UNKNOWN`; `started_at`, `finished_at` UTC optional; `provider_request_ref` non-secret optional; `attempt_count`; `error_code` optional; `result_summary` bounded; `executor_identity_ref`; `rollback_status` enum `NOT_APPLICABLE|AVAILABLE|STARTED|SUCCEEDED|FAILED`. Example: `{"execution_id":"exe_01","proposal_id":"prop_01","proposal_version":1,"approval_id":"apr_01","idempotency_key":"idem_...","action_id":"registered.action","resource_refs":[],"status":"SUCCEEDED","started_at":"2026-01-01T00:08:00Z","finished_at":"2026-01-01T00:08:03Z","attempt_count":1,"result_summary":"Provider accepted action","executor_identity_ref":"role_ref","rollback_status":"NOT_APPLICABLE"}`. Do not expose secret provider response bodies.

## VerificationResult

**Owner:** Remediation. **Producer:** verifier. **Consumers:** incidents, API, notifications.

Fields: `verification_id` (`ver_`); `execution_id`; `incident_id`; `status` enum `PASS|FAIL|INCONCLUSIVE`; `checked_at` UTC; `checks` array `{name,status,observed_at,expected,observed,evidence_refs[]}`; `attempt` integer; `deadline` UTC; `summary`; `escalation_required` boolean. Example: `{"verification_id":"ver_01","execution_id":"exe_01","incident_id":"inc_01","status":"INCONCLUSIVE","checked_at":"2026-01-01T00:09:00Z","checks":[],"attempt":1,"deadline":"2026-01-01T00:15:00Z","summary":"Metric not yet fresh","escalation_required":true}`. Only `PASS` for every required fresh check permits `RESOLVED`.

## AutomationContract

**Owner:** Automation. **Producer:** explicit human contract flow. **Consumers:** automation evaluator, remediation, API, audit.

Fields: `schema_version`; `contract_id` (`aut_`); `status` enum `PENDING_APPROVAL|ACTIVE|REVOKED|EXPIRED|EXHAUSTED`; `failure_signature`; `account_scope`; `resource_scope`; `action_id`; strict `parameter_constraints`; `preconditions`; `created_by`, `approved_by`; `created_at`, `starts_at`, `expires_at` UTC; `max_uses`, `uses` integers; `last_used_at` optional; `revoked_at/by` optional; `version`. Example: `{"schema_version":"1.0","contract_id":"aut_01","status":"PENDING_APPROVAL","failure_signature":"sig_...","account_scope":"acct_alias","resource_scope":[],"action_id":"registered.action","parameter_constraints":{},"preconditions":[],"created_by":"user_01","created_at":"2026-01-01T00:00:00Z","starts_at":"2026-01-01T00:00:00Z","expires_at":"2026-01-08T00:00:00Z","max_uses":3,"uses":0,"version":1}`. Must be explicitly approved; no wildcard expansion, direct execution or bypass. Every use is revalidated and audited.

## AuditEvent

**Owner:** Incidents coordinates append-only audit recording; originating modules supply facts. **Consumers:** authorized audit UI, security/operations.

Fields: `schema_version`; `audit_event_id` (`aud_`); `incident_id`; `occurred_at` UTC; `actor_type` enum `USER|SERVICE|MODEL|PROVIDER`; `actor_ref` non-secret; `event_type` bounded enum/string; `subject_type`, `subject_id`; `request_id`; `correlation_id`; `details` bounded structured redacted object; `evidence_refs`; `previous_digest` optional; `digest` optional; `integrity_method` optional string. Example: `{"schema_version":"1.0","audit_event_id":"aud_01","incident_id":"inc_01","occurred_at":"2026-01-01T00:07:00Z","actor_type":"USER","actor_ref":"user_01","event_type":"APPROVAL_RECORDED","subject_type":"proposal","subject_id":"prop_01","request_id":"req_01","correlation_id":"inc_01","details":{"decision":"APPROVE"},"evidence_refs":[],"integrity_method":"hash-chain (if enabled)"}`. Do not imply a digest is a cryptographic signature. Enforce redaction and access policy.

## Shared nested types

`ResourceRef`: required `provider` string; optional `account_ref` alias; optional `region`; required `type`; required `id` bounded opaque identifier. Exclude credentials and avoid embedding user-controlled ARN text as commands.

## Contract ownership and versioning

Each contract has one owning module. Producers validate before persistence/emission; consumers validate on receipt. Cross-module calls pass these DTOs or typed ports rather than reaching into another module’s tables. For breaking changes, publish a new major `schema_version`, document migration/compatibility and update producer/consumer together. Keep prior readers only for a declared compatibility period. The docs remain canonical until implementation deliberately establishes generated source models.
