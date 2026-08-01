# 🚀 Log File Anomaly Explainer

An AI-powered observability platform that detects anomalies in system logs, identifies root causes, and provides intelligent explanations using Retrieval-Augmented Generation (RAG) and Google Gemini AI.

---

# 📖 Overview

Log File Anomaly Explainer is an intelligent observability platform designed to assist DevOps and Site Reliability Engineering (SRE) teams in identifying, analyzing, and resolving system anomalies. The platform combines anomaly detection, Retrieval-Augmented Generation (RAG), semantic search, and Large Language Models (LLMs) to transform raw log files into actionable root-cause explanations and remediation guidance.

---

# ✨ Features

- 📡 Real-time Log Monitoring
- 🤖 AI-Powered Root Cause Analysis
- 🧠 Retrieval-Augmented Generation (RAG)
- 🔍 Semantic Search with Vector Embeddings
- 📈 Intelligent Anomaly Detection
- 🔗 Causal Dependency Analysis
- 📂 Historical Incident Repository
- 📊 Interactive Analytics Dashboard
- 📑 Automated Remediation Suggestions
- 👍 Engineer Feedback & Continuous Learning
- 📤 Log File Upload & Processing
- 🔒 Secure Authentication & Authorization

---

# 🏗️ System Architecture

- **Frontend:** React, TypeScript, Tailwind CSS
- **Backend:** FastAPI (Python)
- **AI Engine:** Google Gemini + LangChain
- **Vector Database:** ChromaDB
- **Database:** PostgreSQL
- **Detection Engine:** Drain3 & Isolation Forest
- **Deployment:** Docker & GitHub Actions

---

# 🛠️ Technology Stack

### Frontend

- React
- TypeScript
- Tailwind CSS
- React Router
- TanStack Query
- Recharts
- React Flow

### Backend

- FastAPI
- Python
- REST API

### Artificial Intelligence

- Google Gemini
- LangChain
- Sentence Transformers
- Retrieval-Augmented Generation (RAG)

### Database

- PostgreSQL
- ChromaDB

### Machine Learning

- Drain3
- Isolation Forest

---

# 📁 Project Structure

```text
src/
│
├── components/
├── pages/
├── services/
├── hooks/
├── context/
├── api/
├── utils/
├── assets/
└── App.tsx
```

---

# 🔄 System Workflow

```text
                    ┌─────────────────────┐
                    │   Log File Upload   │
                    └──────────┬──────────┘
                               │
                               ▼
                 ┌──────────────────────────┐
                 │ Log Parsing & Processing │
                 └──────────┬───────────────┘
                            │
                            ▼
               ┌────────────────────────────┐
               │ Template Mining (Drain3)   │
               └──────────┬─────────────────┘
                          │
                          ▼
            ┌────────────────────────────────┐
            │ AI Anomaly Detection Engine     │
            │ (Isolation Forest)             │
            └──────────┬─────────────────────┘
                       │
                       ▼
         ┌────────────────────────────────────┐
         │ Vector Search & Historical Retrieval│
         │           (ChromaDB)               │
         └──────────┬─────────────────────────┘
                    │
                    ▼
      ┌────────────────────────────────────────┐
      │ Google Gemini + RAG Explanation Engine │
      └──────────┬─────────────────────────────┘
                 │
                 ▼
      ┌────────────────────────────────────────┐
      │ Root Cause & Remediation Suggestions   │
      └──────────┬─────────────────────────────┘
                 │
                 ▼
      ┌────────────────────────────────────────┐
      │ Interactive Dashboard & Analytics      │
      └──────────┬─────────────────────────────┘
                 │
                 ▼
      ┌────────────────────────────────────────┐
      │ Engineer Feedback & Continuous Learning│
      └────────────────────────────────────────┘
```

---

# 📊 Dashboard Modules

- 📌 Admin Dashboard
- 📜 Active Logs
- 🚨 Anomalies & Incidents
- 🤖 AI Causal Explanations
- 📚 Historical Incidents
- 👥 Users & Feedback
- 📈 Analytics & Reports

---

# 🎯 Key Capabilities

- AI-powered anomaly detection
- Intelligent root-cause explanation
- Historical incident retrieval
- Semantic vector search
- Interactive analytics dashboard
- Automated remediation suggestions
- Continuous learning through engineer feedback
- Reduced Mean Time To Resolution (MTTR)

---

# 📷 Screenshots

> Add screenshots of the following modules:

- Login Page
- Dashboard
- Active Logs
- AI Causal Explanations
- Historical Incidents
- Analytics Dashboard

---

# 🚀 Installation

Clone the repository

```bash
git clone https://github.com/yourusername/log-file-anomaly-explainer.git
```

Install dependencies

```bash
npm install
```

Run Frontend

```bash
npm run dev
```

Run Backend

```bash
uvicorn main:app --reload
```

---

# 🚀 Future Enhancements

- Kubernetes Integration
- Kafka Live Streaming
- Prometheus Monitoring
- Grafana Visualization
- Slack / Microsoft Teams Integration
- Predictive Incident Forecasting
- Auto Incident Ticket Creation
- Multi-LLM Support

---

# 💼 Applications

- DevOps Monitoring
- Site Reliability Engineering (SRE)
- Cloud Infrastructure Monitoring
- Enterprise IT Operations
- Microservices Observability
- AI-Powered Log Analytics
- Cybersecurity Monitoring
