/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect, useRef } from 'react';
import { 
  Network, 
  Layers, 
  GitBranch, 
  Database,
  Bot,
  FileCode,
  Trash2,
  Sparkles,
  RefreshCw,
  Plus,
  Globe,
  UploadCloud,
  Share2,
  Github,
  Award,
  ChevronDown,
  Play,
  RotateCcw,
  Check,
  AlertTriangle,
  Flame,
  Info,
  ChevronLeft,
  ChevronRight,
  Maximize2,
  Minimize2,
  Columns,
  Eye,
  Code,
  FileText,
  Copy,
  Download,
  BookOpen,
  Moon,
  Sun,
  Palette,
  LayoutGrid,
  Box,
  Settings,
  Server
} from 'lucide-react';
import { NodeData, EdgeData, DiagnosticAlert, ThemeType } from './types';
import { PRESETS } from './presets';
import { parseMermaidCode, compileDiagramToCode } from './utils/parser';
import DiagramCanvas from './components/DiagramCanvas';
import AIChatbot from './components/AIChatbot';
import Drawboard from './components/Drawboard';
import { exportToPDF } from './utils/pdfExport';

const THEME_METADATA: Record<ThemeType, { name: string; desc: string; icon: any; iconColor: string }> = {
  'elegant-dark': {
    name: 'Elegant Dark',
    desc: 'Deep cosmic space theme with neon highlights',
    icon: Moon,
    iconColor: 'text-indigo-400'
  },
  'frosted-glass': {
    name: 'Frosted Glass',
    desc: 'Light transparent slate with soft blur backdrop effects',
    icon: Sun,
    iconColor: 'text-sky-400'
  },
  'high-density': {
    name: 'High Density',
    desc: 'Contrast monochrome workspace optimized for rapid data views',
    icon: LayoutGrid,
    iconColor: 'text-stone-500'
  },
  'artistic-flair': {
    name: 'Artistic Flair',
    desc: 'Warm buttery amber tones with playful hand-drawn card contours',
    icon: Palette,
    iconColor: 'text-amber-500'
  },
  'geometric-balance': {
    name: 'Geometric Balance',
    desc: 'Symmetrical blueprints styled with rigid architectural boundaries',
    icon: Box,
    iconColor: 'text-slate-400'
  }
};

const PRESET_METADATA = [
  { id: 'flowchart', label: 'Flowchart Workflow', desc: 'Step-by-step logic map with decision nodes', icon: GitBranch, accent: 'text-rose-500' },
  { id: 'er_diagram', label: 'Entity Relations (ERD)', desc: 'Database table schema with primary & foreign keys', icon: Database, accent: 'text-indigo-400' },
  { id: 'class_diagram', label: 'Layered Class Flow', desc: 'Object model interfaces and inheritance relationships', icon: Code, accent: 'text-emerald-400' },
  { id: 'three_tier', label: 'Core Multi-Tier App', desc: 'Standard client-server-database system architecture', icon: Layers, accent: 'text-amber-500' },
  { id: 'empty', label: 'Clear Blank Canvas 🗑️', desc: 'Erase all and start writing Mermaid diagram code from scratch', icon: Trash2, accent: 'text-slate-500' }
];

const generateMarkdownContent = (code: string, nodeList: NodeData[], edgeList: EdgeData[]) => {
  let md = `# System Architecture Blueprint\n\n`;
  md += `This document is the dynamic architectural specification of your system. It is generated automatically from the visual modeling canvas and your Mermaid source code.\n\n`;
  
  md += `## 📊 Diagram Metrics\n\n`;
  md += `- **Total Elements / Nodes**: ${nodeList.length}\n`;
  md += `- **Total Connections / Links**: ${edgeList.length}\n\n`;
  
  md += `## 🗺️ Mermaid Flowchart Source\n\n`;
  md += `\`\`\`mermaid\n${code}\n\`\`\`\n\n`;
  
  if (nodeList.length > 0) {
    md += `## 🧩 Micro-architectural Elements & Specifications\n\n`;
    nodeList.forEach((node) => {
      md += `### ✦ ${node.label} [ID: \`${node.id}\`]\n\n`;
      md += `- **Type**: \`${node.type.toUpperCase()}\`\n`;
      if (node.techStack) {
        md += `- **Tech Platform / Framework**: \`${node.techStack}\`\n`;
      }
      md += `- **Status health**: \`${node.status.toUpperCase()}\`\n`;
      if (node.description) {
        md += `- **Description**: ${node.description}\n`;
      }
      md += `\n`;

      if (node.columns && node.columns.length > 0) {
        md += `#### 🗃️ Database Table Columns / Schema\n\n`;
        md += `| Column | Data Type | Key Attribute | References |\n`;
        md += `| :--- | :--- | :--- | :--- |\n`;
        node.columns.forEach((col) => {
          const pkStr = col.isPrimaryKey ? '🔑 Primary' : col.isForeignKey ? '🔗 Foreign' : '-';
          const refStr = col.references ? `\`${col.references}\`` : '-';
          md += `| **${col.name}** | \`${col.type}\` | ${pkStr} | ${refStr} |\n`;
        });
        md += `\n`;
      }

      if (node.functions && node.functions.length > 0) {
        md += `#### ⚡ Interface Contracts & Functions\n\n`;
        node.functions.forEach((fn) => {
          md += `- \`${fn}\`\n`;
        });
        md += `\n`;
      }

      // Find connections related to this node
      const activeIncoming = edgeList.filter(e => e.target === node.id);
      const activeOutgoing = edgeList.filter(e => e.source === node.id);

      if (activeIncoming.length > 0) {
        md += `#### 📥 Incoming Integrations\n\n`;
        activeIncoming.forEach(e => {
          const srcNode = nodeList.find(n => n.id === e.source)?.label || e.source;
          const labelPart = e.label ? ` via \`${e.label}\`` : '';
          md += `- Integrated from **${srcNode}**${labelPart}\n`;
        });
        md += `\n`;
      }

      if (activeOutgoing.length > 0) {
        md += `#### 📤 Outgoing Connections\n\n`;
        activeOutgoing.forEach(e => {
          const tgtNode = nodeList.find(n => n.id === e.target)?.label || e.target;
          const labelPart = e.label ? ` via \`${e.label}\`` : '';
          md += `- Links to **${tgtNode}**${labelPart}\n`;
        });
        md += `\n`;
      }
      md += `---\n\n`;
    });
  }
  
  return md;
};

interface ThemeStyles {
  pageBg: string;
  sidebarBg: string;
  headerBg: string;
  headerBorder: string;
  tabActive: string;
  tabInactive: string;
  cardBg: string;
  cardText: string;
  headingText: string;
  buttonPrimary: string;
  inputBg: string;
  inputBorder: string;
  sidebarHeaderBg: string;
  tagStyle: string;
}

const THEME_STYLES: Record<ThemeType, ThemeStyles> = {
  'frosted-glass': {
    pageBg: 'bg-gradient-to-tr from-sky-50 via-indigo-50/25 to-sky-100/30 text-indigo-950',
    sidebarBg: 'bg-white/40 border-slate-200/50 backdrop-blur-md',
    headerBg: 'bg-white/45 border-slate-200/55 backdrop-blur-md',
    headerBorder: 'border-slate-200/50',
    tabActive: 'bg-white/70 text-indigo-950 border border-white shadow-xs',
    tabInactive: 'text-slate-500 hover:text-slate-800 hover:bg-white/20',
    cardBg: 'bg-white/50 border border-slate-200/50 shadow-xs backdrop-blur-xs',
    cardText: 'text-slate-700',
    headingText: 'text-indigo-950 font-bold',
    buttonPrimary: 'bg-indigo-600 hover:bg-indigo-550 text-white shadow-xs',
    inputBg: 'bg-white/60 text-slate-800 placeholder-slate-400',
    inputBorder: 'border-slate-200/80 focus:border-indigo-400 focus:bg-white',
    sidebarHeaderBg: 'bg-white/50 border-b border-slate-200/50',
    tagStyle: 'bg-indigo-50 text-indigo-700 border border-indigo-100',
  },
  'high-density': {
    pageBg: 'bg-stone-100 text-stone-900',
    sidebarBg: 'bg-stone-50 border-stone-200',
    headerBg: 'bg-white border-stone-250',
    headerBorder: 'border-stone-200',
    tabActive: 'bg-white text-stone-900 border border-stone-300 shadow-none font-bold',
    tabInactive: 'text-stone-500 hover:text-stone-800 hover:bg-stone-100',
    cardBg: 'bg-white border border-stone-250 shadow-none',
    cardText: 'text-stone-700',
    headingText: 'text-stone-900 font-mono font-bold',
    buttonPrimary: 'bg-stone-900 hover:bg-stone-800 text-white shadow-none',
    inputBg: 'bg-white text-stone-900 placeholder-stone-400',
    inputBorder: 'border-stone-300 focus:border-stone-900',
    sidebarHeaderBg: 'bg-stone-100/50 border-b border-stone-200',
    tagStyle: 'bg-stone-200/40 text-stone-800 border border-stone-200',
  },
  'artistic-flair': {
    pageBg: 'bg-[#f5f1e6] text-slate-900',
    sidebarBg: 'bg-[#faf6ed] border-slate-900',
    headerBg: 'bg-amber-100 border-slate-900',
    headerBorder: 'border-[#1e293b]',
    tabActive: 'bg-yellow-300 text-slate-900 border-2 border-slate-950 shadow-[2px_2px_0_0_rgba(15,23,42,1)] font-black',
    tabInactive: 'text-slate-650 hover:text-slate-900 hover:bg-amber-100/50',
    cardBg: 'bg-[#faf6eb] border-2 border-slate-900 shadow-[3px_3px_0_0_rgba(15,23,42,1)]',
    cardText: 'text-slate-800',
    headingText: 'text-slate-950 font-black tracking-tight',
    buttonPrimary: 'bg-emerald-400 hover:bg-emerald-350 text-slate-950 font-bold border-2 border-slate-900 shadow-[2px_2px_0_0_rgba(15,23,42,1)]',
    inputBg: 'bg-[#faf6eb] text-slate-900 placeholder-slate-550',
    inputBorder: 'border-2 border-slate-900 focus:bg-white',
    sidebarHeaderBg: 'bg-amber-100/70 border-b-2 border-slate-900',
    tagStyle: 'bg-yellow-100 text-slate-900 border border-slate-900',
  },
  'geometric-balance': {
    pageBg: 'bg-slate-100 text-[#0f172a]',
    sidebarBg: 'bg-white border-slate-950',
    headerBg: 'bg-[#f8fafc] border-slate-955',
    headerBorder: 'border-slate-950',
    tabActive: 'bg-slate-900 text-white font-mono uppercase font-black px-3 py-1',
    tabInactive: 'text-slate-500 hover:text-slate-900 hover:bg-slate-100',
    cardBg: 'bg-white border border-slate-950 shadow-none rounded-none',
    cardText: 'text-slate-955',
    headingText: 'text-slate-950 font-mono font-bold tracking-tight',
    buttonPrimary: 'bg-slate-900 hover:bg-slate-950 text-white rounded-none border border-slate-950',
    inputBg: 'bg-white text-slate-950 placeholder-slate-400 rounded-none',
    inputBorder: 'border-slate-950 focus:bg-slate-50',
    sidebarHeaderBg: 'bg-white border-b border-slate-950',
    tagStyle: 'bg-white text-slate-950 border border-slate-950',
  },
  'elegant-dark': {
    pageBg: 'bg-[#090b11] text-slate-100',
    sidebarBg: 'bg-[#0e111a] border-[#1e293b]',
    headerBg: 'bg-[#06080c] border-[#131b2e]',
    headerBorder: 'border-slate-850/80',
    tabActive: 'bg-indigo-600 border border-indigo-400/30 text-white shadow-xs shadow-indigo-500/10',
    tabInactive: 'text-slate-400 hover:text-slate-200 hover:bg-slate-850/40',
    cardBg: 'bg-[#121624] border border-[#1e293b]',
    cardText: 'text-[#94a3b8]',
    headingText: 'text-slate-100 font-bold',
    buttonPrimary: 'bg-indigo-600 hover:bg-indigo-500 text-white shadow-xs shadow-indigo-600/15',
    inputBg: 'bg-[#0b0d16] text-[#f1f5f9] placeholder-slate-600',
    inputBorder: 'border-[#1e2940] focus:border-indigo-500',
    sidebarHeaderBg: 'bg-[#06080d] border-b border-[#131b2d]',
    tagStyle: 'bg-indigo-950/40 text-indigo-300 border border-indigo-900/30',
  }
};

const DEFAULT_CODE = `graph TD
  `;

export default function App() {
  // Active Theme Selection
  const [activeTheme, setActiveTheme] = useState<ThemeType>('elegant-dark');
  const [themeDropdownOpen, setThemeDropdownOpen] = useState(false);
  const [presetDropdownOpen, setPresetDropdownOpen] = useState(false);

  // Unified mode for full visual customization: 'code' | 'diagram' | 'chat' | 'markdown' | 'drawboard'
  const [viewMode, setViewMode] = useState<'code' | 'diagram' | 'chat' | 'markdown' | 'drawboard'>('code');

  // Markdown Sub tab and copied state triggers
  const [markdownSubTab, setMarkdownSubTab] = useState<'preview' | 'split' | 'raw'>('preview');
  const [copied, setCopied] = useState(false);
  const [isExportingPDF, setIsExportingPDF] = useState(false);

  // Flowchart Mermaid syntax code text
  const [diagramCode, setDiagramCode] = useState<string>(DEFAULT_CODE);
  const [parsingError, setParsingError] = useState<string | null>(null);
  const [isRepairing, setIsRepairing] = useState(false);

  // Performance-optimized line numbering for large diagram scripts up to 50k+ lines
  const lineCount = diagramCode.split('\n').length;
  const lineGutter = React.useMemo(() => {
    let str = "";
    // Batch construct single raw string layout fast
    for (let i = 1; i <= lineCount; i++) {
      str += i + "\n";
    }
    return str;
  }, [lineCount]);

  // Unified tabs code, live, chat simply
  const [sidebarTab, setSidebarTab] = useState<'code' | 'chat' | 'live'>('code');

  // Left sample code dropdown
  const [presetsDropdownOpen, setPresetsDropdownOpen] = useState(true);

  // Diagram coordinates list
  const [nodes, setNodes] = useState<NodeData[]>([]);
  const [edges, setEdges] = useState<EdgeData[]>([]);
  const [selectedNode, setSelectedNode] = useState<NodeData | null>(null);

  // States for database upload and url fetch inside load preset dropdown
  const [dropdownTab, setDropdownTab] = useState<'presets' | 'import'>('presets');
  const [importUrl, setImportUrl] = useState('');
  const [isFetchingUrl, setIsFetchingUrl] = useState(false);
  const [importFeedback, setImportFeedback] = useState<{ success: boolean; msg: string } | null>(null);

  // Collapsible sidebar states for diagram workbench
  const [sidebarExpanded, setSidebarExpanded] = useState(true);
  const [sidebarActiveTab, setSidebarActiveTab] = useState<'presets' | 'tables' | 'props'>('presets');

  // Triggered to update properties or schema columns of a component/node
  const handleUpdateNode = (nodeId: string, updatedFields: Partial<NodeData>) => {
    const updatedNodes = nodes.map(n => {
      if (n.id === nodeId) {
        return { ...n, ...updatedFields };
      }
      return n;
    });
    setNodes(updatedNodes);
    const generatedCode = compileDiagramToCode(updatedNodes, edges);
    setDiagramCode(generatedCode);
    setParsingError(null);
    
    // Seamlessly update references in state
    if (selectedNode && selectedNode.id === nodeId) {
      setSelectedNode({ ...selectedNode, ...updatedFields });
    }
  };

  // Clone selected node and its properties with a unique ID and small position offset
  const handleCloneNode = (nodeToClone: NodeData) => {
    const baseId = nodeToClone.id.replace(/_copy_\d+/g, '').replace(/_clone_\d+/g, '');
    const newId = `${baseId}_copy_${Math.floor(Math.random() * 1000)}`;
    
    let newLabel = nodeToClone.label;
    if (!newLabel.endsWith('(Copy)')) {
      newLabel = `${newLabel} (Copy)`;
    }
    
    const newX = (nodeToClone.x || 0) + 40;
    const newY = (nodeToClone.y || 0) + 40;
    
    const clonedNode: NodeData = {
      ...nodeToClone,
      id: newId,
      label: newLabel,
      x: newX,
      y: newY,
      columns: nodeToClone.columns ? nodeToClone.columns.map(col => ({ ...col })) : undefined,
    };
    
    const updatedNodes = [...nodes, clonedNode];
    setNodes(updatedNodes);
    
    const generatedCode = compileDiagramToCode(updatedNodes, edges);
    setDiagramCode(generatedCode);
    setParsingError(null);
    
    setSelectedNode(clonedNode);
  };

  // Automatically focus the sidebar properties tab when a table or node is selected in the diagram
  const isFirstSelectionRef = useRef(true);
  useEffect(() => {
    if (selectedNode) {
      if (isFirstSelectionRef.current) {
        // Skip switching tabs on initial automatic code mapping on startup
        isFirstSelectionRef.current = false;
        return;
      }
      setSidebarExpanded(true);
      setSidebarActiveTab('props');
    }
  }, [selectedNode]);

  const handleFileImport = async (file: File) => {
    try {
      setImportFeedback(null);
      const text = await file.text();
      const nameLower = file.name.toLowerCase();
      
      if (nameLower.endsWith('.json')) {
        const parsed = JSON.parse(text);
        if (parsed.nodes && Array.isArray(parsed.nodes)) {
          syncVisualState(parsed.nodes, parsed.edges || []);
          setImportFeedback({ success: true, msg: `Imported JSON Diagram: ${file.name}` });
        } else {
          setImportFeedback({ success: false, msg: 'Invalid JSON: missing nodes block.' });
        }
      } else if (nameLower.endsWith('.sql')) {
        setImportFeedback({ success: true, msg: 'Decoding SQL lines with schema analyzer...' });
        handleSchemaImport(text, 'sql');
      } else if (text.trim().startsWith('{')) {
        try {
          const parsed = JSON.parse(text);
          if (parsed.nodes) {
            syncVisualState(parsed.nodes, parsed.edges || []);
            setImportFeedback({ success: true, msg: 'Imported architectural JSON!' });
            return;
          }
        } catch (e) {}
        handleSchemaImport(text, 'sql');
      } else {
        const isMermaid = text.includes('graph ') || text.includes('flowchart ') || text.includes('subgraph ') || text.includes('sequenceDiagram ');
        if (isMermaid) {
          handleCodeEditorChange(text);
          setImportFeedback({ success: true, msg: `Imported Mermaid File: ${file.name}` });
        } else {
          setImportFeedback({ success: true, msg: 'Decoding schema text via AI mapper...' });
          handleSchemaImport(text, 'sql');
        }
      }
    } catch (err: any) {
      setImportFeedback({ success: false, msg: `Upload failed: ${err.message}` });
    }
  };

  const handleUrlImport = async () => {
    if (!importUrl.trim()) return;
    setIsFetchingUrl(true);
    setImportFeedback(null);
    try {
      const url = importUrl.trim();
      const response = await fetch(`/api/proxy-fetch?url=${encodeURIComponent(url)}`);
      if (!response.ok) {
        throw new Error(`Proxy error code ${response.status}`);
      }
      const data = await response.json();
      const content = data.text || '';
      
      const isSql = url.endsWith('.sql') || content.toLowerCase().includes('create table');
      const isJson = url.endsWith('.json') || content.trim().startsWith('{');
      const isMermaid = content.includes('graph ') || content.includes('flowchart ') || content.includes('subgraph ') || content.includes('sequenceDiagram ');
      
      if (isJson) {
        try {
          const parsed = JSON.parse(content);
          if (parsed.nodes) {
            syncVisualState(parsed.nodes, parsed.edges || []);
            setImportFeedback({ success: true, msg: 'Parsed diagram JSON successfully!' });
            return;
          }
        } catch (e) {}
        handleSchemaImport(content, 'sql');
      } else if (isMermaid) {
        handleCodeEditorChange(content);
        setImportFeedback({ success: true, msg: 'Mermaid code synchronized from URL!' });
      } else {
        handleSchemaImport(content, 'sql');
        setImportFeedback({ success: true, msg: 'Retrieved SQL schema; parsing via AI...' });
      }
    } catch (err: any) {
      console.error(err);
      setImportFeedback({ success: false, msg: `CORS or URL Retrieval failed.` });
    } finally {
      setIsFetchingUrl(false);
    }
  };

  // Diagnostic parameters state
  const [diagnosticAlerts, setDiagnosticAlerts] = useState<DiagnosticAlert[]>([]);
  const [generatedTests, setGeneratedTests] = useState<{ nodeId: string; testCode: string } | null>(null);
  const [generatedOptimizations, setGeneratedOptimizations] = useState<{ nodeId: string; explanation: string; refactoredCode: string } | null>(null);
  const [isGeneratingTests, setIsGeneratingTests] = useState(false);
  const [isGeneratingRefactor, setIsGeneratingRefactor] = useState(false);

  // Compile default script on startup
  useEffect(() => {
    compileCodeToVisualBoard(DEFAULT_CODE);
  }, []);

  const compileCodeToVisualBoard = (code: string) => {
    // Retain coordinates of preexisting nodes so drags are never lost!
    const { nodes: compiled, edges: parsedEdges, error } = parseMermaidCode(code, nodes);
    if (!error) {
      setNodes(compiled);
      setEdges(parsedEdges);
      setParsingError(null);
      // Auto-focus first node
      if (compiled.length > 0 && !selectedNode) {
        setSelectedNode(compiled[0]);
      }
    } else {
      setParsingError(error);
    }
  };

  // Callback whenever editor raw text gets touched
  const handleCodeEditorChange = (newCode: string) => {
    setDiagramCode(newCode);
    const { nodes: compiled, edges: parsedEdges, error } = parseMermaidCode(newCode, nodes);
    if (!error) {
      setNodes(compiled);
      setEdges(parsedEdges);
      setParsingError(null);
    } else {
      setParsingError(error);
    }
  };

  // Direct synchronization of nodes and connections
  const syncVisualState = (updatedNodes: NodeData[], updatedEdges: EdgeData[]) => {
    setNodes(updatedNodes);
    setEdges(updatedEdges);
    const generatedCode = compileDiagramToCode(updatedNodes, updatedEdges);
    setDiagramCode(generatedCode);
    setParsingError(null);
  };

  // Callback when interactive elements are dragged visually
  const handleVisualNodesChange = (updatedNodes: NodeData[]) => {
    syncVisualState(updatedNodes, edges);
  };

  // Callback when connections are sealed visually
  const handleVisualEdgesChange = (updatedEdges: EdgeData[]) => {
    syncVisualState(nodes, updatedEdges);
  };

  // AI-assisted syntax repair using Gemini Flash
  const handleAiRepair = () => {
    if (isRepairing) return;
    setIsRepairing(true);

    fetch('/api/gemini/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        messages: [
          {
            text: `Repair the Mermaid syntax of the following flowchart script. Ensure it format perfectly as valid Mermaid with "graph TD". Use brackets for node labels like "Christmas --> Get_money[Get money]" or define table types with proper columns inside curly braces, avoiding unmatched symbols, quotes or brackets. Return ONLY the repaired code block inside standard markdown quotes:\n\n${diagramCode}`
          }
        ],
        currentDiagram: { nodes, edges }
      })
    })
    .then(res => res.json())
    .then(data => {
      let repairedText = data.text || '';
      
      // Extract code block
      const mdMatch = repairedText.match(/```(?:mermaid)?([\s\S]*?)```/i);
      if (mdMatch && mdMatch[1]) {
        repairedText = mdMatch[1].trim();
      } else {
        // Strip out explanatory wrap lines
        repairedText = repairedText.replace(/`/g, '').trim();
      }

      if (repairedText.toLowerCase().includes('graph') || repairedText.toLowerCase().includes('flowchart') || repairedText.includes('-->')) {
        handleCodeEditorChange(repairedText);
        setParsingError(null);
      } else {
        // Fallback update
        handleCodeEditorChange(repairedText);
      }
    })
    .catch(err => {
      console.error("AI automated diagram repair failed:", err);
    })
    .finally(() => {
      setIsRepairing(false);
    });
  };

  // Apply templates easily
  const loadPresetTemplate = (typeId: string) => {
    if (typeId === 'flowchart') {
      const flowchartCode = `graph TD
  Christmas --> Get_money[Get money]
  Get_money --> Go_shopping[Go shopping]
  Go_shopping --> Let_me_think[Let me think]
  Let_me_think{Let me think}
  Let_me_think -->|One| Laptop
  Let_me_think -->|Two| iPhone
  Let_me_think -->|Three| Car`;
      handleCodeEditorChange(flowchartCode);
    } else if (typeId === 'er_diagram') {
      const erCode = `graph TD
  users[users Table]
  orders[orders Table]
  products[products Table]
  orders -->|user_id -> users.id| users
  orders -->|product_id -> products.id| products`;
      handleCodeEditorChange(erCode);
    } else if (typeId === 'class_diagram') {
      const classCode = `graph TD
  Client[Client web application]
  Controller[API gateway controller]
  DatabaseService[Database access service]
  Client -->|HTTPS request| Controller
  Controller -->|ORM query| DatabaseService`;
      handleCodeEditorChange(classCode);
    } else if (typeId === 'three_tier') {
      const cloudCode = `graph TD
  CloudFlare[Cloudflare reverse proxy]
  Vite_Frontend [Vite React Client]
  Node_Express_Gateway [Express Gateway API]
  Active_Cache_Server [Redis Cache Store]
  Postgres_Primary [Postgres Database Primary]
  
  CloudFlare --> Vite_Frontend
  Vite_Frontend --> Node_Express_Gateway
  Node_Express_Gateway --> Active_Cache_Server
  Node_Express_Gateway --> Postgres_Primary`;
      handleCodeEditorChange(cloudCode);
    } else if (typeId === 'empty') {
      // Clean blank state for user to customize
      handleCodeEditorChange('graph TD\n  Start --> End');
    }
  };

  // AI chat diagram adjustment scripts callback
  const handleApplyDiagramActions = (actions: any) => {
    let updatedNodes = [...nodes];
    let updatedEdges = [...edges];

    if (actions.addNodes) {
      actions.addNodes.forEach((n: any) => {
        const fresh: NodeData = {
          id: n.id || `node_${Date.now()}`,
          label: n.label || 'Node Component',
          type: n.type || 'file',
          x: n.x || (300 + Math.random() * 200),
          y: n.y || (200 + Math.random() * 200),
          techStack: n.techStack || 'Platform',
          description: n.description || 'Generated node component.',
          status: n.status || 'ok',
          columns: n.columns,
          functions: n.functions
        };
        if (!updatedNodes.some(ex => ex.id === fresh.id)) {
          updatedNodes.push(fresh);
        }
      });
    }

    if (actions.deleteNodes) {
      updatedNodes = updatedNodes.filter(n => !actions.deleteNodes.includes(n.id));
      updatedEdges = updatedEdges.filter(e => !actions.deleteNodes.includes(e.source) && !actions.deleteNodes.includes(e.target));
    }

    if (actions.addEdges) {
      actions.addEdges.forEach((e: any) => {
        const freshEdge: EdgeData = {
          id: e.id || `edge_${Date.now()}_${Math.random()}`,
          source: e.source,
          target: e.target,
          label: e.label || undefined,
          type: e.type || 'call'
        };
        if (!updatedEdges.some(ex => ex.source === freshEdge.source && ex.target === freshEdge.target)) {
          updatedEdges.push(freshEdge);
        }
      });
    }

    syncVisualState(updatedNodes, updatedEdges);
  };

  // Schema extractor
  const handleSchemaImport = (rawSchema: string, type: string) => {
    fetch('/api/gemini/parse-schema', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ rawSchema, importType: type })
    })
    .then(res => res.json())
    .then(data => {
      if (data.nodes && data.nodes.length > 0) {
        const importedNodes = data.nodes.map((n: any, i: number) => ({
          ...n,
          x: 200 + i * 250,
          y: 350,
          status: 'ok' as const
        }));

        const filtered = nodes.filter(ex => !importedNodes.some((imp: any) => imp.id === ex.id));
        const combinedNodes = [...filtered, ...importedNodes];
        
        let combinedEdges = [...edges];
        if (data.edges) {
          data.edges.forEach((impEdge: any) => {
            if (!combinedEdges.some(ex => ex.source === impEdge.source && ex.target === impEdge.target)) {
              combinedEdges.push(impEdge);
            }
          });
        }

        syncVisualState(combinedNodes, combinedEdges);
      }
    })
    .catch(err => {
      console.error("Auto schema mapping parsing failed:", err);
    });
  };

  // Diagnostic repair
  const handleResolveAlert = (alertId: string, nodeId: string, resolvedCode: string) => {
    const updated = nodes.map(n => {
      if (n.id === nodeId) {
        return { ...n, status: 'ok' as const, code: resolvedCode };
      }
      return n;
    });
    setNodes(updated);
    setDiagnosticAlerts(prev => prev.filter(al => al.id !== alertId));
    if (selectedNode?.id === nodeId) {
      setSelectedNode({ ...selectedNode, status: 'ok', code: resolvedCode });
    }
  };

  // Generate tests
  const handleUnitTestRequest = (node: NodeData) => {
    if (isGeneratingTests) return;
    setIsGeneratingTests(true);

    fetch('/api/gemini/test', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: node.code || `// Code matching ${node.label}`,
        name: node.label,
        techStack: node.techStack || 'Default'
      })
    })
    .then(res => res.json())
    .then(data => {
      setGeneratedTests({
        nodeId: node.id,
        testCode: data.testCode || `// Parsing output failed.`
      });
      setSidebarTab('code'); // Switch to editor to inspect test code
    })
    .catch(err => {
      console.error("Test builder failed:", err);
    })
    .finally(() => {
      setIsGeneratingTests(false);
    });
  };

  // Suggest optimizations
  const handleRefactorRequest = (node: NodeData) => {
    if (isGeneratingRefactor) return;
    setIsGeneratingRefactor(true);

    fetch('/api/gemini/refactor', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        code: node.code || '',
        name: node.label,
        description: node.description || ''
      })
    })
    .then(res => res.json())
    .then(data => {
      setGeneratedOptimizations({
        nodeId: node.id,
        explanation: data.explanation || 'Anomalies resolved.',
        refactoredCode: data.refactoredCode || '// Cleaner outputs'
      });
      setSidebarTab('code');
    })
    .catch(err => {
      console.error("Refactoring optimization failed:", err);
    })
    .finally(() => {
      setIsGeneratingRefactor(false);
    });
  };

  // PDF report builder trigger
  const handleExportPDF = async () => {
    if (isExportingPDF) return;
    setIsExportingPDF(true);
    try {
      await exportToPDF(nodes, edges, diagramCode, activeTheme);
    } catch (err) {
      console.error("PDF generation failed:", err);
    } finally {
      setIsExportingPDF(false);
    }
  };

  const handleSelectedNodePropChange = (field: keyof NodeData, val: any) => {
    if (!selectedNode) return;
    const updated = nodes.map(n => {
      if (n.id === selectedNode.id) {
        return { ...n, [field]: val };
      }
      return n;
    });
    setNodes(updated);
    setSelectedNode({ ...selectedNode, [field]: val });

    const code = compileDiagramToCode(updated, edges);
    setDiagramCode(code);
    setParsingError(null);
  };

  const activeAnomaliesCount = diagnosticAlerts.length;
  const themeSetting = THEME_STYLES[activeTheme] || THEME_STYLES['elegant-dark'];

  // Memoized Markdown source generation for speed up to 50k lines
  const generatedMarkdown = React.useMemo(() => {
    return generateMarkdownContent(diagramCode, nodes, edges);
  }, [diagramCode, nodes, edges]);

  // Memoized formatted specification preview for instant theme sync
  const renderedFormattedSpec = React.useMemo(() => {
    return (
      <div className={`max-w-4xl mx-auto w-full space-y-6 ${themeSetting.cardText}`}>
        {/* Document Header */}
        <div className={`border-b border-dashed pb-5 ${themeSetting.headerBorder}`}>
          <h1 className={`text-2xl font-black font-sans tracking-tight flex items-center gap-2 ${themeSetting.headingText}`}>
            System Architecture Blueprint
          </h1>
          <p className="text-xs opacity-75 mt-1.5 leading-relaxed font-sans max-w-2xl">
            This interactive blueprint specifies all elements, linkages, and platform requirements dynamically mapped from your modeling canvas.
          </p>
          
          <div className="flex flex-wrap gap-2 mt-4 text-[10px] font-mono">
            <span className={`${themeSetting.tagStyle} font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5`}>
              <Layers className="w-3 h-3 text-rose-500" />
              <span>{nodes.length} Components Defined</span>
            </span>
            <span className={`${themeSetting.tagStyle} font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5`}>
              <GitBranch className="w-3 h-3 text-indigo-500" />
              <span>{edges.length} Integration Links</span>
            </span>
            <span className={`${themeSetting.tagStyle} font-bold px-2.5 py-0.5 rounded-full flex items-center gap-1.5`}>
              <Check className="w-3 h-3 text-emerald-500" />
              <span>Spec Auto-synchronized</span>
            </span>
          </div>
        </div>

        {/* Mermaid Source Frame */}
        <div className="space-y-2">
          <h3 className={`text-xs font-bold uppercase font-mono tracking-wider flex items-center gap-1.5 ${themeSetting.headingText}`}>
            <Code className="w-3.5 h-3.5 text-rose-500" />
            <span>Mermaid Flowchart Syntax</span>
          </h3>
          <div className={`rounded-xl border ${themeSetting.headerBorder} overflow-hidden font-mono text-[10.5px] ${themeSetting.inputBg}`}>
            <div className="px-4 py-2 opacity-55 border-b border-dashed text-[9px] font-bold tracking-wider uppercase">
              diagram.mermaid
            </div>
            <pre className="p-4 overflow-x-auto select-text font-mono leading-relaxed max-h-[220px]">
              {diagramCode}
            </pre>
          </div>
        </div>

        {/* Components Details Specifications */}
        <div className="space-y-4 pt-4">
          <h3 className={`text-xs font-bold uppercase font-mono tracking-wider flex items-center gap-1.5 border-b border-dashed pb-2 ${themeSetting.headerBorder} ${themeSetting.headingText}`}>
            <Layers className="w-3.5 h-3.5 text-rose-500" />
            <span>Micro-Architectural Specifications</span>
          </h3>
          
          {nodes.length === 0 ? (
            <div className={`p-6 border border-dashed rounded-xl text-center opacity-60 text-xs font-mono ${themeSetting.headerBorder}`}>
              No active nodes found on canvas. Use Code or visual board to add elements.
            </div>
          ) : (
            <div className="space-y-6">
              {nodes.map(node => {
                const incoming = edges.filter(e => e.target === node.id);
                const outgoing = edges.filter(e => e.source === node.id);

                return (
                  <div key={node.id} className={`rounded-xl p-5 space-y-4 border ${themeSetting.headerBorder} hover:shadow-md transition-all text-left bg-black/5 dark:bg-white-[0.02] bg-opacity-20`}>
                    <div className="flex justify-between items-start gap-4">
                      <div>
                        <div className="flex flex-wrap items-center gap-2">
                          <h3 className={`text-base font-bold tracking-tight flex items-center gap-1.5 ${themeSetting.headingText}`}>
                            <span className="w-1.5 h-1.5 rounded-full bg-indigo-500 animate-pulse" />
                            <span>{node.label}</span>
                          </h3>
                          <span className={`text-[10px] border px-2 py-0.5 rounded font-mono ${themeSetting.tagStyle}`}>
                            {node.type.toUpperCase()}
                          </span>
                        </div>
                        <p className="text-[11px] opacity-60 font-mono mt-1 select-all">ID: {node.id}</p>
                      </div>
                      
                      {node.techStack && (
                        <span className={`${themeSetting.tagStyle} font-bold text-[10px] px-2.5 py-1 rounded-lg font-mono`}>
                          {node.techStack}
                        </span>
                      )}
                    </div>

                    {node.description && (
                      <div className="text-xs leading-relaxed max-w-3xl opacity-90">
                        {node.description}
                      </div>
                    )}

                    {/* SQL Schema DB Columns */}
                    {node.columns && node.columns.length > 0 && (
                      <div className="space-y-2 mt-2">
                        <h4 className="text-[11px] font-bold uppercase font-mono tracking-wider flex items-center gap-1 opacity-75">
                          <Database className="w-3.5 h-3.5 text-rose-500" />
                          <span>Database Table Schema</span>
                        </h4>
                        <div className={`overflow-x-auto border rounded-lg ${themeSetting.headerBorder}`}>
                          <table className="w-full text-left border-collapse text-xs">
                            <thead>
                              <tr className={`opacity-80 font-mono font-bold text-[10px] border-b uppercase tracking-wider ${themeSetting.headerBorder}`}>
                                <th className="p-2 px-3">Column Name</th>
                                <th className="p-2">Data Type</th>
                                <th className="p-2">Attribute Key</th>
                                <th className="p-2 px-3">References</th>
                              </tr>
                            </thead>
                            <tbody className="divide-y font-mono divide-dashed">
                              {node.columns.map((col, idx) => (
                                <tr key={idx} className="hover:bg-black/5 dark:hover:bg-white/5 transition-colors">
                                  <td className="p-2 px-3 font-semibold">{col.name}</td>
                                  <td className="p-2 text-indigo-500 dark:text-indigo-400">`{col.type}`</td>
                                  <td className="p-2">
                                    {col.isPrimaryKey ? (
                                      <span className="text-[9.5px] bg-yellow-500/10 text-yellow-500 border border-yellow-500/20 px-1.5 py-0.5 rounded font-bold uppercase">🔑 Primary</span>
                                    ) : col.isForeignKey ? (
                                      <span className="text-[9.5px] bg-teal-500/10 text-teal-400 border border-teal-500/20 px-1.5 py-0.5 rounded font-bold uppercase">🔗 Foreign</span>
                                    ) : (
                                      <span className="opacity-45">-</span>
                                    )}
                                  </td>
                                  <td className="p-2 px-3 opacity-60 text-[11px]">
                                    {col.references ? `→ ${col.references}` : '-'}
                                  </td>
                                </tr>
                              ))}
                            </tbody>
                          </table>
                        </div>
                      </div>
                    )}

                    {/* Integrations Summary List */}
                    <div className={`grid grid-cols-1 md:grid-cols-2 gap-3 pt-2 border-t border-dashed ${themeSetting.headerBorder}`}>
                      {/* Incoming links */}
                      <div className="space-y-1.5">
                        <h4 className="text-[10px] font-bold opacity-60 uppercase font-mono tracking-wider">
                          📥 Incoming Links
                        </h4>
                        {incoming.length === 0 ? (
                          <p className="text-[10.5px] opacity-45 font-mono italic">No incoming links</p>
                        ) : (
                          <ul className="space-y-1 text-xs">
                            {incoming.map(e => {
                              const parentLabel = nodes.find(n => n.id === e.source)?.label || e.source;
                              return (
                                <li key={e.id} className="flex items-center gap-1.5">
                                  <ChevronLeft className="w-3 h-3 text-emerald-500 shrink-0" />
                                  <span className="opacity-80">From <strong className="font-semibold">{parentLabel}</strong></span>
                                  {e.label && <span className={`text-[9.5px] border px-1.5 py-0.2 rounded font-mono ${themeSetting.tagStyle}`}>"{e.label}"</span>}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>

                      {/* Outgoing links */}
                      <div className="space-y-1.5">
                        <h4 className="text-[10px] font-bold opacity-60 uppercase font-mono tracking-wider">
                          📤 Outgoing Links
                        </h4>
                        {outgoing.length === 0 ? (
                          <p className="text-[10.5px] opacity-45 font-mono italic">No outgoing links</p>
                        ) : (
                          <ul className="space-y-1 text-xs">
                            {outgoing.map(e => {
                              const targetLabel = nodes.find(n => n.id === e.target)?.label || e.target;
                              return (
                                <li key={e.id} className="flex items-center gap-1.5">
                                  <ChevronRight className="w-3 h-3 text-rose-450 shrink-0" />
                                  <span className="opacity-80">Links to <strong className="font-semibold">{targetLabel}</strong></span>
                                  {e.label && <span className={`text-[9.5px] border px-1.5 py-0.2 rounded font-mono ${themeSetting.tagStyle}`}>"{e.label}"</span>}
                                </li>
                              );
                            })}
                          </ul>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    );
  }, [nodes, edges, diagramCode, themeSetting]);

  return (
    <div className={`h-screen flex flex-col font-sans select-none antialiased overflow-hidden ${themeSetting.pageBg}`}>
      
      {/* Top Header - Designed exactly like the Mermaid Live Editor in the screenshot */}
      <header className={`h-14 shrink-0 border-b px-4 flex justify-between items-center z-45 transition-colors ${themeSetting.headerBg} ${themeSetting.headerBorder}`}>
        <div className="flex items-center gap-2.5">
          <div className="bg-rose-500 p-1.5 rounded-lg text-white shadow-sm flex items-center justify-center">
            <Network className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <div className="flex items-center gap-1.5">
              <h1 className={`text-sm font-black uppercase tracking-wider font-mono ${themeSetting.headingText}`}>
                Mermaid Live Editor
              </h1>
              <span className="text-[9px] bg-indigo-500/10 text-indigo-400 font-bold px-1.5 py-0.5 rounded border border-indigo-500/20">
                AI Powered
              </span>
            </div>
            <p className="text-[9px] text-slate-400 font-bold font-mono tracking-wider uppercase">Workspace Engine</p>
          </div>
        </div>

        {/* Workspace View Mode Selector (Tabs in top) */}
        <div className="flex items-center gap-1.5 bg-slate-950/45 border border-slate-800 p-1 rounded-xl">
          <button
            onClick={() => setViewMode('code')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold tracking-tight transition-all flex items-center gap-2 cursor-pointer ${
              viewMode === 'code' ? 'bg-rose-500 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/35'
            }`}
            title="Code Editor View"
          >
            <Code className="w-3.5 h-3.5" />
            <span>Code</span>
          </button>
          
          <button
            onClick={() => setViewMode('diagram')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold tracking-tight transition-all flex items-center gap-2 cursor-pointer ${
              viewMode === 'diagram' ? 'bg-indigo-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/35'
            }`}
            title="Diagram Board View"
          >
            <Eye className="w-3.5 h-3.5" />
            <span>Diagram</span>
          </button>

          <button
            onClick={() => setViewMode('chat')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold tracking-tight transition-all flex items-center gap-2 cursor-pointer ${
              viewMode === 'chat' ? 'bg-emerald-600 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/35'
            }`}
            title="AI Architecture Copilot Chat"
          >
            <Bot className="w-3.5 h-3.5" />
            <span>Chat</span>
          </button>

          <button
            onClick={() => setViewMode('markdown')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold tracking-tight transition-all flex items-center gap-2 cursor-pointer ${
              viewMode === 'markdown' ? 'bg-[#4338ca] text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/35'
            }`}
            title="Markdown Specification Preview"
          >
            <BookOpen className="w-3.5 h-3.5 text-rose-500" />
            <span>Markdown</span>
          </button>

          <button
            onClick={() => setViewMode('drawboard')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-mono font-bold tracking-tight transition-all flex items-center gap-2 cursor-pointer ${
              viewMode === 'drawboard' ? 'bg-indigo-650 text-white shadow-md' : 'text-slate-400 hover:text-slate-200 hover:bg-slate-800/35'
            }`}
            title="Visual Sketching Drawboard Whiteboard"
          >
            <Palette className="w-3.5 h-3.5 text-yellow-405" />
            <span>Drawboard</span>
          </button>
        </div>

        {/* Beautiful Custom Theme Dropdown Selector */}
        <div className="relative inline-block text-left z-50 animate-fadeIn" id="theme-dropdown-container">
          <button
            onClick={() => setThemeDropdownOpen(!themeDropdownOpen)}
            className="flex items-center gap-2 bg-slate-950/60 hover:bg-[#121624]/80 border border-slate-800 text-slate-200 text-xs font-mono font-bold px-3 py-1.5 rounded-xl transition-all cursor-pointer shadow-sm select-none"
            title="Choose workspace visual theme"
          >
            {(() => {
              const currentThemeInfo = THEME_METADATA[activeTheme] || THEME_METADATA['elegant-dark'];
              const ThemeIcon = currentThemeInfo.icon;
              return (
                <>
                  <ThemeIcon className={`w-3.5 h-3.5 ${currentThemeInfo.iconColor}`} />
                  <span className="hidden sm:inline">{currentThemeInfo.name}</span>
                  <ChevronDown className={`w-3.5 h-3.5 text-slate-500 transition-transform ${themeDropdownOpen ? 'rotate-180' : ''}`} />
                </>
              );
            })()}
          </button>

          {themeDropdownOpen && (
            <>
              {/* Overlay backdrop to catch click outside and close dropdown */}
              <div 
                className="fixed inset-0 z-40 bg-transparent cursor-default" 
                onClick={() => setThemeDropdownOpen(false)} 
              />
              <div className="absolute right-0 mt-2 w-80 bg-[#0c0e16] border border-slate-800 rounded-2xl shadow-2xl z-50 p-2 animate-fadeIn max-h-[400px] overflow-y-auto content-scrollbar text-left">
                <div className="px-3 py-2 border-b border-slate-900 mb-1.5 flex justify-between items-center shrink-0">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-indigo-400 font-mono">Workspace Themes</span>
                  <span className="text-[9px] bg-slate-950 border border-slate-805 text-slate-500 px-1.5 py-0.5 rounded font-mono font-bold">5 Options</span>
                </div>
                <div className="space-y-1">
                  {(Object.keys(THEME_METADATA) as ThemeType[]).map((thId) => {
                    const themeObj = THEME_METADATA[thId];
                    const isSelected = activeTheme === thId;
                    const ThemeIconVal = themeObj.icon;

                    return (
                      <button
                        key={thId}
                        onClick={() => {
                          setActiveTheme(thId);
                          setThemeDropdownOpen(false);
                        }}
                        className={`w-full text-left p-2.5 rounded-xl transition-all flex items-start gap-3 border cursor-pointer ${
                          isSelected 
                            ? 'bg-indigo-950/45 border-indigo-500/25 text-white' 
                            : 'bg-transparent border-transparent text-slate-450 hover:bg-slate-900/40 hover:text-slate-200'
                        }`}
                      >
                        <div className={`p-1.5 rounded-lg shrink-0 mt-0.5 ${isSelected ? 'bg-indigo-500/15' : 'bg-slate-900'}`}>
                          <ThemeIconVal className={`w-4 h-4 ${themeObj.iconColor}`} />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-center">
                            <span className="text-xs font-bold leading-none">{themeObj.name}</span>
                            {isSelected && (
                              <span className="text-[9px] font-mono bg-emerald-500/10 text-emerald-405 border border-emerald-500/20 px-1.5 py-0.2 rounded font-bold uppercase tracking-wider">
                                Active
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] text-slate-500 leading-normal mt-1 font-sans font-medium">
                            {themeObj.desc}
                          </p>
                        </div>
                      </button>
                    );
                  })}
                </div>
              </div>
            </>
          )}
        </div>

        {/* Action triggers */}
        <div className="flex items-center gap-2">
          
          <div className="hidden lg:flex items-center gap-1.5 text-[10px] font-mono">
            <span className={`px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${themeSetting.tagStyle}`}>
              <Layers className="w-3 h-3" />
              <span>{nodes.length} Elements</span>
            </span>
            <span className={`px-2 py-0.5 rounded-full font-bold flex items-center gap-1 ${themeSetting.tagStyle}`}>
              <GitBranch className="w-3 h-3" />
              <span>{edges.length} Links</span>
            </span>
          </div>

          <div className="w-px h-4 bg-slate-700/20 hidden md:block" />

          {/* Screenshot pink button styled like original Mermaid editor "Save diagram" */}
          <button 
            onClick={() => {
              const textOutput = `## System Structure Blueprint\n\n\`\`\`mermaid\n${diagramCode}\n\`\`\``;
              const uri = URL.createObjectURL(new Blob([textOutput], { type: 'text/markdown' }));
              const a = document.createElement('a');
              a.href = uri;
              a.download = `mermaid_blueprint.md`;
              a.click();
            }}
            className="bg-rose-500 hover:bg-rose-400 text-white font-bold p-1.5 px-3 rounded-lg text-[10.5px] font-mono shadow-xs transition-all pointer-events-auto cursor-pointer"
            title="Download Mermaid Blueprint script"
          >
            Save code (.md)
          </button>

          {/* Elite Premium PDF Report Exporter Button */}
          <button 
            onClick={handleExportPDF}
            disabled={isExportingPDF}
            className="bg-indigo-600 hover:bg-indigo-550 disabled:opacity-50 text-white font-bold p-1.5 px-3 rounded-lg text-[10.5px] font-mono shadow-xs transition-all flex items-center gap-1.5 cursor-pointer"
            title="Download beautifully formatted architectural PDF blueprint report"
          >
            {isExportingPDF ? (
              <>
                <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                <span>Exporting PDF...</span>
              </>
            ) : (
              <>
                <FileText className="w-3.5 h-3.5" />
                <span>Export PDF</span>
              </>
            )}
          </button>

          <a
            href="https://github.com"
            target="_blank"
            referrerPolicy="no-referrer"
            className="text-slate-400 hover:text-white transition-colors"
          >
            <Github className="w-4 h-4" />
          </a>
        </div>
      </header>

      {/* Main Panel environment */}
      <main className="flex-1 w-full h-[calc(100vh-56px)] overflow-hidden relative flex flex-col">
        
        {viewMode === 'code' && (
          <div className="w-full h-full overflow-hidden animate-fadeIn">
            
            {/* Full size Code area (100% width and height) */}
            <div className={`w-full h-full flex flex-col min-h-0 overflow-hidden ${themeSetting.sidebarBg}`}>
              <div className="p-4 flex-1 h-full flex flex-col min-h-0 overflow-hidden">
                <div className="relative flex-1 h-full rounded-2xl border border-slate-800 bg-[#0c0e16] overflow-hidden shadow-lg flex flex-col min-h-0">
                  {/* IDE Toolbar */}
                  <div className="bg-slate-950 p-2.5 border-b border-slate-900 flex justify-between items-center text-[10.5px] font-mono shrink-0">
                    <span className="text-slate-400 font-bold flex items-center gap-1.5">
                      <FileCode className="w-3.5 h-3.5 text-rose-500" />
                      <span>diagram.mermaid</span>
                    </span>
                    <div className="flex items-center gap-2">
                      {/* Beautiful Custom Dropdown Selector Option */}
                      <div className="relative inline-block text-left" id="preset-dropdown-container">
                        <button
                          onClick={() => setPresetDropdownOpen(!presetDropdownOpen)}
                          className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 border border-slate-700/60 text-slate-300 font-sans text-[11px] font-bold px-2.5 py-1 rounded cursor-pointer transition-all transition-colors select-none"
                          title="Load preset architecture template"
                        >
                          <Layers className="w-3.5 h-3.5 text-rose-500" />
                          <span>Load / Import Diagrams</span>
                          <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${presetDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {presetDropdownOpen && (
                          <>
                            {/* Overlay backdrop to catch click outside and close dropdown */}
                            <div 
                              className="fixed inset-0 z-40 bg-transparent cursor-default" 
                              onClick={() => {
                                setPresetDropdownOpen(false);
                                setImportFeedback(null);
                              }} 
                            />
                            <div className="absolute right-0 mt-2 w-80 bg-[#0c0e16]/95 border border-slate-800 rounded-xl shadow-2xl p-2.5 z-50 animate-fadeIn max-h-[420px] overflow-y-auto content-scrollbar text-left font-sans backdrop-blur-md">
                              {/* Tabs Header */}
                              <div className="flex border-b border-slate-800/80 mb-2.5 p-0.5 bg-slate-950/60 rounded-lg">
                                <button
                                  onClick={() => { setDropdownTab('presets'); setImportFeedback(null); }}
                                  className={`flex-1 text-center py-1 rounded-md text-[10.5px] font-bold cursor-pointer transition-all ${
                                    dropdownTab === 'presets'
                                      ? 'bg-rose-550 bg-rose-600 text-white shadow shadow-rose-500/10'
                                      : 'text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  Presets
                                </button>
                                <button
                                  onClick={() => { setDropdownTab('import'); setImportFeedback(null); }}
                                  className={`flex-1 text-center py-1 rounded-md text-[10.5px] font-bold cursor-pointer transition-all ${
                                    dropdownTab === 'import'
                                      ? 'bg-rose-550 bg-rose-600 text-white shadow shadow-rose-500/10'
                                      : 'text-slate-400 hover:text-slate-200'
                                  }`}
                                >
                                  Import DB / URL
                                </button>
                              </div>

                              {dropdownTab === 'presets' ? (
                                <div className="space-y-1">
                                  {PRESET_METADATA.map((p) => {
                                    const PresetIcon = p.icon;
                                    return (
                                      <button
                                        key={p.id}
                                        onClick={() => {
                                          loadPresetTemplate(p.id);
                                          setPresetDropdownOpen(false);
                                        }}
                                        className="w-full text-left p-2 rounded-lg hover:bg-slate-900 transition-colors flex items-start gap-2.5 transition-all text-slate-350 hover:text-white cursor-pointer"
                                      >
                                        <div className="p-1 rounded-md bg-slate-950 border border-slate-800/80 mt-0.5 shrink-0">
                                          <PresetIcon className={`w-3.5 h-3.5 ${p.accent}`} />
                                        </div>
                                        <div className="flex-grow min-w-0">
                                          <div className="text-[11px] font-bold leading-normal truncate">{p.label}</div>
                                          <div className="text-[10px] text-slate-500 leading-normal mt-0.5 font-medium line-clamp-2">
                                            {p.desc}
                                          </div>
                                        </div>
                                      </button>
                                    );
                                  })}
                                </div>
                              ) : (
                                <div className="space-y-3 p-1 font-sans text-xs [color-scheme:dark]">
                                  {/* Section 1: Local File upload */}
                                  <div>
                                    <span className="text-[10px] font-bold text-slate-450 font-mono block uppercase mb-1">Local database DDL or graph file</span>
                                    <label className="border border-dashed border-slate-800 hover:border-violet-500/50 bg-slate-950/80 hover:bg-slate-950 rounded-xl p-3 flex flex-col items-center justify-center cursor-pointer transition-all text-center gap-1.5 group select-none">
                                      <input 
                                        type="file" 
                                        className="hidden" 
                                        accept=".sql,.json,.mermaid,.mmd,.txt"
                                        onChange={(e) => {
                                          const file = e.target.files?.[0];
                                          if (file) handleFileImport(file);
                                        }}
                                      />
                                      <UploadCloud className="w-6 h-6 text-rose-500 group-hover:scale-110 transition-transform" />
                                      <div>
                                        <div className="text-[10.5px] font-bold text-slate-205 text-slate-300">Drag & Drop or click to upload</div>
                                        <div className="text-[9px] text-slate-500 mt-0.5 leading-normal">Supports SQL DDL, JSON diagrams, or Mermaid graph scripts</div>
                                      </div>
                                    </label>
                                  </div>

                                  {/* Divider style line layout */}
                                  <div className="flex items-center gap-2 py-0.5">
                                    <div className="h-px bg-slate-800/85 flex-1" />
                                    <span className="text-[8px] font-mono font-bold text-slate-600 uppercase tracking-widest text-center">or fetch URL code</span>
                                    <div className="h-px bg-slate-800/85 flex-1" />
                                  </div>

                                  {/* Section 2: URL Fetch Upload */}
                                  <div className="space-y-1.5">
                                    <span className="text-[10px] font-bold text-slate-400 font-mono block uppercase">Fetch Schema or Code via Url</span>
                                    <div className="relative">
                                      <input 
                                        type="url"
                                        placeholder="https://raw.githubusercontent.com/..."
                                        className="w-full bg-slate-950 border border-slate-800 rounded-lg p-1.5 pl-6 text-[10px] font-mono text-slate-200 focus:outline-none focus:border-violet-550/60 leading-normal"
                                        value={importUrl}
                                        onChange={(e) => setImportUrl(e.target.value)}
                                      />
                                      <div className="absolute left-1.5 top-2 text-slate-500">
                                        <Globe className="w-3.5 h-3.5" />
                                      </div>
                                    </div>
                                    <button 
                                      onClick={handleUrlImport}
                                      disabled={isFetchingUrl || !importUrl.trim()}
                                      className="w-full bg-rose-600 hover:bg-rose-500 disabled:opacity-40 disabled:cursor-not-allowed hover:shadow-lg hover:shadow-rose-500/10 active:scale-[0.98] text-white font-bold text-[10px] py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all text-center leading-normal"
                                    >
                                      {isFetchingUrl ? (
                                        <>
                                          <div className="w-3 h-3 rounded-full border border-white border-t-transparent animate-spin mr-1" />
                                          <span>Fetching URL Content...</span>
                                        </>
                                      ) : (
                                        <>
                                          <RefreshCw className="w-3 h-3 mr-0.5 text-white animate-spin" style={{ animationDuration: '3s' }} />
                                          <span>Fetch & Map Schema</span>
                                        </>
                                      )}
                                    </button>
                                  </div>

                                  {/* Error/Success Feedbacks */}
                                  {importFeedback && (
                                    <div className={`p-2 rounded-lg text-[10px] font-medium leading-normal flex items-start gap-1.5 border ${
                                      importFeedback.success 
                                        ? 'bg-emerald-950/45 border-emerald-950/60 text-emerald-400' 
                                        : 'bg-rose-950/45 border-rose-950/60 text-rose-450 text-rose-400'
                                    }`}>
                                      <span className={`${importFeedback.success ? 'text-emerald-400' : 'text-rose-400'} mt-0.5 font-bold shrink-0`}>
                                        {importFeedback.success ? '✓' : '⚠'}
                                      </span>
                                      <span>{importFeedback.msg}</span>
                                    </div>
                                  )}
                                </div>
                              )}
                            </div>
                          </>
                        )}
                      </div>
                      <span className="text-indigo-400 bg-indigo-950/40 border border-indigo-900/35 px-1.5 py-0.5 rounded text-[9px] uppercase font-bold tracking-wider">
                        Automatic parser ON
                      </span>
                    </div>
                  </div>

                  {/* Scrollable IDE text editor with live line numbers scaling on large inputs */}
                  <div className="flex-1 flex font-mono text-[11.5px] leading-[1.65] p-3 overflow-y-auto bg-[#0a0c14] min-h-0">
                    {/* Line numbers gutter */}
                    <pre className="select-none text-slate-500 text-right pr-3 border-r border-[#151a2d] font-mono font-medium min-w-[36px] overflow-hidden whitespace-pre text-[11.5px] leading-[1.65] pointer-events-none">
                      {lineGutter}
                    </pre>

                    {/* Text input card area */}
                    <textarea
                      className="flex-grow bg-transparent text-[#e2e8f0] outline-none border-none resize-none px-3 font-mono leading-[1.65] text-[11.5px] focus:ring-0 placeholder-slate-700 select-text h-full min-h-full"
                      style={{ height: `${Math.max(220, diagramCode.split('\n').length * 19.3)}px`, minHeight: '100%' }}
                      value={diagramCode}
                      onChange={(e) => handleCodeEditorChange(e.target.value)}
                      placeholder="Type your graph TD flowchart syntax..."
                      spellCheck={false}
                    />
                  </div>

                  {/* Interactive AI Code Repair warnings */}
                  {parsingError ? (
                    <div className="bg-rose-950/85 p-3.5 border-t border-rose-900/50 flex flex-col xs:flex-row gap-3 justify-between items-start xs:items-center animate-fadeIn shrink-0">
                      <div className="flex gap-2 items-start shrink-1">
                        <AlertTriangle className="w-4.5 h-4.5 text-rose-400 mt-0.5 shrink-0" />
                        <div>
                          <div className="text-[11px] font-bold text-rose-200 uppercase font-mono tracking-wider">
                            Compilation Syntax Error
                          </div>
                          <p className="text-[10px] text-slate-300 mt-0.5 font-medium leading-relaxed font-sans">
                            {parsingError}. Correct symbols to repair.
                          </p>
                        </div>
                      </div>
                      <button
                        onClick={handleAiRepair}
                        disabled={isRepairing}
                        className="bg-rose-500 hover:bg-rose-450 disabled:bg-slate-800 text-white font-mono text-[10px] uppercase font-bold py-1.5 px-3 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shrink-0"
                      >
                        {isRepairing ? (
                          <>
                            <RefreshCw className="w-3 h-3 animate-spin" />
                            <span>Repairing...</span>
                          </>
                        ) : (
                          <>
                            <Sparkles className="w-3 h-3 text-yellow-300 fill-yellow-300" />
                            <span>AI Repair Syntax</span>
                          </>
                        )}
                      </button>
                    </div>
                  ) : (
                    <div className="bg-[#080a11] p-2.5 border-t border-slate-900 flex items-center justify-between text-[10px] font-mono text-slate-405 font-medium shrink-0">
                      <span className="flex items-center gap-1 text-emerald-400">
                        <Check className="w-3.5 h-3.5" />
                        <span>Compiled successfully</span>
                      </span>
                      <span>{diagramCode.split('\n').length} lines</span>
                    </div>
                  )}
                </div>
              </div>
            </div>

          </div>
        )}

        {viewMode === 'diagram' && (
          <div className="w-full h-full relative overflow-hidden flex flex-row bg-[#05070a] animate-fadeIn">
            
            {/* COLLAPSIBLE SIDEBAR */}
            <div 
              style={{ contentVisibility: 'auto' }}
              className={`h-full border-r border-slate-850/60 bg-[#070a14] flex flex-col transition-all duration-300 relative z-30 select-none ${
                sidebarExpanded ? 'w-80' : 'w-14'
              }`}
            >
              {/* Sidebar Header toggle */}
              <div className="flex items-center justify-between p-3.5 border-b border-slate-900 bg-[#0a0d18] shrink-0">
                {sidebarExpanded ? (
                  <div className="flex items-center gap-2">
                    <Layers className="w-4 h-4 text-rose-500 animate-pulse" />
                    <span className="text-xs font-black tracking-wider text-slate-150 uppercase font-sans">
                      Diagram Sidebar
                    </span>
                  </div>
                ) : (
                  <div className="mx-auto">
                    <Layers className="w-4.5 h-4.5 text-rose-500 animate-pulse" />
                  </div>
                )}
                
                {sidebarExpanded && (
                  <button 
                    onClick={() => setSidebarExpanded(false)}
                    className="p-1 rounded bg-slate-900 hover:bg-slate-850 border border-slate-800 text-slate-400 hover:text-white transition-all cursor-pointer"
                    title="Collapse sidebar"
                  >
                    <ChevronLeft className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>

              {/* Collapsed view sidebar strip */}
              {!sidebarExpanded && (
                <div className="flex-1 flex flex-col items-center py-4 gap-6 bg-[#070a14] shrink-0">
                  {/* Expand toggle */}
                  <button 
                    onClick={() => setSidebarExpanded(true)}
                    className="p-1.5 rounded-lg bg-[#0c1020] border border-slate-800 hover:bg-slate-800 hover:text-white transition-all text-slate-450 cursor-pointer"
                    title="Expand sidebar"
                  >
                    <ChevronRight className="w-4 h-4 text-rose-500" />
                  </button>
                  
                  {/* Icons of Sidebar tabs for quick expand and switch */}
                  <div className="flex flex-col gap-4">
                    <button 
                      onClick={() => { setSidebarActiveTab('presets'); setSidebarExpanded(true); }}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${sidebarActiveTab === 'presets' ? 'bg-rose-600 text-white' : 'hover:bg-slate-850 text-slate-450 hover:text-slate-200'}`}
                      title="Templates & Imports Source"
                    >
                      <Plus className="w-4.5 h-4.5" />
                    </button>
                    <button 
                      onClick={() => { setSidebarActiveTab('tables'); setSidebarExpanded(true); }}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${sidebarActiveTab === 'tables' ? 'bg-[#3b82f6] text-white' : 'hover:bg-slate-850 text-slate-450 hover:text-slate-200'}`}
                      title="Database Tables and Components List"
                    >
                      <Database className="w-4.5 h-4.5" />
                    </button>
                    <button 
                      onClick={() => { setSidebarActiveTab('props'); setSidebarExpanded(true); }}
                      className={`p-2 rounded-xl transition-all cursor-pointer ${sidebarActiveTab === 'props' ? 'bg-[#10b981] text-white' : 'hover:bg-slate-850 text-slate-450 hover:text-slate-200'}`}
                      title="Component Properties Inspector"
                    >
                      <Settings className="w-4.5 h-4.5" />
                    </button>
                  </div>
                </div>
              )}

              {/* Expanded Sidebar view */}
              {sidebarExpanded && (
                <div className="flex-1 flex flex-col min-h-0 overflow-hidden bg-[#070a12] text-slate-300">
                  {/* Tab Selector buttons */}
                  <div className="flex border-b border-slate-900 p-1 bg-slate-950/60 rounded-xl m-2.5 shrink-0">
                    <button
                      onClick={() => setSidebarActiveTab('presets')}
                      className={`flex-1 text-center py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                        sidebarActiveTab === 'presets'
                          ? 'bg-rose-600 text-white shadow-md'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Templates File
                    </button>
                    <button
                      onClick={() => setSidebarActiveTab('tables')}
                      className={`flex-1 text-center py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                        sidebarActiveTab === 'tables'
                          ? 'bg-blue-650 bg-indigo-650 text-white shadow-md'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Tables ({nodes.filter(n => n.type === 'table').length})
                    </button>
                    <button
                      onClick={() => setSidebarActiveTab('props')}
                      className={`flex-1 text-center py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all ${
                        sidebarActiveTab === 'props'
                          ? 'bg-emerald-650 text-white shadow-[#10b981]/10 shadow-md'
                          : 'text-slate-400 hover:text-slate-200'
                      }`}
                    >
                      Properties
                    </button>
                  </div>

                  {/* Panel views for selected Tab inside the Sidebar */}
                  <div className="flex-1 overflow-y-auto content-scrollbar p-3.5 space-y-4 text-left min-h-0">
                    {/* Tab 1: Presets & Imports */}
                    {sidebarActiveTab === 'presets' && (
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-450 font-mono block mb-2">Preset Blueprint Templates</span>
                          <div className="space-y-1.5">
                            {PRESET_METADATA.map((p) => {
                              const PresetIcon = p.icon;
                              return (
                                <button
                                  key={p.id}
                                  onClick={() => loadPresetTemplate(p.id)}
                                  className="w-full text-left p-2 rounded-xl bg-[#0c0f1c]/80 hover:bg-[#12162a] border border-slate-900 hover:border-slate-800 transition-all flex items-start gap-2.5 text-slate-300 hover:text-white cursor-pointer"
                                >
                                  <div className="p-1 rounded-lg bg-slate-950 border border-slate-850 mt-0.5 shrink-0">
                                    <PresetIcon className={`w-3.5 h-3.5 ${p.accent}`} />
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="text-[10.5px] font-bold leading-normal truncate">{p.label}</div>
                                    <div className="text-[9.5px] text-slate-500 leading-normal mt-0.5 line-clamp-2">
                                      {p.desc}
                                    </div>
                                  </div>
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        <div className="h-px bg-slate-900" />

                        {/* File upload imports */}
                        <div className="space-y-2">
                          <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-450 font-mono block">JSON / SQL Importer</span>
                          <label className="border border-dashed border-slate-800 hover:border-violet-500/50 bg-[#0c0f1c]/50 hover:bg-[#12162a] rounded-xl p-4 flex flex-col items-center justify-center cursor-pointer transition-all text-center gap-1.5 group select-none">
                            <input 
                              type="file" 
                              className="hidden" 
                              accept=".sql,.json,.mermaid,.mmd,.txt"
                              onChange={(e) => {
                                const file = e.target.files?.[0];
                                if (file) handleFileImport(file);
                              }}
                            />
                            <UploadCloud className="w-6 h-6 text-rose-500 group-hover:scale-110 transition-transform" />
                            <div>
                              <div className="text-[10.5px] font-bold text-slate-300">Drag/Drop or Click to Upload</div>
                              <div className="text-[9px] text-slate-500 mt-0.5 leading-normal max-w-[190px] mx-auto">Supports SQL layout schemas, JSON architectures, or Mermaid scripts</div>
                            </div>
                          </label>
                        </div>

                        <div className="h-px bg-slate-900" />

                        {/* Fetch URLs */}
                        <div className="space-y-2">
                          <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-450 font-mono block">Fetch Schema via URL</span>
                          <div className="relative">
                            <input 
                              type="url"
                              placeholder="https://raw.githubusercontent.com/..."
                              className="w-full bg-[#0a0d18] border border-slate-850 rounded-lg p-1.5 pl-6 text-[10px] font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50 leading-normal"
                              value={importUrl}
                              onChange={(e) => setImportUrl(e.target.value)}
                            />
                            <div className="absolute left-2 top-2 text-slate-500">
                              <Globe className="w-3 h-3" />
                            </div>
                          </div>
                          
                          <button 
                            onClick={handleUrlImport}
                            disabled={isFetchingUrl || !importUrl.trim()}
                            className="w-full bg-indigo-600 hover:bg-indigo-550 disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-[10px] py-1.5 rounded-lg flex items-center justify-center gap-1 cursor-pointer transition-all uppercase tracking-wider font-mono"
                          >
                            {isFetchingUrl ? (
                              <span>Fetching URL content...</span>
                            ) : (
                              <span>Fetch Schema Script</span>
                            )}
                          </button>
                        </div>

                        {importFeedback && (
                          <div className={`p-2.5 rounded-lg text-[10px] font-medium leading-relaxed flex items-start gap-1.5 border ${
                            importFeedback.success 
                              ? 'bg-emerald-950/20 border-emerald-900/40 text-emerald-400' 
                              : 'bg-rose-950/20 border-rose-900/45 text-rose-400'
                          }`}>
                            <span className="font-bold">{importFeedback.success ? '✓' : '⚠'}</span>
                            <span>{importFeedback.msg}</span>
                          </div>
                        )}
                      </div>
                    )}

                    {/* Tab 2: Tables List / Inventory */}
                    {sidebarActiveTab === 'tables' && (
                      <div className="space-y-4">
                        <div>
                          <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-450 font-mono block mb-2">ERD SQL Table List ({nodes.filter(n => n.type === 'table').length})</span>
                          <div className="space-y-1.5">
                            {nodes.filter(n => n.type === 'table').length === 0 ? (
                              <div className="p-4 rounded-xl border border-dashed border-slate-900 text-slate-600 text-center text-[10px]">
                                No database tables in the current blueprint.
                              </div>
                            ) : (
                              nodes.filter(n => n.type === 'table').map((n) => (
                                <button
                                  key={n.id}
                                  onClick={() => {
                                    setSelectedNode(n);
                                    setSidebarActiveTab('props');
                                  }}
                                  className={`w-full text-left p-2 ml-0 rounded-lg border transition-all text-xs font-mono flex items-center justify-between cursor-pointer ${
                                    selectedNode?.id === n.id
                                      ? 'bg-indigo-950/30 border-blue-600/40 text-indigo-400 font-bold'
                                      : 'bg-slate-950/30 border-slate-900 text-slate-300 hover:bg-[#12162a] hover:border-slate-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5 truncate">
                                    <Database className="w-3 h-3 text-emerald-400 shrink-0" />
                                    <span className="truncate">{n.label}</span>
                                  </div>
                                  <span className="text-[8.5px] font-mono px-1 rounded bg-slate-900 text-slate-500 shrink-0">
                                    {n.columns?.length || 0} cols
                                  </span>
                                </button>
                              ))
                            )}
                          </div>
                        </div>

                        <div>
                          <span className="text-[9.5px] font-bold uppercase tracking-wider text-slate-450 font-mono block mb-2 font-sans">Other System Components ({nodes.filter(n => n.type !== 'table').length})</span>
                          <div className="space-y-1.5">
                            {nodes.filter(n => n.type !== 'table').length === 0 ? (
                              <div className="p-4 rounded-xl border border-dashed border-slate-900 text-slate-600 text-center text-[10px]">
                                No other visual components available.
                              </div>
                            ) : (
                              nodes.filter(n => n.type !== 'table').map((n) => (
                                <button
                                  key={n.id}
                                  onClick={() => {
                                    setSelectedNode(n);
                                    setSidebarActiveTab('props');
                                  }}
                                  className={`w-full text-left p-2 rounded-lg border transition-all text-xs flex items-center justify-between cursor-pointer font-mono ${
                                    selectedNode?.id === n.id
                                      ? 'bg-indigo-950/30 border-indigo-500/45 text-indigo-400 font-bold'
                                      : 'bg-slate-950/30 border-slate-900 text-slate-300 hover:bg-[#12162a] hover:border-slate-800'
                                  }`}
                                >
                                  <div className="flex items-center gap-1.5 truncate">
                                    {n.type === 'service' ? (
                                      <Server className="w-3 h-3 text-indigo-400 shrink-0" />
                                    ) : (
                                      <FileCode className="w-3 h-3 text-amber-500 shrink-0" />
                                    )}
                                    <span className="truncate">{n.label}</span>
                                  </div>
                                  <span className="text-[8px] uppercase px-1 rounded bg-slate-900 text-slate-500 shrink-0">
                                    {n.type}
                                  </span>
                                </button>
                              ))
                            )}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* Tab 3: Detailed properties inspector */}
                    {sidebarActiveTab === 'props' && (
                      <div className="space-y-4">
                        {!selectedNode ? (
                          <div className="py-12 px-2.5 rounded-xl border border-dashed border-slate-900 text-slate-500 text-center text-[10.5px] flex flex-col items-center justify-center gap-2">
                            <Settings className="w-8 h-8 text-slate-700 animate-spin" style={{ animationDuration: '8s' }} />
                            <span>Select a schema component or click a table in the diagram to inspect its structure</span>
                          </div>
                        ) : (
                          <div className="space-y-3.5 text-xs">
                            <div className="flex justify-between items-center bg-[#0c0f1c] p-2 rounded-lg border border-slate-905">
                              <div className="flex items-center gap-1.5 font-bold">
                                <Database className="w-3.5 h-3.5 text-emerald-450 text-emerald-400" />
                                <span className="font-extrabold tracking-tight text-white uppercase text-[9px] font-mono">Inspector</span>
                              </div>
                              <div className="flex items-center gap-1.5 shrink-0">
                                <button
                                  onClick={() => handleCloneNode(selectedNode)}
                                  className="text-indigo-400 hover:text-white bg-indigo-950/20 hover:bg-slate-900 px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold cursor-pointer transition-all border border-indigo-900/30"
                                  title="Duplicate diagram node with all properties"
                                >
                                  Clone
                                </button>
                                <button 
                                  onClick={() => {
                                    if (confirm(`Remove component "${selectedNode.label}"?`)) {
                                      setNodes(nodes.filter(nd => nd.id !== selectedNode.id));
                                      setEdges(edges.filter(ed => ed.source !== selectedNode.id && ed.target !== selectedNode.id));
                                      setSelectedNode(null);
                                    }
                                  }}
                                  className="text-rose-500 hover:text-rose-450 hover:bg-slate-900 px-1.5 py-0.5 rounded text-[9.5px] font-mono font-bold cursor-pointer transition-colors border border-rose-950/30"
                                >
                                  Delete
                                </button>
                              </div>
                            </div>

                            {/* Property Fields */}
                            <div className="space-y-3">
                              {/* Label */}
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase font-bold tracking-wider text-slate-500 font-mono block">Component Name</label>
                                <input 
                                  value={selectedNode.label}
                                  onChange={(e) => handleUpdateNode(selectedNode.id, { label: e.target.value })}
                                  placeholder="e.g. users Table"
                                  className="w-full bg-slate-950 border border-slate-900 rounded-lg p-1.5 text-xs font-mono text-slate-200 focus:outline-none focus:border-indigo-500/50"
                                />
                              </div>

                              {/* Type */}
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase font-bold tracking-wider text-slate-500 font-mono block">Architectural Category</label>
                                <select 
                                  value={selectedNode.type}
                                  onChange={(e) => handleUpdateNode(selectedNode.id, { type: e.target.value as any })}
                                  className="w-full bg-[#0a0d18] border border-slate-900 rounded-lg p-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50"
                                >
                                  <option value="table">DB Schema Table</option>
                                  <option value="service">Microservice / Backend Agent</option>
                                  <option value="file">File / Client Component</option>
                                  <option value="interface">Public Gateway API</option>
                                </select>
                              </div>

                              {/* Tech Stack */}
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase font-bold tracking-wider text-slate-500 font-mono block">Platform / Stack</label>
                                <input 
                                  value={selectedNode.techStack || ''}
                                  onChange={(e) => handleUpdateNode(selectedNode.id, { techStack: e.target.value })}
                                  placeholder="e.g. Postgres / Docker"
                                  className="w-full bg-slate-950 border border-slate-900 rounded-lg p-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50"
                                />
                              </div>

                              {/* Alert Status */}
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase font-bold tracking-wider text-slate-500 font-mono block">SLA Operational Health</label>
                                <select 
                                  value={selectedNode.status || 'ok'}
                                  onChange={(e) => handleUpdateNode(selectedNode.id, { status: e.target.value as any })}
                                  className="w-full bg-[#0a0d18] border border-slate-900 rounded-lg p-1.5 text-xs text-slate-300 focus:outline-none focus:border-indigo-500/50"
                                >
                                  <option value="ok">🟢 Active (Normal Online)</option>
                                  <option value="warning">🟡 Degraded Mode (Lagging SLA)</option>
                                  <option value="error">🔴 critical (Anomalous Error)</option>
                                </select>
                              </div>

                              {/* Description */}
                              <div className="space-y-1">
                                <label className="text-[9px] uppercase font-bold tracking-wider text-slate-500 font-mono block">Description</label>
                                <textarea 
                                  value={selectedNode.description || ''}
                                  onChange={(e) => handleUpdateNode(selectedNode.id, { description: e.target.value })}
                                  placeholder="Describe the role of this node"
                                  className="w-full bg-slate-950 border border-slate-900 rounded-lg p-1.5 text-[11px] text-slate-300 focus:outline-none focus:border-indigo-500/50 h-14 resize-none"
                                />
                              </div>

                              {/* TABLE COLUMN MANAGEMENT */}
                              {selectedNode.type === 'table' && (
                                <div className="space-y-2 pt-2 border-t border-slate-900">
                                  <div className="flex justify-between items-center">
                                    <span className="text-[9px] uppercase font-bold tracking-wider text-slate-500 font-mono">Columns ({selectedNode.columns?.length || 0})</span>
                                    <button
                                      onClick={() => {
                                        const currentCols = selectedNode.columns || [];
                                        const newCol = {
                                          name: `col_${currentCols.length + 1}`,
                                          type: 'varchar',
                                          isPrimaryKey: false,
                                          isForeignKey: false,
                                        };
                                        handleUpdateNode(selectedNode.id, { columns: [...currentCols, newCol] });
                                      }}
                                      className="text-indigo-405 hover:text-white text-[9.5px] font-bold cursor-pointer hover:underline"
                                    >
                                      + Add Field
                                    </button>
                                  </div>

                                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                                    {(!selectedNode.columns || selectedNode.columns.length === 0) ? (
                                      <div className="p-3 text-center border border-dashed border-slate-900 text-slate-550 text-[10px] rounded-lg">
                                        No columns defined.
                                      </div>
                                    ) : (
                                      selectedNode.columns.map((col, cIdx) => (
                                        <div key={cIdx} className="bg-slate-950 border border-slate-900 p-2 rounded-lg space-y-1 relative">
                                          <button
                                            onClick={() => {
                                              const newCols = (selectedNode.columns || []).filter((_, i) => i !== cIdx);
                                              handleUpdateNode(selectedNode.id, { columns: newCols });
                                            }}
                                            className="absolute right-1.5 top-1 text-[10px] text-slate-500 hover:text-rose-500 cursor-pointer"
                                            title="Delete Column"
                                          >
                                            ✕
                                          </button>

                                          <div className="grid grid-cols-2 gap-1 px-1 pr-3">
                                            <input 
                                              value={col.name}
                                              onChange={(e) => {
                                                const updatedCols = [...(selectedNode.columns || [])];
                                                updatedCols[cIdx] = { ...col, name: e.target.value.trim() };
                                                handleUpdateNode(selectedNode.id, { columns: updatedCols });
                                              }}
                                              placeholder="Name"
                                              className="bg-transparent border border-transparent hover:border-slate-800 text-[10px] font-mono p-0.5 rounded font-bold text-slate-200 focus:bg-[#0a0d18] focus:border-indigo-500/50 focus:outline-none"
                                            />
                                            <input 
                                              value={col.type}
                                              onChange={(e) => {
                                                const updatedCols = [...(selectedNode.columns || [])];
                                                updatedCols[cIdx] = { ...col, type: e.target.value.trim() };
                                                handleUpdateNode(selectedNode.id, { columns: updatedCols });
                                              }}
                                              placeholder="Type"
                                              className="bg-transparent border border-transparent hover:border-slate-800 text-[10px] font-mono p-0.5 rounded text-slate-400 focus:bg-[#0a0d18] focus:border-indigo-500/50 focus:outline-none"
                                            />
                                          </div>

                                          <div className="flex items-center gap-3 text-[9px] text-slate-400 px-1 font-mono scale-95 origin-left">
                                            <label className="flex items-center gap-1 cursor-pointer">
                                              <input 
                                                type="checkbox"
                                                checked={col.isPrimaryKey || false}
                                                onChange={(e) => {
                                                  const updatedCols = [...(selectedNode.columns || [])];
                                                  updatedCols[cIdx] = { ...col, isPrimaryKey: e.target.checked };
                                                  handleUpdateNode(selectedNode.id, { columns: updatedCols });
                                                }}
                                              />
                                              <span>PK</span>
                                            </label>

                                            <label className="flex items-center gap-1 cursor-pointer">
                                              <input 
                                                type="checkbox"
                                                checked={col.isForeignKey || false}
                                                onChange={(e) => {
                                                  const updatedCols = [...(selectedNode.columns || [])];
                                                  const isFk = e.target.checked;
                                                  updatedCols[cIdx] = { 
                                                    ...col, 
                                                    isForeignKey: isFk,
                                                    references: isFk ? (col.references || 'users.id') : undefined
                                                  };
                                                  handleUpdateNode(selectedNode.id, { columns: updatedCols });
                                                }}
                                              />
                                              <span>FK</span>
                                            </label>

                                            {col.isForeignKey && (
                                              <input 
                                                value={col.references || ''}
                                                onChange={(e) => {
                                                  const updatedCols = [...(selectedNode.columns || [])];
                                                  updatedCols[cIdx] = { ...col, references: e.target.value.trim() };
                                                  handleUpdateNode(selectedNode.id, { columns: updatedCols });
                                                }}
                                                placeholder="users.id"
                                                className="bg-slate-950 border border-slate-900 text-[8.5px] font-mono p-0.5 rounded text-indigo-400 max-w-[80px]"
                                              />
                                            )}
                                          </div>
                                        </div>
                                      ))
                                    )}
                                  </div>
                                </div>
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* MAIN DIAGRAM CANVAS COMPONENT AREA */}
            <div className="flex-1 h-full relative overflow-hidden flex flex-col min-w-0">
              {/* Top floating overlay details */}
              <div className="absolute top-4 left-4 right-4 z-20 pointer-events-none flex justify-between gap-4 items-center">
                <div className="bg-slate-900/90 backdrop-blur-md border border-slate-800 p-3 px-4 rounded-xl shadow-lg pointer-events-auto">
                  <div className="flex items-center gap-2">
                    <h2 className="text-xs font-black text-rose-500 font-mono tracking-tight uppercase">
                      Diagram Board Output
                    </h2>
                    <div className="flex items-center gap-1 bg-emerald-500/10 border border-emerald-400/20 px-1.5 py-0.5 rounded">
                      <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-pulse" />
                      <span className="text-[8px] text-emerald-400 font-mono font-bold tracking-wider uppercase">Online</span>
                    </div>
                  </div>
                  <p className="text-[9.5px] text-slate-400 mt-0.5 leading-relaxed font-mono">
                    Real-time synchronized flowchart / ERD rendering engine.
                  </p>
                </div>

                <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-2 px-3 rounded-lg text-[9px] text-slate-405 text-slate-450 uppercase flex items-center gap-3 pointer-events-auto">
                  <span>Drag nodes • Network links</span>
                  <div className="w-px h-3.5 bg-slate-805 bg-slate-800" />
                  <button
                    onClick={() => setViewMode('code')}
                    className="text-[9.5px] font-bold text-indigo-400 hover:text-white flex items-center gap-1 cursor-pointer bg-slate-950/50 hover:bg-slate-950 px-2.5 py-1 rounded transition-colors uppercase border border-slate-800/65"
                  >
                    <Code className="w-3.5 h-3.5 text-rose-500" />
                    <span>Go to Code Editor</span>
                  </button>
                </div>
              </div>

              {/* Interactive diagram canvas */}
              <div className="flex-grow w-full h-full relative z-10">
                <DiagramCanvas 
                  nodes={nodes}
                  edges={edges}
                  onNodesChange={handleVisualNodesChange}
                  onEdgesChange={handleVisualEdgesChange}
                  selectedNode={selectedNode}
                  onSelectNode={setSelectedNode}
                  theme={activeTheme}
                  onDrawboardNavigate={(nodeId) => {
                    const targetNode = nodes.find(n => n.id === nodeId);
                    if (targetNode) {
                      setSelectedNode(targetNode);
                    }
                    setViewMode('drawboard');
                  }}
                />
              </div>
            </div>

          </div>
        )}

        {viewMode === 'chat' && (
          <div className="w-full h-full flex flex-col p-4 overflow-hidden animate-fadeIn bg-[#070911] justify-center items-center">
            <div className="w-full max-w-5xl h-full flex flex-col border border-slate-800/60 rounded-2xl overflow-hidden bg-slate-950/40 shadow-2xl">
              <div className="p-3 bg-slate-950/80 border-b border-slate-900 flex justify-between items-center text-xs font-mono shrink-0">
                <span className="text-slate-400 font-bold flex items-center gap-2">
                  <Bot className="w-4 h-4 text-emerald-400" />
                  <span>Interactive Architecture Copilot Chat</span>
                </span>
                <span className="text-emerald-400 text-[9px] font-black uppercase tracking-wider bg-emerald-950/20 border border-emerald-900/30 px-1.5 py-0.5 rounded">
                  System Contextual Sync Active
                </span>
              </div>
              <div className="flex-1 overflow-hidden min-h-0">
                <AIChatbot 
                  currentDiagram={{ nodes, edges }}
                  onApplyDiagramActions={handleApplyDiagramActions}
                  selectedNode={selectedNode}
                  onRefactorRequest={handleRefactorRequest}
                  onUnitTestRequest={handleUnitTestRequest}
                  onSchemaImport={handleSchemaImport}
                  theme={activeTheme}
                />
              </div>
            </div>
          </div>
        )}

        {viewMode === 'markdown' && (
          <div className="w-full h-full flex flex-col p-4 overflow-hidden animate-fadeIn bg-[#070911]">
            <div className="w-full max-w-6xl mx-auto h-full flex flex-col border border-slate-800/60 rounded-2xl overflow-hidden bg-slate-950/40 shadow-2xl">
              
              {/* Document Sub-Header & Mode Selectors */}
              <div className="p-3 bg-slate-950/85 border-b border-slate-900 flex flex-wrap gap-3 justify-between items-center text-xs font-mono shrink-0">
                <div className="flex items-center gap-2">
                  <FileText className="w-4 h-4 text-rose-500 animate-pulse" />
                  <span className="text-slate-350 font-bold">Architecture Specification Creator</span>
                  <span className="text-[9px] bg-rose-500/10 text-rose-400 border border-rose-500/20 px-1.5 py-0.5 rounded font-black tracking-wider uppercase">
                    Markdown Format
                  </span>
                </div>

                <div className="flex items-center gap-2 flex-wrap">
                  {/* Mode Selector pills */}
                  <div className="bg-slate-900 p-0.5 border border-slate-800/80 rounded-lg flex">
                    <button
                      onClick={() => setMarkdownSubTab('preview')}
                      className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        markdownSubTab === 'preview' 
                          ? 'bg-[#151a2e] text-indigo-400 border border-[#1b223d]/50 shadow-xs' 
                          : 'text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      Formatted Doc
                    </button>
                    <button
                      onClick={() => setMarkdownSubTab('split')}
                      className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        markdownSubTab === 'split' 
                          ? 'bg-[#151a2e] text-indigo-400 border border-[#1b223d]/50 shadow-xs' 
                          : 'text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      Split View
                    </button>
                    <button
                      onClick={() => setMarkdownSubTab('raw')}
                      className={`px-3 py-1 rounded text-[10px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                        markdownSubTab === 'raw' 
                          ? 'bg-[#151a2e] text-indigo-400 border border-[#1b223d]/50 shadow-xs' 
                          : 'text-slate-400 hover:text-slate-300'
                      }`}
                    >
                      Raw Code
                    </button>
                  </div>

                  <div className="w-px h-4 bg-slate-800 hidden xs:block" />

                  {/* Copy Action button */}
                  <button
                    onClick={() => {
                      navigator.clipboard.writeText(generatedMarkdown);
                      setCopied(true);
                      setTimeout(() => setCopied(false), 2000);
                    }}
                    className="flex items-center gap-1.5 bg-slate-900 hover:bg-slate-850 hover:text-white border border-slate-800 px-3 py-1 rounded-lg transition-colors text-[10.5px] font-bold tracking-tight cursor-pointer"
                  >
                    {copied ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-400" />
                        <span className="text-emerald-400">Copied!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="w-3.5 h-3.5 text-slate-400" />
                        <span>Copy Spec</span>
                      </>
                    )}
                  </button>

                  {/* Download Action button */}
                  <button
                    onClick={() => {
                      const uri = URL.createObjectURL(new Blob([generatedMarkdown], { type: 'text/markdown' }));
                      const a = document.createElement('a');
                      a.href = uri;
                      a.download = `system_specification.md`;
                      a.click();
                    }}
                    className="flex items-center gap-1.5 bg-indigo-650 hover:bg-indigo-600 text-white px-3 py-1 rounded-lg transition-colors text-[10.5px] font-bold tracking-tight cursor-pointer border border-indigo-500/20"
                  >
                    <Download className="w-3.5 h-3.5" />
                    <span>Download (.md)</span>
                  </button>

                  {/* Export PDF Report Button */}
                  <button
                    onClick={handleExportPDF}
                    disabled={isExportingPDF}
                    className="flex items-center gap-1.5 bg-rose-600 hover:bg-rose-500 disabled:opacity-50 text-white px-3 py-1 rounded-lg transition-colors text-[10.5px] font-bold tracking-tight cursor-pointer border border-rose-500/20"
                    title="Export the whole design workspace as a premium, structured PDF documentation report"
                  >
                    {isExportingPDF ? (
                      <>
                        <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                        <span>Compiling PDF...</span>
                      </>
                    ) : (
                      <>
                        <FileText className="w-3.5 h-3.5" />
                        <span>Export PDF Report</span>
                      </>
                    )}
                  </button>

                </div>
              </div>

              {/* Main Tab Area Workspace */}
              <div className="flex-1 overflow-hidden bg-[#090b11] text-slate-300 flex flex-col min-h-0">
                
                {markdownSubTab === 'raw' && (
                  <div className="flex-1 flex flex-col min-h-0 h-full p-6 text-left">
                    <p className="text-[11px] text-slate-400 mb-2 font-mono uppercase tracking-wider">
                      Editable Raw Markdown Source Code:
                    </p>
                    <div className="flex-grow min-h-0 rounded-xl border border-slate-850 bg-[#0a0d17] p-4 font-mono text-[11.5px] leading-[1.65] flex flex-col">
                      <textarea
                        className="flex-grow bg-transparent text-slate-350 border-none outline-none resize-none overflow-y-auto focus:ring-0 select-text h-full min-h-full font-mono whitespace-pre"
                        readOnly
                        value={generatedMarkdown}
                      />
                    </div>
                  </div>
                )}

                {markdownSubTab === 'preview' && (
                  <div className="flex-grow overflow-y-auto p-6 text-left select-all bg-[#0a0b12]" style={{ contentVisibility: 'auto' }}>
                    {renderedFormattedSpec}
                  </div>
                )}

                {markdownSubTab === 'split' && (
                  <div className="flex-1 flex divide-x divide-slate-850 h-full min-h-0 overflow-hidden text-left">
                    {/* Left pane: Raw Code */}
                    <div className="w-1/2 flex flex-col p-4 min-h-0">
                      <span className="text-[9px] uppercase font-bold tracking-wider text-slate-500 mb-2 font-mono">SPECIFICATION.md</span>
                      <div className="flex-grow min-h-0 rounded-xl border border-slate-850/80 bg-[#05070c] p-3 flex flex-col font-mono text-[11px]">
                        <textarea
                          className="flex-grow bg-transparent text-slate-400 border-none outline-none resize-none overflow-y-auto focus:ring-0 select-text h-full font-mono whitespace-pre"
                          readOnly
                          value={generatedMarkdown}
                        />
                      </div>
                    </div>
                    {/* Right pane: Beautiful dynamic preview */}
                    <div className="w-1/2 overflow-y-auto p-6 bg-[#0a0b12]" style={{ contentVisibility: 'auto' }}>
                      {renderedFormattedSpec}
                    </div>
                  </div>
                )}

              </div>
            </div>
          </div>
        )}

        {viewMode === 'drawboard' && (
          <div className="w-full h-full overflow-hidden animate-fadeIn">
            <Drawboard 
              nodes={nodes}
              selectedNode={selectedNode}
              onSelectNode={setSelectedNode}
              theme={activeTheme}
            />
          </div>
        )}

      </main>

    </div>
  );
}
