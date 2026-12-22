# Remediation Module

## 1. Module Overview

Remediation is the only module allowed to reach infrastructure-changing adapters. It enforces deterministic policy around proposal, dry run, approval, execution and verification.

## 2. Responsibilities

Own explicit action registry and strict parameter schemas; validate resources and preconditions; classify true dry run versus simulation; bind approvals to exact proposal digest; check kill switch; enforce idempotency/timeouts/retry bounds; execute via restricted adapters; verify postconditions; record rollback/escalation outcomes.

## 3. Features

Read-only default; proposal lifecycle; provider-native dry run where supported; mock execution; atomic approval consumption; write kill switch; resource conflict protection; recovery polling. No production action is selected or implemented at scaffold stage.

## 4. Technology Stack

Python, Pydantic, provider SDK adapters such as Boto3, SQLAlchemy repository, Pytest. Step Functions is not a dependency for the first version.

## 5. Folder Structure

Planned: `domain/` actions/policy/results; `application/` proposal/approve/execute/verify; `ports/` executor, verifier, approval and kill switch; `adapters/` mock/AWS; `README.md`.

## 6. Inputs and Outputs

Inputs: candidate action, immutable resources/parameters, evidence refs, validated actor/approval or automation decision, current policy. Outputs: `RemediationProposal`, `DryRunResult`, `ExecutionResult`, `VerificationResult`, policy denial and escalation/audit facts.

## 7. APIs and Interfaces

Expose internal `propose`, `dry_run`, `approve_or_reject`, `execute_once`, `verify` application operations. Action adapters accept only typed registered parameters and idempotency context. Contracts are defined in `docs/api-contracts.md`; no public provider adapter bypass is permitted.

## 8. Dependencies

Called by incidents and authenticated API; consumes investigation candidates and optional automation policy decision. Owns all write adapters. May report results to incidents/audit. Must not trust AI, UI or automation to skip its own validation.

## 9. Implementation Guidelines

Fail closed. Canonicalize and hash proposal parameters/resources. Invalidate approval on any version change. Check emergency stop immediately before write. Consume approval atomically and persist outcome for retries. Never pass arbitrary commands. Reconcile ambiguous writes rather than retry blindly. Require fresh action-specific verification before resolution.

## 10. Expected Deliverables

Registry, policy/precondition validation, typed adapter ports, dry-run capability reporting, exact approval binding, one-time idempotent execution, verifier, audit data and emergency disablement. Success means unregistered, stale, unauthorized, replayed or kill-switched actions cannot reach the adapter.

## 11. Testing Requirements

Mock all infrastructure and clocks. Test unknown action/fields/resources, digest changes, stale approvals, atomic replay, concurrent calls, provider timeout ambiguity, dry-run limitations, kill switch at each gate, bounded retries, rollback failure and verification mismatch. Ensure default config executes zero writes.
