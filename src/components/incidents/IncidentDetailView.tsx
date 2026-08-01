import React, { useState } from 'react';
import { 
  AlertTriangle, 
  Sparkles, 
  CheckCircle2, 
  Terminal, 
  Copy, 
  Check, 
  Play, 
  BookOpen, 
  ThumbsUp, 
  ThumbsDown, 
  MessageSquare, 
  ShieldAlert, 
  ArrowLeft,
  Loader2,
  Clock,
  ExternalLink,
  ChevronDown,
  Download
} from 'lucide-react';
import { AnomalyIncident, AIExplanation, EngineerFeedback } from '../../types';
import { CausalGraphViewer } from '../graph/CausalGraphViewer';
import { formatDate } from '../../lib/utils';
import { useAuth } from '../../contexts/AuthContext';
import { generateIncidentPDF } from '../../lib/pdfReportGenerator';
import { useQueryClient } from '@tanstack/react-query';
import { useUIStore } from '../../store/uiStore';

interface IncidentDetailViewProps {
  incident: AnomalyIncident;
  onBack: () => void;
  onUpdateIncident: (updated: AnomalyIncident) => void;
}

export const IncidentDetailView: React.FC<IncidentDetailViewProps> = ({
  incident,
  onBack,
  onUpdateIncident,
}) => {
  const { user, token } = useAuth();
  const queryClient = useQueryClient();
  const addToast = useUIStore(state => state.addToast);
  const [isExplaining, setIsExplaining] = useState<boolean>(false);
  const [explanation, setExplanation] = useState<AIExplanation | undefined>(incident?.explanation);
  const [copiedCmd, setCopiedCmd] = useState<string | null>(null);
  const [executedSteps, setExecutedSteps] = useState<number[]>([]);
  
  // Feedback state
  const [rating, setRating] = useState<'correct' | 'incorrect' | 'needs_improvement' | null>(null);
  const [feedbackComment, setFeedbackComment] = useState<string>('');
  const [correctedCause, setCorrectedCause] = useState<string>('');
  const [feedbackSubmitted, setFeedbackSubmitted] = useState<boolean>(false);

  if (!incident) {
    return (
      <div className="p-6">
        <button onClick={onBack} className="text-cyan-400 flex items-center space-x-2">
          <ArrowLeft className="w-4 h-4" />
          <span>Back to Incidents</span>
        </button>
      </div>
    );
  }

  const handleTriggerGeminiRAG = async () => {
    setIsExplaining(true);
    try {
      const res = await fetch(`/api/incidents/${incident.id}/explain`, { method: 'POST' });
      const data = await res.json();
      if (data.explanation) {
        setExplanation(data.explanation);
        onUpdateIncident({ ...incident, explanation: data.explanation });
      }
    } catch (err) {
      console.error('Gemini RAG explain error:', err);
    } finally {
      setIsExplaining(false);
    }
  };

  const handleCopyCommand = (cmd: string) => {
    navigator.clipboard.writeText(cmd);
    setCopiedCmd(cmd);
    setTimeout(() => setCopiedCmd(null), 2000);
  };

  const handleExecuteRemediationStep = (stepNumber: number) => {
    setExecutedSteps(prev => [...prev, stepNumber]);
  };

  const handleSubmitFeedback = async () => {
    if (!rating) return;
    try {
      const res = await fetch(`/api/incidents/${incident.id}/feedback`, {
        method: 'POST',
        headers: { 
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          rating,
          correctedRootCause: correctedCause,
          comments: feedbackComment,
        }),
      });
      
      if (!res.ok) {
        throw new Error(`API Error: ${res.status}`);
      }
      
      const data = await res.json();
      if (data.success) {
        setFeedbackSubmitted(true);
        setFeedbackComment('');
        setCorrectedCause('');
        addToast({
          type: 'success',
          title: 'Feedback Submitted',
          message: 'Your feedback has been recorded successfully.',
        });
        queryClient.invalidateQueries({ queryKey: ['feedback'] });
        queryClient.invalidateQueries({ queryKey: ['incidents'] });
      }
    } catch (err: any) {
      console.error('Feedback submit error:', err);
      addToast({
        type: 'error',
        title: 'Feedback Submission Failed',
        message: err.message || 'An error occurred while submitting your feedback.',
      });
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Top Navigation */}
      <div className="flex items-center justify-between gap-4">
        <button
          onClick={onBack}
          className="flex items-center space-x-2 text-xs font-semibold text-slate-400 hover:text-slate-200 transition-colors cursor-pointer bg-slate-900 border border-slate-800 px-3.5 py-2 rounded-xl"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Back to All Incidents</span>
        </button>

        <button
          onClick={() => generateIncidentPDF(incident)}
          className="flex items-center space-x-2 text-xs font-semibold text-cyan-300 hover:text-cyan-100 bg-cyan-950/80 hover:bg-cyan-900 border border-cyan-800 px-4 py-2 rounded-xl shadow-lg shadow-cyan-950/50 transition-all cursor-pointer"
        >
          <Download className="w-4 h-4 text-cyan-400" />
          <span>Download PDF Report</span>
        </button>
      </div>

      {/* Incident Header Card */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 shadow-xl space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="space-y-2">
            <div className="flex items-center space-x-3 flex-wrap gap-y-1">
              <span className="text-sm font-mono font-bold text-cyan-400">{incident.id}</span>
              <span className={`text-xs font-mono font-bold px-2.5 py-0.5 rounded border ${
                incident.severity === 'P1-CRITICAL' ? 'bg-red-950 text-red-400 border-red-800' :
                incident.severity === 'P2-HIGH' ? 'bg-orange-950 text-orange-400 border-orange-800' :
                'bg-amber-950 text-amber-400 border-amber-800'
              }`}>
                {incident.severity}
              </span>
              <span className="text-xs bg-slate-800 text-slate-200 px-2.5 py-0.5 rounded font-mono">
                {incident.status}
              </span>
              <span className="text-xs text-slate-400 flex items-center gap-1 font-mono">
                <Clock className="w-3.5 h-3.5" />
                {formatDate(incident.timestamp)}
              </span>
            </div>

            <h2 className="text-xl font-bold text-slate-100">{incident.title}</h2>
            <p className="text-xs text-slate-400 max-w-3xl">{incident.summary}</p>
          </div>

          <div className="flex items-center space-x-4 bg-slate-950 p-4 rounded-xl border border-slate-800/80 shrink-0">
            <div className="text-right">
              <div className="text-[10px] text-slate-500 uppercase font-semibold">Isolation Forest Score</div>
              <div className="text-xl font-mono font-bold text-red-400">
                {(incident.anomalyScore * 100).toFixed(0)}%
              </div>
            </div>
            <div className="w-10 h-10 rounded-xl bg-red-950 border border-red-800/60 flex items-center justify-center text-red-400">
              <ShieldAlert className="w-5 h-5" />
            </div>
          </div>
        </div>

        {/* Primary Metadata Row */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
            <div className="text-slate-500 text-[10px] uppercase">Primary Service</div>
            <div className="text-cyan-400 font-bold">{incident.primaryService}</div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
            <div className="text-slate-500 text-[10px] uppercase">Anomaly Type</div>
            <div className="text-slate-200 font-bold">{incident.anomalyType}</div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
            <div className="text-slate-500 text-[10px] uppercase">Trace ID</div>
            <div className="text-indigo-400 font-bold truncate">{incident.traceId || 'N/A'}</div>
          </div>
          <div className="bg-slate-950/60 p-2.5 rounded-xl border border-slate-800">
            <div className="text-slate-500 text-[10px] uppercase">Causal Chain Nodes</div>
            <div className="text-slate-200 font-bold">{incident.nodes.length} Components</div>
          </div>
        </div>
      </div>

      {/* Causal Dependency Topology Graph */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <Terminal className="w-4 h-4 text-cyan-400" />
            <span>Interactive Cross-Service Causal Dependency Topology</span>
          </h3>
          <span className="text-xs text-slate-400">Node status reflects real-time metrics & error propagation</span>
        </div>
        <CausalGraphViewer nodes={incident.nodes} edges={incident.edges} />
      </div>

      {/* Gemini RAG Root Cause Explainer Card */}
      <div className="bg-slate-900 border border-cyan-800/60 rounded-2xl p-6 space-y-6 shadow-2xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-cyan-600 to-amber-500 flex items-center justify-center text-white shadow-lg shadow-cyan-600/30">
              <Sparkles className="w-5 h-5 animate-spin-slow" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-base flex items-center gap-2">
                <span>Gemini RAG Causal Root-Cause Explainer</span>
                <span className="text-[10px] bg-cyan-950 text-cyan-400 font-mono px-2 py-0.5 rounded border border-cyan-800">
                  gemini-3.6-flash
                </span>
              </h3>
              <p className="text-xs text-slate-400">
                Synthesizing Drain3 log patterns, trace graphs, and vector-retrieved historical incidents
              </p>
            </div>
          </div>

          <button
            onClick={handleTriggerGeminiRAG}
            disabled={isExplaining}
            className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2.5 rounded-xl flex items-center space-x-2 shadow-lg shadow-cyan-600/20 transition-all cursor-pointer shrink-0"
          >
            {isExplaining ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Running Gemini RAG Agent...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                <span>Re-Analyze Root Cause with Gemini</span>
              </>
            )}
          </button>
        </div>

        {explanation ? (
          <div className="space-y-6">
            {/* Root Cause & Confidence */}
            <div className="bg-slate-950/80 border border-cyan-800/40 rounded-xl p-5 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-cyan-400 uppercase tracking-wider">Identified Root Cause</span>
                <span className="text-xs font-mono font-bold bg-cyan-950 text-cyan-300 px-2.5 py-1 rounded-md border border-cyan-800">
                  Confidence Score: {(explanation.confidenceScore * 100).toFixed(0)}%
                </span>
              </div>
              <p className="text-sm font-medium text-slate-100 leading-relaxed">
                {explanation.rootCause}
              </p>
              <div className="text-xs text-slate-400 font-mono bg-slate-900/60 p-2.5 rounded-lg border border-slate-800">
                <strong className="text-slate-300">Causal Chain Flow:</strong> {explanation.causalChainSummary}
              </div>
            </div>

            {/* Supporting Evidence List */}
            <div className="space-y-2">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Supporting Technical Evidence</h4>
              <ul className="space-y-2">
                {explanation.supportingEvidence.map((ev, idx) => (
                  <li key={idx} className="bg-slate-950/60 p-3 rounded-xl border border-slate-800/80 text-xs text-slate-300 flex items-start space-x-2.5">
                    <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0 mt-0.5" />
                    <span>{ev}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Step-by-Step Remediation Steps with Commands */}
            <div className="space-y-3">
              <h4 className="text-xs font-bold text-slate-300 uppercase tracking-wider">Prioritized Remediation Action Items</h4>
              <div className="space-y-3">
                {explanation.remediationSteps.map((step) => {
                  const isDone = executedSteps.includes(step.step);

                  return (
                    <div key={step.step} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center space-x-2">
                          <span className="w-6 h-6 rounded-full bg-cyan-950 text-cyan-400 font-mono text-xs font-bold flex items-center justify-center border border-cyan-800">
                            {step.step}
                          </span>
                          <span className="font-semibold text-xs text-slate-200">{step.action}</span>
                        </div>
                        <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded border ${
                          step.risk === 'HIGH' ? 'bg-red-950 text-red-400 border-red-800' :
                          step.risk === 'MEDIUM' ? 'bg-amber-950 text-amber-400 border-amber-800' :
                          'bg-emerald-950 text-emerald-400 border-emerald-800'
                        }`}>
                          Risk: {step.risk}
                        </span>
                      </div>

                      {step.command && (
                        <div className="bg-slate-900 p-3 rounded-lg border border-slate-800 font-mono text-xs flex items-center justify-between gap-3 text-cyan-300">
                          <code className="truncate">{step.command}</code>
                          <div className="flex items-center space-x-2 shrink-0">
                            <button
                              onClick={() => handleCopyCommand(step.command!)}
                              className="p-1.5 rounded hover:bg-slate-800 text-slate-400 hover:text-slate-200 transition-colors cursor-pointer"
                              title="Copy command"
                            >
                              {copiedCmd === step.command ? <Check className="w-4 h-4 text-emerald-400" /> : <Copy className="w-4 h-4" />}
                            </button>
                            <button
                              onClick={() => handleExecuteRemediationStep(step.step)}
                              disabled={isDone}
                              className={`px-2.5 py-1 rounded text-[11px] font-semibold flex items-center space-x-1 cursor-pointer transition-all ${
                                isDone 
                                  ? 'bg-emerald-950 text-emerald-400 border border-emerald-800' 
                                  : 'bg-cyan-600 hover:bg-cyan-500 text-white shadow'
                              }`}
                            >
                              {isDone ? (
                                <>
                                  <CheckCircle2 className="w-3.5 h-3.5" />
                                  <span>Executed</span>
                                </>
                              ) : (
                                <>
                                  <Play className="w-3.5 h-3.5" />
                                  <span>Execute</span>
                                </>
                              )}
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        ) : (
          <div className="text-center py-10 space-y-3">
            <Sparkles className="w-8 h-8 text-cyan-400 mx-auto animate-pulse" />
            <p className="text-xs text-slate-400">Click &quot;Re-Analyze Root Cause with Gemini&quot; to invoke Gemini RAG engine</p>
          </div>
        )}
      </div>

      {/* RAG Vector-Retrieved Historical Incidents */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <BookOpen className="w-4 h-4 text-indigo-400" />
            <span>Vector RAG Matched Historical Incidents & Runbooks</span>
          </h3>
          <span className="text-xs text-slate-400">Cosine similarity threshold &gt; 0.80</span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {(incident.ragMatches || []).filter(Boolean).map(hist => (
            <div key={hist.id} className="bg-slate-950 border border-slate-800/80 rounded-xl p-4 space-y-2.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-400 font-mono">{hist.id}</span>
                <span className="text-xs font-mono font-bold bg-indigo-950 text-indigo-300 px-2 py-0.5 rounded border border-indigo-800">
                  {(hist.similarityScore * 100).toFixed(0)}% Match
                </span>
              </div>
              <h4 className="font-semibold text-xs text-slate-200">{hist.title}</h4>
              <p className="text-xs text-slate-400 leading-relaxed">{hist.rootCauseSummary}</p>
              
              <div className="bg-slate-900/80 p-2.5 rounded-lg text-[11px] text-emerald-300 font-mono border border-slate-800">
                <strong>Historical Fix:</strong> {hist.resolution}
              </div>

              {hist.runbookUrl && (
                <a
                  href={hist.runbookUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center space-x-1 text-xs text-cyan-400 hover:underline pt-1 font-medium"
                >
                  <span>View Runbook Documentation</span>
                  <ExternalLink className="w-3 h-3" />
                </a>
              )}
            </div>
          ))}
        </div>
      </div>

      {/* Engineer Feedback Loop */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-emerald-400" />
            <span>Engineer Feedback & Continuous Model Improvement Loop</span>
          </h3>
          <span className="text-xs text-slate-400">Logged by {user?.name} ({user?.role})</span>
        </div>

        {feedbackSubmitted ? (
          <div className="bg-emerald-950/60 border border-emerald-800 p-4 rounded-xl text-xs text-emerald-300 flex items-center space-x-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
            <span>Thank you! Your feedback has been recorded into the vector retrieval re-ranking database.</span>
          </div>
        ) : (
          <div className="space-y-4">
            <div className="flex items-center space-x-3">
              <span className="text-xs text-slate-300 font-medium">Was this AI root cause explanation accurate?</span>
              <button
                onClick={() => setRating('correct')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-all border ${
                  rating === 'correct' ? 'bg-emerald-950 text-emerald-300 border-emerald-700' : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <ThumbsUp className="w-3.5 h-3.5" />
                <span>👍 Correct</span>
              </button>

              <button
                onClick={() => setRating('incorrect')}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center space-x-1.5 cursor-pointer transition-all border ${
                  rating === 'incorrect' ? 'bg-red-950 text-red-300 border-red-700' : 'bg-slate-950 text-slate-400 border-slate-800 hover:text-slate-200'
                }`}
              >
                <ThumbsDown className="w-3.5 h-3.5" />
                <span>👎 Incorrect</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              <textarea
                placeholder="Optional comments or SRE notes..."
                value={feedbackComment}
                onChange={e => setFeedbackComment(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                rows={2}
              />
              <textarea
                placeholder="Corrected root cause if explanation was incomplete..."
                value={correctedCause}
                onChange={e => setCorrectedCause(e.target.value)}
                className="bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs text-slate-200 focus:outline-none focus:border-cyan-500"
                rows={2}
              />
            </div>

            <button
              disabled={!rating}
              onClick={handleSubmitFeedback}
              className="bg-emerald-600 hover:bg-emerald-500 disabled:opacity-50 text-white text-xs font-semibold px-4 py-2 rounded-xl transition-all cursor-pointer shadow"
            >
              Submit Engineer Feedback
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
