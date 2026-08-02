export type LogLevel = 'TRACE' | 'DEBUG' | 'INFO' | 'WARN' | 'ERROR' | 'CRITICAL' | 'FATAL';

export interface LogEntry {
  id: string;
  timestamp: string;
  level: LogLevel;
  service: string;
  message: string;
  host: string;
  traceId?: string;
  spanId?: string;
  cluster?: string;
  pod?: string;
  templateId?: string;
  templatePattern?: string;
  anomalyScore: number; // 0.0 to 1.0
  isAnomaly: boolean;
  metadata?: Record<string, unknown>;
}

export type IncidentSeverity = 'P1-CRITICAL' | 'P2-HIGH' | 'P3-MEDIUM' | 'P4-LOW';
export type IncidentStatus = 'ACTIVE' | 'INVESTIGATING' | 'MITIGATED' | 'RESOLVED';

export interface CausalNode {
  id: string;
  label: string;
  type: 'microservice' | 'database' | 'k8s_pod' | 'api_gateway' | 'cache' | 'queue' | 'cloud_host';
  status: 'healthy' | 'warning' | 'critical' | 'root_cause';
  metrics: {
    latencyMs: number;
    errorRate: number; // percentage
    cpuUsage?: number;
    memoryUsage?: number;
  };
  details?: string;
}

export interface CausalEdge {
  id: string;
  source: string;
  target: string;
  label?: string;
  latencyMs?: number;
  status: 'normal' | 'degraded' | 'failing';
}

export interface RAGMatch {
  id: string;
  title: string;
  service: string;
  similarityScore: number; // 0.0 to 1.0
  rootCauseSummary: string;
  resolution: string;
  dateOccurred: string;
  runbookUrl?: string;
  tags: string[];
}

export interface AIExplanation {
  rootCause: string;
  confidenceScore: number; // 0.0 to 1.0
  supportingEvidence: string[];
  affectedServices: string[];
  remediationSteps: {
    step: number;
    action: string;
    command?: string;
    risk: 'LOW' | 'MEDIUM' | 'HIGH';
  }[];
  causalChainSummary: string;
  impactAssessment: string;
  generatedAt: string;
}

export interface EngineerFeedback {
  id: string;
  incidentId: string;
  userId: string;
  userName: string;
  userRole: string;
  rating: 'correct' | 'incorrect' | 'needs_improvement';
  correctedRootCause?: string;
  comments?: string;
  timestamp: string;
}

export interface AnomalyIncident {
  id: string;
  title: string;
  severity: IncidentSeverity;
  status: IncidentStatus;
  timestamp: string;
  primaryService: string;
  anomalyScore: number;
  anomalyType: string;
  summary: string;
  traceId?: string;
  sampleLogs: LogEntry[];
  nodes: CausalNode[];
  edges: CausalEdge[];
  ragMatches: RAGMatch[];
  explanation?: AIExplanation;
  feedback?: EngineerFeedback[];
  assignedTo?: string;
  resolvedAt?: string;
}

export interface User {
  id: string;
  name: string;
  email: string;
  role: 'DevOps' | 'SRE' | 'Security Analyst' | 'Cloud Engineer' | 'Backend Lead' | 'Admin' | 'SRE Lead' | 'DevOps Lead';
  avatar: string;
}

export interface SystemMetrics {
  totalLogsProcessed: number;
  anomaliesDetected: number;
  activeIncidentsCount: number;
  avgMttrMinutes: number;
  healthScore: number; // 0 to 100
  detectionAccuracy: number; // e.g. 94.8%
  logsPerSecond: number;
}

export interface AnomalyThresholds {
  isolationForestThreshold: number; // e.g. 0.75
  lstmThreshold: number;
  drainSimilarity: number;
  ragTopK: number;
  llmConfidenceMin: number;
}
