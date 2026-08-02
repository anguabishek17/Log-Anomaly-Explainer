import React, { useMemo } from 'react';
import { 
  ReactFlow, 
  Background, 
  Controls, 
  MiniMap, 
  Node, 
  Edge,
  Handle,
  Position,
  MarkerType
} from '@xyflow/react';
import '@xyflow/react/dist/style.css';
import { CausalNode, CausalEdge } from '../../types';
import { Server, Database, Cpu, Layers, HardDrive, ShieldAlert, Activity } from 'lucide-react';

interface CausalGraphViewerProps {
  nodes: CausalNode[];
  edges: CausalEdge[];
}

// Custom Node Renderer
const CustomServiceNode = ({ data }: { data: CausalNode }) => {
  const getIcon = () => {
    switch (data.type) {
      case 'database': return <Database className="w-4 h-4 text-cyan-400" />;
      case 'cache': return <HardDrive className="w-4 h-4 text-emerald-400" />;
      case 'api_gateway': return <Layers className="w-4 h-4 text-indigo-400" />;
      case 'k8s_pod': return <Cpu className="w-4 h-4 text-amber-400" />;
      default: return <Server className="w-4 h-4 text-blue-400" />;
    }
  };

  const getStatusBg = () => {
    switch (data.status) {
      case 'root_cause': return 'bg-red-950/90 border-red-500 shadow-xl shadow-red-900/40 ring-2 ring-red-500/50 animate-pulse';
      case 'critical': return 'bg-orange-950/90 border-orange-500 shadow-lg shadow-orange-900/30';
      case 'warning': return 'bg-amber-950/90 border-amber-500';
      default: return 'bg-slate-900/90 border-slate-700';
    }
  };

  return (
    <div className={`p-3 rounded-xl border w-52 font-sans backdrop-blur-md transition-all ${getStatusBg()}`}>
      <Handle type="target" position={Position.Top} className="!bg-slate-500 !w-2 !h-2" />
      
      <div className="flex items-center justify-between border-b border-slate-800 pb-2 mb-2">
        <div className="flex items-center space-x-2">
          {getIcon()}
          <span className="font-bold text-xs text-slate-100 truncate max-w-[110px]">{data.label}</span>
        </div>
        {data.status === 'root_cause' && (
          <span className="text-[9px] bg-red-600 text-white font-mono font-bold px-1.5 py-0.5 rounded uppercase animate-bounce">
            ROOT CAUSE
          </span>
        )}
      </div>

      <div className="space-y-1 text-[10px] font-mono text-slate-300">
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Latency:</span>
          <span className={data.metrics.latencyMs > 1000 ? 'text-red-400 font-bold' : 'text-slate-200'}>
            {data.metrics.latencyMs}ms
          </span>
        </div>
        <div className="flex justify-between items-center">
          <span className="text-slate-400">Error Rate:</span>
          <span className={data.metrics.errorRate > 5 ? 'text-red-400 font-bold' : 'text-slate-200'}>
            {data.metrics.errorRate}%
          </span>
        </div>
        {data.metrics.cpuUsage !== undefined && (
          <div className="flex justify-between items-center">
            <span className="text-slate-400">CPU Usage:</span>
            <span>{data.metrics.cpuUsage}%</span>
          </div>
        )}
      </div>

      <Handle type="source" position={Position.Bottom} className="!bg-slate-500 !w-2 !h-2" />
    </div>
  );
};

export const CausalGraphViewer: React.FC<CausalGraphViewerProps> = ({ nodes = [], edges = [] }) => {
  const nodeTypes = useMemo(() => ({ customServiceNode: CustomServiceNode }), []);

  // Map to ReactFlow format
  const flowNodes: Node[] = useMemo(() => {
    if (!Array.isArray(nodes)) return [];
    return nodes.filter(Boolean).map((n, idx) => ({
      id: n.id || `node-${idx}`,
      type: 'customServiceNode',
      data: n as any,
      position: { x: 180 * (idx % 3), y: 140 * Math.floor(idx / 3) + 20 },
    }));
  }, [nodes]);

  const flowEdges: Edge[] = useMemo(() => {
    if (!Array.isArray(edges)) return [];
    return edges.filter(Boolean).map((e, idx) => ({
      id: e.id || `edge-${idx}`,
      source: e.source,
      target: e.target,
      label: e.label,
      animated: e.status === 'failing' || e.status === 'degraded',
      style: {
        stroke: e.status === 'failing' ? '#ef4444' : e.status === 'degraded' ? '#f59e0b' : '#3b82f6',
        strokeWidth: e.status === 'failing' ? 3 : 2,
      },
      markerEnd: {
        type: MarkerType.ArrowClosed,
        color: e.status === 'failing' ? '#ef4444' : e.status === 'degraded' ? '#f59e0b' : '#3b82f6',
      },
    }));
  }, [edges]);

  return (
    <div className="w-full h-80 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950/90 relative">
      <ReactFlow
        nodes={flowNodes}
        edges={flowEdges}
        nodeTypes={nodeTypes}
        fitView
        attributionPosition="bottom-right"
      >
        <Background color="#1e293b" gap={16} />
        <Controls className="!bg-slate-900 !border-slate-800 !text-slate-300" />
      </ReactFlow>
    </div>
  );
};
