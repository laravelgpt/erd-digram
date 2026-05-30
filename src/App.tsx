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
  Box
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
                          <span>Load Preset Template</span>
                          <ChevronDown className={`w-3 h-3 text-slate-400 transition-transform ${presetDropdownOpen ? 'rotate-180' : ''}`} />
                        </button>

                        {presetDropdownOpen && (
                          <>
                            {/* Overlay backdrop to catch click outside and close dropdown */}
                            <div 
                              className="fixed inset-0 z-40 bg-transparent cursor-default" 
                              onClick={() => setPresetDropdownOpen(false)} 
                            />
                            <div className="absolute right-0 mt-2 w-72 bg-[#0c0e16] border border-slate-800 rounded-xl shadow-2xl p-1.5 z-50 animate-fadeIn max-h-[360px] overflow-y-auto content-scrollbar text-left font-sans">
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
          <div className="w-full h-full relative overflow-hidden flex flex-col bg-[#05070a] animate-fadeIn">
            {/* Top floating overlay details */}
            <div className="absolute top-4 left-4 right-4 z-20 pointer-events-none flex justify-between items-center">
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

              <div className="bg-slate-900/80 backdrop-blur-md border border-slate-800 p-2 px-3 rounded-lg text-[9px] text-slate-400 font-mono uppercase flex items-center gap-3 pointer-events-auto">
                <span>Drag nodes to lay out • Connect using Network links</span>
                <div className="w-px h-3.5 bg-slate-800" />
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
