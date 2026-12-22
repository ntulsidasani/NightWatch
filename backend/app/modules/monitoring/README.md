# Monitoring Module

## 1. Module Overview

Monitoring accepts operational signals and turns them into normalized `IncidentEvent` and `MonitoringEvidence` contracts. It is read-only with respect to production resources.

## 2. Responsibilities

Ingest alerts; validate and normalize source payloads; collect bounded log, metric and change references through read adapters; identify service/resources; calculate duplicate keys; preserve source/time/provenance; report collection freshness and failures.

## 3. Features

Planned alert adapters, CloudWatch log/metric adapter, evidence query windows, duplicate-event detection and mock source. Initial deduplication policy is configurable and awaits a documented decision.

## 4. Technology Stack

Python, Pydantic contracts, Boto3 behind ports, FastAPI only where a webhook is selected, PostgreSQL repository interface if ingestion state must persist, Pytest. No AWS integration is implemented.

## 5. Folder Structure

Planned: `domain/` normalization and evidence types; `application/` ingest/query use cases; `ports/` alert and read-source protocols; `adapters/` cloud/mock; `README.md`. Add files when behavior is implemented; avoid empty package trees.

## 6. Inputs and Outputs

Inputs: untrusted alert envelopes, bounded query requests and provider results. Outputs: validated `IncidentEvent`, evidence references/`MonitoringEvidence`, dedupe disposition and typed collection errors. Never output remediation commands.

## 7. APIs and Interfaces

Expose an `AlertIngestor.ingest(payload, received_at) -> IngestResult` and read ports for `collect_logs`, `collect_metrics`, `collect_changes` with explicit resource scope and UTC windows. Return duplicate incident/event reference rather than creating independent work. HTTP ingress is an API adapter, not a business dependency. Contract fields are in `docs/api-contracts.md`.

## 8. Dependencies

Consumed by incidents for events; investigation consumes evidence query ports. Depends on configuration, contracts and provider read adapters. Must not call remediation or decide action authorization. Incidents may call its evidence collection interface; avoid circular imports via ports.

## 9. Implementation Guidelines

Bound payloads and time ranges; sanitize control characters; treat log text as hostile; retain provenance and freshness; use deterministic idempotent dedupe keys without secrets; distinguish no data from adapter failure. Keep CloudWatch specifics in adapters. Do not query unbounded history or mutate infrastructure.

## 10. Expected Deliverables

Validated normalization, event/evidence interfaces, dedupe persistence policy, CloudWatch and mock adapters, safe errors and operational configuration. Complete when duplicate and distinct signals yield deterministic outcomes and no write operation is reachable.

## 11. Testing Requirements

Unit-test mapping, missing resources, timestamps, malformed/oversized hostile payloads, dedupe boundaries and stale evidence. Mock CloudWatch and alert providers. Integration tests cover repeat alerts, new incident triggers and unavailable evidence; never require AWS credentials.
