<div align="center">

# 🚀 Log File Anomaly Explainer

### AI-Powered Root Cause Analysis for Intelligent Log Monitoring

Detect • Analyze • Explain • Resolve

![React](https://img.shields.io/badge/React-19-blue?logo=react)
![FastAPI](https://img.shields.io/badge/FastAPI-Python-green?logo=fastapi)
![Gemini](https://img.shields.io/badge/Google-Gemini-blue?logo=google)
![PostgreSQL](https://img.shields.io/badge/PostgreSQL-Database-blue?logo=postgresql)
![ChromaDB](https://img.shields.io/badge/VectorDB-ChromaDB-purple)

</div>

---

# 📖 Overview

**Log File Anomaly Explainer** is an AI-powered observability platform that transforms raw application logs into meaningful insights. By combining **Machine Learning**, **Retrieval-Augmented Generation (RAG)**, **Vector Search**, and **Google Gemini**, the platform automatically detects anomalies, identifies root causes, retrieves similar historical incidents, and generates actionable remediation recommendations.

Designed for **DevOps**, **Site Reliability Engineering (SRE)**, and **Cloud Infrastructure Teams**, the platform significantly reduces incident investigation time and improves operational efficiency.
PROTOTYPE LINK: https://log-anomaly-explainer-frontend.vercel.app/

---

# ✨ Core Features

| Feature | Description |
|----------|-------------|
| 📡 Real-Time Log Monitoring | Continuously analyzes incoming application logs |
| 🤖 AI Root Cause Analysis | Generates human-readable explanations using Gemini |
| 🧠 RAG Pipeline | Retrieves historical incidents before generating responses |
| 🔍 Semantic Search | Finds similar incidents using vector embeddings |
| 📈 Intelligent Anomaly Detection | Detects abnormal log behavior automatically |
| 📂 Historical Incident Repository | Stores previous incidents for future retrieval |
| 📑 Automated Remediation | Suggests troubleshooting steps |
| 📊 Interactive Dashboard | Visual analytics and monitoring |
| 👍 Engineer Feedback | Improves explanation quality over time |

---

# 🏗️ System Architecture

| Layer | Technologies |
|---------|-------------|
| **Frontend** | React, TypeScript, Tailwind CSS |
| **Backend** | FastAPI, Python |
| **Artificial Intelligence** | Google Gemini, LangChain |
| **Vector Search** | ChromaDB |
| **Database** | PostgreSQL |
| **Anomaly Detection** | Drain3, Isolation Forest |
| **Visualization** | React Flow, Recharts |

---

# 🔄 System Workflow

```text
┌─────────────────────────────────────────────────────────────────────────────┐
│                           LOG FILE ANOMALY EXPLAINER                        │
└─────────────────────────────────────────────────────────────────────────────┘

        📄 Upload Log File
                 │
                 ▼
┌──────────────────────────────────────────────┐
│        Log Parsing & Preprocessing           │
└──────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────┐
│      Template Mining (Drain3 Engine)         │
└──────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────┐
│ AI-Based Anomaly Detection (Isolation Forest)│
└──────────────────────────────────────────────┘
                 │
        ┌────────┴────────┐
        │                 │
        ▼                 ▼
┌──────────────────┐  ┌─────────────────────────┐
│ Generate Vector  │  │ Retrieve Similar        │
│ Embeddings       │  │ Historical Incidents    │
└──────────────────┘  └─────────────────────────┘
        │                 │
        └────────┬────────┘
                 ▼
┌──────────────────────────────────────────────┐
│     Retrieval-Augmented Generation (RAG)     │
└──────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────┐
│ Google Gemini AI Root Cause Explanation      │
└──────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────┐
│  Suggested Fixes & Remediation Recommendations│
└──────────────────────────────────────────────┘
                 │
                 ▼
┌──────────────────────────────────────────────┐
│ Dashboard • Reports • Engineer Feedback      │
└──────────────────────────────────────────────┘
```

---

# 📊 Dashboard Modules

| Module | Purpose |
|----------|---------|
| 🏠 Dashboard | System overview and analytics |
| 📜 Active Logs | Monitor uploaded log files |
| 🚨 Anomalies | View detected anomalies |
| 🤖 AI Causal Explanations | AI-generated incident explanations |
| 📚 Historical Incidents | Search previous incidents |
| 👥 Users & Feedback | Engineer feedback management |
| 📈 Analytics | Performance metrics and reports |

---

# 📂 Project Structure

```text
src
│
├── assets
├── components
├── context
├── hooks
├── pages
├── services
├── utils
├── api
└── App.tsx
```

---

# 🚀 Installation

### Clone Repository

```bash
git clone https://github.com/yourusername/log-file-anomaly-explainer.git
```

### Install Dependencies

```bash
npm install
```

### Start Frontend

```bash
npm run dev
```

### Start Backend

```bash
uvicorn main:app --reload
```

---

# 🎯 Key Benefits

- ✅ Faster Root Cause Analysis
- ✅ Reduced Mean Time To Resolution (MTTR)
- ✅ AI-Powered Incident Investigation
- ✅ Historical Knowledge Retrieval
- ✅ Intelligent Semantic Search
- ✅ Automated Troubleshooting Suggestions
- ✅ Continuous Learning through Engineer Feedback

---

# 🔮 Future Scope

- Kubernetes Monitoring
- Kafka Log Streaming
- Grafana Integration
- Prometheus Metrics
- Slack & Microsoft Teams Alerts
- Predictive Incident Forecasting
- Multi-LLM Support
- Auto Incident Ticket Generation

---


<div align="center">

### ⭐ Intelligent Log Analysis • AI-Powered Insights • Faster Incident Resolution ⭐

</div>
