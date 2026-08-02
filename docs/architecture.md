# Architecture Overview

Log File Anomaly Explainer is built on a clean, decoupled frontend/backend architecture designed for scalable enterprise deployments.

## Frontend Architecture
- **Framework**: React 19 + TypeScript + Vite
- **State Management**: Zustand (UI state) + React Query (Server state caching)
- **Styling**: Tailwind CSS + Framer Motion (Animations)
- **Structure**:
  - `src/components/`: Reusable UI components organized by domain.
  - `src/services/`: Axios API clients for backend communication.
  - `src/contexts/`: React Context providers (AuthContext).

## Backend Architecture
- **Framework**: Express + TypeScript
- **Machine Learning**: Isolation Forest & Drain3 Log Parsing Algorithms.
- **AI Integration**: Google Gemini via `@google/genai` (RAG and Root Cause Explanations).
- **Structure**:
  - `app/routes/`: REST API endpoints organized by entity.
  - `app/rag/`: Vector search, embeddings, and generative AI logic.
  - `app/database/`: Database mock connection pool and in-memory state.
  - `app/middleware/`: JWT Auth and security middlewares.
