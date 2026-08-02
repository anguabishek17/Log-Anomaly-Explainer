import React from 'react';
import { 
  LayoutDashboard, 
  Terminal, 
  AlertTriangle, 
  Network, 
  BookOpen, 
  ThumbsUp, 
  Sliders, 
  HelpCircle,
  Activity,
  ChevronRight,
  LogOut,
  Users
} from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';

export type NavTab = 'dashboard' | 'logs' | 'incidents' | 'graph' | 'knowledge' | 'feedback' | 'admin';

interface SidebarProps {
  activeTab: NavTab;
  setActiveTab: (tab: NavTab) => void;
  activeIncidentsCount: number;
  isOpen: boolean;
  setIsOpen: (isOpen: boolean) => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, activeIncidentsCount, isOpen, setIsOpen }) => {
  const { logout } = useAuth();

  const navItems = [
    {
      id: 'dashboard' as NavTab,
      label: 'Admin Dashboard',
      icon: LayoutDashboard,
      badge: null,
    },
    {
      id: 'logs' as NavTab,
      label: 'Active Logs',
      icon: Terminal,
      badge: 'LIVE',
      badgeColor: 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/30',
    },
    {
      id: 'incidents' as NavTab,
      label: 'Anomalies & Incidents',
      icon: AlertTriangle,
      badge: activeIncidentsCount > 0 ? activeIncidentsCount.toString() : null,
      badgeColor: 'bg-red-500/20 text-red-400 border border-red-500/30 font-bold animate-pulse',
    },
    {
      id: 'graph' as NavTab,
      label: 'AI Causal Explanations',
      icon: Network,
      badge: null,
    },
    {
      id: 'knowledge' as NavTab,
      label: 'Historical Incidents',
      icon: BookOpen,
      badge: null,
    },
    {
      id: 'feedback' as NavTab,
      label: 'Users & Feedback',
      icon: Users,
      badge: null,
    },
    {
      id: 'admin' as NavTab,
      label: 'Analytics & Settings',
      icon: Sliders,
      badge: null,
    },
  ];

  return (
    <>
      {/* Mobile Backdrop */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/60 z-40 md:hidden backdrop-blur-sm"
          onClick={() => setIsOpen(false)}
        />
      )}
      
      <aside className={`
        fixed inset-y-0 left-0 z-50 w-64 bg-[#0a0a0a] border-r border-slate-800 text-slate-300 flex flex-col justify-between shrink-0 select-none
        transform transition-transform duration-300 ease-in-out
        md:relative md:translate-x-0
        ${isOpen ? 'translate-x-0' : '-translate-x-full'}
      `}>
      <div className="p-4 space-y-6">
        {/* Navigation Category Header */}
        <div>
          <div className="px-3 mb-2 text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center justify-between">
            <span>Core Modules</span>
            <Activity className="w-3 h-3 text-cyan-400" />
          </div>

          <nav className="space-y-1">
            {navItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;

              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    if (window.innerWidth < 768) setIsOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    isActive
                      ? 'bg-cyan-950/60 text-cyan-300 font-semibold border border-cyan-800/80 shadow-sm shadow-cyan-950/50'
                      : 'text-slate-400 hover:text-slate-200 hover:bg-slate-900/80'
                  }`}
                >
                  <div className="flex items-center space-x-3">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-cyan-400' : 'text-slate-500'}`} />
                    <span>{item.label}</span>
                  </div>

                  {item.badge ? (
                    <span className={`text-[10px] px-1.5 py-0.5 rounded font-mono ${item.badgeColor || 'bg-slate-900 text-slate-400 border border-slate-800'}`}>
                      {item.badge}
                    </span>
                  ) : isActive ? (
                    <ChevronRight className="w-3.5 h-3.5 text-cyan-400" />
                  ) : null}
                </button>
              );
            })}
          </nav>
        </div>

        {/* System Architecture Engine Widget */}
        <div className="bg-[#050505] border border-slate-800 rounded-lg p-3 space-y-2">
          <div className="text-[11px] font-bold text-slate-400 uppercase tracking-wider flex items-center justify-between">
            <span>Detection Engine</span>
            <span className="w-2 h-2 rounded-full bg-emerald-400" />
          </div>

          <div className="space-y-1.5 text-[10px] text-slate-400 font-mono">
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Template Mining</span>
              <span className="text-cyan-400">Drain3 (v0.9)</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Anomaly Model</span>
              <span className="text-cyan-400">Isolation Forest</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">RAG Embeddings</span>
              <span className="text-cyan-400">Sentence Transformers</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-500">Root Cause LLM</span>
              <span className="text-amber-400 font-bold">Gemini 3.6 Flash</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Info & Logout */}
      <div className="p-4 border-t border-slate-800 text-[11px] text-slate-500 space-y-3">
        <button
          onClick={logout}
          className="w-full flex items-center justify-between px-3 py-2 rounded-lg bg-red-950/40 hover:bg-red-900/60 border border-red-800/60 text-red-300 font-semibold transition-all cursor-pointer text-xs"
        >
          <div className="flex items-center space-x-2">
            <LogOut className="w-4 h-4 text-red-400" />
            <span>Sign Out</span>
          </div>
          <span className="text-[10px] bg-red-950 text-red-400 font-mono px-1.5 py-0.5 rounded border border-red-800">SSO</span>
        </button>

        <div className="flex items-center justify-between pt-1">
          <div className="flex items-center space-x-2">
            <HelpCircle className="w-3.5 h-3.5 text-slate-500" />
            <span>v2.4 Enterprise</span>
          </div>
          <span className="text-[10px] bg-[#050505] border border-slate-800 px-1.5 py-0.5 rounded text-slate-400 font-mono">
            PROD-US-EAST
          </span>
        </div>
      </div>
    </aside>
    </>
  );
};
