# Notifications Module

## 1. Module Overview

Notifications formats and dispatches incident, approval, recovery and escalation messages through an adapter interface.

## 2. Responsibilities

Render bounded messages from persisted incident facts; route by configured policy; track delivery attempts/results; avoid exposing sensitive log content; support retry classification and correlation links.

## 3. Features

Provider-neutral interface, mock delivery and delivery status. Select one first real provider during implementation planning; do not build multiple providers in this phase.

## 4. Technology Stack

Python, Pydantic, provider SDK selected later, SQLAlchemy repository if delivery tracking needs persistence, Pytest.

## 5. Folder Structure

Planned: `domain/` notification request/result; `application/` routing and delivery; `ports/` sender; `adapters/` mock and one selected provider; `README.md`.

## 6. Inputs and Outputs

Inputs: typed incident state change, approval request or outcome, escalation context and safe dashboard link. Outputs: `NotificationResult` with provider/message reference, status and retryability.

## 7. APIs and Interfaces

Expose `NotificationSender.send(notification) -> NotificationResult`. Incidents invokes the application interface; provider callbacks, if needed, return through authenticated API adapters. Delivery failures must not rewrite incident truth.

## 8. Dependencies

Called by incidents; consumes canonical contract summaries. Must not authorize, execute or own incident lifecycle. Provider must not receive credentials in templates or raw evidence unnecessarily.

## 9. Implementation Guidelines

Keep messages concise and redacted; distinguish proposal from approved execution and execution from verified recovery. Use idempotent notification keys where supported. Retry transient delivery only within configured bounds and surface permanent failures.

## 10. Expected Deliverables

Provider-neutral message model, routing, one provider selected later, delivery status and mock adapter. Success means delivery failure is visible and cannot falsely mark an incident resolved.

## 11. Testing Requirements

Mock sender and clock. Test redaction, message states, duplicate delivery keys, transient/permanent errors and sensitive evidence exclusion. No external provider credentials are required.
