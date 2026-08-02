import React, { useState, useEffect } from 'react';
import { Search, X, AlertTriangle, Terminal, ArrowRight } from 'lucide-react';
import { AnomalyIncident, LogEntry } from '../../types';

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
  incidents: AnomalyIncident[];
  logs: LogEntry[];
  onSelectIncident: (inc: AnomalyIncident) => void;
}

export const SearchModal: React.FC<SearchModalProps> = ({
  isOpen,
  onClose,
  incidents,
  logs,
  onSelectIncident,
}) => {
  const [query, setQuery] = useState('');

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === 'k') {
        e.preventDefault();
        if (isOpen) onClose();
      }
      if (e.key === 'Escape' && isOpen) {
        onClose();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const matchedIncidents = query.trim()
    ? incidents.filter(i => 
        i.title.toLowerCase().includes(query.toLowerCase()) ||
        i.primaryService.toLowerCase().includes(query.toLowerCase()) ||
        i.summary.toLowerCase().includes(query.toLowerCase())
      )
    : incidents.slice(0, 3);

  const matchedLogs = query.trim()
    ? logs.filter(l => 
        l.message.toLowerCase().includes(query.toLowerCase()) ||
        l.service.toLowerCase().includes(query.toLowerCase()) ||
        (l.traceId && l.traceId.toLowerCase().includes(query.toLowerCase()))
      ).slice(0, 5)
    : [];

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-start justify-center pt-20 px-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col">
        {/* Input Header */}
        <div className="p-4 border-b border-slate-800 flex items-center space-x-3 bg-slate-950">
          <Search className="w-5 h-5 text-cyan-400 shrink-0" />
          <input
            type="text"
            autoFocus
            placeholder="Search anomalies, trace IDs, services, or log messages..."
            value={query}
            onChange={e => setQuery(e.target.value)}
            className="w-full bg-transparent text-slate-100 text-sm focus:outline-none placeholder:text-slate-500"
          />
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Results Body */}
        <div className="p-4 space-y-4 max-h-[60vh] overflow-y-auto">
          {/* Incidents Matches */}
          <div className="space-y-2">
            <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2">
              Incidents & Anomalies ({matchedIncidents.length})
            </div>
            {matchedIncidents.length === 0 ? (
              <div className="text-xs text-slate-500 px-2 py-1">No matching incidents found</div>
            ) : (
              matchedIncidents.filter(Boolean).map((inc, idx) => (
                <div
                  key={inc.id || idx}
                  onClick={() => {
                    onClose();
                    onSelectIncident(inc);
                  }}
                  className="bg-slate-950/60 hover:bg-slate-800/80 border border-slate-800 rounded-xl p-3 flex items-center justify-between transition-colors cursor-pointer group"
                >
                  <div className="flex items-center space-x-3">
                    <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
                    <div>
                      <div className="text-xs font-semibold text-slate-200 group-hover:text-cyan-300 flex items-center gap-2">
                        <span>{inc.title}</span>
                        <span className="text-[10px] bg-red-950/80 text-red-400 font-mono px-1.5 py-0.5 rounded border border-red-800/50">
                          {inc.severity}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-400 flex items-center gap-2 mt-0.5">
                        <span className="text-cyan-400 font-mono">{inc.primaryService}</span>
                        <span>•</span>
                        <span>Anomaly Score: {(inc.anomalyScore * 100).toFixed(0)}%</span>
                      </div>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-slate-500 group-hover:text-cyan-400 transition-colors" />
                </div>
              ))
            )}
          </div>

          {/* Logs Matches */}
          {matchedLogs.length > 0 && (
            <div className="space-y-2 pt-2 border-t border-slate-800">
              <div className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider px-2">
                Matching Logs ({matchedLogs.length})
              </div>
              {matchedLogs.filter(Boolean).map((log, idx) => (
                <div key={log.id || idx} className="bg-slate-950 border border-slate-800/80 rounded-xl p-2.5 space-y-1 font-mono text-[11px]">
                  <div className="flex items-center justify-between text-slate-400">
                    <span className="text-cyan-400 flex items-center gap-1">
                      <Terminal className="w-3 h-3" />
                      {log.service}
                    </span>
                    <span className={log.isAnomaly ? 'text-red-400 font-bold' : 'text-slate-400'}>
                      [{log.level}]
                    </span>
                  </div>
                  <div className="text-slate-300 truncate">{log.message}</div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="p-3 border-t border-slate-800 bg-slate-950 text-[11px] text-slate-500 flex justify-between items-center px-4">
          <span>Tip: Use <kbd className="text-slate-300 bg-slate-800 px-1 py-0.5 rounded font-mono">⌘K</kbd> to toggle search anytime</span>
          <span>Press <kbd className="text-slate-300 bg-slate-800 px-1 py-0.5 rounded font-mono">ESC</kbd> to close</span>
        </div>
      </div>
    </div>
  );
};
