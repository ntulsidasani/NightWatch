# Incidents Module

## 1. Module Overview

Incidents owns incident records, lifecycle transitions, timeline references and coordination across modules. It does not own infrastructure policy.

## 2. Responsibilities

Create/update from normalized triggers; deduplicate attachment based on monitoring result; enforce legal transitions and optimistic versions; coordinate investigation and remediation; aggregate timeline/audit references; escalate when evidence/action/verification is insufficient.

## 3. Features

Planned states: `DETECTED`, `INVESTIGATING`, `AWAITING_APPROVAL`, `REMEDIATING`, `VERIFYING`, `RESOLVED`, with `REJECTED`, `EXPIRED` and `ESCALATED` alternatives. Store occurrences, severity, resource refs and related report/proposal IDs.

## 4. Technology Stack

Python, Pydantic, SQLAlchemy/Alembic repository, FastAPI application interface, Pytest.

## 5. Folder Structure

Planned: `domain/` records/state machine; `application/` commands/queries/orchestration; `ports/` repository/module interfaces; `adapters/` persistence; `README.md`.

## 6. Inputs and Outputs

Inputs: `IncidentEvent`, report, proposal, approval/execution/verification results and authenticated commands. Outputs: versioned `IncidentRecord`, timeline/audit references, notifications and typed transition errors.

## 7. APIs and Interfaces

Expose internal `ingest_event`, `get/list`, `start_investigation`, `record_report`, `record_proposal`, `record_remediation_outcome` and transition commands. Database operations remain behind an incident-owned repository. API maps these to HTTP; it does not implement state rules.

## 8. Dependencies

Consumes monitoring triggers; coordinates investigation, remediation and notifications through interfaces. May call automation only through explicit orchestration policy. Other modules must not write incident storage directly.

## 9. Implementation Guidelines

Make transitions explicit and version-checked. Persist event occurrence even when deduping. Keep external calls outside long DB transactions; record resumable state and correlate by request/incident IDs. Do not equate action success with resolution. Concurrent resource conflicts are delegated to remediation policy.

## 10. Expected Deliverables

State machine, repository interface, incident/timeline use cases, module orchestration, API-facing queries and deterministic errors. Success means legal states are enforced, repeated alerts remain traceable, and unresolved/uncertain outcomes escalate.

## 11. Testing Requirements

Mock module ports and repository. Test every legal/illegal transition, optimistic concurrency, repeat alert attachment, independent simultaneous incidents, partial failures and recovery-only resolution. Integration tests must ensure notifications or provider failures do not corrupt incident state.
