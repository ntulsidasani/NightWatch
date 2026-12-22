# Backend API Boundary

The API is a thin FastAPI boundary for the dashboard and alert ingress adapters. It owns HTTP parsing, authentication/authorization enforcement, request validation, response/error mapping, OpenAPI and version routing. It does not own lifecycle, policy or persistence logic.

Planned resources under `/api/v1`: incidents and timelines; investigation reports and evidence references; remediation proposals/dry-run/execution/verification history; approval/rejection; automation contract list/propose/approve/revoke; audit queries. Use server-derived actor identity, role checks, pagination, request IDs and optimistic versions. Never accept a client-supplied identity as authority.

Depends on application interfaces from incidents, remediation and automation. No direct table access and no infrastructure SDK calls. Future tests should mock those interfaces and cover auth, schema errors, status mapping, replay/concurrency responses, redaction and OpenAPI compatibility.
