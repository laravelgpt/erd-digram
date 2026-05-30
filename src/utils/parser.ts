/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { NodeData, EdgeData } from '../types';

/**
 * Parses Mermaid-like TD/LR graph syntax into interactive React board elements.
 * Generates coordinate maps based on structural hierarchy/topological rows if not known.
 */
export function parseMermaidCode(
  code: string,
  existingNodes: NodeData[]
): { nodes: NodeData[]; edges: EdgeData[]; error: string | null } {
  const lines = code.split('\n');
  const parsedNodes = new Map<string, NodeData>();
  const parsedEdges: EdgeData[] = [];
  let errorMsg: string | null = null;
  let hasNonIgnoredLines = false;

  try {
    lines.forEach((line, index) => {
      let cleanLine = line.trim();
      
      // Remove trailing semicolon if present
      if (cleanLine.endsWith(';')) {
        cleanLine = cleanLine.substring(0, cleanLine.length - 1).trim();
      }

      // Ignore comments, flowchart flags or erDiagram markers
      if (
        !cleanLine || 
        cleanLine.startsWith('%%') || 
        cleanLine.startsWith('#') ||
        cleanLine.toLowerCase().startsWith('graph ') ||
        cleanLine.toLowerCase().startsWith('flowchart ') ||
        cleanLine.toLowerCase() === 'graph' ||
        cleanLine.toLowerCase() === 'flowchart' ||
        cleanLine.toLowerCase() === 'erdiagram'
      ) {
        return;
      }

      hasNonIgnoredLines = true;

      // 1. Try parsing a standard arrow connection:
      // Pattern A: Source --> Target
      // Pattern B: Source -->|Label| Target
      // Pattern C: Source --> Label --> Target
      // Pattern D: Source -> Target : Label
      
      // Let's first test standard edge patterns: id1 -->|label| id2
      let linkRegex = /([a-zA-Z0-9_\-]+)\s*(?:-->|->)\s*(?:\|([^\|]+)\|)?\s*([a-zA-Z0-9_\-]+)/i;
      let match = cleanLine.match(linkRegex);

      if (!match) {
        // Test edge pattern: id1 --> id2 or id1 -> id2 with potential : label at the end
        linkRegex = /([a-zA-Z0-9_\-]+)\s*(?:-->|->)\s*([a-zA-Z0-9_\-]+)(?:\s*:\s*(.+))?/i;
        match = cleanLine.match(linkRegex);
      }

      if (match) {
        const sourceId = match[1].trim();
        let targetId = '';
        let label = '';

        if (match[3] !== undefined) {
          if (cleanLine.includes(':')) {
            targetId = match[2].trim();
            label = match[3].trim();
          } else {
            label = match[2] ? match[2].trim() : '';
            targetId = match[3].trim();
          }
        } else {
          targetId = match[2].trim();
        }

        // Add nodes if they haven't been declared or parsed in the map yet
        if (!parsedNodes.has(sourceId)) {
          parsedNodes.set(sourceId, createOrFindNode(sourceId, existingNodes));
        }
        if (!parsedNodes.has(targetId)) {
          parsedNodes.set(targetId, createOrFindNode(targetId, existingNodes));
        }

        parsedEdges.push({
          id: `edge_${sourceId}_to_${targetId}_${index}`,
          source: sourceId,
          target: targetId,
          label: label || undefined,
          type: 'call',
        });
        return;
      }

      // 2. Try parsing individual node declarations:
      // Pattern A: id[Label text]
      // Pattern B: id(Label text)
      // Pattern C: id{Label text}  (for diamond decision shapes!)
      // Pattern D: id
      const nodeDefRegex = /^([a-zA-Z0-9_\-]+)(?:\[(.*?)\]|\((.*?)\)|\{(.*?)\})?\s*(?::\s*(.+))?$/;
      const nodeMatch = cleanLine.match(nodeDefRegex);

      if (nodeMatch) {
        const id = nodeMatch[1].trim();
        const labelText = (nodeMatch[2] || nodeMatch[3] || nodeMatch[4] || id).trim();
        const customTech = nodeMatch[5] ? nodeMatch[5].trim() : undefined;
        
        // Mark as decision node if defined with curly braces { Let me think }
        const isDecision = cleanLine.includes('{') && cleanLine.includes('}');
        
        const node = createOrFindNode(id, existingNodes, labelText, customTech);
        if (isDecision) {
          node.type = 'interface'; // Map to interface type which we can style as a decision diamond or distinctive hexagonal layout!
        }
        
        parsedNodes.set(id, node);
      }
    });

    if (parsedNodes.size === 0 && hasNonIgnoredLines && code.trim().length > 0) {
      errorMsg = "Syntax error - Check if connections are declared as: id1 --> id2";
    }
  } catch (err: any) {
    errorMsg = err?.message || "Unknown schema parse issue.";
  }

  // 3. Coordinate arrangement calculations for newly parsed items
  const finalNodes = Array.from(parsedNodes.values());
  applyTopologicalCoordinates(finalNodes, parsedEdges, existingNodes);

  return {
    nodes: finalNodes,
    edges: parsedEdges,
    error: errorMsg,
  };
}

/**
 * Generates Mermaid document code from current React nodes & edges
 */
export function compileDiagramToCode(nodes: NodeData[], edges: EdgeData[]): string {
  let doc = "graph TD\n";
  
  // Node definitions
  nodes.forEach(n => {
    const cleanId = n.id.replace(/[^a-zA-Z0-9_\-]/g, '_');
    if (n.type === 'interface') {
      // Decision diamond shape represented by curly braces: id{Label}
      doc += `  ${cleanId}{${n.label}}\n`;
    } else {
      doc += `  ${cleanId}[${n.label}]\n`;
    }
  });

  doc += "\n";

  // Connections
  edges.forEach(e => {
    const cleanSource = e.source.replace(/[^a-zA-Z0-9_\-]/g, '_');
    const cleanTarget = e.target.replace(/[^a-zA-Z0-9_\-]/g, '_');
    if (e.label) {
      doc += `  ${cleanSource} -->|${e.label}| ${cleanTarget}\n`;
    } else {
      doc += `  ${cleanSource} --> ${cleanTarget}\n`;
    }
  });

  return doc;
}

/**
 * Traverses diagram nodes horizontally and vertically to position them hierarchy-wise
 */
function applyTopologicalCoordinates(
  nodes: NodeData[],
  edges: EdgeData[],
  existingNodes: NodeData[]
) {
  const incoming = new Map<string, string[]>();
  const outgoing = new Map<string, string[]>();

  nodes.forEach(n => {
    incoming.set(n.id, []);
    outgoing.set(n.id, []);
  });

  edges.forEach(e => {
    if (incoming.has(e.target)) incoming.get(e.target)!.push(e.source);
    if (outgoing.has(e.source)) outgoing.get(e.source)!.push(e.target);
  });

  // Level depth calculations
  const levels = new Map<string, number>();
  const visited = new Set<string>();

  const roots = nodes.filter(n => (incoming.get(n.id)?.length || 0) === 0);
  if (roots.length === 0 && nodes.length > 0) {
    roots.push(nodes[0]);
  }

  const queue: { id: string; lvl: number }[] = [];
  roots.forEach(r => queue.push({ id: r.id, lvl: 0 }));

  while (queue.length > 0) {
    const curr = queue.shift()!;
    if (visited.has(curr.id)) continue;
    visited.add(curr.id);

    const prevLevel = levels.get(curr.id) || 0;
    levels.set(curr.id, Math.max(prevLevel, curr.lvl));

    const children = outgoing.get(curr.id) || [];
    children.forEach(ch => {
      queue.push({ id: ch, lvl: curr.lvl + 1 });
    });
  }

  // Ensure isolated nodes get a default level
  nodes.forEach(n => {
    if (!levels.has(n.id)) {
      levels.set(n.id, 0);
    }
  });

  // Group by levels
  const levelGroups = new Map<number, string[]>();
  levels.forEach((lvl, id) => {
    if (!levelGroups.has(lvl)) {
      levelGroups.set(lvl, []);
    }
    levelGroups.get(lvl)!.push(id);
  });

  // Draw coordinate matrix
  levelGroups.forEach((ids, lvl) => {
    const levelCount = ids.length;
    const horizontalSpacing = 220;
    const verticalSpacing = 140;

    ids.forEach((id, index) => {
      const node = nodes.find(n => n.id === id);
      if (node) {
        // Reuse coordinates from existing active nodes to preserve drag offsets!
        const existing = existingNodes.find(en => en.id === id);
        if (existing) {
          node.x = existing.x;
          node.y = existing.y;
        } else {
          // Beautifully center nodes of current depth level
          const startX = 420 - ((levelCount - 1) * horizontalSpacing) / 2;
          node.x = Math.round(startX + index * horizontalSpacing);
          node.y = Math.round(80 + lvl * verticalSpacing);
        }
      }
    });
  });
}

function createOrFindNode(
  id: string,
  existingNodes: NodeData[],
  customLabel?: string,
  customTech?: string
): NodeData {
  const existing = existingNodes.find(en => en.id === id);
  if (existing) {
    return {
      ...existing,
      label: customLabel || existing.label,
      techStack: customTech || existing.techStack || 'Platform',
    };
  }

  // Handle automatic type based on tag flags
  let nodeType: any = 'file';
  if (id.toLowerCase().includes('db') || id.toLowerCase().includes('table') || id.toLowerCase().includes('schema')) {
    nodeType = 'table';
  } else if (id.toLowerCase().includes('srv') || id.toLowerCase().includes('service') || id.toLowerCase().includes('api')) {
    nodeType = 'service';
  }

  return {
    id,
    label: customLabel || id.replace(/_/g, ' '),
    type: nodeType,
    x: 0,
    y: 0,
    status: 'ok',
    techStack: customTech || (nodeType === 'table' ? 'PostgreSQL' : nodeType === 'service' ? 'NodeJS' : 'TypeScript'),
    description: 'Diagram component node.',
    code: `// ${id} implementation logic\nexport function handle() {\n  return "online";\n}`
  };
}
