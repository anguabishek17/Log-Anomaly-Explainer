# Deployment Guide

The Log File Anomaly Explainer is designed to be deployed as separated frontend and backend services.

## 1. Frontend (Vercel)

The frontend is a standard Vite React SPA.

**Deployment Steps for Vercel**:
1. Connect your GitHub repository to Vercel.
2. Set the Framework Preset to **Vite**.
3. Set the Root Directory to `frontend`.
4. Build Command: `npm run build`
5. Output Directory: `dist`
6. Environment Variables:
   - `VITE_API_URL`: Set this to your deployed Render backend URL (e.g., `https://backend-api.onrender.com`).

## 2. Backend (Render)

The backend is an Express Node.js application (using TypeScript).

**Deployment Steps for Render**:
1. Create a new **Web Service** on Render.
2. Connect your GitHub repository.
3. Set the Root Directory to `backend`.
4. Environment: **Node**
5. Build Command: `npm install && npx tsc`
6. Start Command: `node dist/main.js` (assuming `tsc` outputs to `dist/`)
7. Environment Variables:
   - `NODE_ENV`: `production`
   - `GEMINI_API_KEY`: Your Google Gemini API Key.
   - `DATABASE_URL`: Your PostgreSQL connection string (e.g., Neon).
   - `JWT_SECRET`: A secure random string for signing JWT tokens.

## 3. Database (Neon / PostgreSQL)

1. Create a PostgreSQL project on [Neon](https://neon.tech).
2. Copy the connection string.
3. Add it as `DATABASE_URL` in your backend deployment environment variables.

## 4. Vector Database (ChromaDB)

Currently, the vector search logic is mocked/in-memory in the codebase. To transition to a full production ChromaDB cluster:
1. Deploy ChromaDB via Docker (using the provided `docker-compose.yml`) or use a managed Chroma instance.
2. Update `backend/app/rag/geminiRAG.ts` to connect to the external Chroma DB URL.
