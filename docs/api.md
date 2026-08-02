# API Documentation

## Authentication (`/api/auth`)
- `POST /api/auth/login`: Authenticate and receive a JWT token.
- `POST /api/auth/register`: Create a new user account.
- `GET /api/auth/me`: Get current authenticated user details. (Requires Bearer token).

## Incidents (`/api/incidents`)
- `GET /api/incidents`: Fetch all incidents. Supports filters (`?status=ACTIVE&severity=P1-CRITICAL`).
- `GET /api/incidents/:id`: Fetch details for a specific incident.
- `POST /api/incidents/:id/explain`: Generate an AI root cause explanation for the incident using Gemini RAG.
- `POST /api/incidents/:id/feedback`: Submit engineer feedback (Requires Bearer token).

## Logs (`/api/logs`)
- `GET /api/logs`: Fetch raw logs. Supports queries (`?service=api&level=ERROR&search=timeout&anomaliesOnly=true`).
- `GET /api/logs/stream`: SSE (Server-Sent Events) endpoint for real-time log streaming.
- `POST /api/logs/upload`: Upload raw log text to be parsed via Drain3 template mining and Anomaly Detection scoring.

## Knowledge Base (`/api`)
- `GET /api/historical`: Semantic vector search against historical incidents. Supports query (`?q=database timeout`).

## Admin & Dashboard (`/api/admin` & `/api/dashboard`)
- `GET /api/dashboard/stats`: Get overview metrics, time-series anomaly counts, and severity distribution.
- `GET /api/admin/metrics`: View system detection metrics and ML threshold configs.
- `PATCH /api/admin/thresholds`: Update ML anomaly thresholds dynamically.
