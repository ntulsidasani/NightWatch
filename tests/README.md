# Cross-module testing strategy

This directory is reserved for shared integration and end-to-end tests when implementation begins; there are no tests in this scaffold.

## Scope

Test API contracts, module integration, simulated failure workflows, safety invariants, duplicate/repeated alerts, concurrent incidents, approval binding, idempotent execution, contract lifecycle, recovery and escalation. Unit tests remain module-owned or use the repository’s eventual agreed convention.

## Simulated scenario

Inject payment HTTP 500 alert → collect fake logs/metrics/change history → return deterministic report → propose registered mock action → show dry-run limitations → require explicit authorized approval → execute once against mock infrastructure → require postconditions and fresh health signals → resolve or escalate. Exercise rejection, timeout, unavailable evidence and failed verification variants.

## Mocking

Use interfaces for alert sources, CloudWatch, CloudTrail, AI provider, executor, verifier, identity, clock, notification provider and persistence. Keep AWS credentials absent. Test that fake infrastructure is selected by default and no real write adapter is reachable.

## Planned tools and acceptance

Pytest for backend/API/integration, Vitest for frontend, with contract fixtures checked against `docs/api-contracts.md`. Future CI should run formatting/type checks and relevant suites before merge. No test run or pass is claimed for this documentation-only repository.
