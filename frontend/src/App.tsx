import React, { useState, useEffect } from 'react';
import { QueryClient, QueryClientProvider, useQueryClient } from '@tanstack/react-query';
import { AuthProvider, useAuth } from './contexts/AuthContext';
import { LoginPage } from './components/auth/LoginPage';
import { RegisterPage } from './components/auth/RegisterPage';
import api from './services/api';
import { LandingPage } from './components/home/LandingPage';
import { Header } from './components/layout/Header';
import { Sidebar, NavTab } from './components/layout/Sidebar';
import { OverviewDashboard } from './components/dashboard/OverviewDashboard';
import { LiveLogStreamView } from './components/logs/LiveLogStreamView';
import { IncidentExplorer } from './components/incidents/IncidentExplorer';
import { CausalGraphPage } from './components/graph/CausalGraphPage';
import { KnowledgeBasePage } from './components/knowledge/KnowledgeBasePage';
import { FeedbackPage } from './components/feedback/FeedbackPage';
import { AdminConfigPage } from './components/admin/AdminConfigPage';
import { UploadLogModal } from './components/modals/UploadLogModal';
import { SearchModal } from './components/modals/SearchModal';
import { ToastContainer } from './components/common/ToastContainer';
import { AnomalyIncident, LogEntry } from './types';
import { useUIStore } from './store/uiStore';
import { Loader2 } from 'lucide-react';

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
      staleTime: 10000,
    },
  },
});

function MainAppContent() {
  const { isAuthenticated, isLoading } = useAuth();
  const {
    activeTab,
    setActiveTab,
    isSidebarOpen,
    setIsSidebarOpen,
    isUploadModalOpen,
    setIsUploadModalOpen,
    isSearchModalOpen,
    setIsSearchModalOpen,
  } = useUIStore();

  const queryClient = useQueryClient();

  const [incidents, setIncidents] = useState<AnomalyIncident[]>([]);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [authScreen, setAuthScreen] = useState<'landing' | 'login' | 'register'>('landing');

  // Load initial incidents and logs
  useEffect(() => {
    if (!isAuthenticated) return;

    api.get('/incidents')
      .then((res) => {
        if (res.data.incidents) setIncidents(res.data.incidents);
      })
      .catch((err) => console.error('Error loading incidents:', err));

    api.get('/logs?limit=50')
      .then((res) => {
        if (res.data.logs) setLogs(res.data.logs);
      })
      .catch((err) => console.error('Error loading logs:', err));
  }, [isAuthenticated]);

  if (isLoading) {
    return (
      <div className="min-h-screen bg-[#030712] text-slate-100 flex flex-col items-center justify-center space-y-3 font-mono text-xs">
        <Loader2 className="w-8 h-8 text-cyan-400 animate-spin" />
        <p className="text-slate-400">Authenticating session with Enterprise Telemetry API...</p>
      </div>
    );
  }

  if (!isAuthenticated) {
    if (authScreen === 'landing') {
      return <LandingPage onLaunch={() => setAuthScreen('login')} />;
    }
    if (authScreen === 'register') {
      return <RegisterPage onBackToLogin={() => setAuthScreen('login')} />;
    }
    return <LoginPage onNavigateToRegister={() => setAuthScreen('register')} />;
  }

  const activeIncidentsCount = incidents.filter(
    (i) => i.status === 'ACTIVE' || i.status === 'INVESTIGATING'
  ).length;

  const handleSelectIncidentFromSearch = (inc: AnomalyIncident) => {
    setActiveTab('incidents');
  };

  return (
    <div className="min-h-screen bg-[#050505] text-slate-100 flex flex-col font-sans selection:bg-cyan-500/30 selection:text-cyan-200">
      {/* Header Bar */}
      <Header
        onOpenUploadModal={() => setIsUploadModalOpen(true)}
        onOpenSearch={() => setIsSearchModalOpen(true)}
        activeIncidentsCount={activeIncidentsCount}
      />

      {/* Main Application Layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar Navigation */}
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          activeIncidentsCount={activeIncidentsCount}
          isOpen={isSidebarOpen}
          setIsOpen={setIsSidebarOpen}
        />

        {/* Main Content Stage */}
        <main className="flex-1 overflow-y-auto bg-[#050505]">
          {activeTab === 'dashboard' && (
            <OverviewDashboard
              onSelectIncident={() => setActiveTab('incidents')}
              onNavigateTab={(tab) => setActiveTab(tab)}
            />
          )}

          {activeTab === 'logs' && (
            <LiveLogStreamView onOpenUploadModal={() => setIsUploadModalOpen(true)} />
          )}

          {activeTab === 'incidents' && <IncidentExplorer />}

          {activeTab === 'graph' && <CausalGraphPage />}

          {activeTab === 'knowledge' && <KnowledgeBasePage />}

          {activeTab === 'feedback' && <FeedbackPage />}

          {activeTab === 'admin' && <AdminConfigPage />}
        </main>
      </div>

      {/* Global Modals */}
      <UploadLogModal
        isOpen={isUploadModalOpen}
        onClose={() => setIsUploadModalOpen(false)}
        onUploadSuccess={(result) => {
          if (result.logs) setLogs((prev) => [...result.logs, ...prev]);
          if (result.createdIncident) setIncidents((prev) => [result.createdIncident!, ...prev]);
          queryClient.invalidateQueries({ queryKey: ['historicalKnowledge'] });
        }}
        onViewIncident={() => {
          setActiveTab('incidents');
        }}
      />

      <SearchModal
        isOpen={isSearchModalOpen}
        onClose={() => setIsSearchModalOpen(false)}
        incidents={incidents}
        logs={logs}
        onSelectIncident={handleSelectIncidentFromSearch}
      />

      {/* Toast Notifications Overlay */}
      <ToastContainer />
    </div>
  );
}

export default function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <AuthProvider>
        <MainAppContent />
      </AuthProvider>
    </QueryClientProvider>
  );
}
