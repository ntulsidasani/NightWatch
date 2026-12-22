# Backend

Python modular monolith using FastAPI, Pydantic, SQLAlchemy/Alembic and provider ports. This directory currently contains architecture guidance only.

`app/api/` owns HTTP/authentication/validation and delegates. `app/core/` owns narrowly shared configuration, clock/ID/error primitives and dependency wiring; it must not become a dumping ground for business logic. `app/modules/` contains the six bounded modules described by their READMEs. Keep the dependency direction in [architecture](../docs/architecture.md), and treat [api-contracts](../docs/api-contracts.md) as canonical. No module may perform infrastructure writes except remediation’s restricted adapter. Keep provider credentials out of AI and API processes where possible.

Future backend unit tests belong beside modules or in the root `tests/` suite according to implementation convention. Mock all provider ports; cover safety denial paths. API routes should be thin, authenticated and OpenAPI-documented. No endpoints or business logic are implemented yet.
