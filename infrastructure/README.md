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

Docker Engine and the Compose plugin must be installed and available on `PATH` for these commands.

## Render demo deployment

The repository-root `render.yaml` defines a Render Blueprint for the frontend as a static site. It builds from `frontend/`, publishes `dist/`, uses mock mode, and rewrites client-side routes to `index.html`. It does not create a database or API service because mock mode does not use PostgreSQL and the backend is not implemented.

To deploy, push the repository to a Git provider supported by Render, create a Blueprint from that repository in the Render dashboard, and select the repository-root `render.yaml`. The Blueprint is configuration; it does not create or change services until connected in Render. No credentials are needed for this mock demo.

This deploys a hosted UI demo only. Do not switch `VITE_API_MODE` to `api` until the backend exists and its routes, response envelopes, authentication, CORS, and CSRF behavior are confirmed. PostgreSQL remains unused until backend persistence is implemented.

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

## Security and deployment prerequisites

- Local writes and automation are disabled. No AWS integration is planned for this deployment; Render is the selected hosting platform.
- Do not add production credentials to `.env`, Compose files, or frontend build arguments.
- Before enabling API workflows, define authentication, authorization, retention/redaction, network access, audit, backup, monitoring, alerting, secret rotation, and a kill switch.
- Keep investigation identities read-only. Any executor identity must be separate and scoped to reviewed registered actions/resources.
- Render service creation and deployment have not been run from this workspace. CI workflows are not included in this scoped infrastructure implementation.

