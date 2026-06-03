/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  ZoomIn, 
  ZoomOut, 
  Maximize, 
  Plus, 
  Database, 
  FileCode, 
  Settings, 
  Server, 
  Network, 
  Trash2, 
  AlertTriangle, 
  CheckCircle2, 
  Activity,
  Edit2,
  Palette
} from 'lucide-react';
import { NodeData, EdgeData, ThemeType } from '../types';

interface DiagramCanvasProps {
  nodes: NodeData[];
  edges: EdgeData[];
  onNodesChange: (nodes: NodeData[]) => void;
  onEdgesChange: (edges: EdgeData[]) => void;
  selectedNode: NodeData | null;
  onSelectNode: (node: NodeData | null) => void;
  theme: ThemeType;
  onDrawboardNavigate?: (nodeId: string) => void;
}

function getRawNodeStyles(node: NodeData, theme: ThemeType, isSelected: boolean) {
  const isTable = node.type === 'table';
  const isService = node.type === 'service';
  const isFile = node.type === 'file' || node.type === 'interface';

  const defaultStyle = {
    cardClass: 'bg-white border-slate-200 hover:border-slate-400 text-slate-800 rounded-xl',
    headerClass: 'bg-slate-50 text-slate-700 border-b border-slate-200',
    badgeClass: 'bg-slate-100 text-slate-600 border-slate-200',
    columnClass: 'bg-slate-50/50 border-slate-100 divide-slate-100 text-slate-600',
    functionBadgeClass: 'bg-indigo-50 border-indigo-100/50 text-indigo-800',
    bodyClass: 'bg-white text-slate-600',
    iconColor: isTable ? 'text-emerald-600' : isService ? 'text-indigo-600' : 'text-amber-600',
  };

  switch (theme) {
    case 'frosted-glass': {
      let baseColor = 'bg-white/45 backdrop-blur-md border-white/80 hover:bg-white/60 shadow-lg shadow-indigo-100/10';
      let headerColor = 'bg-white/30 backdrop-blur-xs text-indigo-950 border-b border-white/40';
      let badgeColor = 'bg-indigo-100/35 text-indigo-900 border-indigo-200/20';

      if (isTable) {
        baseColor = isSelected ? 'bg-emerald-50/45 backdrop-blur-md border-emerald-400/80 hover:bg-emerald-50/55 shadow-emerald-100/15 ring-2 ring-emerald-400/50' : 'bg-emerald-50/20 backdrop-blur-md border-emerald-200/40 hover:bg-emerald-50/30';
        headerColor = 'bg-emerald-100/30 backdrop-blur-xs text-emerald-900 border-b border-emerald-250/20';
        badgeColor = 'bg-emerald-100/40 text-emerald-850 border-emerald-300/20';
      } else if (isService) {
        baseColor = isSelected ? 'bg-indigo-50/45 backdrop-blur-md border-indigo-400/80 hover:bg-indigo-50/55 shadow-indigo-100/15 ring-2 ring-indigo-400/50' : 'bg-indigo-50/20 backdrop-blur-md border-indigo-200/40 hover:bg-indigo-50/30';
        headerColor = 'bg-indigo-100/30 backdrop-blur-xs text-indigo-900 border-b border-indigo-250/20';
        badgeColor = 'bg-indigo-100/40 text-indigo-850 border-indigo-300/20';
      } else if (isFile) {
        baseColor = isSelected ? 'bg-amber-50/45 backdrop-blur-md border-amber-400/80 hover:bg-amber-50/55 shadow-amber-100/15 ring-2 ring-amber-400/50' : 'bg-amber-50/20 backdrop-blur-md border-amber-250/30 hover:bg-amber-50/30';
        headerColor = 'bg-amber-100/25 backdrop-blur-xs text-amber-900 border-b border-amber-250/20';
        badgeColor = 'bg-amber-100/45 text-amber-850 border-amber-300/20';
      }

      return {
        cardClass: `${baseColor} rounded-2xl select-none transition-all duration-150`,
        headerClass: headerColor,
        badgeClass: badgeColor,
        columnClass: 'bg-white/20 border-white/30 divide-white/25 text-slate-700',
        functionBadgeClass: 'bg-indigo-100/30 border-indigo-200/20 text-indigo-900',
        bodyClass: 'bg-transparent text-slate-800',
        iconColor: isTable ? 'text-emerald-700' : isService ? 'text-indigo-700' : 'text-amber-700',
      };
    }

    case 'high-density': {
      let baseColor = 'bg-white border-slate-350 hover:border-slate-500 shadow-none text-slate-800';
      let headerColor = 'bg-slate-50 text-slate-900 border-b border-slate-350 font-bold';
      let badgeColor = 'bg-slate-100 text-slate-600 border-slate-200';

      if (isTable) {
        baseColor = isSelected ? 'bg-white border-emerald-600 ring-1 ring-emerald-650' : 'bg-white border-emerald-300';
        headerColor = 'bg-emerald-50 text-emerald-950 border-b border-emerald-250';
        badgeColor = 'bg-emerald-150/60 text-emerald-800 border-emerald-250/80';
      } else if (isService) {
        baseColor = isSelected ? 'bg-white border-indigo-600 ring-1 ring-indigo-650' : 'bg-white border-indigo-300';
        headerColor = 'bg-indigo-50 text-indigo-950 border-b border-indigo-250';
        badgeColor = 'bg-indigo-150/60 text-indigo-800 border-indigo-250/80';
      } else if (isFile) {
        baseColor = isSelected ? 'bg-white border-amber-500 ring-1 ring-amber-550' : 'bg-white border-amber-300';
        headerColor = 'bg-amber-50 text-amber-950 border-b border-amber-250';
        badgeColor = 'bg-amber-150/60 text-amber-800 border-amber-250/80';
      }

      return {
        cardClass: `${baseColor} rounded-md text-[10px] select-none transition-all duration-100`,
        headerClass: `${headerColor} p-1.5 px-2.5 text-[10px]`,
        badgeClass: `${badgeColor} px-1.5 py-0 px-2 text-[8px]`,
        columnClass: 'bg-slate-50 border-slate-250 divide-slate-150 text-slate-700 text-[9px]',
        functionBadgeClass: 'bg-slate-100 border-slate-250 text-slate-800 text-[8px] px-1 py-0',
        bodyClass: 'bg-white text-slate-800 p-2',
        iconColor: isTable ? 'text-emerald-700' : isService ? 'text-indigo-700' : 'text-amber-700',
      };
    }

    case 'artistic-flair': {
      let baseColor = 'bg-[#fcfaf4] border-2 border-slate-900 shadow-[4px_4px_0_0_rgba(15,23,42,1)] hover:translate-y-[-2px] hover:translate-x-[-2px] hover:shadow-[6px_6px_0_0_rgba(15,23,42,1)] transition-all';
      let headerColor = 'bg-amber-100 text-slate-900 border-b-2 border-slate-900 font-bold';
      let badgeColor = 'bg-amber-200 border border-slate-900 text-slate-900 font-bold';

      if (isTable) {
        baseColor = isSelected 
          ? 'bg-[#ebfbf3] border-2 border-slate-900 shadow-[4px_4px_0_0_rgba(10,120,80,1)] ring-2 ring-emerald-400 hover:translate-y-[-2px]' 
          : 'bg-[#ebfbf3]/75 border-2 border-slate-900 shadow-[4px_4px_0_0_rgba(15,23,42,1)] hover:translate-y-[-2px] hover:translate-x-[-2px] hover:shadow-[6px_6px_0_0_rgba(15,23,42,1)] transition-all';
        headerColor = 'bg-emerald-300 text-slate-905 border-b-2 border-slate-900 font-black';
        badgeColor = 'bg-emerald-400 border border-slate-900 text-slate-950 font-black';
      } else if (isService) {
        baseColor = isSelected 
          ? 'bg-[#e0faff] border-2 border-slate-900 shadow-[4px_4px_0_0_rgba(14,116,144,1)] ring-2 ring-cyan-400 hover:translate-y-[-2px]' 
          : 'bg-[#e0faff]/75 border-2 border-slate-900 shadow-[4px_4px_0_0_rgba(15,23,42,1)] hover:translate-y-[-2px] hover:translate-x-[-2px] hover:shadow-[6px_6px_0_0_rgba(15,23,42,1)] transition-all';
        headerColor = 'bg-cyan-300 text-slate-905 border-b-2 border-slate-900 font-black';
        badgeColor = 'bg-cyan-400 border border-slate-900 text-slate-950 font-black';
      } else if (isFile) {
        baseColor = isSelected 
          ? 'bg-[#fffbeb] border-2 border-slate-900 shadow-[4px_4px_0_0_rgba(194,65,12,1)] ring-2 ring-amber-400 hover:translate-y-[-2px]' 
          : 'bg-[#fffbeb]/75 border-2 border-slate-900 shadow-[4px_4px_0_0_rgba(15,23,42,1)] hover:translate-y-[-2px] hover:translate-x-[-2px] hover:shadow-[6px_6px_0_0_rgba(15,23,42,1)] transition-all';
        headerColor = 'bg-amber-300 text-slate-905 border-b-2 border-slate-900 font-black';
        badgeColor = 'bg-amber-400 border border-slate-900 text-slate-950 font-black';
      }

      return {
        cardClass: `${baseColor} rounded-2xl select-none text-slate-900`,
        headerClass: `${headerColor} py-2 px-3`,
        badgeClass: `${badgeColor} px-1.5 py-0.5 rounded-md`,
        columnClass: 'bg-amber-50/40 border border-slate-900 divide-slate-900 text-slate-900 font-bold',
        functionBadgeClass: 'bg-amber-200/50 border border-slate-900 text-slate-900 font-semibold px-2 py-0.5',
        bodyClass: 'bg-transparent text-slate-900 p-3 flex flex-grow flex-col justify-between',
        iconColor: 'stroke-slate-900 text-slate-900',
      };
    }

    case 'geometric-balance': {
      let baseColor = 'bg-white border border-slate-950 shadow-none hover:bg-slate-50 text-slate-950 transition-colors';
      let headerColor = 'bg-slate-950 text-white border-b border-slate-950 font-bold tracking-tight';
      let badgeColor = 'bg-white border border-slate-950 text-slate-950';

      if (isTable) {
        baseColor = isSelected ? 'bg-slate-50 border-2 border-slate-950' : 'bg-white border border-slate-950';
        headerColor = 'bg-slate-950 text-white border-b border-slate-950 uppercase';
        badgeColor = 'bg-white border border-slate-950 text-slate-950 text-[8px] font-bold';
      } else if (isService) {
        baseColor = isSelected ? 'bg-slate-50 border-2 border-slate-950' : 'bg-white border border-slate-950';
        headerColor = 'bg-slate-900 text-white border-b border-slate-950 uppercase';
        badgeColor = 'bg-white border border-slate-950 text-slate-950 text-[8px]  font-bold';
      } else if (isFile) {
        baseColor = isSelected ? 'bg-slate-50 border-2 border-slate-950' : 'bg-white border border-slate-950';
        headerColor = 'bg-slate-800 text-white border-b border-slate-950 uppercase';
        badgeColor = 'bg-white border border-slate-950 text-slate-950 text-[8px]  font-bold';
      }

      return {
        cardClass: `${baseColor} rounded-none select-none`,
        headerClass: `${headerColor} font-mono p-2 px-3 rounded-none`,
        badgeClass: `${badgeColor} rounded-none`,
        columnClass: 'bg-white border border-slate-950 divide-slate-950 text-slate-950 rounded-none font-mono',
        functionBadgeClass: 'bg-white border border-slate-950 text-slate-950 px-2 py-0.5 rounded-none',
        bodyClass: 'bg-white text-slate-950 p-3 rounded-none',
        iconColor: 'stroke-slate-950 text-slate-950',
      };
    }

    case 'elegant-dark': {
      let baseColor = 'bg-slate-900/90 border-slate-800 text-slate-100 shadow-[0_4px_25px_rgba(139,92,246,0.08)]';
      let headerColor = 'bg-slate-950 text-cyan-400 border-b border-slate-800 font-mono font-bold';
      let badgeColor = 'bg-cyan-950/40 text-cyan-400 border-cyan-800/50';

      if (isTable) {
        baseColor = isSelected ? 'bg-slate-900 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.2)] ring-1 ring-emerald-500' : 'bg-slate-905 border border-emerald-900/50 shadow-emerald-500/5';
        headerColor = 'bg-slate-950 text-emerald-400 border-b border-emerald-900/80';
        badgeColor = 'bg-emerald-950/60 text-emerald-400 border-emerald-800/40';
      } else if (isService) {
        baseColor = isSelected ? 'bg-slate-900 border-violet-500 shadow-[0_0_20px_rgba(139,92,246,0.2)] ring-1 ring-violet-500' : 'bg-slate-905 border border-violet-900/50 shadow-violet-500/5';
        headerColor = 'bg-slate-950 text-violet-400 border-b border-violet-900/80';
        badgeColor = 'bg-violet-950/60 text-violet-400 border-violet-800/40';
      } else if (isFile) {
        baseColor = isSelected ? 'bg-slate-900 border-fuchsia-500 shadow-[0_0_20px_rgba(236,72,153,0.2)] ring-1 ring-fuchsia-500' : 'bg-slate-905 border border-fuchsia-1000/50 shadow-fuchsia-500/5';
        headerColor = 'bg-slate-950 text-fuchsia-400 border-b border-fuchsia-900/80';
        badgeColor = 'bg-fuchsia-950/60 text-fuchsia-400 border-fuchsia-800/40';
      }

      return {
        cardClass: `${baseColor} rounded-xl hover:translate-y-[-1px] hover:border-slate-700 transition-all duration-150`,
        headerClass: headerColor,
        badgeClass: badgeColor,
        columnClass: 'bg-slate-950 border border-slate-800 divide-slate-800/70 text-slate-350 font-mono',
        functionBadgeClass: 'bg-slate-900 border border-slate-800/60 text-slate-300',
        bodyClass: 'bg-transparent text-slate-300',
        iconColor: isTable ? 'text-emerald-400' : isService ? 'text-violet-400' : 'text-fuchsia-400',
      };
    }

    default:
      return defaultStyle;
  }
}

function getNodeStyles(node: NodeData, theme: ThemeType, isSelected: boolean) {
  const baseStyles = getRawNodeStyles(node, theme, isSelected);
  
  if (node.customColor && node.customColor !== 'default') {
    const c = node.customColor;
    const isDark = theme === 'elegant-dark';
    
    // Clean existing border utility classes
    let cardClass = baseStyles.cardClass.replace(/border-[a-z0-0_/]+/g, '');
    let headerClass = baseStyles.headerClass.replace(/text-[a-z0-5]+/g, '');
    let iconColor = baseStyles.iconColor;
    
    if (c === 'rose') {
      cardClass += ' border-rose-500/80 ring-1 ring-rose-500/20 shadow-rose-500/5';
      headerClass += ' text-rose-500 font-bold';
      iconColor = 'text-rose-500';
    } else if (c === 'emerald') {
      cardClass += ' border-emerald-500/80 ring-1 ring-emerald-500/20 shadow-emerald-500/5';
      headerClass += ' text-emerald-500 font-bold';
      iconColor = 'text-emerald-500';
    } else if (c === 'amber') {
      cardClass += ' border-amber-500/80 ring-1 ring-amber-500/20 shadow-amber-500/5';
      headerClass += ' text-amber-500 font-bold';
      iconColor = 'text-amber-500';
    } else if (c === 'indigo') {
      cardClass += ' border-indigo-500/80 ring-1 ring-indigo-500/20 shadow-indigo-500/5';
      headerClass += ' text-indigo-500 font-bold';
      iconColor = 'text-indigo-500';
    } else if (c === 'violet') {
      cardClass += ' border-violet-500/80 ring-1 ring-violet-500/20 shadow-violet-500/5';
      headerClass += ' text-violet-500 font-bold';
      iconColor = 'text-violet-500';
    } else if (c === 'sky') {
      cardClass += ' border-sky-500/80 ring-1 ring-sky-500/20 shadow-sky-500/5';
      headerClass += ' text-sky-500 font-bold';
      iconColor = 'text-sky-500';
    } else if (c === 'slate') {
      cardClass += ' border-slate-500/80 ring-1 ring-slate-500/20';
      headerClass += ' text-slate-400 font-bold';
      iconColor = 'text-slate-400';
    }
    
    return {
      ...baseStyles,
      cardClass,
      headerClass,
      iconColor
    };
  }
  
  return baseStyles;
}

export default function DiagramCanvas({
  nodes,
  edges,
  onNodesChange,
  onEdgesChange,
  selectedNode,
  onSelectNode,
  theme,
  onDrawboardNavigate,
}: DiagramCanvasProps) {
  const canvasRef = useRef<HTMLDivElement>(null);
  
  // Transform States
  const [zoom, setZoom] = useState(1);
  const [panX, setPanX] = useState(0);
  const [panY, setPanY] = useState(0);
  
  // Interaction Modes
  const [isPanning, setIsPanning] = useState(false);
  const [draggedNodeId, setDraggedNodeId] = useState<string | null>(null);
  
  const dragStartRef = useRef({ x: 0, y: 0 });
  const panStartRef = useRef({ x: 0, y: 0 });
  
  // Node editor states
  const [editingNodeId, setEditingNodeId] = useState<string | null>(null);
  const [editLabel, setEditLabel] = useState('');
  const [editTech, setEditTech] = useState('');
  const [editDesc, setEditDesc] = useState('');
  const [editType, setEditType] = useState<any>('file');
  const [editStatus, setEditStatus] = useState<'ok' | 'warning' | 'error'>('ok');
  const [editCustomColor, setEditCustomColor] = useState<string>('default');

  // Multi-selection for drawing hand connections
  const [linkingSourceId, setLinkingSourceId] = useState<string | null>(null);

  // Auto-focus centering when a node of interest is highlighted
  const prevSelectedNodeIdRef = useRef<string | null>(null);
  useEffect(() => {
    if (selectedNode) {
      if (selectedNode.id !== prevSelectedNodeIdRef.current) {
        prevSelectedNodeIdRef.current = selectedNode.id;
        const node = nodes.find(n => n.id === selectedNode.id);
        if (node && canvasRef.current) {
          const cw = canvasRef.current.clientWidth || 800;
          const ch = canvasRef.current.clientHeight || 600;
          const nodeWidth = node.width || (node.type === 'interface' ? 150 : 210);
          const nodeHeight = node.height || (node.type === 'interface' ? 90 : 140);
          const targetCenterX = node.x + nodeWidth / 2;
          const targetCenterY = node.y + nodeHeight / 2;
          
          setPanX(Math.round((cw / 2) - targetCenterX * zoom));
          setPanY(Math.round((ch / 2) - targetCenterY * zoom));
        }
      }
    } else {
      prevSelectedNodeIdRef.current = null;
    }
  }, [selectedNode, nodes, zoom]);

  // Pan canvas logic
  const handleMouseDown = (e: React.MouseEvent) => {
    // If clicking a sub-component with drag handlers or editable controls, don't pan
    const target = e.target as HTMLElement;
    if (target.closest('.node-card') || target.closest('button') || target.closest('input')) {
      return;
    }
    
    setIsPanning(true);
    panStartRef.current = { x: e.clientX - panX, y: e.clientY - panY };
  };

  const handleMouseMove = (e: React.MouseEvent) => {
    if (isPanning) {
      setPanX(e.clientX - panStartRef.current.x);
      setPanY(e.clientY - panStartRef.current.y);
    } else if (draggedNodeId) {
      const idx = nodes.findIndex(n => n.id === draggedNodeId);
      if (idx !== -1) {
        // Calculate coordinate change based on current zoom scale multiplier
        const dx = (e.clientX - dragStartRef.current.x) / zoom;
        const dy = (e.clientY - dragStartRef.current.y) / zoom;
        
        const updatedNodes = [...nodes];
        updatedNodes[idx] = {
          ...updatedNodes[idx],
          x: Math.round(updatedNodes[idx].x + dx),
          y: Math.round(updatedNodes[idx].y + dy)
        };
        
        onNodesChange(updatedNodes);
        dragStartRef.current = { x: e.clientX, y: e.clientY };
      }
    }
  };

  const handleMouseUp = () => {
    setIsPanning(false);
    setDraggedNodeId(null);
  };

  // Node Drag Handlers
  const startDragNode = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    setDraggedNodeId(nodeId);
    dragStartRef.current = { x: e.clientX, y: e.clientY };
    const node = nodes.find(n => n.id === nodeId);
    if (node) {
      onSelectNode(node);
    }
  };

  // Viewport Zoom controls
  const handleZoom = (direction: 'in' | 'out') => {
    setZoom(prev => {
      const next = direction === 'in' ? prev + 0.15 : prev - 0.15;
      return Math.max(0.3, Math.min(2.5, next));
    });
  };

  const resetView = () => {
    setZoom(1);
    setPanX(0);
    setPanY(0);
  };

  // Auto Layout algorithm helper (simple coordinate formatting)
  const applyAutoLayout = () => {
    const updated = nodes.map((node, i) => {
      // Circle layout coordinates or Grid mapping based on Node Category
      let targetX = 100;
      let targetY = 100;
      
      if (node.type === 'file' || node.type === 'interface') {
        targetX = 100 + (i % 3) * 220;
        targetY = 150 + Math.floor(i / 3) * 180;
      } else if (node.type === 'service') {
        targetX = 420 + (i % 2) * 240;
        targetY = 200 + Math.floor(i / 2) * 190;
      } else if (node.type === 'table') {
        targetX = 850;
        targetY = 100 + i * 220;
      }
      return { ...node, x: targetX, y: targetY };
    });
    onNodesChange(updated);
  };

  // Create customized link connects
  const initiateLink = (e: React.MouseEvent, nodeId: string) => {
    e.stopPropagation();
    if (!linkingSourceId) {
      setLinkingSourceId(nodeId);
    } else {
      if (linkingSourceId !== nodeId) {
        // Create edge
        const newEdge: EdgeData = {
          id: `edge_${linkingSourceId}_to_${nodeId}`,
          source: linkingSourceId,
          target: nodeId,
          label: 'Relates',
          type: 'call'
        };
        // Avoid duplicate edges
        if (!edges.some(eg => (eg.source === linkingSourceId && eg.target === nodeId))) {
          onEdgesChange([...edges, newEdge]);
        }
      }
      setLinkingSourceId(null);
    }
  };

  // Manual Node Additions
  const addNewNode = () => {
    const freshId = `node_${Date.now()}`;
    const freshNode: NodeData = {
      id: freshId,
      label: 'New Component Node',
      type: 'file',
      x: Math.round(-panX + 250),
      y: Math.round(-panY + 200),
      status: 'ok',
      techStack: 'TypeScript',
      description: 'Custom description here.',
      code: `// ${freshId}\nexport function execute() {\n  return "System operational";\n}`
    };
    onNodesChange([...nodes, freshNode]);
    onSelectNode(freshNode);
    triggerNodeEdit(freshNode);
  };

  // Delete node and its edges
  const deleteSelectedNode = (nodeId: string) => {
    onNodesChange(nodes.filter(n => n.id !== nodeId));
    onEdgesChange(edges.filter(e => e.source !== nodeId && e.target !== nodeId));
    if (selectedNode?.id === nodeId) {
      onSelectNode(null);
    }
    setEditingNodeId(null);
  };

  // Begin inline custom edits
  const triggerNodeEdit = (node: NodeData) => {
    setEditingNodeId(node.id);
    setEditLabel(node.label);
    setEditTech(node.techStack || '');
    setEditDesc(node.description || '');
    setEditType(node.type);
    setEditStatus(node.status || 'ok');
    setEditCustomColor(node.customColor || 'default');
  };

  const saveNodeEdit = () => {
    const updated = nodes.map(n => {
      if (n.id === editingNodeId) {
        return {
          ...n,
          label: editLabel,
          techStack: editTech,
          description: editDesc,
          type: editType,
          status: editStatus,
          customColor: editCustomColor
        };
      }
      return n;
    });
    onNodesChange(updated);
    setEditingNodeId(null);
  };

  // Compute anchor attachment coordinates
  const getNodeAnchors = (node: NodeData) => {
    const w = node.width || (node.type === 'interface' ? 150 : 210);
    const h = node.height || (node.type === 'interface' ? 90 : 140);
    return {
      left: { x: node.x, y: node.y + h / 2 },
      right: { x: node.x + w, y: node.y + h / 2 },
      top: { x: node.x + w / 2, y: node.y },
      bottom: { x: node.x + w / 2, y: node.y + h }
    };
  };

  // Dynamic Canvas configuration based on visual theme selections
  let canvasBgClass = "bg-slate-50 border-slate-200/80 shadow-inner";
  let gridLineClass = "stroke-slate-150";
  let gridCircleClass = "fill-slate-200/90";
  let markerPathColor = "fill-slate-400";
  let markerFkCircleColor = "fill-emerald-400";
  let relationLineColor = "stroke-slate-350";
  let fkRelationLineColor = "stroke-emerald-400";

  if (theme === 'frosted-glass') {
    canvasBgClass = "bg-gradient-to-tr from-slate-100/90 to-indigo-50/40 border-slate-200/60 shadow-lg shadow-indigo-500/5";
    gridLineClass = "stroke-indigo-100/30";
    gridCircleClass = "fill-indigo-300/30";
    relationLineColor = "stroke-indigo-300";
    fkRelationLineColor = "stroke-pink-400";
    markerPathColor = "fill-indigo-400/80";
    markerFkCircleColor = "fill-pink-400";
  } else if (theme === 'high-density') {
    canvasBgClass = "bg-white border-slate-300 shadow-none";
    gridLineClass = "stroke-slate-200";
    gridCircleClass = "fill-slate-300/80";
    relationLineColor = "stroke-slate-400";
    fkRelationLineColor = "stroke-emerald-600";
    markerPathColor = "fill-slate-500";
    markerFkCircleColor = "fill-emerald-500";
  } else if (theme === 'artistic-flair') {
    canvasBgClass = "bg-[#fcf9f2] border-2 border-slate-900 shadow-[6px_6px_0_0_rgba(15,23,42,1)]";
    gridLineClass = "stroke-amber-150";
    gridCircleClass = "fill-amber-300/40";
    relationLineColor = "stroke-slate-900";
    fkRelationLineColor = "stroke-rose-600";
    markerPathColor = "fill-slate-900";
    markerFkCircleColor = "fill-rose-500";
  } else if (theme === 'geometric-balance') {
    canvasBgClass = "bg-slate-100 border border-slate-950 shadow-none";
    gridLineClass = "stroke-slate-200";
    gridCircleClass = "fill-slate-300";
    relationLineColor = "stroke-slate-950";
    fkRelationLineColor = "stroke-slate-800";
    markerPathColor = "fill-slate-950";
    markerFkCircleColor = "fill-slate-800";
  } else if (theme === 'elegant-dark') {
    canvasBgClass = "bg-[#090b11] border border-violet-950/80 shadow-[0_0_50px_rgba(139,92,246,0.06)]";
    gridLineClass = "stroke-violet-950/20";
    gridCircleClass = "fill-violet-500/15";
    relationLineColor = "stroke-cyan-500/70";
    fkRelationLineColor = "stroke-fuchsia-500/70";
    markerPathColor = "fill-cyan-500";
    markerFkCircleColor = "fill-fuchsia-400";
  }

  return (
    <div 
      id="diagram-canvas-viewport"
      className={`relative w-full h-full overflow-hidden select-none cursor-grab active:cursor-grabbing border ${canvasBgClass}`}
      ref={canvasRef}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
    >
      {/* SVG Canvas Backdrop Pattern */}
      <svg className="absolute inset-0 pointer-events-none w-full h-full">
        <defs>
          <pattern id="grid-dots" width="40" height="40" patternUnits="userSpaceOnUse">
            <circle cx="20" cy="20" r="1.5" className={gridCircleClass} />
            <line x1="0" y1="20" x2="40" y2="20" className={gridLineClass} strokeWidth="0.5" />
            <line x1="20" y1="0" x2="20" y2="40" className={gridLineClass} strokeWidth="0.5" />
          </pattern>
          {/* Arrow markers */}
          <marker
            id="arrow-head"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <path d="M 0 1 L 10 5 L 0 9 z" className={markerPathColor} />
          </marker>
          <marker
            id="arrow-fk"
            viewBox="0 0 10 10"
            refX="6"
            refY="5"
            markerWidth="8"
            markerHeight="8"
            orient="auto-start-reverse"
          >
            <circle cx="5" cy="5" r="3.5" className={markerFkCircleColor} />
          </marker>
        </defs>

        <rect width="100%" height="100%" fill="url(#grid-dots)" />

        {/* Scaled Connection Edges Canvas overlay */}
        <g style={{ transform: `scale(${zoom}) translate(${panX}px, ${panY}px)`, transformOrigin: '0 0' }}>
          {edges.map(edge => {
            const sourceNode = nodes.find(n => n.id === edge.source);
            const targetNode = nodes.find(n => n.id === edge.target);
            if (!sourceNode || !targetNode) return null;

            const sAnchors = getNodeAnchors(sourceNode);
            const tAnchors = getNodeAnchors(targetNode);

            // Determine closest anchors to draw clean straight paths
            let start = sAnchors.right;
            let end = tAnchors.left;

            if (sourceNode.x + (sourceNode.width || 210) < targetNode.x) {
              start = sAnchors.right;
              end = tAnchors.left;
            } else if (targetNode.x + (targetNode.width || 210) < sourceNode.x) {
              start = sAnchors.left;
              end = tAnchors.right;
            } else if (sourceNode.y + (sourceNode.height || 140) < targetNode.y) {
              start = sAnchors.bottom;
              end = tAnchors.top;
            } else if (targetNode.y + (targetNode.height || 140) < sourceNode.y) {
              start = sAnchors.top;
              end = tAnchors.bottom;
            }

            const dx = end.x - start.x;
            const dy = end.y - start.y;
            const headingAngle = Math.atan2(dy, dx);

            // Subtract margin so arrow head hits the border perfectly
            const edgePadding = 12;
            const adjustEndX = end.x - Math.cos(headingAngle) * edgePadding;
            const adjustEndY = end.y - Math.sin(headingAngle) * edgePadding;

            // Generate control curve anchors
            const midX = (start.x + adjustEndX) / 2;
            const pathString = `M ${start.x} ${start.y} C ${midX} ${start.y}, ${midX} ${adjustEndY}, ${adjustEndX} ${adjustEndY}`;

            const isFk = edge.type === 'fk';

            return (
              <g key={edge.id} className="group pointer-events-auto cursor-pointer">
                {/* Visual hover assist halo */}
                <path
                  d={pathString}
                  fill="none"
                  stroke="transparent"
                  strokeWidth="14"
                  onClick={() => {
                    if (window.confirm(`Delete relationship ${edge.label || ''}?`)) {
                      onEdgesChange(edges.filter(e => e.id !== edge.id));
                    }
                  }}
                />
                
                {/* Real line */}
                <path
                  d={pathString}
                  fill="none"
                  className={`${
                    isFk ? fkRelationLineColor : relationLineColor
                  } group-hover:stroke-indigo-500 transition-colors`}
                  strokeWidth={theme === 'artistic-flair' ? 3 : theme === 'high-density' ? 1.2 : 2}
                  strokeDasharray={edge.type === 'import' ? '5 5' : undefined}
                  markerEnd={isFk ? 'url(#arrow-fk)' : 'url(#arrow-head)'}
                />

                {/* Micro edge labels */}
                {edge.label && (
                  <foreignObject
                    x={(start.x + end.x) / 2 - 50}
                    y={(start.y + end.y) / 2 - 10}
                    width="100"
                    height="20"
                    className="overflow-visible pointer-events-none"
                  >
                    <div className="flex justify-center items-center">
                      <span className="bg-white/90 border border-slate-100 shadow-sm px-1.5 py-0.5 rounded text-[9px] font-mono font-medium text-slate-500 uppercase tracking-wider backdrop-blur-xs">
                        {edge.label}
                      </span>
                    </div>
                  </foreignObject>
                )}
              </g>
            );
          })}
        </g>
      </svg>

      {/* Scaled Interactive HTML Cards Container */}
      <div 
        className="absolute inset-0 pointer-events-none origin-top-left"
        style={{ transform: `scale(${zoom}) translate(${panX}px, ${panY}px)` }}
      >
        {nodes.map(node => {
          const isSelected = selectedNode?.id === node.id;
          const isEditing = editingNodeId === node.id;
          const isWarning = node.status === 'warning';
          const isError = node.status === 'error';
          
          const nodeThemeStyle = getNodeStyles(node, theme, isSelected);

          // Error/Warning pulsating glow outlines
          let activeHalo = '';
          if (isError) {
            activeHalo = 'ring-4 ring-rose-400/40 animate-pulse border-rose-400 shadow-md shadow-rose-200';
          } else if (isWarning) {
            activeHalo = 'ring-4 ring-amber-300/40 border-amber-400 shadow-md';
          } else if (isSelected && theme !== 'artistic-flair' && theme !== 'geometric-balance') {
            activeHalo = theme === 'elegant-dark' ? 'ring-2 ring-violet-500 shadow-lg' : 'ring-2 ring-indigo-500 shadow-lg';
          }

          return (
            <div
              key={node.id}
              className={`node-card absolute pointer-events-auto flex flex-col overflow-hidden shadow-sm transition-all duration-150 border ${nodeThemeStyle.cardClass} ${activeHalo} ${
                node.type === 'interface' ? 'justify-center items-center text-center' : ''
              }`}
              style={{ 
                left: node.x, 
                top: node.y, 
                width: node.width || (node.type === 'interface' ? 150 : 210), 
                minHeight: node.height || (node.type === 'interface' ? 90 : 140),
                zIndex: isSelected ? 50 : 10
              }}
              onMouseDown={(e) => startDragNode(e, node.id)}
            >
              {isEditing ? (
                // Inline node form editor
                <div className="p-3 flex flex-col gap-2 bg-slate-50 text-xs h-full" onMouseDown={e => e.stopPropagation()}>
                  <div className="flex justify-between items-center bg-indigo-50 px-2 py-1 rounded">
                    <span className="font-semibold text-indigo-800">Edit Node Props</span>
                    <button className="text-[10px] text-indigo-600 hover:underline" onClick={saveNodeEdit}>Save</button>
                  </div>
                  <input 
                    className="border border-slate-300 p-1 rounded bg-white text-xs font-medium focus:ring-1 focus:ring-indigo-400"
                    value={editLabel}
                    onChange={e => setEditLabel(e.target.value)}
                    placeholder="Name"
                  />
                  <select
                    className="border border-slate-300 p-1 rounded bg-white text-xs text-slate-600"
                    value={editType}
                    onChange={e => setEditType(e.target.value as any)}
                  >
                    <option value="file">File Code Node</option>
                    <option value="service">Service Node</option>
                    <option value="table">DB Schema Table</option>
                  </select>
                  <input
                    className="border border-slate-300 p-1 rounded bg-white text-[11px] text-slate-500"
                    value={editTech}
                    onChange={e => setEditTech(e.target.value)}
                    placeholder="Stack (React / Postgres)"
                  />
                  <textarea
                    className="border border-slate-300 p-1 rounded bg-white text-[10px] text-slate-500 h-10"
                    value={editDesc}
                    onChange={e => setEditDesc(e.target.value)}
                    placeholder="Short description"
                  />
                  
                  <div className="flex flex-col gap-1 border-t border-slate-200/80 pt-1">
                    <span className="text-[9px] font-bold text-slate-600 uppercase tracking-wide">Component Design Styler</span>
                    <div className="grid grid-cols-2 gap-1.5">
                      <div>
                        <label className="text-[8px] text-slate-400 font-mono block">ALERT STATUS</label>
                        <select
                          className="w-full border border-slate-300 p-0.5 rounded bg-white text-[10px] text-slate-600"
                          value={editStatus}
                          onChange={e => setEditStatus(e.target.value as any)}
                        >
                          <option value="ok">🟢 Normal (OK)</option>
                          <option value="warning">🟡 Warning Glow</option>
                          <option value="error">🔴 critical (Alert)</option>
                        </select>
                      </div>
                      <div>
                        <label className="text-[8px] text-slate-400 font-mono block">COLOR OVERRIDE</label>
                        <select
                          className="w-full border border-slate-300 p-0.5 rounded bg-white text-[10px] text-slate-600"
                          value={editCustomColor}
                          onChange={e => setEditCustomColor(e.target.value)}
                        >
                          <option value="default">✨ Theme Standard</option>
                          <option value="indigo">💜 Amethyst</option>
                          <option value="violet">🔮 Violet Glow</option>
                          <option value="sky">🐳 Deep Sea</option>
                          <option value="emerald">💚 Emerald</option>
                          <option value="amber">💛 Amber Coral</option>
                          <option value="rose">❤️ Cherry Rose</option>
                          <option value="slate">🩶 Slate Metal</option>
                        </select>
                      </div>
                    </div>
                  </div>

                  <button 
                    className="bg-rose-500 hover:bg-rose-600 text-white rounded py-1 px-2 font-semibold flex items-center justify-center gap-1 mt-1 text-[11px]" 
                    onClick={() => {
                      if (confirm("Delete node completely?")) {
                        deleteSelectedNode(node.id);
                      }
                    }}
                  >
                    <Trash2 className="w-3 h-3" /> Remove Node
                  </button>
                </div>
              ) : (
                // Clean informative card content
                <div className="flex flex-col h-full justify-between">
                  {node.type === 'interface' ? (
                    <div className="flex flex-col items-center justify-center p-4 text-center h-full relative group flex-grow">
                      <div className="text-[9px] font-mono tracking-widest text-indigo-400 font-bold uppercase mb-1">Decision</div>
                      <div className={`text-[11px] font-mono tracking-tight font-bold leading-tight ${theme === 'elegant-dark' ? 'text-white' : 'text-slate-800'}`}>
                        {node.label}
                      </div>
                      
                      <div className="flex items-center gap-1.5 mt-2.5">
                        <button 
                          className={`p-1 rounded-full border transition-all ${
                            linkingSourceId === node.id 
                              ? 'bg-amber-400 border-amber-600 text-slate-900 scale-110 pulse shadow'
                              : theme === 'elegant-dark' ? 'bg-slate-900 border-violet-850 text-cyan-400 hover:border-cyan-500' : 'bg-white border-slate-300 text-slate-400 hover:text-indigo-600'
                          }`}
                          title="Establish connection flow"
                          onClick={(e) => {
                            e.stopPropagation();
                            initiateLink(e, node.id);
                          }}
                          onMouseDown={e => e.stopPropagation()}
                        >
                          <Network className="w-2.5 h-2.5" />
                        </button>

                        <button 
                          className="p-1 rounded-full hover:bg-slate-200/50 text-slate-400 hover:text-slate-705" 
                          title="Edit properties"
                          onClick={(e) => {
                            e.stopPropagation();
                            triggerNodeEdit(node);
                          }}
                          onMouseDown={e => e.stopPropagation()}
                        >
                          <Edit2 className="w-2.5 h-2.5" />
                        </button>
                      </div>
                    </div>
                  ) : (
                    <>
                      <div className={`p-2 px-3 flex items-center justify-between font-medium ${nodeThemeStyle.headerClass}`}>
                        <div className="flex items-center gap-1.5 min-w-0">
                          {node.type === 'table' ? (
                            <Database className={`w-3.5 h-3.5 flex-shrink-0 ${nodeThemeStyle.iconColor}`} />
                          ) : node.type === 'service' ? (
                            <Server className={`w-3.5 h-3.5 flex-shrink-0 ${nodeThemeStyle.iconColor}`} />
                          ) : (
                            <FileCode className={`w-3.5 h-3.5 flex-shrink-0 ${nodeThemeStyle.iconColor}`} />
                          )}
                          <span className="text-[11px] font-mono tracking-tight font-bold truncate max-w-[130px]" title={node.label}>
                            {node.label}
                          </span>
                        </div>

                        <div className="flex items-center gap-1">
                          {isError && (
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-500 animate-bounce flex-shrink-0" />
                          )}
                          {isWarning && (
                            <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
                          )}
                          
                          {/* Connection link trigger node anchor indicator */}
                          <button 
                            className={`p-1 rounded-full border transition-all ${
                              linkingSourceId === node.id 
                                ? 'bg-amber-400 border-amber-600 text-slate-900 scale-110 pulse shadow'
                                : theme === 'elegant-dark' ? 'bg-slate-900 border-violet-850 text-cyan-400 hover:border-cyan-500' : 'bg-white border-slate-300 text-slate-400 hover:text-indigo-600'
                            }`}
                            title="Establish connection flow"
                            onClick={(e) => initiateLink(e, node.id)}
                            onMouseDown={e => e.stopPropagation()}
                          >
                            <Network className="w-2.5 h-2.5" />
                          </button>

                          {/* Small inline props trigger */}
                          <button 
                            className={`p-1 rounded-full hover:bg-slate-200/50 text-slate-400 hover:text-slate-700`} 
                            title="Edit properties"
                            onClick={(e) => {
                              e.stopPropagation();
                              triggerNodeEdit(node);
                            }}
                            onMouseDown={e => e.stopPropagation()}
                          >
                            <Edit2 className="w-2.5 h-2.5" />
                          </button>

                          {/* Navigate to Drawboard sketch */}
                          {onDrawboardNavigate && (
                            <button 
                              className="p-1 rounded-full hover:bg-indigo-500/10 text-indigo-405 hover:text-indigo-305" 
                              title="Sketch on Whiteboard"
                              onClick={(e) => {
                                e.stopPropagation();
                                onDrawboardNavigate(node.id);
                              }}
                              onMouseDown={e => e.stopPropagation()}
                            >
                              <Palette className="w-2.5 h-2.5 text-yellow-500 hover:text-yellow-400" />
                            </button>
                          )}
                        </div>
                      </div>

                      <div className={`p-2.5 px-3 flex flex-col gap-1 w-full select-text h-full flex-grow ${nodeThemeStyle.bodyClass}`}>
                        {/* Columns or Field Listing for Tables (ERDs) */}
                        {node.type === 'table' && node.columns && node.columns.length > 0 && (
                          <div className={`flex flex-col border rounded text-[10px] divide-y font-mono mb-1 ${nodeThemeStyle.columnClass}`}>
                            {node.columns.map((col, idx) => (
                              <div key={idx} className="flex justify-between items-center py-0.5 px-1.5">
                                <span className="flex items-center gap-1">
                                  {col.isPrimaryKey && <span className="bg-amber-100/90 text-amber-800 border border-amber-200 rounded px-0.5 scale-90" title="Primary Key">PK</span>}
                                  {col.isForeignKey && <span className="bg-blue-100/90 text-blue-800 border border-blue-200 rounded px-0.5 scale-90" title={`Foreign Key: ${col.references}`}>FK</span>}
                                  <b className={theme === 'elegant-dark' ? 'text-white' : 'text-slate-800'}>{col.name}</b>
                                </span>
                                <span className="text-slate-400 text-[9px] uppercase tracking-wider">{col.type}</span>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Method List for services */}
                        {node.type === 'service' && node.functions && node.functions.length > 0 && (
                          <div className="flex flex-wrap gap-1 font-mono text-[9px] mb-1">
                            {node.functions.map((fn, idx) => (
                              <span key={idx} className={`rounded-full px-1.5 py-0.5 border ${nodeThemeStyle.functionBadgeClass}`}>
                                {fn}
                              </span>
                            ))}
                          </div>
                        )}

                        {node.description && (
                          <p className={`text-[10px] leading-relaxed truncate-2-lines mb-1 select-none ${theme === 'elegant-dark' ? 'text-slate-400 font-medium' : 'text-slate-500 font-medium'}`}>
                            {node.description}
                          </p>
                        )}

                        <div className={`mt-auto pt-1 flex items-center justify-between border-t text-[8px] font-mono tracking-wide ${theme === 'elegant-dark' ? 'border-slate-850/80 text-slate-400' : 'border-slate-100/80 text-slate-400'}`}>
                          <span className={`border px-1.5 py-0.5 rounded-full select-none ${nodeThemeStyle.badgeClass}`}>
                            {node.techStack || 'Unknown'}
                          </span>
                          <span className="flex items-center gap-1 animate-pulse">
                            {node.status === 'ok' ? (
                              <>
                                <CheckCircle2 className="w-2.5 h-2.5 text-emerald-500" />
                                <span className="text-emerald-600 font-bold">ONLINE</span>
                              </>
                            ) : node.status === 'warning' ? (
                              <>
                                <Activity className="w-2.5 h-2.5 text-amber-500 stroke-[2.5]" />
                                <span className="text-amber-500 font-bold">LAGGING</span>
                              </>
                            ) : (
                              <>
                                <Activity className="w-2.5 h-2.5 text-rose-500 stroke-[2.5]" />
                                <span className="text-rose-500 font-bold">ANOMALY</span>
                              </>
                            )}
                          </span>
                        </div>
                      </div>
                    </>
                  )}
                </div>
              )}
            </div>
          );
        })}
      </div>

      {/* Floating Canvas UI Controls with clean design */}
      <div className={`absolute right-5 bottom-5 flex flex-col gap-2 p-1.5 rounded-2xl shadow-lg backdrop-blur-md pointer-events-auto border ${
        theme === 'elegant-dark' ? 'bg-slate-900/95 border-violet-950/85 text-slate-200' : 'bg-white/95 border-slate-200/55'
      }`}>
        <button 
          title="Zoom In" 
          onClick={() => handleZoom('in')}
          className={`p-2 rounded-xl transition-colors pointer-events-auto cursor-pointer ${
            theme === 'elegant-dark' ? 'hover:bg-slate-800 text-cyan-400' : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'
          }`}
        >
          <ZoomIn className="w-4.5 h-4.5" />
        </button>
        <button 
          title="Zoom Out" 
          onClick={() => handleZoom('out')}
          className={`p-2 rounded-xl transition-colors pointer-events-auto cursor-pointer ${
            theme === 'elegant-dark' ? 'hover:bg-slate-800 text-cyan-400' : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'
          }`}
        >
          <ZoomOut className="w-4.5 h-4.5" />
        </button>
        <button 
          title="Reset Zoom" 
          onClick={resetView}
          className={`p-2 rounded-xl transition-colors pointer-events-auto cursor-pointer ${
            theme === 'elegant-dark' ? 'hover:bg-slate-800 text-cyan-400' : 'hover:bg-slate-100 text-slate-600 hover:text-slate-900'
          }`}
        >
          <Maximize className="w-4.5 h-4.5" />
        </button>
        <div className={`h-px mx-1 ${theme === 'elegant-dark' ? 'bg-slate-850' : 'bg-slate-100'}`} />
        <button 
          title="Create New Node" 
          onClick={addNewNode}
          className={`p-2 rounded-xl shadow-sm transition-all cursor-pointer flex items-center justify-center ${
            theme === 'elegant-dark' ? 'bg-cyan-500 hover:bg-cyan-400 text-slate-950 font-bold' : 'bg-indigo-600 hover:bg-indigo-500 text-white'
          }`}
        >
          <Plus className="w-4.5 h-4.5" />
        </button>
      </div>

      {/* Grid coordinate system display */}
      <div className={`absolute left-5 bottom-5 flex items-center gap-4 border px-3 py-1.5 rounded-full shadow-lg backdrop-blur-md text-[10px] font-mono ${
        theme === 'elegant-dark' ? 'bg-slate-900/95 border-violet-950/85 text-slate-300' : 'bg-white/95 border-slate-200/55 text-slate-500'
      }`}>
        <div className="flex items-center gap-1.5">
          <span className={`w-1.5 h-1.5 rounded-full animate-ping ${theme === 'elegant-dark' ? 'bg-cyan-450' : 'bg-indigo-500'}`} />
          <span>X: {Math.round(panX)}</span>
          <span>Y: {Math.round(panY)}</span>
          <span>S: {Math.round(zoom * 100)}%</span>
        </div>
        <button 
          onClick={applyAutoLayout}
          className={`font-semibold cursor-pointer underline hover:no-underline ${
            theme === 'elegant-dark' ? 'text-cyan-400' : 'text-indigo-600 hover:text-indigo-500'
          }`}
        >
          Arrange Grid Mesh
        </button>
      </div>

      {/* Floating notice for linking state active */}
      {linkingSourceId && (
        <div className="absolute top-4 left-1/2 -translate-x-1/2 flex items-center gap-2 bg-amber-500 text-slate-900 font-semibold px-4 py-1.5 rounded-full shadow-lg text-xs animate-bounce border border-amber-600">
          <Network className="w-4.5 h-4.5 animate-spin" />
          <span>Click target component to seal connection or click origin node again to cancel</span>
        </div>
      )}
    </div>
  );
}
