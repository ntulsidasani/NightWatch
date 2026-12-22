# Automation Module

## 1. Module Overview

Automation manages explicit, narrow contracts for repeated verified failures. It can authorize a policy path but never executes infrastructure actions.

## 2. Responsibilities

Create pending contracts after explicit human request; scope signatures/resources/action/parameters; validate approver role; activate, expire, count usage, revoke and emergency-disable; match only verified failure characteristics; emit auditable authorization decisions.

## 3. Features

Planned lifecycle `PENDING_APPROVAL → ACTIVE → REVOKED|EXPIRED|EXHAUSTED`, atomic usage accounting, per-use revalidation, kill-switch integration and contract history.

## 4. Technology Stack

Python, Pydantic, SQLAlchemy repository, Pytest. No separate scheduler/service is assumed; expiry is checked at use and via optional cleanup.

## 5. Folder Structure

Planned: `domain/` contracts and scope rules; `application/` create/match/revoke; `ports/` repository and identity policy; `adapters/` persistence; `README.md`.

## 6. Inputs and Outputs

Inputs: authenticated contract request, failure signature, exact scope/action constraints and trigger context. Outputs: `AutomationContract` and a typed allow/deny decision bound to contract version and use reservation.

## 7. APIs and Interfaces

Expose internal `propose_contract`, `approve_contract`, `evaluate_and_reserve`, `revoke`, `list` operations. Remediation receives a decision token/reference and rechecks all its normal safety gates. Contract schema is in `docs/api-contracts.md`.

## 8. Dependencies

Called by incidents/API and consulted by remediation. Depends on identity/role policy and persistence. Must not call infrastructure adapters or mutate incident state directly. No contract bypasses remediation.

## 9. Implementation Guidelines

Reject wildcards and underspecified scope. Require expiry and positive use limit. Reserve usage atomically. Compare normalized verified signature, not model narrative. Revalidate current action registry, resource, preconditions and kill switch on each use. Revocation must take effect immediately.

## 10. Expected Deliverables

Contract schema/lifecycle, scoped matcher, atomic usage control, expiry/revocation, operator interfaces and audit events. Success means expired, revoked, exhausted, mismatched or globally disabled contracts never yield authorization.

## 11. Testing Requirements

Mock clock, persistence and identity. Test boundaries, concurrent use reservations, expiry, revocation races, scope mismatch, signature mismatch, use exhaustion and kill switch. Assert remediation still performs its own checks.
