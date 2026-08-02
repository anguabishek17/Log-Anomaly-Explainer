import React, { useState, useEffect } from 'react';
import { BookOpen, Search, ExternalLink, Tag, Sparkles, AlertCircle, RefreshCw } from 'lucide-react';
import { RAGMatch } from '../../types';
import { useQuery } from '@tanstack/react-query';
import { useUIStore } from '../../store/uiStore';

export const KnowledgeBasePage: React.FC = () => {
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [appliedQuery, setAppliedQuery] = useState<string>('');
  const addToast = useUIStore((state) => state.addToast);

  const { data, isLoading, isError, error, refetch, isFetching } = useQuery({
    queryKey: ['historicalKnowledge', appliedQuery],
    queryFn: async () => {
      const url = appliedQuery ? `/api/historical?q=${encodeURIComponent(appliedQuery)}` : '/api/historical';
      const res = await fetch(url);
      if (!res.ok) {
        throw new Error(`API Error: ${res.status}`);
      }
      const json = await res.json();
      return (json.matches || []) as RAGMatch[];
    },
    staleTime: 1000 * 60 * 5, // 5 minutes
  });

  useEffect(() => {
    if (isError && error) {
      addToast({
        type: 'error',
        title: 'Network Failure',
        message: error.message,
      });
    }
  }, [isError, error, addToast]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setAppliedQuery(searchQuery);
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-indigo-950 border border-indigo-800/60 flex items-center justify-center text-indigo-400">
            <BookOpen className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">RAG Vector Knowledge Base & Runbook Store</h2>
            <p className="text-xs text-slate-400">
              Vector embeddings search across historical outages, post-mortems, and proven resolution runbooks
            </p>
          </div>
        </div>

        <form onSubmit={handleSearchSubmit} className="relative w-full md:w-80">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Semantic query (e.g., HikariCP connection pool)..."
            value={searchQuery}
            onChange={e => setSearchQuery(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl pl-9 pr-4 py-2 text-xs text-slate-200 focus:outline-none focus:border-indigo-500"
          />
        </form>
      </div>

      {/* Grid of Knowledge Entries */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 relative">
        {(isLoading || isFetching) ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-4 shadow-xl animate-pulse">
              <div className="flex justify-between items-center border-b border-slate-800 pb-3">
                <div className="h-4 bg-slate-800 rounded w-24"></div>
                <div className="h-4 bg-slate-800 rounded w-32"></div>
              </div>
              <div className="h-5 bg-slate-800 rounded w-3/4"></div>
              <div className="space-y-2 pt-2">
                <div className="h-3 bg-slate-800 rounded w-1/4"></div>
                <div className="h-16 bg-slate-800 rounded w-full"></div>
              </div>
              <div className="space-y-2 pt-2">
                <div className="h-3 bg-slate-800 rounded w-1/4"></div>
                <div className="h-12 bg-slate-800 rounded w-full"></div>
              </div>
            </div>
          ))
        ) : isError ? (
          <div className="col-span-1 md:col-span-2 flex flex-col items-center justify-center py-16 px-4 bg-slate-900/50 border border-slate-800 rounded-2xl border-dashed">
            <AlertCircle className="w-12 h-12 text-red-500/80 mb-4" />
            <h3 className="text-lg font-bold text-slate-200 mb-2">Network Failure</h3>
            <p className="text-slate-400 text-sm mb-6 text-center max-w-md">
              We couldn't reach the knowledge base API. {error?.message}
            </p>
            <button
              onClick={() => refetch()}
              className="flex items-center space-x-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-xl transition-colors text-sm font-semibold border border-slate-700"
            >
              <RefreshCw className="w-4 h-4" />
              <span>Retry Connection</span>
            </button>
          </div>
        ) : data && data.length === 0 ? (
          <div className="col-span-1 md:col-span-2 flex flex-col items-center justify-center py-16 px-4 bg-slate-900/50 border border-slate-800 rounded-2xl border-dashed">
            <BookOpen className="w-12 h-12 text-slate-600 mb-4" />
            <h3 className="text-lg font-bold text-slate-200 mb-2">No indexed knowledge found.</h3>
            <p className="text-slate-400 text-sm mb-6 text-center max-w-md">
              Upload incident reports, runbooks, or log files to build your AI knowledge base.
            </p>
          </div>
        ) : (
          data?.filter(Boolean).map((item, idx) => (
            <div key={item.id || idx} className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl hover:border-indigo-700/60 transition-all">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <span className="text-xs font-mono font-bold text-indigo-400">{item.id}</span>
                <span className="text-xs font-mono font-bold bg-indigo-950 text-indigo-300 px-2.5 py-0.5 rounded border border-indigo-800 flex items-center gap-1">
                  <Sparkles className="w-3 h-3 text-amber-400" />
                  {((item.similarityScore ?? 0) * 100).toFixed(0)}% Vector Similarity
                </span>
              </div>

              <h3 className="font-bold text-sm text-slate-100">{item.title}</h3>
              
              <div className="space-y-1.5 text-xs text-slate-300">
                <div className="text-slate-400 font-medium">Root Cause Summary:</div>
                <p className="bg-slate-950/80 p-3 rounded-xl border border-slate-800 text-slate-300 leading-relaxed">
                  {(item as any).summary || item.rootCauseSummary || 'No summary available'}
                </p>
              </div>

              <div className="space-y-1.5 text-xs">
                <div className="text-emerald-400 font-medium">Verified Resolution & Fix:</div>
                <p className="bg-emerald-950/30 p-3 rounded-xl border border-emerald-900/40 text-emerald-200 font-mono">
                  {item.resolution || 'No resolution available'}
                </p>
              </div>

              <div className="flex items-center justify-between pt-2">
                <div className="flex items-center space-x-1.5 flex-wrap gap-1">
                  {item.tags?.map(t => (
                    <span key={t} className="text-[10px] bg-slate-800 text-slate-400 px-2 py-0.5 rounded-md flex items-center gap-1 font-mono">
                      <Tag className="w-2.5 h-2.5" />
                      {t}
                    </span>
                  ))}
                </div>

                {item.runbookUrl && (
                  <a
                    href={item.runbookUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="text-xs text-cyan-400 hover:underline flex items-center gap-1 font-semibold"
                  >
                    <span>Runbook</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};
