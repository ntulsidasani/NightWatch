# Infrastructure and local development

The local container setup runs the dashboard and PostgreSQL with safe development defaults. The frontend uses deterministic in-memory incident, evidence, contract, and audit fixtures by default. The mock mode does not execute infrastructure actions or accept approval/revocation requests.

## Prerequisites

- Docker Engine with the Compose plugin (or Docker Desktop)
- Node.js 22+ and npm 10+ for running frontend checks outside containers

## Local container stack

From the repository root:

```sh
cp infrastructure/.env.example infrastructure/.env
docker compose --env-file infrastructure/.env -f infrastructure/compose.yaml up --build
```

Open `http://localhost:5173`. PostgreSQL is available on `localhost:5432`; its data is stored in the named `nightwatch-postgres` volume. Stop services with:

```sh
docker compose --env-file infrastructure/.env -f infrastructure/compose.yaml down
```

Use `down -v` only when you intend to delete local database data. The checked-in example password is for local development only.

## Frontend development

```sh
cd frontend
npm ci
npm run dev
npm run build
npm test
```

The Vite server runs at `http://localhost:5173`. The current app does not persist mock data to PostgreSQL.

## API integration and environment

The frontend defaults to `VITE_API_MODE=mock`. To use an available API, set `VITE_API_MODE=api` and `VITE_API_BASE_URL` to the browser-reachable origin before building/running the frontend. Requests use `/api/v1`. Keep API host configuration separate from UI code. Do not put credentials or secrets in Vite variables; values prefixed with `VITE_` are public in browser assets.

The API module is still an architecture scaffold. Compose therefore does not start an API container or claim persistence/API workflows are integrated. The frontend API client expects the canonical v1 resources described in `docs/api-contracts.md`, but concrete route and pagination envelopes need to be confirmed by the backend/API owner when handlers are implemented. The UI uses temporary display fixtures until that work is available.

## Service ports and integration handoff

- Frontend container: port `8080`, bound to host loopback port `5173` by default.
- PostgreSQL: container port `5432`, bound to host loopback port `5432` by default. The frontend does not connect to it; the backend module must own persistence integration.
- API: not included because backend files contain documentation only. Coordinate a host port (the frontend guide suggests `8000` as a local convention) and configure `VITE_API_MODE=api` plus `VITE_API_BASE_URL` at frontend build time.

Confirm the frontend's proposed v1 routes, aggregate incident-detail response, page envelopes, and auth/CORS/CSRF behavior with API owners using the checklist in `frontend/README.md`. Do not expose a backend session secret to the browser build.

## Security and AWS prerequisites

- Local writes and automation are disabled; no AWS provider or cloud credentials are configured.
- Do not add production credentials to `.env`, Compose files, or frontend build arguments.
- Before AWS reads are enabled, document account and region allowlists, evidence scope, CloudTrail access, retention/redaction, network egress, role assumption, and audit requirements.
- Keep investigation identities read-only. Any executor role must be separate and scoped to reviewed registered actions/resources.
- Production deployment requires reviewed TLS/session protections, database encryption/backups, audit retention, health monitoring, alerting, secret rotation, and an independently operable kill switch.

No cloud resources are provisioned here. CI workflows belong outside the two assigned directories and are not included in this scoped implementation.
