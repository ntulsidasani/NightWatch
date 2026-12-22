# Contributing

NightWatch is being developed as a modular monolith with independently owned modules. Before coding, read the root [README](README.md), [architecture](docs/architecture.md), and the README for your assigned module.

## Working rules

1. Follow module ownership boundaries. Do not modify another module without a documented reason and coordination in the change.
2. Document shared API or contract changes before updating dependent modules. Keep one canonical contract in `docs/api-contracts.md` until implementation introduces generated models deliberately.
3. Prefer explicit interfaces over cross-module database access. A module owns its repository operations and state transitions.
4. Do not duplicate behavior across modules or introduce layers/services without a concrete need and an architecture decision.
5. Use Python type hints and Pydantic validation at backend boundaries. Follow established naming and formatting once tooling is selected.
6. Add tests for every implemented behavior, including safety-denial cases. Integration tests must pass before merging.
7. Never commit credentials, tokens, production data or secrets. Use `.env.example` for names and safe defaults only.
8. Infrastructure-changing behavior must be disabled by default. Never let an LLM bypass allowlists, policy checks, approval, idempotency or verification.
9. Use feature branches and pull requests for independent module work. Keep changes scoped and document externally visible behavior.
10. Keep dependencies, configuration, module calls and data ownership documented.

## Collaboration between coding agents

Assign one module or a clearly bounded cross-module contract task per branch. Name the owner and files in the task. Do not have parallel workers edit the same shared contract or ownership boundary. When a contract must change, update its canonical definition first, then notify dependent owners and integrate against that version. A reviewer should check boundary violations and safety behavior, not only whether the happy path works.

## Pull request checklist

- [ ] The assigned module README and architecture still match the implementation.
- [ ] Contract and API changes are documented and compatible or explicitly versioned.
- [ ] Tests cover success, invalid input, denial and relevant failure paths.
- [ ] No secret or real infrastructure write path is enabled by default.
- [ ] Audit evidence and user-visible behavior are documented where applicable.
