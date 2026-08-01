import React from 'react';
import { useAuth, defaultUsers } from '../../contexts/AuthContext';
import { 
  Activity, 
  Cpu, 
  Database, 
  Search, 
  UploadCloud, 
  ShieldCheck, 
  ChevronDown,
  Sparkles,
  Server
} from 'lucide-react';

interface HeaderProps {
  onOpenUploadModal: () => void;
  onOpenSearch: () => void;
  activeIncidentsCount: number;
}

export const Header: React.FC<HeaderProps> = ({ onOpenUploadModal, onOpenSearch, activeIncidentsCount }) => {
  const { user, switchRole } = useAuth();
  const [showRoleDropdown, setShowRoleDropdown] = React.useState(false);

  return (
    <header className="h-14 bg-[#0a0a0a]/90 backdrop-blur-md border-b border-slate-800 text-slate-100 px-6 flex items-center justify-between sticky top-0 z-40">
      {/* Left: Branding & Status Tickers */}
      <div className="flex items-center space-x-6">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 rounded-lg bg-cyan-500 flex items-center justify-center text-slate-950 font-bold shadow-lg shadow-cyan-500/20 ring-1 ring-cyan-400/40">
            <Activity className="w-4 h-4 text-slate-950" />
          </div>
          <div>
            <div className="flex items-center space-x-2">
              <h1 className="font-bold text-sm tracking-wide uppercase text-slate-200 flex items-center gap-1.5 font-mono">
                Log Anomaly Explainer
              </h1>
              <span className="bg-cyan-950/80 text-cyan-400 text-[10px] font-bold px-2 py-0.5 rounded border border-cyan-800/80 tracking-wider">
                PROD-01
              </span>
            </div>
            <p className="text-[11px] text-slate-500 flex items-center gap-2">
              <span className="inline-flex items-center gap-1 text-cyan-400 font-medium">
                <span className="w-1.5 h-1.5 rounded-full bg-cyan-400 animate-ping inline-block" />
                Kafka Stream: 2,450 logs/s
              </span>
              <span>•</span>
              <span className="inline-flex items-center gap-1 text-slate-400">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Gemini RAG Active
              </span>
            </p>
          </div>
        </div>
      </div>

      {/* Middle: Active Alerts Banner & Quick Actions */}
      <div className="hidden lg:flex items-center space-x-3">
        {activeIncidentsCount > 0 && (
          <div className="bg-red-950/80 border border-red-800 text-red-400 text-xs px-2.5 py-1 rounded flex items-center space-x-2">
            <span className="w-2 h-2 rounded-full bg-red-500 animate-pulse inline-block" />
            <span className="font-bold font-mono uppercase text-[11px]">{activeIncidentsCount} ACTIVE ANOMALIES</span>
          </div>
        )}

        <button
          onClick={onOpenSearch}
          className="bg-[#050505] hover:bg-slate-900 border border-slate-800 text-slate-400 text-xs px-3 py-1.5 rounded-lg flex items-center space-x-2 transition-colors cursor-pointer"
        >
          <Search className="w-3.5 h-3.5 text-slate-500" />
          <span>Search logs, trace IDs, templates...</span>
          <kbd className="bg-slate-900 border border-slate-800 text-[10px] px-1.5 py-0.5 rounded text-slate-400 font-mono">
            ⌘K
          </kbd>
        </button>

        <button
          onClick={onOpenUploadModal}
          className="bg-cyan-500 hover:bg-cyan-400 text-slate-950 text-xs font-bold px-3 py-1 rounded transition-all cursor-pointer shadow-sm shadow-cyan-500/20"
        >
          <div className="flex items-center space-x-1">
            <UploadCloud className="w-3.5 h-3.5" />
            <span>Upload Logs</span>
          </div>
        </button>
      </div>

      {/* Right: User Role & Profile Switcher */}
      <div className="flex items-center space-x-4">
        <div className="relative">
          <button
            onClick={() => setShowRoleDropdown(!showRoleDropdown)}
            className="flex items-center space-x-2 bg-[#050505] hover:bg-slate-900 border border-slate-800 p-1 pr-2.5 rounded-lg transition-all cursor-pointer"
          >
            <img
              src={user?.avatar}
              alt={user?.name}
              className="w-6 h-6 rounded object-cover ring-1 ring-cyan-500/40"
            />
            <div className="text-left hidden sm:block">
              <div className="text-xs font-medium text-slate-300 leading-tight">{user?.name}</div>
            </div>
            <ChevronDown className="w-3 h-3 text-slate-500" />
          </button>

          {showRoleDropdown && (
            <div className="absolute right-0 mt-2 w-56 bg-[#0a0a0a] border border-slate-800 rounded-xl shadow-2xl py-2 z-50 text-xs">
              <div className="px-3 py-1.5 text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                Switch Role Context
              </div>
              {(defaultUsers || []).filter(Boolean).map(u => (
                <button
                  key={u.id}
                  onClick={() => {
                    switchRole(u.role);
                    setShowRoleDropdown(false);
                  }}
                  className={`w-full text-left px-3 py-2 flex items-center space-x-2.5 hover:bg-slate-900 transition-colors ${
                    user?.role === u.role ? 'bg-cyan-950/40 text-cyan-400 font-semibold border-l-2 border-cyan-400' : 'text-slate-300'
                  }`}
                >
                  <img src={u.avatar} alt={u.name} className="w-6 h-6 rounded object-cover" />
                  <div>
                    <div className="font-medium text-slate-200">{u.name}</div>
                    <div className="text-[10px] text-slate-500">{u.role}</div>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </div>
    </header>
  );
};
