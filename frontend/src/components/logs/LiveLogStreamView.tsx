import React, { useState, useEffect, useRef } from 'react';
import api from '../../services/api';
import { 
  Terminal, 
  Pause, 
  Play, 
  UploadCloud, 
  Search, 
  Filter, 
  Layers, 
  Copy, 
  Check, 
  AlertTriangle,
  RefreshCw,
  Sparkles
} from 'lucide-react';
import { LogEntry } from '../../types';
import { formatDate } from '../../lib/utils';

interface LiveLogStreamViewProps {
  onOpenUploadModal: () => void;
}

export const LiveLogStreamView: React.FC<LiveLogStreamViewProps> = ({ onOpenUploadModal }) => {
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [isStreaming, setIsStreaming] = useState<boolean>(true);
  const [showTemplates, setShowTemplates] = useState<boolean>(false);
  const [anomaliesOnly, setAnomaliesOnly] = useState<boolean>(false);
  const [selectedService, setSelectedService] = useState<string>('ALL');
  const [selectedLevel, setSelectedLevel] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  const logsEndRef = useRef<HTMLDivElement>(null);

  // Initial fetch & SSE streaming listener
  useEffect(() => {
    api.get('/logs?limit=80')
      .then(res => {
        if (res.data.logs) setLogs(res.data.logs);
      })
      .catch(err => console.error('Error loading initial logs:', err));

    let eventSource: EventSource | null = null;

    if (isStreaming) {
      eventSource = new EventSource('/api/logs/stream');
      eventSource.onmessage = (event) => {
        try {
          const newLog: LogEntry = JSON.parse(event.data);
          setLogs(prev => [newLog, ...prev.slice(0, 300)]);
        } catch {
          // JSON parse fallback
        }
      };
    }

    return () => {
      if (eventSource) eventSource.close();
    };
  }, [isStreaming]);

  const handleCopyLog = (log: LogEntry) => {
    navigator.clipboard.writeText(`[${log.timestamp}] [${log.level}] [${log.service}] ${log.message}`);
    setCopiedId(log.id);
    setTimeout(() => setCopiedId(null), 2000);
  };

  const filteredLogs = logs.filter(l => {
    if (anomaliesOnly && !l.isAnomaly && l.anomalyScore < 0.75) return false;
    if (selectedService !== 'ALL' && l.service.toLowerCase() !== selectedService.toLowerCase()) return false;
    if (selectedLevel !== 'ALL' && l.level !== selectedLevel) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchMsg = l.message.toLowerCase().includes(q);
      const matchSvc = l.service.toLowerCase().includes(q);
      const matchTrace = l.traceId ? l.traceId.toLowerCase().includes(q) : false;
      return matchMsg || matchSvc || matchTrace;
    }
    return true;
  });

  const availableServices = Array.from(new Set(logs.map(l => l.service)));

  return (
    <div className="p-6 space-y-4 max-w-7xl mx-auto flex flex-col h-[calc(100vh-5rem)]">
      {/* Control Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl shrink-0">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-800/60 flex items-center justify-center text-cyan-400">
            <Terminal className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base flex flex-wrap items-center gap-2">
              <span>Live Telemetry Stream</span>
              <span className="text-[10px] bg-emerald-950/60 text-emerald-400 border border-emerald-800/60 px-2 py-0.5 rounded font-mono flex items-center gap-1 tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
                CONNECTED
              </span>
            </h2>
            <p className="text-xs text-slate-400">
              Raw logs parsed via Drain3 template mining in real-time.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <button
            onClick={() => setIsStreaming(!isStreaming)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer ${
              isStreaming 
                ? 'bg-amber-950/80 border border-amber-700/60 text-amber-300 hover:bg-amber-900' 
                : 'bg-emerald-950/80 border border-emerald-700/60 text-emerald-300 hover:bg-emerald-900'
            }`}
          >
            {isStreaming ? (
              <>
                <Pause className="w-3.5 h-3.5" />
                <span>Pause Stream</span>
              </>
            ) : (
              <>
                <Play className="w-3.5 h-3.5" />
                <span>Resume Stream</span>
              </>
            )}
          </button>

          <button
            onClick={() => setShowTemplates(!showTemplates)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer border ${
              showTemplates 
                ? 'bg-cyan-950 text-cyan-300 border-cyan-700' 
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <Layers className="w-3.5 h-3.5 text-cyan-400" />
            <span>{showTemplates ? 'View Raw Logs' : 'Drain3 Templates'}</span>
          </button>

          <button
            onClick={() => setAnomaliesOnly(!anomaliesOnly)}
            className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center space-x-2 transition-all cursor-pointer border ${
              anomaliesOnly 
                ? 'bg-red-950 text-red-300 border-red-700 animate-pulse' 
                : 'bg-slate-800 text-slate-300 border-slate-700 hover:bg-slate-700'
            }`}
          >
            <AlertTriangle className="w-3.5 h-3.5 text-red-400" />
            <span>Anomalies Only ({logs.filter(l => l.isAnomaly).length})</span>
          </button>

          <button
            onClick={onOpenUploadModal}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold px-3.5 py-2 rounded-xl flex items-center space-x-1.5 shadow-md shadow-cyan-600/20 transition-all cursor-pointer"
          >
            <UploadCloud className="w-4 h-4" />
            <span>Upload File</span>
          </button>
        </div>
      </div>

      {/* Filter Toolbar */}
      <div className="bg-slate-900/80 border border-slate-800 p-3 rounded-xl flex flex-col lg:flex-row items-start lg:items-center justify-between gap-3 shrink-0 text-xs">
        <div className="flex flex-wrap items-center gap-3 w-full lg:w-auto">
          {/* Search */}
          <div className="relative w-full sm:w-64">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-2.5" />
            <input
              type="text"
              placeholder="Search log pattern or trace ID..."
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              className="w-full bg-slate-950 border border-slate-800 rounded-lg pl-8 pr-3 py-1.5 text-slate-200 focus:outline-none focus:border-cyan-500 text-xs"
            />
          </div>

          {/* Service Dropdown */}
          <select
            value={selectedService}
            onChange={e => setSelectedService(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none text-xs"
          >
            <option value="ALL">All Services</option>
            {availableServices.map(s => (
              <option key={s} value={s}>{s}</option>
            ))}
          </select>

          {/* Level Dropdown */}
          <select
            value={selectedLevel}
            onChange={e => setSelectedLevel(e.target.value)}
            className="bg-slate-950 border border-slate-800 text-slate-200 rounded-lg px-2.5 py-1.5 focus:outline-none text-xs"
          >
            <option value="ALL">All Severity Levels</option>
            <option value="INFO">INFO</option>
            <option value="WARN">WARN</option>
            <option value="ERROR">ERROR</option>
            <option value="CRITICAL">CRITICAL</option>
            <option value="FATAL">FATAL</option>
          </select>
        </div>

        <div className="text-slate-400 text-[11px] font-mono">
          Showing <span className="text-cyan-400 font-bold">{filteredLogs.length}</span> of {logs.length} logs
        </div>
      </div>

      {/* Log Console Terminal View */}
      <div className="bg-slate-950 border border-slate-800 rounded-2xl p-4 flex-1 overflow-y-auto font-mono text-xs text-slate-300 space-y-1.5 shadow-inner">
        {filteredLogs.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 space-y-2 py-12">
            <Terminal className="w-8 h-8 text-slate-600" />
            <p>No log events match current filter criteria</p>
          </div>
        ) : (
          filteredLogs.filter(Boolean).map((log, idx) => {
            const isCritical = log.level === 'ERROR' || log.level === 'CRITICAL' || log.level === 'FATAL' || log.isAnomaly;

            return (
              <div
                key={log.id || idx}
                className={`p-2.5 rounded-lg border transition-all flex flex-col md:flex-row md:items-start justify-between gap-2 group ${
                  isCritical
                    ? 'bg-red-950/20 border-red-900/40 text-red-200 hover:bg-red-950/40'
                    : 'bg-slate-900/40 border-slate-800/60 hover:bg-slate-900/80 text-slate-300'
                }`}
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center space-x-2 text-[10px] text-slate-400 flex-wrap gap-y-1">
                    <span className="text-slate-500">{formatDate(log.timestamp)}</span>
                    
                    <span className={`font-bold px-1.5 py-0.2 rounded ${
                      log.level === 'CRITICAL' || log.level === 'FATAL' ? 'bg-red-900 text-red-200' :
                      log.level === 'ERROR' ? 'bg-red-950 text-red-400 border border-red-800' :
                      log.level === 'WARN' ? 'bg-amber-950 text-amber-400 border border-amber-800' :
                      'bg-slate-800 text-slate-300'
                    }`}>
                      {log.level}
                    </span>

                    <span className="text-cyan-400 font-semibold">{log.service}</span>
                    <span className="text-slate-500">[{log.host}]</span>

                    {log.traceId && (
                      <span className="text-indigo-400 bg-indigo-950/60 px-1.5 py-0.2 rounded border border-indigo-800/40">
                        Trace: {log.traceId}
                      </span>
                    )}

                    {log.anomalyScore >= 0.75 && (
                      <span className="bg-red-950 text-red-400 font-bold px-1.5 py-0.2 rounded border border-red-800/60 flex items-center gap-1">
                        <AlertTriangle className="w-2.5 h-2.5" />
                        Anomaly Score: {(log.anomalyScore * 100).toFixed(0)}%
                      </span>
                    )}
                  </div>

                  {/* Main Message or Drain3 Template */}
                  <div className="text-slate-200 font-mono break-all text-[11px] leading-relaxed">
                    {showTemplates && log.templatePattern ? (
                      <span className="text-cyan-300 bg-cyan-950/40 px-1 py-0.5 rounded border border-cyan-800/40">
                        [Drain3 Pattern]: {log.templatePattern}
                      </span>
                    ) : (
                      log.message
                    )}
                  </div>
                </div>

                {/* Quick Copy Action */}
                <button
                  onClick={() => handleCopyLog(log)}
                  className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-slate-200 p-1 rounded hover:bg-slate-800 transition-all self-start shrink-0"
                  title="Copy log string"
                >
                  {copiedId === log.id ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Copy className="w-3.5 h-3.5" />}
                </button>
              </div>
            );
          })
        )}
        <div ref={logsEndRef} />
      </div>
    </div>
  );
};
