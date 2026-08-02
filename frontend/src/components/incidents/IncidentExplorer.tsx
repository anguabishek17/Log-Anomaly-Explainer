import React, { useState, useEffect } from 'react';
import api from '../../services/api';
import { 
  AlertTriangle, 
  Search, 
  Filter, 
  Sparkles, 
  ArrowRight, 
  RefreshCw,
  ShieldAlert,
  Clock
} from 'lucide-react';
import { AnomalyIncident } from '../../types';
import { formatDate } from '../../lib/utils';
import { IncidentDetailView } from './IncidentDetailView';

export const IncidentExplorer: React.FC = () => {
  const [incidents, setIncidents] = useState<AnomalyIncident[]>([]);
  const [selectedIncident, setSelectedIncident] = useState<AnomalyIncident | null>(null);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(true);

  const fetchIncidents = () => {
    setIsLoading(true);
    api.get('/incidents')
      .then(res => {
        if (res.data.incidents) setIncidents(res.data.incidents);
      })
      .catch(err => console.error('Error fetching incidents:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchIncidents();
  }, []);

  if (selectedIncident) {
    return (
      <IncidentDetailView
        incident={selectedIncident}
        onBack={() => setSelectedIncident(null)}
        onUpdateIncident={(updated) => {
          setSelectedIncident(updated);
          if (updated && updated.id) {
            setIncidents(prev => prev.map(i => (i && i.id === updated.id) ? updated : i));
          }
        }}
      />
    );
  }

  const filtered = incidents.filter(i => {
    if (!i) return false;
    if (statusFilter !== 'ALL' && i.status !== statusFilter) return false;
    if (severityFilter !== 'ALL' && i.severity !== severityFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (
        (i.title && i.title.toLowerCase().includes(q)) ||
        (i.primaryService && i.primaryService.toLowerCase().includes(q)) ||
        (i.summary && i.summary.toLowerCase().includes(q)) ||
        (i.id && i.id.toLowerCase().includes(q))
      );
    }
    return true;
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800/60 flex items-center justify-center text-red-400">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Incident & Anomaly Explorer</h2>
            <p className="text-xs text-slate-400">
              Causal root cause analysis, cross-service dependency tracing, & Gemini RAG runbook recommendation
            </p>
          </div>
        </div>

        <button
          onClick={fetchIncidents}
          className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold px-3.5 py-2 rounded-xl transition-colors cursor-pointer border border-slate-700 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
          <span>Refresh Incidents</span>
        </button>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-3 text-xs">
        <div className="flex flex-wrap items-center gap-3 w-full md:w-auto">
          <div className="relative w-full md:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search incident ID, service, title..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500 text-xs"
            />
          </div>

          <select
            value={severityFilter}
            onChange={e => setSeverityFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none text-xs"
          >
            <option value="ALL">All Severities</option>
            <option value="P1-CRITICAL">P1 Critical</option>
            <option value="P2-HIGH">P2 High</option>
            <option value="P3-MEDIUM">P3 Medium</option>
            <option value="P4-LOW">P4 Low</option>
          </select>

          <select
            value={statusFilter}
            onChange={e => setStatusFilter(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none text-xs"
          >
            <option value="ALL">All Statuses</option>
            <option value="ACTIVE">ACTIVE</option>
            <option value="INVESTIGATING">INVESTIGATING</option>
            <option value="RESOLVED">RESOLVED</option>
          </select>
        </div>

        <span className="text-slate-400 font-mono text-[11px]">
          {filtered.length} incidents found
        </span>
      </div>

      {/* Incident Cards Grid */}
      <div className="space-y-4">
        {filtered.length === 0 ? (
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-12 text-center text-slate-500 space-y-2">
            <ShieldAlert className="w-8 h-8 text-slate-600 mx-auto" />
            <p className="text-xs">No anomaly incidents match filter criteria</p>
          </div>
        ) : (
          filtered.map(inc => (
            <div
              key={inc.id}
              onClick={() => setSelectedIncident(inc)}
              className="bg-slate-900 border border-slate-800 hover:border-cyan-700/60 rounded-2xl p-5 space-y-3 transition-all cursor-pointer group shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
                <div className="flex items-center space-x-3 flex-wrap gap-y-1">
                  <span className="text-xs font-mono font-bold text-cyan-400">{inc.id}</span>
                  <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                    inc.severity === 'P1-CRITICAL' ? 'bg-red-950 text-red-400 border-red-800' :
                    inc.severity === 'P2-HIGH' ? 'bg-orange-950 text-orange-400 border-orange-800' :
                    'bg-amber-950 text-amber-400 border-amber-800'
                  }`}>
                    {inc.severity}
                  </span>
                  <span className="text-[10px] bg-slate-800 text-slate-300 px-2 py-0.5 rounded font-mono">
                    {inc.status}
                  </span>
                  <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                    <Clock className="w-3 h-3" />
                    {formatDate(inc.timestamp)}
                  </span>
                </div>

                <div className="flex items-center space-x-2 text-xs font-mono">
                  <span className="text-slate-500">Isolation Forest Score:</span>
                  <span className="text-red-400 font-bold">{(inc.anomalyScore * 100).toFixed(0)}%</span>
                </div>
              </div>

              <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                <div className="space-y-1 flex-1">
                  <h3 className="font-bold text-slate-100 text-sm group-hover:text-cyan-300 transition-colors">
                    {inc.title}
                  </h3>
                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-2">{inc.summary}</p>
                </div>

                <div className="flex items-center space-x-3 shrink-0">
                  <div className="bg-cyan-950/80 border border-cyan-800/60 group-hover:bg-cyan-900 text-cyan-300 text-xs font-semibold px-4 py-2 rounded-xl flex items-center space-x-1.5 transition-all shadow">
                    <Sparkles className="w-4 h-4 text-amber-400" />
                    <span>Deep Root Cause Analysis</span>
                    <ArrowRight className="w-3.5 h-3.5 ml-1" />
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
