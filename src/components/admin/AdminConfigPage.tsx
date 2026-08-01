import React, { useState, useEffect } from 'react';
import { Sliders, Save, CheckCircle2, ShieldAlert, Cpu, Database, Server } from 'lucide-react';
import { AnomalyThresholds } from '../../types';

export const AdminConfigPage: React.FC = () => {
  const [thresholds, setThresholds] = useState<AnomalyThresholds>({
    isolationForestThreshold: 0.75,
    lstmThreshold: 0.80,
    drainSimilarity: 0.85,
    ragTopK: 3,
    llmConfidenceMin: 0.70,
  });
  const [isSaved, setIsSaved] = useState<boolean>(false);

  useEffect(() => {
    fetch('/api/admin/metrics')
      .then(res => res.json())
      .then(data => {
        if (data.thresholds) setThresholds(data.thresholds);
      });
  }, []);

  const handleSave = async () => {
    try {
      const res = await fetch('/api/admin/thresholds', {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(thresholds),
      });
      const data = await res.json();
      if (data.success) {
        setIsSaved(true);
        setTimeout(() => setIsSaved(false), 3000);
      }
    } catch (err) {
      console.error('Error saving thresholds:', err);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="bg-slate-900 border border-slate-800 p-5 rounded-2xl shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-center space-x-3">
          <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-800/60 flex items-center justify-center text-cyan-400">
            <Sliders className="w-5 h-5" />
          </div>
          <div>
            <h2 className="font-bold text-slate-100 text-base">Pipeline & Anomaly Model Threshold Configuration</h2>
            <p className="text-xs text-slate-400">
              Tune Isolation Forest sensitivity, Drain3 template tree depth, and Gemini RAG confidence cutoffs
            </p>
          </div>
        </div>

        <button
          onClick={handleSave}
          className="bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 text-white text-xs font-semibold px-4 py-2 rounded-xl flex items-center space-x-2 transition-all cursor-pointer shadow-lg shadow-cyan-600/20"
        >
          {isSaved ? <CheckCircle2 className="w-4 h-4 text-emerald-300" /> : <Save className="w-4 h-4" />}
          <span>{isSaved ? 'Thresholds Updated!' : 'Save Pipeline Config'}</span>
        </button>
      </div>

      {/* Sliders Form */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Isolation Forest Threshold */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200">Isolation Forest Anomaly Cutoff</label>
            <span className="text-xs font-mono font-bold text-cyan-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
              {thresholds.isolationForestThreshold}
            </span>
          </div>
          <p className="text-xs text-slate-400">Logs with anomaly score exceeding this value trigger alert incidents.</p>
          <input
            type="range"
            min="0.50"
            max="0.95"
            step="0.05"
            value={thresholds.isolationForestThreshold}
            onChange={e => setThresholds({ ...thresholds, isolationForestThreshold: parseFloat(e.target.value) })}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>

        {/* Drain3 Tree Similarity */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200">Drain3 Tree Similarity Threshold</label>
            <span className="text-xs font-mono font-bold text-cyan-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
              {thresholds.drainSimilarity}
            </span>
          </div>
          <p className="text-xs text-slate-400">Controls log message parsing generalization vs pattern specificity.</p>
          <input
            type="range"
            min="0.60"
            max="0.95"
            step="0.05"
            value={thresholds.drainSimilarity}
            onChange={e => setThresholds({ ...thresholds, drainSimilarity: parseFloat(e.target.value) })}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>

        {/* Vector RAG Top-K Matches */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200">Vector RAG Top-K Retrieval Neighbors</label>
            <span className="text-xs font-mono font-bold text-cyan-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
              {thresholds.ragTopK} Items
            </span>
          </div>
          <p className="text-xs text-slate-400">Number of historical incidents injected into Gemini RAG prompt context.</p>
          <input
            type="range"
            min="1"
            max="10"
            step="1"
            value={thresholds.ragTopK}
            onChange={e => setThresholds({ ...thresholds, ragTopK: parseInt(e.target.value, 10) })}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>

        {/* Gemini LLM Min Confidence */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5 space-y-3 shadow-xl">
          <div className="flex items-center justify-between">
            <label className="text-xs font-bold text-slate-200">Gemini LLM Min Confidence Cutoff</label>
            <span className="text-xs font-mono font-bold text-cyan-400 bg-slate-950 px-2 py-1 rounded border border-slate-800">
              {thresholds.llmConfidenceMin}
            </span>
          </div>
          <p className="text-xs text-slate-400">Minimum required AI confidence score before surfacing remediation runbook to SRE.</p>
          <input
            type="range"
            min="0.50"
            max="0.90"
            step="0.05"
            value={thresholds.llmConfidenceMin}
            onChange={e => setThresholds({ ...thresholds, llmConfidenceMin: parseFloat(e.target.value) })}
            className="w-full accent-cyan-500 cursor-pointer"
          />
        </div>
      </div>
    </div>
  );
};
