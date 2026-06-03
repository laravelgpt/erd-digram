/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

export type NodeType = 'file' | 'directory' | 'table' | 'service' | 'interface';

export interface TableColumn {
  name: string;
  type: string;
  isPrimaryKey?: boolean;
  isForeignKey?: boolean;
  references?: string; // "table.column"
}

export interface NodeData {
  id: string;
  label: string;
  type: NodeType;
  x: number;
  y: number;
  width?: number;
  height?: number;
  code?: string; // Associated source code / schema definition
  status: 'ok' | 'warning' | 'error';
  // Node specific extra details
  columns?: TableColumn[]; // For Database Tables (ERD)
  techStack?: string; // Express, Redux, Postgres, etc.
  description?: string;
  fileCount?: number; // For directory structures
  functions?: string[]; // API endpoints or functions
  customColor?: string; // Custom style color override
}

export interface EdgeData {
  id: string;
  source: string;
  target: string;
  label?: string;
  type: 'import' | 'fk' | 'call' | 'inheritance';
  animated?: boolean;
}

export interface DiagnosticAlert {
  id: string;
  nodeId: string;
  nodeLabel: string;
  title: string;
  severity: 'critical' | 'warning';
  description: string;
  diagnosticReason: string;
  suggestion: string;
  proposedCode: string;
  currentCode: string;
  status: 'active' | 'generating_pr' | 'pr_created' | 'resolved';
  prUrl?: string;
}

export interface ChatMessage {
  id: string;
  role: 'user' | 'assistant';
  text: string;
  timestamp: string;
  isGenerating?: boolean;
  // Trigger system structural changes
  diagramActions?: {
    addNodes?: Partial<NodeData>[];
    addEdges?: Partial<EdgeData>[];
    deleteNodes?: string[];
    updateStatus?: { nodeId: string; status: 'ok' | 'warning' | 'error' }[];
  };
}

export type ThemeType = 'frosted-glass' | 'high-density' | 'artistic-flair' | 'geometric-balance' | 'elegant-dark';

export interface ProjectPreset {
  id: string;
  name: string;
  description: string;
  nodes: NodeData[];
  edges: EdgeData[];
}
