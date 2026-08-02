import React from 'react';
import { ThumbsUp, MessageSquare, Sparkles, User, AlertCircle, RefreshCw } from 'lucide-react';
import { EngineerFeedback, SystemMetrics } from '../../types';
import { formatDate } from '../../lib/utils';
import { useQuery } from '@tanstack/react-query';

export const FeedbackPage: React.FC = () => {
  const { data: metrics } = useQuery({
    queryKey: ['admin-metrics'],
    queryFn: async () => {
      const res = await fetch('/api/admin/metrics');
      if (!res.ok) throw new Error('Failed to fetch metrics');
      const data = await res.json();
      return data.systemMetrics as SystemMetrics;
    },
  });

  const { data: feedbackList = [], isLoading, isError, error, refetch } = useQuery({
    queryKey: ['feedback'],
    queryFn: async () => {
      const res = await fetch('/api/incidents');
      if (!res.ok) throw new Error('Failed to fetch incidents');
      const data = await res.json();
      
      const allFb: EngineerFeedback[] = [];
      if (data.incidents) {
        data.incidents.forEach((i: any) => {
          if (i.feedback) allFb.push(...i.feedback);
        });
      }
      return allFb;
    },
  });

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-emerald-950 border border-emerald-800/60 flex items-center justify-center text-emerald-400">
            <ThumbsUp className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Engineer Feedback & Reinforcement Learning</h2>
            <p className="text-xs text-slate-400">
              Capturing SRE & DevOps corrections to retrain vector similarity ranking & tune Isolation Forest thresholds
            </p>
          </div>
        </div>

        <div className="bg-slate-950 px-4 py-2 rounded-xl border border-slate-800 flex items-center space-x-3">
          <Sparkles className="w-4 h-4 text-amber-400" />
          <div>
            <div className="text-[10px] text-slate-500 uppercase font-semibold">Gemini Model Precision</div>
            <div className="text-sm font-mono font-bold text-emerald-400">
              {metrics?.detectionAccuracy || 96.4}% Accuracy Rate
            </div>
          </div>
        </div>
      </div>

      {/* List of Feedback */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h3 className="font-bold text-slate-200 text-sm flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-cyan-400" />
            <span>Recent SRE & DevOps Feedback Records</span>
          </h3>
          <button onClick={() => refetch()} className="text-xs text-slate-400 hover:text-slate-200 flex items-center gap-1 border border-slate-700 bg-slate-800 px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer">
            <RefreshCw className="w-3.5 h-3.5" />
            <span>Refresh</span>
          </button>
        </div>

        {isLoading ? (
          <div className="p-8 text-center text-slate-500 text-xs animate-pulse">Loading feedback...</div>
        ) : isError ? (
          <div className="p-8 text-center text-red-400 text-xs flex flex-col items-center justify-center">
            <AlertCircle className="w-6 h-6 mb-2" />
            <span>Failed to load feedback records: {error?.message}</span>
          </div>
        ) : feedbackList.length === 0 ? (
          <div className="p-8 text-center text-slate-500 text-xs">
            No engineer feedback recorded yet. Inspect any incident and leave a 👍 or 👎 review.
          </div>
        ) : (
          <div className="space-y-3">
            {feedbackList.filter(Boolean).map((fb, idx) => (
              <div key={fb.id || idx} className="bg-slate-950 border border-slate-800 rounded-xl p-4 space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center space-x-2">
                    <User className="w-4 h-4 text-slate-400" />
                    <span className="text-xs font-bold text-slate-200">{fb.userName}</span>
                    <span className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded font-mono">
                      {fb.userRole}
                    </span>
                  </div>

                  <span className={`text-xs font-bold font-mono px-2.5 py-0.5 rounded border ${
                    fb.rating === 'correct' ? 'bg-emerald-950 text-emerald-400 border-emerald-800' :
                    'bg-red-950 text-red-400 border-red-800'
                  }`}>
                    {fb.rating === 'correct' ? '👍 Verified Correct' : '👎 Incorrect / Needs Tuning'}
                  </span>
                </div>

                {fb.comments && (
                  <p className="text-xs text-slate-300 font-medium">
                    &quot;{fb.comments}&quot;
                  </p>
                )}

                {fb.correctedRootCause && (
                  <div className="text-xs bg-slate-900 p-2.5 rounded-lg border border-slate-800 text-amber-300 font-mono">
                    <strong>Engineer Corrected Root Cause:</strong> {fb.correctedRootCause}
                  </div>
                )}

                <div className="text-[10px] text-slate-500 font-mono pt-1">
                  Incident ID: {fb.incidentId} • {formatDate(fb.timestamp)}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
