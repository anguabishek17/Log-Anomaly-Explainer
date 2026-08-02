import React, { useState, useEffect } from 'react';
import { CausalGraphViewer } from './CausalGraphViewer';
import api from '../../services/api';
import { Network, Cpu, Database, Server, Layers, HardDrive, RefreshCw } from 'lucide-react';
import { AnomalyIncident } from '../../types';

const defaultFallbackIncident: AnomalyIncident = {
  id: 'INC-2026-0812',
  title: 'PostgreSQL Connection Pool Exhaustion & Row-Lock Cascade',
  severity: 'P1-CRITICAL',
  status: 'ACTIVE',
  timestamp: '2026-08-01T10:14:22Z',
  primaryService: 'payment-service',
  anomalyScore: 0.96,
  anomalyType: 'Database Row Lock & Latency Spike',
  summary: 'Heavy write transaction on order_items table held exclusive ROW SHARE locks without timeout, blocking payment-service workers and exhausting connection pool.',
  traceId: 'tr-8f92a10d93c4e8b',
  sampleLogs: [
    {
      id: 'log-801',
      timestamp: '2026-08-01T10:14:20Z',
      level: 'ERROR',
      service: 'payment-service',
      message: 'org.postgresql.util.PSQLException: Fatal error: remaining connection slots are reserved for non-replication superuser connections',
      host: 'k8s-pod-payment-7f9a8',
      templateId: 'TMPL-PG-01',
      templatePattern: 'org.postgresql.util.PSQLException: Fatal error: remaining connection slots are reserved',
      anomalyScore: 0.98,
      isAnomaly: true
    }
  ],
  nodes: [
    { id: 'node-gw', label: 'api-gateway', type: 'api_gateway', status: 'warning', metrics: { latencyMs: 2450, errorRate: 18.5 } },
    { id: 'node-auth', label: 'auth-service', type: 'microservice', status: 'healthy', metrics: { latencyMs: 42, errorRate: 0.1 } },
    { id: 'node-pay', label: 'payment-service', type: 'microservice', status: 'critical', metrics: { latencyMs: 4800, errorRate: 64.2 } },
    { id: 'node-db', label: 'pg-primary-db', type: 'database', status: 'root_cause', metrics: { latencyMs: 12400, errorRate: 92.0 } },
    { id: 'node-redis', label: 'redis-cache', type: 'cache', status: 'healthy', metrics: { latencyMs: 3, errorRate: 0.0 } },
    { id: 'node-queue', label: 'kafka-cluster', type: 'queue', status: 'warning', metrics: { latencyMs: 820, errorRate: 8.4 } },
  ],
  edges: [
    { id: 'e1', source: 'node-gw', target: 'node-pay', label: 'HTTP /v2/charge', latencyMs: 2450, status: 'degraded' },
    { id: 'e2', source: 'node-gw', target: 'node-auth', label: 'gRPC /VerifyToken', latencyMs: 42, status: 'normal' },
    { id: 'e3', source: 'node-pay', target: 'node-db', label: 'JDBC Pool (Hikari)', latencyMs: 12400, status: 'failing' },
    { id: 'e4', source: 'node-pay', target: 'node-redis', label: 'TCP Cache Lookup', latencyMs: 3, status: 'normal' },
    { id: 'e5', source: 'node-pay', target: 'node-queue', label: 'Kafka Event Pub', latencyMs: 820, status: 'degraded' },
  ],
  ragMatches: []
};

export const CausalGraphPage: React.FC = () => {
  const [incidents, setIncidents] = useState<AnomalyIncident[]>([defaultFallbackIncident]);
  const [selectedIncidentId, setSelectedIncidentId] = useState<string>(defaultFallbackIncident.id);
  const [isLoading, setIsLoading] = useState<boolean>(false);

  useEffect(() => {
    setIsLoading(true);
    api.get('/incidents')
      .then(res => {
        if (res.data.incidents && res.data.incidents.length > 0) {
          const validIncidents = res.data.incidents.filter(Boolean);
          if (validIncidents.length > 0) {
            setIncidents(validIncidents);
            setSelectedIncidentId(validIncidents[0].id || defaultFallbackIncident.id);
          }
        }
      })
      .catch(() => {
        // keep fallback
      })
      .finally(() => setIsLoading(false));
  }, []);

  const activeIncident = incidents.find(i => i && i.id === selectedIncidentId) || incidents[0] || defaultFallbackIncident;
  const nodes = activeIncident?.nodes || [];
  const edges = activeIncident?.edges || [];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-800/60 flex items-center justify-center text-indigo-400">
            <Network className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Cross-Service Causal Topology Graph</h2>
            <p className="text-xs text-slate-400">
              Interactive node topology tracing propagation of latency, error rate, and system lock cascades
            </p>
          </div>
        </div>

        <div className="flex flex-col sm:flex-row sm:items-center gap-2 text-xs font-mono w-full md:w-auto">
          <span className="text-slate-400">Select Incident Topology:</span>
          <select
            value={selectedIncidentId}
            onChange={(e) => setSelectedIncidentId(e.target.value)}
            className="bg-[#050505] text-cyan-400 font-bold border border-slate-800 rounded px-2.5 py-1 text-xs cursor-pointer focus:outline-none focus:ring-1 focus:ring-cyan-500"
          >
            {incidents.filter(Boolean).map((inc) => (
              <option key={inc.id || inc.title} value={inc.id} className="bg-[#0a0a0a] text-slate-200">
                {inc.id || 'INC'}: {inc.primaryService || 'service'} ({inc.severity || 'P3'})
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Legend & Stats Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-xs">
        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex items-center space-x-2.5">
          <span className="w-3 h-3 rounded-full bg-red-500 animate-ping shrink-0" />
          <div>
            <div className="font-semibold text-slate-200">Root Cause Node</div>
            <div className="text-[10px] text-slate-400">Exclusive Lock / OOM</div>
          </div>
        </div>

        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex items-center space-x-2.5">
          <span className="w-3 h-3 rounded-full bg-orange-500 shrink-0" />
          <div>
            <div className="font-semibold text-slate-200">Critical Degraded</div>
            <div className="text-[10px] text-slate-400">Error Rate &gt; 40%</div>
          </div>
        </div>

        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex items-center space-x-2.5">
          <span className="w-3 h-3 rounded-full bg-amber-500 shrink-0" />
          <div>
            <div className="font-semibold text-slate-200">Warning Propagation</div>
            <div className="text-[10px] text-slate-400">Latency &gt; 2,000ms</div>
          </div>
        </div>

        <div className="bg-slate-900/80 p-3 rounded-xl border border-slate-800 flex items-center space-x-2.5">
          <span className="w-3 h-3 rounded-full bg-emerald-500 shrink-0" />
          <div>
            <div className="font-semibold text-slate-200">Healthy Node</div>
            <div className="text-[10px] text-slate-400">Normal Operability</div>
          </div>
        </div>
      </div>

      {/* Main Interactive Graph View */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-200 text-sm">
            Topology Map: {activeIncident?.title || 'System Topology'}
          </h3>
          <span className="text-xs text-slate-400 font-mono">Zoom / Drag to inspect nodes</span>
        </div>
        <CausalGraphViewer nodes={nodes} edges={edges} />
      </div>

      {/* Nodes Metrics Breakdown Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
        <h3 className="font-bold text-slate-200 text-sm">Component Health Breakdown</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs font-mono">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400">
                <th className="pb-3 font-semibold">Component</th>
                <th className="pb-3 font-semibold">Type</th>
                <th className="pb-3 font-semibold">Status</th>
                <th className="pb-3 font-semibold">Latency (ms)</th>
                <th className="pb-3 font-semibold">Error Rate</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60">
              {nodes.filter(Boolean).map((n, idx) => (
                <tr key={n.id || idx} className="hover:bg-slate-800/40 transition-colors">
                  <td className="py-3 font-bold text-slate-200">{n.label}</td>
                  <td className="py-3 text-cyan-400">{n.type}</td>
                  <td className="py-3">
                    <span className={`px-2 py-0.5 rounded font-bold text-[10px] ${
                      n.status === 'root_cause' ? 'bg-red-950 text-red-400 border border-red-800' :
                      n.status === 'critical' ? 'bg-orange-950 text-orange-400' :
                      n.status === 'warning' ? 'bg-amber-950 text-amber-400' :
                      'bg-emerald-950 text-emerald-400'
                    }`}>
                      {n.status}
                    </span>
                  </td>
                  <td className="py-3 text-slate-300">{n.metrics?.latencyMs ?? 0} ms</td>
                  <td className="py-3 text-slate-300">{n.metrics?.errorRate ?? 0}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
