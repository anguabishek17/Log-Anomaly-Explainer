import pg from 'pg';
import { AnomalyIncident, LogEntry, RAGMatch, User, SystemMetrics, AnomalyThresholds, EngineerFeedback } from '../models/index.js';

const { Pool } = pg;

// PostgreSQL Connection Pool using DATABASE_URL
const connectionString = process.env.DATABASE_URL || 'postgresql://neondb_owner:npg_InQo0qi3SNYf@ep-cool-bread-az9q0c90-pooler.c-3.ap-southeast-1.aws.neon.tech/neondb?sslmode=require&channel_binding=require';

export const pool = new Pool({
  connectionString,
  ssl: { rejectUnauthorized: false },
  max: 10,
  idleTimeoutMillis: 30000,
  connectionTimeoutMillis: 5000,
});

let isPostgresConnected = false;

// Initialize Database Tables if connected to PostgreSQL
export async function initDb() {
  try {
    const client = await pool.connect();
    console.log('Successfully connected to Neon PostgreSQL Database');
    isPostgresConnected = true;

    await client.query(`
      CREATE TABLE IF NOT EXISTS system_logs (
        id VARCHAR(64) PRIMARY KEY,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        level VARCHAR(16),
        service VARCHAR(64),
        message TEXT,
        host VARCHAR(64),
        trace_id VARCHAR(64),
        span_id VARCHAR(64),
        cluster VARCHAR(64),
        pod VARCHAR(64),
        template_id VARCHAR(64),
        anomaly_score REAL,
        is_anomaly BOOLEAN,
        metadata JSONB
      );

      CREATE TABLE IF NOT EXISTS anomaly_incidents (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255),
        severity VARCHAR(32),
        status VARCHAR(32),
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
        primary_service VARCHAR(64),
        anomaly_score REAL,
        anomaly_type VARCHAR(128),
        summary TEXT,
        trace_id VARCHAR(64),
        sample_logs JSONB,
        nodes JSONB,
        edges JSONB,
        rag_matches JSONB,
        explanation JSONB,
        feedback JSONB,
        assigned_to VARCHAR(128),
        resolved_at TIMESTAMP WITH TIME ZONE
      );

      CREATE TABLE IF NOT EXISTS historical_rag_knowledge (
        id VARCHAR(64) PRIMARY KEY,
        title VARCHAR(255),
        service VARCHAR(64),
        similarity_score REAL,
        root_cause_summary TEXT,
        resolution TEXT,
        date_occurred TIMESTAMP WITH TIME ZONE,
        runbook_url VARCHAR(255),
        tags JSONB
      );

      CREATE TABLE IF NOT EXISTS engineer_feedback (
        id VARCHAR(64) PRIMARY KEY,
        incident_id VARCHAR(64),
        user_id VARCHAR(64),
        user_name VARCHAR(128),
        user_role VARCHAR(64),
        rating VARCHAR(32),
        corrected_root_cause TEXT,
        comments TEXT,
        timestamp TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );

      CREATE TABLE IF NOT EXISTS app_users (
        id VARCHAR(64) PRIMARY KEY,
        name VARCHAR(128),
        email VARCHAR(128) UNIQUE,
        role VARCHAR(64),
        avatar TEXT,
        created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
      );
    `);
    client.release();
  } catch (err) {
    console.warn('PostgreSQL direct connection fallback active (using high-speed memory store):', (err as Error).message);
    isPostgresConnected = false;
  }
}

// Default Seed Users
export const initialUsers: User[] = [];

// Seed Historical RAG Knowledge
export const initialRagKnowledge: RAGMatch[] = [];

// Seed Anomaly Incidents
export const initialIncidents: AnomalyIncident[] = [];

// In-Memory Global State
export const state = {
  users: [] as User[],
  incidents: [] as AnomalyIncident[],
  ragKnowledge: [] as RAGMatch[],
  feedbackList: [] as EngineerFeedback[],
  logs: [] as LogEntry[],
  thresholds: {
    isolationForestThreshold: 0.75,
    lstmThreshold: 0.80,
    drainSimilarity: 0.85,
    ragTopK: 3,
    llmConfidenceMin: 0.70,
  } as AnomalyThresholds,
  systemMetrics: {
    totalLogsProcessed: 0,
    anomaliesDetected: 0,
    activeIncidentsCount: 0,
    avgMttrMinutes: 0,
    healthScore: 100,
    detectionAccuracy: 100,
    logsPerSecond: 0,
  } as SystemMetrics,
};

// Function to generate continuous live logs
export function generateMockLog(): LogEntry {
  const services = [
    'payment-gateway-v2', 'account-ledger-service', 'user-auth-service', 
    'inventory-service', 'order-fulfillment', 'redis-session-cache', 
    'kafka-event-broker', 'kong-api-gateway', 'recommendation-ml-engine'
  ];
  const hosts = ['k8s-node-us-east-01', 'k8s-node-us-east-02', 'k8s-node-us-west-01', 'db-primary-us-east-01'];
  const levels: LogEntry['level'][] = ['INFO', 'INFO', 'INFO', 'DEBUG', 'WARN', 'ERROR', 'CRITICAL'];
  
  const selectedService = services[Math.floor(Math.random() * services.length)];
  const selectedHost = hosts[Math.floor(Math.random() * hosts.length)];
  const level = levels[Math.floor(Math.random() * levels.length)];
  
  const isAnomaly = (level === 'ERROR' || level === 'CRITICAL') && Math.random() > 0.4;
  const anomalyScore = isAnomaly ? parseFloat((0.75 + Math.random() * 0.23).toFixed(2)) : parseFloat((Math.random() * 0.3).toFixed(2));

  const templates = [
    { pattern: 'Processed HTTP <METHOD> <PATH> in <INT>ms with status <STATUS>', msg: `Processed HTTP POST /api/v1/checkout in ${Math.floor(20 + Math.random() * 150)}ms with status 200` },
    { pattern: 'Cache hit for key <KEY> in <INT>ms', msg: `Cache hit for key session:${Math.floor(Math.random() * 99999)} in 2ms` },
    { pattern: 'Kafka partition <INT> offset committed <INT>', msg: `Kafka partition ${Math.floor(Math.random() * 12)} offset committed ${100000 + Math.floor(Math.random() * 50000)}` },
    { pattern: 'Database connection check ok in <INT>ms', msg: `Database connection check ok in ${Math.floor(1 + Math.random() * 5)}ms` },
  ];

  const errorTemplates = [
    { pattern: 'Connection refusal from <HOST>:<PORT>', msg: `Connection refusal from ${selectedService}.prod.internal:8080 after timeout 5000ms` },
    { pattern: 'HikariPool-1 - Connection is not available, request timed out after <INT>ms', msg: `HikariPool-1 - Connection is not available, request timed out after 3000ms` },
    { pattern: 'HTTP <STATUS> Internal Server Error while calling downstream service <SERVICE>', msg: `HTTP 500 Internal Server Error while calling downstream service account-ledger-service` },
  ];

  const chosenTmpl = isAnomaly 
    ? errorTemplates[Math.floor(Math.random() * errorTemplates.length)] 
    : templates[Math.floor(Math.random() * templates.length)];

  const newLog: LogEntry = {
    id: 'log-' + Math.random().toString(36).substr(2, 9),
    timestamp: new Date().toISOString(),
    level: isAnomaly ? level : 'INFO',
    service: selectedService,
    message: chosenTmpl.msg,
    host: selectedHost,
    traceId: 'tr-' + Math.random().toString(36).substr(2, 12),
    spanId: 'sp-' + Math.random().toString(36).substr(2, 8),
    pod: `${selectedService}-${Math.random().toString(36).substr(2, 5)}`,
    templateId: 'TMPL-' + Math.floor(Math.random() * 900 + 100),
    templatePattern: chosenTmpl.pattern,
    anomalyScore,
    isAnomaly,
  };

  state.logs.unshift(newLog);
  if (state.logs.length > 500) {
    state.logs.pop();
  }
  state.systemMetrics.totalLogsProcessed += 1;
  if (isAnomaly) {
    state.systemMetrics.anomaliesDetected += 1;
  }

  return newLog;
}
