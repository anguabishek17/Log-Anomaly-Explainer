# Workspace Architecture

This repository is organized as a production-ready NPM Workspace monorepo to clearly separate frontend client logic and backend REST API logic.

## Directory Structure
- `frontend/`: Contains the React UI, Vite build tooling, and static assets.
- `backend/`: Contains the Express server, database connections, and Gemini RAG integration.
- `docs/`: System architecture, deployment strategy, and API references.

## Running Locally

To start both servers concurrently in development mode, run from the root directory:
```bash
npm run dev
```

This starts:
1. **Frontend**: Vite server on port 5173.
2. **Backend**: Express server on port 3000.

## Dependency Management

Dependencies are strictly isolated to their respective environments:
- Do **not** install React or Vite in the `backend/` directory.
- Do **not** install Express, PostgreSQL drivers, or Gemini SDK in the `frontend/` directory.

To install a package for a specific workspace:
```bash
npm install <package-name> --workspace=frontend
npm install <package-name> --workspace=backend
```

## API Communication
The frontend communicates with the backend exclusively via REST API calls. A centralized Axios client (`frontend/src/services/api.ts`) handles base URLs and authorization tokens seamlessly.
