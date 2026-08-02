import React, { useState } from 'react';
import { UploadCloud, FileText, CheckCircle2, AlertTriangle, X, Loader2, ArrowRight } from 'lucide-react';
import { AnomalyIncident, LogEntry } from '../../types';

interface UploadLogModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUploadSuccess: (result: { totalParsed: number; anomaliesFound: number; createdIncident: AnomalyIncident | null; logs: LogEntry[] }) => void;
  onViewIncident: (incident: AnomalyIncident) => void;
}

export const UploadLogModal: React.FC<UploadLogModalProps> = ({
  isOpen,
  onClose,
  onUploadSuccess,
  onViewIncident,
}) => {
  const [fileContent, setFileContent] = useState<string>('');
  const [fileName, setFileName] = useState<string>('');
  const [isUploading, setIsUploading] = useState<boolean>(false);
  const [uploadResult, setUploadResult] = useState<{
    totalParsed: number;
    anomaliesFound: number;
    createdIncident: AnomalyIncident | null;
  } | null>(null);

  if (!isOpen) return null;

  const handleReset = () => {
    setFileContent('');
    setFileName('');
    setUploadResult(null);
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setFileName(file.name);
    const reader = new FileReader();
    reader.onload = (evt) => {
      if (evt.target?.result) {
        setFileContent(evt.target.result as string);
        setUploadResult(null); // Clear previous result if selecting a new file
      }
    };
    reader.readAsText(file);
    e.target.value = ''; // Reset input value so same file can be chosen again
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) {
      setFileName(file.name);
      setUploadResult(null);
      const reader = new FileReader();
      reader.onload = (evt) => {
        if (evt.target?.result) {
          setFileContent(evt.target.result as string);
        }
      };
      reader.readAsText(file);
    }
  };

  const handleProcessLogs = async () => {
    if (!fileContent) return;
    setIsUploading(true);

    try {
      const res = await fetch('/api/logs/upload', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ fileContent, fileName }),
      });
      const data = await res.json();
      setUploadResult(data);
      onUploadSuccess(data);
    } catch (err) {
      console.error('Failed to parse uploaded log file:', err);
    } finally {
      setIsUploading(false);
    }
  };

  const handleLoadSampleErrorLog = () => {
    const sample = `2026-08-01T01:10:02.124Z [INFO] [order-fulfillment] Received message order.created (ID: ord-8921)
2026-08-01T01:10:02.450Z [INFO] [order-fulfillment] Initiating payment authorization for user_id=48201
2026-08-01T01:10:03.110Z [WARN] [payment-gateway-v2] Slow upstream HTTP response from account-ledger-service (latency: 3890ms)
2026-08-01T01:10:05.220Z [ERROR] [account-ledger-service] org.postgresql.util.PSQLException: Fatal: Connection pool exhausted. Active: 100/100, Idle: 0, Waiting threads: 142 timeout after 5000ms
2026-08-01T01:10:05.450Z [CRITICAL] [payment-gateway-v2] HTTP 504 Gateway Timeout while proxying request POST /v2/charge to upstream account-ledger-service
2026-08-01T01:10:06.102Z [FATAL] [k8s-kubelet] Container payment-gateway in pod payment-gateway-v2-7f9b8c6d4-x82kz unhandled exception cascade. Liveness probe failed 3 times.`;
    
    setFileName('sample_production_failure.log');
    setFileContent(sample);
  };

  return (
    <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-50 flex items-center justify-center p-4">
      <div className="bg-slate-900 border border-slate-800 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden flex flex-col max-h-[90vh]">
        {/* Modal Header */}
        <div className="p-5 border-b border-slate-800 flex items-center justify-between">
          <div className="flex items-center space-x-3">
            <div className="w-10 h-10 rounded-xl bg-cyan-950 border border-cyan-800/50 flex items-center justify-center text-cyan-400">
              <UploadCloud className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-bold text-slate-100 text-sm">Upload Log File for Anomaly Analysis</h3>
              <p className="text-xs text-slate-400">Drain3 log template mining & Isolation Forest score evaluation</p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="text-slate-400 hover:text-slate-200 p-1 rounded-lg hover:bg-slate-800 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Content */}
        <div className="p-6 space-y-4 overflow-y-auto">
          {!uploadResult ? (
            <>
              {/* Drag and drop box */}
              <div
                onDragOver={handleDragOver}
                onDrop={handleDrop}
                className="border-2 border-dashed border-slate-700 hover:border-cyan-500/60 bg-slate-950/50 rounded-xl p-8 text-center transition-all cursor-pointer group"
              >
                <input
                  type="file"
                  accept=".log,.txt,.json,.csv"
                  onChange={handleFileChange}
                  className="hidden"
                  id="log-file-input"
                />
                <label htmlFor="log-file-input" className="cursor-pointer space-y-3 block">
                  <div className="w-12 h-12 rounded-full bg-slate-800 group-hover:bg-cyan-950/60 text-slate-400 group-hover:text-cyan-400 flex items-center justify-center mx-auto transition-colors">
                    <FileText className="w-6 h-6" />
                  </div>
                  <div>
                    <span className="text-xs font-semibold text-cyan-400 hover:underline">Click to browse</span>
                    <span className="text-xs text-slate-400"> or drag & drop raw log file (.log, .txt, .json)</span>
                  </div>
                  <p className="text-[11px] text-slate-500">Supports Kubernetes, Docker, NGINX, Syslog, & Microservice stdout logs</p>
                </label>
              </div>

              {/* Sample loader option */}
              <div className="flex items-center justify-between bg-slate-950/40 p-3 rounded-xl border border-slate-800/60 text-xs">
                <span className="text-slate-400">Want to test with a pre-packaged production failure log?</span>
                <button
                  onClick={handleLoadSampleErrorLog}
                  className="text-xs text-cyan-400 hover:text-cyan-300 font-medium underline cursor-pointer"
                >
                  Load Sample Failure Log
                </button>
              </div>

              {/* File Content Preview */}
              {fileContent && (
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-xs font-medium text-slate-300">
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-cyan-400" />
                      {fileName || 'Loaded Log File'} ({fileContent.split('\n').length} lines)
                    </span>
                    <button
                      onClick={() => { setFileContent(''); setFileName(''); }}
                      className="text-xs text-red-400 hover:underline"
                    >
                      Clear
                    </button>
                  </div>
                  <pre className="bg-slate-950 p-3.5 rounded-xl border border-slate-800 text-[11px] font-mono text-slate-300 max-h-44 overflow-y-auto whitespace-pre-wrap">
                    {fileContent}
                  </pre>
                </div>
              )}
            </>
          ) : (
            /* Upload Success Result View */
            <div className="space-y-4">
              <div className="bg-emerald-950/40 border border-emerald-800/50 rounded-xl p-4 flex items-start space-x-3 text-emerald-300">
                <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h4 className="font-semibold text-sm">Log Analysis Complete</h4>
                  <p className="text-xs text-emerald-300/80">
                    Parsed {uploadResult.totalParsed} log lines. Identified {uploadResult.anomaliesFound} anomalous log events matching Drain3 templates.
                  </p>
                </div>
              </div>

              {uploadResult.createdIncident && (
                <div className="bg-slate-950 border border-red-900/40 rounded-xl p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-red-400 flex items-center gap-1.5">
                      <AlertTriangle className="w-4 h-4" />
                      Auto-Generated Incident Triggered
                    </span>
                    <span className="bg-red-950 text-red-400 text-[10px] font-mono font-bold px-2 py-0.5 rounded border border-red-800/50">
                      {uploadResult.createdIncident.severity}
                    </span>
                  </div>
                  <h5 className="font-semibold text-slate-100 text-sm">{uploadResult.createdIncident.title}</h5>
                  <p className="text-xs text-slate-400">{uploadResult.createdIncident.summary}</p>
                  
                  <div className="flex flex-col sm:flex-row items-center gap-2 pt-1">
                    <button
                      onClick={() => {
                        onClose();
                        onViewIncident(uploadResult.createdIncident!);
                      }}
                      className="w-full sm:flex-1 bg-cyan-600 hover:bg-cyan-500 text-white text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center space-x-2 transition-all cursor-pointer shadow-lg shadow-cyan-900/30"
                    >
                      <span>Inspect & Generate AI Root Cause Explanation</span>
                      <ArrowRight className="w-4 h-4" />
                    </button>

                    <button
                      onClick={handleReset}
                      className="w-full sm:w-auto bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-semibold py-2 px-3 rounded-lg flex items-center justify-center space-x-1.5 transition-all cursor-pointer shrink-0"
                    >
                      <UploadCloud className="w-3.5 h-3.5 text-cyan-400" />
                      <span>Upload Another File</span>
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 border-t border-slate-800 bg-slate-950/40 flex justify-end space-x-3">
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl text-xs text-slate-300 hover:bg-slate-800 border border-slate-700 transition-colors cursor-pointer"
          >
            Close
          </button>
          {uploadResult ? (
            <button
              onClick={handleReset}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-white bg-cyan-600 hover:bg-cyan-500 flex items-center space-x-2 shadow-lg shadow-cyan-600/20 transition-all cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" />
              <span>Upload Another File</span>
            </button>
          ) : (
            <button
              disabled={!fileContent || isUploading}
              onClick={handleProcessLogs}
              className="px-5 py-2 rounded-xl text-xs font-semibold text-white bg-gradient-to-r from-cyan-600 to-blue-600 hover:from-cyan-500 hover:to-blue-500 disabled:opacity-50 flex items-center space-x-2 shadow-lg shadow-cyan-600/20 transition-all cursor-pointer"
            >
              {isUploading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Parsing Drain3 Templates...</span>
                </>
              ) : (
                <>
                  <UploadCloud className="w-4 h-4" />
                  <span>Parse & Detect Anomalies</span>
                </>
              )}
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
