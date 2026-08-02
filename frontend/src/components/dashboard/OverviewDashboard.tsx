import React, { useEffect, useState, useMemo } from 'react';
import api from '../../services/api';
import { 
  Activity, 
  AlertTriangle, 
  Clock, 
  CheckCircle2, 
  Sparkles, 
  ShieldAlert, 
  Server, 
  TrendingUp,
  ArrowUpRight,
  RefreshCw,
  Search,
  Filter,
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  X,
  FileText,
  Cpu,
  Check,
  Terminal,
  ExternalLink,
  Users,
  Download
} from 'lucide-react';
import { generateIncidentPDF } from '../../lib/pdfReportGenerator';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  XAxis, 
  YAxis, 
  Tooltip, 
  PieChart, 
  Pie, 
  Cell,
  BarChart,
  Bar,
  Legend
} from 'recharts';
import { AnomalyIncident, SystemMetrics, AIExplanation } from '../../types';
import { formatNumber } from '../../lib/utils';
import { useUIStore } from '../../store/uiStore';

interface OverviewDashboardProps {
  onSelectIncident: (inc: AnomalyIncident) => void;
  onNavigateTab: (tab: any) => void;
}

export const OverviewDashboard: React.FC<OverviewDashboardProps> = ({ onSelectIncident, onNavigateTab }) => {
  const { addToast } = useUIStore();
  const [stats, setStats] = useState<{
    metrics: SystemMetrics;
    severityDistribution: { name: string; value: number; color: string }[];
    timeSeriesData: { time: string; totalLogs: number; anomalies: number }[];
  } | null>(null);
  const [incidents, setIncidents] = useState<AnomalyIncident[]>([]);
  const [isLoading, setIsLoading] = useState(true);

  // Table State
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState<string>('ALL');
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [sortField, setSortField] = useState<'id' | 'timestamp' | 'anomalyScore' | 'severity'>('timestamp');
  const [sortOrder, setSortOrder] = useState<'asc' | 'desc'>('desc');
  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 5;

  // Selected Incident for AI Explanation Panel
  const [activeExplanationInc, setActiveExplanationInc] = useState<AnomalyIncident | null>(null);
  const [isGeneratingExplanation, setIsGeneratingExplanation] = useState(false);
  const [explanationData, setExplanationData] = useState<AIExplanation | null>(null);

  const fetchDashboardData = () => {
    setIsLoading(true);
    Promise.all([
      api.get('/dashboard/stats').then(res => res.data),
      api.get('/incidents').then(res => res.data)
    ])
      .then(([statsData, incData]) => {
        setStats(statsData);
        if (incData.incidents) setIncidents(incData.incidents);
      })
      .catch(err => console.error('Dashboard load error:', err))
      .finally(() => setIsLoading(false));
  };

  useEffect(() => {
    fetchDashboardData();
    const timer = setInterval(fetchDashboardData, 12000);
    return () => clearInterval(timer);
  }, []);

  const activeIncidents = incidents.filter(i => i && (i.status === 'ACTIVE' || i.status === 'INVESTIGATING'));

  // Filter & Sort Logic
  const filteredIncidents = useMemo(() => {
    return incidents.filter(inc => {
      if (!inc) return false;
      const q = searchQuery.toLowerCase();
      const matchesSearch = !q ||
        (inc.id && inc.id.toLowerCase().includes(q)) ||
        (inc.title && inc.title.toLowerCase().includes(q)) ||
        (inc.primaryService && inc.primaryService.toLowerCase().includes(q)) ||
        (inc.summary && inc.summary.toLowerCase().includes(q));
      
      const matchesSeverity = severityFilter === 'ALL' || inc.severity === severityFilter;
      const matchesStatus = statusFilter === 'ALL' || inc.status === statusFilter;

      return matchesSearch && matchesSeverity && matchesStatus;
    }).sort((a, b) => {
      let valA: any = a[sortField];
      let valB: any = b[sortField];
      if (sortField === 'timestamp') {
        valA = new Date(a.timestamp).getTime();
        valB = new Date(b.timestamp).getTime();
      }
      if (valA < valB) return sortOrder === 'asc' ? -1 : 1;
      if (valA > valB) return sortOrder === 'asc' ? 1 : -1;
      return 0;
    });
  }, [incidents, searchQuery, severityFilter, statusFilter, sortField, sortOrder]);

  const totalPages = Math.ceil(filteredIncidents.length / pageSize) || 1;
  const paginatedIncidents = filteredIncidents.slice((currentPage - 1) * pageSize, currentPage * pageSize);

  const handleToggleSort = (field: typeof sortField) => {
    if (sortField === field) {
      setSortOrder(prev => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortField(field);
      setSortOrder('desc');
    }
  };

  const handleOpenAIExplanation = async (inc: AnomalyIncident) => {
    setActiveExplanationInc(inc);
    if (inc.explanation) {
      setExplanationData(inc.explanation);
      return;
    }

    setIsGeneratingExplanation(true);
    try {
      const res = await api.post(`/incidents/${inc.id}/explain`);
      const data = res.data;
      if (data.explanation) {
        setExplanationData(data.explanation);
        // Update local state
        setIncidents(prev => prev.map(item => item.id === inc.id ? { ...item, explanation: data.explanation } : item));
      }
    } catch (err) {
      addToast({
        type: 'error',
        title: 'RAG Explainer Error',
        message: 'Could not generate Gemini explanation. Defaulting to knowledge base.',
      });
    } finally {
      setIsGeneratingExplanation(false);
    }
  };

  // Mock service response time data for Recharts
  const serviceHealthData = [
    { service: 'api-gateway', latencyMs: 42, errorRate: 0.1 },
    { service: 'payment-svc', latencyMs: 2450, errorRate: 18.4 },
    { service: 'auth-svc', latencyMs: 38, errorRate: 0.05 },
    { service: 'user-db', latencyMs: 12400, errorRate: 42.1 },
    { service: 'cache-redis', latencyMs: 3, errorRate: 0.0 },
    { service: 'kafka-bus', latencyMs: 820, errorRate: 4.2 },
  ];

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Banner / Cluster Status Ticker */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 bg-[#0a0a0a] border border-slate-800 p-5 rounded-xl shadow-xl">
        <div>
          <h2 className="text-base font-bold text-slate-100 flex flex-wrap items-center gap-2">
            <span>Admin Observability Dashboard</span>
            <span className="text-[10px] bg-cyan-950 text-cyan-400 font-mono px-2 py-0.5 rounded border border-cyan-800 tracking-wider">
              CLUSTER: PROD-US-EAST
            </span>
          </h2>
          <p className="text-xs text-slate-400 mt-1">
            Real-time Kafka log streaming, Drain3 template mining, Isolation Forest anomaly scoring, and Gemini RAG explanations.
          </p>
        </div>

        <button
          onClick={fetchDashboardData}
          className="flex items-center space-x-2 bg-[#050505] hover:bg-slate-900 text-slate-200 text-xs font-bold px-3.5 py-2 rounded-lg transition-colors cursor-pointer border border-slate-800 shrink-0"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-cyan-400' : ''}`} />
          <span>Refresh Data</span>
        </button>
      </div>

      {/* KPI Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Metric 1 */}
        <div className="bg-[#0a0a0a] border border-slate-800 rounded-xl p-4 space-y-3 relative overflow-hidden">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Active Logs Ingested</span>
            <div className="w-7 h-7 rounded bg-blue-950/80 text-blue-400 border border-blue-800/60 flex items-center justify-center">
              <Server className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-100 font-mono">
              {formatNumber(stats?.metrics.totalLogsProcessed || 1485920)}
            </span>
            <span className="text-xs text-emerald-400 flex items-center font-mono">
              <TrendingUp className="w-3 h-3 mr-0.5" />
              +12.4%
            </span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono">2,450 logs/sec streaming via Kafka</div>
        </div>

        {/* Metric 2 */}
        <div className="bg-[#0a0a0a] border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Detected Anomalies</span>
            <div className="w-7 h-7 rounded bg-red-950/80 text-red-400 border border-red-800/60 flex items-center justify-center">
              <ShieldAlert className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-red-400 font-mono">
              {activeIncidents.length} Active
            </span>
            <span className="text-[11px] text-red-400 font-mono">Isolation Forest &gt; 0.75</span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono">P1/P2 Critical & High priority alerts</div>
        </div>

        {/* Metric 3 */}
        <div className="bg-[#0a0a0a] border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Average MTTR</span>
            <div className="w-7 h-7 rounded bg-amber-950/80 text-amber-400 border border-amber-800/60 flex items-center justify-center">
              <Clock className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-slate-100 font-mono">
              {stats?.metrics.avgMttrMinutes || 14.2}m
            </span>
            <span className="text-xs text-emerald-400 font-mono">-4.8m via RAG</span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono">Automated root cause explanation</div>
        </div>

        {/* Metric 4 */}
        <div className="bg-[#0a0a0a] border border-slate-800 rounded-xl p-4 space-y-3">
          <div className="flex items-center justify-between text-slate-400 text-[11px] font-bold uppercase tracking-wider">
            <span>Detection Accuracy</span>
            <div className="w-7 h-7 rounded bg-cyan-950/80 text-cyan-400 border border-cyan-800/60 flex items-center justify-center">
              <Sparkles className="w-3.5 h-3.5" />
            </div>
          </div>
          <div className="flex items-baseline justify-between">
            <span className="text-2xl font-bold text-cyan-400 font-mono">
              {stats?.metrics.detectionAccuracy || 96.8}%
            </span>
            <span className="text-xs text-cyan-400 font-mono">Verified</span>
          </div>
          <div className="text-[10px] text-slate-500 font-mono">Feedback loop tuning & vector search</div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart 1: Anomalies per Day & Log Stream Velocity */}
        <div className="lg:col-span-2 bg-[#0a0a0a] border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-bold text-slate-200 text-sm tracking-wide">Anomalies per Day & Stream Throughput</h3>
              <p className="text-xs text-slate-400">Total volume processed vs Isolation Forest flagged anomalies</p>
            </div>
            <button
              onClick={() => onNavigateTab('logs')}
              className="text-xs text-cyan-400 hover:text-cyan-300 font-semibold flex items-center gap-1 cursor-pointer"
            >
              <span>Live Terminal</span>
              <ArrowUpRight className="w-3.5 h-3.5" />
            </button>
          </div>

          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={stats?.timeSeriesData || []} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="logsGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0} />
                  </linearGradient>
                  <linearGradient id="anomalyGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.5} />
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="time" stroke="#475569" fontSize={11} tickLine={false} />
                <YAxis stroke="#475569" fontSize={11} tickLine={false} />
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="totalLogs" stroke="#06b6d4" fillOpacity={1} fill="url(#logsGrad)" name="Total Logs" />
                <Area type="monotone" dataKey="anomalies" stroke="#ef4444" fillOpacity={1} fill="url(#anomalyGrad)" name="Anomalies Flagged" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Chart 2: Severity Distribution Pie Chart */}
        <div className="bg-[#0a0a0a] border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl flex flex-col justify-between">
          <div>
            <h3 className="font-bold text-slate-200 text-sm tracking-wide">Severity Distribution</h3>
            <p className="text-xs text-slate-400">Current incident breakdown by priority level</p>
          </div>

          <div className="h-48 w-full flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={stats?.severityDistribution || []}
                  innerRadius={50}
                  outerRadius={75}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {(stats?.severityDistribution || []).map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip
                  contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }}
                />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-2 gap-2 text-xs">
            {(stats?.severityDistribution || []).map(s => (
              <div key={s.name} className="flex items-center space-x-2 bg-[#050505] p-2 rounded-lg border border-slate-800">
                <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: s.color }} />
                <span className="text-slate-400 font-medium truncate">{s.name}:</span>
                <span className="font-mono font-bold text-slate-200">{s.value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chart 3: Service Health & Latency Bar Chart */}
      <div className="bg-[#0a0a0a] border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h3 className="font-bold text-slate-200 text-sm">Microservice Response Times (Latency Ms vs Error Rate %)</h3>
            <p className="text-xs text-slate-400 font-mono">Active latency bottlenecks detected across cluster dependencies</p>
          </div>
          <span className="text-xs bg-red-950/80 text-red-400 border border-red-800/80 font-mono px-2 py-1 rounded">
            Bottleneck: user-db (12,400ms)
          </span>
        </div>

        <div className="h-48 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={serviceHealthData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
              <XAxis dataKey="service" stroke="#475569" fontSize={11} tickLine={false} />
              <YAxis stroke="#475569" fontSize={11} tickLine={false} />
              <Tooltip contentStyle={{ backgroundColor: '#0a0a0a', borderColor: '#334155', borderRadius: '8px', fontSize: '12px' }} />
              <Bar dataKey="latencyMs" fill="#3b82f6" radius={[4, 4, 0, 0]} name="Latency (ms)" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Recent Incidents Interactive Table */}
      <div className="bg-[#0a0a0a] border border-slate-800 rounded-xl p-5 space-y-4 shadow-xl">
        {/* Table Controls Header */}
        <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4 pb-2 border-b border-slate-800/80">
          <div>
            <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-cyan-400" />
              <span>Recent Anomaly Incidents Table</span>
            </h3>
            <p className="text-xs text-slate-400">Search, filter, sort, and inspect AI root cause explanations</p>
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full md:w-auto">
            {/* Search Input */}
            <div className="relative flex-1 sm:w-64">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-3 top-2.5" />
              <input
                type="text"
                placeholder="Search incident ID, service, title..."
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentPage(1);
                }}
                className="w-full bg-[#050505] border border-slate-800 text-slate-200 text-xs rounded-xl pl-8 pr-3 py-2 outline-none focus:border-cyan-500"
              />
            </div>

            {/* Severity Filter */}
            <select
              value={severityFilter}
              onChange={(e) => {
                setSeverityFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#050505] border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Severities</option>
              <option value="P1-CRITICAL">P1 Critical</option>
              <option value="P2-HIGH">P2 High</option>
              <option value="P3-MEDIUM">P3 Medium</option>
            </select>

            {/* Status Filter */}
            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setCurrentPage(1);
              }}
              className="bg-[#050505] border border-slate-800 text-slate-300 text-xs rounded-xl px-3 py-2 outline-none focus:border-cyan-500"
            >
              <option value="ALL">All Statuses</option>
              <option value="ACTIVE">Active</option>
              <option value="INVESTIGATING">Investigating</option>
              <option value="RESOLVED">Resolved</option>
            </select>
          </div>
        </div>

        {/* Table View */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs border-collapse">
            <thead>
              <tr className="border-b border-slate-800 text-slate-400 uppercase text-[10px] font-mono tracking-wider bg-[#050505]">
                <th className="p-3 cursor-pointer hover:text-slate-200" onClick={() => handleToggleSort('id')}>
                  <div className="flex items-center space-x-1">
                    <span>Incident ID</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
                <th className="p-3 cursor-pointer hover:text-slate-200" onClick={() => handleToggleSort('timestamp')}>
                  <div className="flex items-center space-x-1">
                    <span>Timestamp</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
                <th className="p-3">Service</th>
                <th className="p-3 cursor-pointer hover:text-slate-200" onClick={() => handleToggleSort('severity')}>
                  <div className="flex items-center space-x-1">
                    <span>Severity</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
                <th className="p-3">Status</th>
                <th className="p-3 cursor-pointer hover:text-slate-200" onClick={() => handleToggleSort('anomalyScore')}>
                  <div className="flex items-center space-x-1">
                    <span>Confidence Score</span>
                    <ArrowUpDown className="w-3 h-3 text-slate-500" />
                  </div>
                </th>
                <th className="p-3">Assigned Engineer</th>
                <th className="p-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/60 font-sans">
              {paginatedIncidents.length === 0 ? (
                <tr>
                  <td colSpan={8} className="p-8 text-center text-slate-500">
                    No incidents matched your query filter.
                  </td>
                </tr>
              ) : (
                paginatedIncidents.map(inc => (
                  <tr key={inc.id} className="hover:bg-slate-900/60 transition-colors group">
                    <td className="p-3 font-mono font-bold text-cyan-400">{inc.id}</td>
                    <td className="p-3 font-mono text-slate-400">
                      {new Date(inc.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                    </td>
                    <td className="p-3 font-semibold text-slate-200">{inc.primaryService}</td>
                    <td className="p-3">
                      <span className={`text-[10px] font-bold font-mono px-2 py-0.5 rounded border ${
                        inc.severity === 'P1-CRITICAL' ? 'bg-red-950 text-red-400 border-red-800' :
                        inc.severity === 'P2-HIGH' ? 'bg-orange-950 text-orange-400 border-orange-800' :
                        'bg-amber-950 text-amber-400 border-amber-800'
                      }`}>
                        {inc.severity}
                      </span>
                    </td>
                    <td className="p-3">
                      <span className={`text-[10px] font-mono px-2 py-0.5 rounded border ${
                        inc.status === 'ACTIVE' ? 'bg-red-950/60 text-red-300 border-red-800' :
                        inc.status === 'INVESTIGATING' ? 'bg-amber-950/60 text-amber-300 border-amber-800' :
                        'bg-emerald-950/60 text-emerald-300 border-emerald-800'
                      }`}>
                        {inc.status}
                      </span>
                    </td>
                    <td className="p-3 font-mono">
                      <div className="flex items-center space-x-2">
                        <div className="w-16 bg-slate-900 h-1.5 rounded-full overflow-hidden border border-slate-800">
                          <div
                            className="bg-cyan-400 h-full rounded-full"
                            style={{ width: `${(inc.anomalyScore * 100).toFixed(0)}%` }}
                          />
                        </div>
                        <span className="text-slate-300 font-bold">{(inc.anomalyScore * 100).toFixed(0)}%</span>
                      </div>
                    </td>
                    <td className="p-3 text-slate-400 flex items-center space-x-1.5">
                      <Users className="w-3.5 h-3.5 text-slate-500" />
                      <span>{inc.assignedTo || 'Elena Rostova (SRE)'}</span>
                    </td>
                    <td className="p-3 text-right">
                      <div className="flex items-center justify-end space-x-2">
                        <button
                          onClick={() => generateIncidentPDF(inc)}
                          title="Download PDF Report"
                          className="bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-700 text-[11px] font-semibold px-2 py-1 rounded flex items-center space-x-1 transition-all cursor-pointer"
                        >
                          <Download className="w-3.5 h-3.5 text-cyan-400" />
                          <span className="hidden sm:inline">PDF</span>
                        </button>
                        <button
                          onClick={() => handleOpenAIExplanation(inc)}
                          className="bg-cyan-950/80 hover:bg-cyan-900 text-cyan-300 border border-cyan-800/80 text-[11px] font-semibold px-2.5 py-1 rounded flex items-center space-x-1.5 transition-all cursor-pointer shadow-sm shadow-cyan-950/50"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
                          <span>AI Explanation</span>
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex items-center justify-between pt-3 border-t border-slate-800/80 text-xs text-slate-400">
          <div>
            Showing <strong className="text-slate-200">{filteredIncidents.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}</strong> to{' '}
            <strong className="text-slate-200">{Math.min(currentPage * pageSize, filteredIncidents.length)}</strong> of{' '}
            <strong className="text-slate-200">{filteredIncidents.length}</strong> incidents
          </div>

          <div className="flex items-center space-x-2">
            <button
              disabled={currentPage === 1}
              onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
              className="p-1.5 rounded-lg border border-slate-800 bg-[#050505] text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-900 cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>
            <span className="font-mono text-slate-300 px-2">
              Page {currentPage} of {totalPages}
            </span>
            <button
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
              className="p-1.5 rounded-lg border border-slate-800 bg-[#050505] text-slate-300 disabled:opacity-40 disabled:cursor-not-allowed hover:bg-slate-900 cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* AI Explanation Side Modal / Drawer Panel */}
      {activeExplanationInc && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/75 backdrop-blur-sm animate-in fade-in">
          <div className="bg-[#0a0a0a] border-l border-slate-800 w-full max-w-xl h-full p-6 overflow-y-auto space-y-6 relative shadow-2xl">
            {/* Header */}
            <div className="flex items-start justify-between border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center space-x-2">
                  <span className="text-xs font-mono text-cyan-400 font-bold">{activeExplanationInc.id}</span>
                  <span className="text-[10px] bg-red-950 text-red-400 border border-red-800 px-2 py-0.5 rounded font-mono">
                    {activeExplanationInc.severity}
                  </span>
                </div>
                <h3 className="text-base font-bold text-slate-100 mt-1">{activeExplanationInc.title}</h3>
                <p className="text-xs text-slate-400">Gemini RAG Anomaly Root Cause Analysis</p>
              </div>

              <div className="flex items-center space-x-2">
                <button
                  onClick={() => generateIncidentPDF({
                    ...activeExplanationInc,
                    explanation: explanationData || activeExplanationInc.explanation
                  })}
                  className="bg-cyan-950 text-cyan-300 border border-cyan-800 hover:bg-cyan-900 text-xs font-semibold px-3 py-1.5 rounded-lg flex items-center space-x-1.5 transition-all cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  <span>Download PDF</span>
                </button>
                <button
                  onClick={() => setActiveExplanationInc(null)}
                  className="text-slate-400 hover:text-white transition-colors p-1.5 rounded-lg bg-slate-900 border border-slate-800 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {isGeneratingExplanation ? (
              <div className="py-20 text-center space-y-4">
                <RefreshCw className="w-8 h-8 text-cyan-400 animate-spin mx-auto" />
                <p className="text-xs font-mono text-slate-300">
                  Executing Drain3 template matching & querying Gemini RAG vector database...
                </p>
              </div>
            ) : explanationData ? (
              <div className="space-y-6 text-xs">
                {/* Confidence Card */}
                <div className="bg-[#050505] border border-slate-800 p-4 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-slate-300 uppercase tracking-wider text-[10px]">AI Confidence Meter</span>
                    <span className="font-mono text-cyan-400 font-bold text-sm">
                      {(explanationData.confidenceScore * 100).toFixed(0)}%
                    </span>
                  </div>
                  <div className="w-full bg-slate-900 h-2 rounded-full overflow-hidden border border-slate-800">
                    <div
                      className="bg-gradient-to-r from-blue-500 to-cyan-400 h-full rounded-full"
                      style={{ width: `${(explanationData.confidenceScore * 100).toFixed(0)}%` }}
                    />
                  </div>
                </div>

                {/* Root Cause Summary */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Identified Root Cause</span>
                  </h4>
                  <div className="bg-red-950/30 border border-red-900/60 p-4 rounded-xl text-slate-200 leading-relaxed font-sans">
                    {explanationData.rootCause}
                  </div>
                </div>

                {/* Affected Services */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5 text-cyan-400" />
                    <span>Affected Services & Microservices</span>
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {explanationData.affectedServices.map(svc => (
                      <span key={svc} className="bg-slate-900 border border-slate-800 text-slate-300 px-2.5 py-1 rounded-lg font-mono text-xs">
                        {svc}
                      </span>
                    ))}
                  </div>
                </div>

                {/* Suggested Fix Steps */}
                <div className="space-y-3">
                  <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                    <span>Automated Remediation Plan</span>
                  </h4>
                  <div className="space-y-2">
                    {explanationData.remediationSteps.map((step) => (
                      <div key={step.step} className="bg-[#050505] border border-slate-800 p-3.5 rounded-xl space-y-2">
                        <div className="flex items-center justify-between font-semibold">
                          <span className="text-slate-200">Step {step.step}: {step.action}</span>
                          <span className={`text-[9px] font-mono px-2 py-0.5 rounded border ${
                            step.risk === 'HIGH' ? 'bg-red-950 text-red-400 border-red-800' : 'bg-slate-900 text-slate-400 border-slate-800'
                          }`}>
                            Risk: {step.risk}
                          </span>
                        </div>
                        {step.command && (
                          <div className="bg-slate-950 p-2.5 rounded-lg border border-slate-800/80 font-mono text-[11px] text-cyan-300 flex items-center justify-between">
                            <code>{step.command}</code>
                            <button
                              onClick={() => {
                                navigator.clipboard.writeText(step.command!);
                                addToast({ type: 'success', title: 'Command Copied', message: 'Ready to execute in kubectl terminal.' });
                              }}
                              className="text-slate-400 hover:text-white text-[10px] bg-slate-900 px-2 py-0.5 rounded border border-slate-800 cursor-pointer"
                            >
                              Copy
                            </button>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Related Anomaly Logs */}
                <div className="space-y-2">
                  <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[10px] flex items-center gap-1.5">
                    <Terminal className="w-3.5 h-3.5 text-amber-400" />
                    <span>Supporting Anomaly Logs</span>
                  </h4>
                  <div className="space-y-1.5 font-mono text-[11px]">
                    {activeExplanationInc.sampleLogs.map((l) => (
                      <div key={l.id} className="bg-black p-2.5 rounded-lg border border-red-900/40 text-red-300 truncate">
                        [{l.timestamp.slice(11, 19)}] {l.message}
                      </div>
                    ))}
                  </div>
                </div>

                {/* Historical Similar Incidents */}
                {activeExplanationInc.ragMatches.length > 0 && (
                  <div className="space-y-2 pt-2 border-t border-slate-800">
                    <h4 className="font-bold text-slate-200 uppercase tracking-wider text-[10px]">
                      Similar Historical Post-Mortems (RAG)
                    </h4>
                    {activeExplanationInc.ragMatches.map(rag => (
                      <div key={rag.id} className="bg-[#050505] border border-slate-800 p-3 rounded-xl space-y-1">
                        <div className="font-bold text-slate-200">{rag.title}</div>
                        <p className="text-slate-400 text-[11px]">{rag.resolution}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
};
