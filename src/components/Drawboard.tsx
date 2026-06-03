import React, { useState, useRef, useEffect, useMemo } from 'react';
import { 
  MousePointer, 
  Pencil, 
  Square, 
  Circle, 
  MoveRight, 
  Type, 
  Minus, 
  Undo2, 
  Redo2, 
  Trash2, 
  Download, 
  Grid, 
  FileImage, 
  Info,
  ZoomIn,
  ZoomOut,
  Maximize2,
  Lock,
  Unlock,
  Layers,
  Sparkles,
  Link2,
  Palette,
  Cloud,
  Database,
  Server,
  Sliders,
  PlusCircle,
  Eraser,
  Play,
  CheckCircle,
  FileCode,
  Copy,
  Activity,
  Award,
  Radio,
  BookOpen,
  Settings,
  HelpCircle,
  Globe,
  Upload,
  FolderOpen
} from 'lucide-react';
import { NodeData, ThemeType } from '../types';
import { 
  SENIOR_SYSTEM_MODULES_CATEGORIES, 
  NETWORK_PROTOCOLS,
  SystemPresetItem,
  CommunicationProtocol
} from './DrawboardPresets';

interface DrawShape {
  id: string;
  type: 'pencil' | 'rectangle' | 'circle' | 'line' | 'arrow' | 'text' | 'cylinder' | 'cloud' | 'server' | 'boundary';
  points?: { x: number; y: number }[]; // For pencil paths
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  text?: string;
  fill?: boolean;
  dashStyle?: 'solid' | 'dashed' | 'dotted';
  arrowStyle?: 'none' | 'forward' | 'backward' | 'bidirectional';
  isLocked?: boolean;
  isGroupContainer?: boolean;
  childIds?: string[];
  groupId?: string;
}

interface DrawboardProps {
  nodes: NodeData[];
  selectedNode: NodeData | null;
  onSelectNode: (node: NodeData | null) => void;
  theme: ThemeType;
}

// Slate neutral dark theme color options
const WHITEBOARD_COLORS = [
  { name: 'Rose Red', hex: '#f43f5e' },
  { name: 'Indigo Blue', hex: '#6366f1' },
  { name: 'Emerald Green', hex: '#10b981' },
  { name: 'Amber Glow', hex: '#f59e0b' },
  { name: 'Teal Lagoon', hex: '#14b8a6' },
  { name: 'Light Slate', hex: '#f1f5f9' },
  { name: 'Medium Gray', hex: '#94a3b8' },
  { name: 'Charcoal Deep', hex: '#020617' }
];

function renderTextLines(text: string, x: number, centerY: number, fontSize: number = 10, fill: string = "#ffffff", fontWeight = "bold", isCentered = true) {
  const lines = text.split('\n');
  const lineGap = fontSize + 3;
  const startY = centerY - ((lines.length - 1) * lineGap) / 2;
  
  if (lines.length <= 1) {
    return (
      <text
        x={x}
        y={centerY + 3}
        textAnchor={isCentered ? "middle" : "start"}
        fill={fill}
        fontSize={`${fontSize}px`}
        fontWeight={fontWeight}
        fontFamily="monospace"
        className="select-none pointer-events-none drop-shadow-md"
      >
        {text}
      </text>
    );
  }
  
  return (
    <text
      x={x}
      textAnchor={isCentered ? "middle" : "start"}
      fill={fill}
      fontSize={`${fontSize}px`}
      fontWeight={fontWeight}
      fontFamily="monospace"
      className="select-none pointer-events-none drop-shadow-md"
    >
      {lines.map((line, idx) => (
        <tspan key={idx} x={x} dy={idx === 0 ? startY - centerY + 3 : lineGap}>
          {line}
        </tspan>
      ))}
    </text>
  );
}


export default function Drawboard({ nodes, selectedNode, onSelectNode, theme }: DrawboardProps) {
  // Dual layout mode representation: "global" or a specific nodeID context
  const [boardContext, setBoardContext] = useState<string>('global');

  // Multi-canvas persistent database stored inside localStorage
  const [canvases, setCanvases] = useState<Record<string, DrawShape[]>>(() => {
    try {
      const saved = localStorage.getItem('architecture_drawboard_canvases');
      if (saved) return JSON.parse(saved);
    } catch (e) {
      console.error('Failed to load whiteboard boards:', e);
    }
    return { global: [] };
  });

  // Current shapes array dereferenced from active context
  const shapes = useMemo(() => {
    return canvases[boardContext] || [];
  }, [canvases, boardContext]);

  // Set shapes with local storage persistence
  const setShapes = (newShapes: DrawShape[] | ((prev: DrawShape[]) => DrawShape[])) => {
    setCanvases(prev => {
      const updatedShapes = typeof newShapes === 'function' ? newShapes(prev[boardContext] || []) : newShapes;
      const updated = {
        ...prev,
        [boardContext]: updatedShapes
      };
      try {
        localStorage.setItem('architecture_drawboard_canvases', JSON.stringify(updated));
      } catch (e) {
        console.error('Whiteboard storage error:', e);
      }
      return updated;
    });
  };

  // Whiteboard configuration state
  const [activeTool, setActiveTool] = useState<'select' | 'pencil' | 'rectangle' | 'circle' | 'line' | 'arrow' | 'text' | 'cylinder' | 'cloud' | 'server' | 'boundary' | 'eraser' | 'copystyle'>('pencil');
  const [eraserType, setEraserType] = useState<'point' | 'area' | 'all'>('point');
  const [eraserSize, setEraserSize] = useState<number>(30); // Radius / size for area eraser
  const [eraserHoverCoords, setEraserHoverCoords] = useState<{ x: number, y: number } | null>(null);

  // Advanced alignment guides, multi-select, locking, and style-painting states
  const [activeGuides, setActiveGuides] = useState<{ x: number | null; y: number | null }>({ x: null, y: null });
  const [selectedShapeIds, setSelectedShapeIds] = useState<string[]>([]);
  const selectedShapeId = selectedShapeIds[selectedShapeIds.length - 1] || null;
  const setSelectedShapeId = (id: string | null) => {
    setSelectedShapeIds(id ? [id] : []);
  };

  const [isResizing, setIsResizing] = useState<boolean>(false);
  const [resizingShapeId, setResizingShapeId] = useState<string | null>(null);
  const [resizingStart, setResizingStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [originalShapeCoords, setOriginalShapeCoords] = useState<{ x1: number; y1: number; x2: number; y2: number }>({ x1: 0, y1: 0, x2: 0, y2: 0 });
  const [styleSourceBuffer, setStyleSourceBuffer] = useState<{
    color: string;
    width: number;
    fill?: boolean;
    dashStyle?: 'solid' | 'dashed' | 'dotted';
  } | null>(null);

  useEffect(() => {
    if (activeTool !== 'copystyle') {
      setStyleSourceBuffer(null);
    }
  }, [activeTool]);

  const [showExportModal, setShowExportModal] = useState<boolean>(false);
  const [showResetModal, setShowResetModal] = useState<boolean>(false);
  const [statusNotification, setStatusNotification] = useState<string | null>(null);


  const [selectedColor, setSelectedColor] = useState<string>('#6366f1'); // Default elegant indigo
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [isFilled, setIsFilled] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(true);
  
  // Realtime Senior Architecture Interaction & Simulation modes
  const [activeTab, setActiveTab] = useState<'draw' | 'modules' | 'protocols'>('draw');
  const [interactionMode, setInteractionMode] = useState<'design' | 'simulate' | 'audit'>('design');
  const [presetSearch, setPresetSearch] = useState('');
  const [expandedCategory, setExpandedCategory] = useState<string | null>("🌐 API & Edge Gateways (Edge Hub)");
  const [copiedMermaid, setCopiedMermaid] = useState(false);
  const [simPacketSpeed, setSimPacketSpeed] = useState<string>('2s'); // speed control!
  
  // Advanced architecture styling states
  const [dashStyle, setDashStyle] = useState<'solid' | 'dashed' | 'dotted'>('solid');
  const [arrowStyle, setArrowStyle] = useState<'none' | 'forward' | 'backward' | 'bidirectional'>('none');
  const [gridSpacing, setGridSpacing] = useState<number>(20);
  const [snapToGrid, setSnapToGrid] = useState<boolean>(true);

  // Undo and Redo histories stacks
  const [undoStack, setUndoStack] = useState<Record<string, DrawShape[][]>>({});
  const [redoStack, setRedoStack] = useState<Record<string, DrawShape[][]>>({});

  // Navigation viewport coordinates panning and scaling
  const [panOffset, setPanOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState<number>(1.0);
  const [isPanning, setIsPanning] = useState<boolean>(false);
  const [panStart, setPanStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Drawing tracking
  const [isDrawing, setIsDrawing] = useState<boolean>(false);
  const [drawingStart, setDrawingStart] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [currentShape, setCurrentShape] = useState<DrawShape | null>(null);
  
  // Selection tracking
  const [grabbedShapeId, setGrabbedShapeId] = useState<string | null>(null);
  const [dragOffset, setDragOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });

  // Text inputs fields tracking
  const [textInputNode, setTextInputNode] = useState<{ x: number; y: number; id?: string } | null>(null);
  const [textInputValue, setTextInputValue] = useState<string>('');

  const boardRef = useRef<HTMLDivElement>(null);
  const textInputRef = useRef<HTMLInputElement>(null);

  // Auto-sync node selection to context
  useEffect(() => {
    if (selectedNode) {
      setBoardContext(selectedNode.id);
    }
  }, [selectedNode]);

  // Focus input field when text tool triggered
  useEffect(() => {
    if (textInputNode && textInputRef.current) {
      textInputRef.current.focus();
    }
  }, [textInputNode]);

  // Drop raw senior design preset component into center of active view port
  const dropSystemModuleToBoard = (item: SystemPresetItem) => {
    const id = `shape_preset_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    
    // Evaluate viewport dimensions of board context
    const boardWidth = boardRef.current ? boardRef.current.clientWidth : 800;
    const boardHeight = boardRef.current ? boardRef.current.clientHeight : 600;
    
    // Find centers in canvas map coordinates with snap align
    const cx = (boardWidth / 2 - panOffset.x) / zoom;
    const cy = (boardHeight / 2 - panOffset.y) / zoom;
    
    const sizeWidth = item.type === 'boundary' ? 140 : item.type === 'cloud' ? 80 : 70;
    const sizeHeight = item.type === 'boundary' ? 100 : item.type === 'circle' ? 70 : 50;
    
    const x1 = Math.round((cx - sizeWidth) / gridSpacing) * gridSpacing;
    const y1 = Math.round((cy - sizeHeight) / gridSpacing) * gridSpacing;
    const x2 = Math.round((cx + sizeWidth) / gridSpacing) * gridSpacing;
    const y2 = Math.round((cy + sizeHeight) / gridSpacing) * gridSpacing;
    
    const newShape: DrawShape = {
      id,
      type: item.type,
      x1,
      y1,
      x2,
      y2,
      color: item.color,
      width: item.type === 'boundary' ? 2 : 3,
      fill: true,
      text: `${item.label}\n[${item.tech}]`,
      dashStyle: item.type === 'boundary' ? 'dashed' : 'solid'
    };
    
    saveHistoryState(shapes);
    setShapes(prev => [...prev, newShape]);
  };

  // Drop high density connection protocol arrow between nodes or free-floating template
  const dropCommunicationProtocolToBoard = (protocol: CommunicationProtocol) => {
    const id = `shape_flow_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    
    const boardWidth = boardRef.current ? boardRef.current.clientWidth : 800;
    const boardHeight = boardRef.current ? boardRef.current.clientHeight : 600;
    
    const cx = (boardWidth / 2 - panOffset.x) / zoom;
    const cy = (boardHeight / 2 - panOffset.y) / zoom;
    
    // Create an elegant 140px long directional connection flow arrow
    const x1 = Math.round((cx - 80) / gridSpacing) * gridSpacing;
    const y1 = Math.round((cy) / gridSpacing) * gridSpacing;
    const x2 = Math.round((cx + 80) / gridSpacing) * gridSpacing;
    const y2 = Math.round((cy) / gridSpacing) * gridSpacing;
    
    const newShape: DrawShape = {
      id,
      type: 'arrow',
      x1,
      y1,
      x2,
      y2,
      color: protocol.color,
      width: 3,
      fill: false,
      text: protocol.name,
      dashStyle: protocol.dash,
      arrowStyle: protocol.arrow
    };

    // Set configuration tools so any future drawn items inherit this standard automatically
    setSelectedColor(protocol.color);
    setDashStyle(protocol.dash);
    setArrowStyle(protocol.arrow);
    
    saveHistoryState(shapes);
    setShapes(prev => [...prev, newShape]);
  };

  const saveHistoryState = (currentList: DrawShape[]) => {
    setUndoStack(prev => {
      const bUndo = prev[boardContext] || [];
      return {
        ...prev,
        [boardContext]: [...bUndo, currentList]
      };
    });
    setRedoStack(prev => ({ ...prev, [boardContext]: [] })); // Clear redo on action
  };

  const handleUndo = () => {
    const bUndo = undoStack[boardContext] || [];
    if (bUndo.length === 0) return;

    const previous = bUndo[bUndo.length - 1];
    setUndoStack(prev => ({
      ...prev,
      [boardContext]: bUndo.slice(0, -1)
    }));
    
    setRedoStack(prev => {
      const bRedo = prev[boardContext] || [];
      return {
        ...prev,
        [boardContext]: [...bRedo, shapes]
      };
    });

    setShapes(previous);
  };

  const handleRedo = () => {
    const bRedo = redoStack[boardContext] || [];
    if (bRedo.length === 0) return;

    const next = bRedo[bRedo.length - 1];
    setRedoStack(prev => ({
      ...prev,
      [boardContext]: bRedo.slice(0, -1)
    }));

    setUndoStack(prev => {
      const bUndo = prev[boardContext] || [];
      return {
        ...prev,
        [boardContext]: [...bUndo, shapes]
      };
    });

    setShapes(next);
  };

  const handleClearBoard = (mode: 'all' | 'unlocked' | 'viewport' = 'all') => {
    saveHistoryState(shapes);
    if (mode === 'viewport') {
      setPanOffset({ x: 0, y: 0 });
      setZoom(1.0);
    } else if (mode === 'unlocked') {
      setShapes(prev => prev.filter(s => s.isLocked));
    } else {
      setShapes([]);
      setSelectedShapeIds([]);
    }
  };

  const handleZoom = (factor: number) => {
    setZoom(prev => Math.max(0.4, Math.min(2.5, prev * factor)));
  };

  const handleResetViewport = () => {
    setPanOffset({ x: 0, y: 0 });
    setZoom(1.0);
  };

  // Convert browser-screen coordinate space to active canvas-grid-space with snapping support
  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent, shouldSnap = false): { x: number; y: number } => {
    if (!boardRef.current) return { x: 0, y: 0 };
    const rect = boardRef.current.getBoundingClientRect();
    
    let clientX = 0;
    let clientY = 0;

    if ('touches' in e) {
      if (e.touches && e.touches.length > 0) {
        clientX = e.touches[0].clientX;
        clientY = e.touches[0].clientY;
      }
    } else {
      clientX = e.clientX;
      clientY = e.clientY;
    }

    let cx = (clientX - rect.left - panOffset.x) / zoom;
    let cy = (clientY - rect.top - panOffset.y) / zoom;

    if (shouldSnap && snapToGrid) {
      cx = Math.round(cx / gridSpacing) * gridSpacing;
      cy = Math.round(cy / gridSpacing) * gridSpacing;
    }

    return { x: cx, y: cy };
  };

  // Check if a shape is near/within the collision threshold or eraser tool range
  const checkShapeCollision = (shape: DrawShape, coords: { x: number; y: number }, tolerance: number): boolean => {
    if (['rectangle', 'circle', 'cylinder', 'cloud', 'server', 'boundary'].includes(shape.type)) {
      const minX = Math.min(shape.x1, shape.x2);
      const maxX = Math.max(shape.x1, shape.x2);
      const minY = Math.min(shape.y1, shape.y2);
      const maxY = Math.max(shape.y1, shape.y2);
      return coords.x >= (minX - tolerance) && coords.x <= (maxX + tolerance) && 
             coords.y >= (minY - tolerance) && coords.y <= (maxY + tolerance);
    }
    
    if (shape.type === 'text') {
      const widthEstimate = (shape.text?.length || 5) * 8;
      return coords.x >= (shape.x1 - tolerance) && coords.x <= (shape.x1 + widthEstimate + tolerance) && 
             coords.y >= (shape.y1 - 15 - tolerance) && coords.y <= (shape.y1 + 5 + tolerance);
    }
    
    if (shape.type === 'pencil' && shape.points) {
      return shape.points.some((pt, idx) => {
        if (idx === 0) {
          return Math.hypot(coords.x - pt.x, coords.y - pt.y) < tolerance;
        }
        const prevPt = shape.points![idx - 1];
        const A = coords.x - prevPt.x;
        const B = coords.y - prevPt.y;
        const C = pt.x - prevPt.x;
        const D = pt.y - prevPt.y;
        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;
        if (lenSq !== 0) param = dot / lenSq;
        let xx, yy;
        if (param < 0) {
          xx = prevPt.x;
          yy = prevPt.y;
        } else if (param > 1) {
          xx = pt.x;
          yy = pt.y;
        } else {
          xx = prevPt.x + param * C;
          yy = prevPt.y + param * D;
        }
        return Math.hypot(coords.x - xx, coords.y - yy) < tolerance;
      });
    }

    const A = coords.x - shape.x1;
    const B = coords.y - shape.y1;
    const C = shape.x2 - shape.x1;
    const D = shape.y2 - shape.y1;
    const dot = A * C + B * D;
    const lenSq = C * C + D * D;
    let param = -1;
    if (lenSq !== 0) param = dot / lenSq;
    let xx, yy;
    if (param < 0) {
      xx = shape.x1;
      yy = shape.y1;
    } else if (param > 1) {
      xx = shape.x2;
      yy = shape.y2;
    } else {
      xx = shape.x1 + param * C;
      yy = shape.y1 + param * D;
    }
    const distToSegment = Math.hypot(coords.x - xx, coords.y - yy);
    return distToSegment < tolerance;
  };

  // Pressing pointer down triggered
  const handlePointerDown = (e: React.MouseEvent<SVGSVGElement>) => {
    // Only capture primary clicking
    if (e.button !== 0) return;

    const coords = getCanvasCoords(e, true);

    // Context close for text creation
    if (textInputNode) {
      finalizeTextInput();
      return;
    }

    // Spacebar or scroll click or manual trackpad handles navigation Panning
    if (e.shiftKey && activeTool !== 'select' || activeTool === 'select' && e.target === e.currentTarget) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
      setSelectedShapeIds([]); // Click canvas clears active selection
      return;
    }

    if (activeTool === 'copystyle') {
      const clickedShape = [...shapes].reverse().find(shape => checkShapeCollision(shape, coords, 25));
      if (clickedShape) {
        if (!styleSourceBuffer) {
          // Copy style
          setStyleSourceBuffer({
            color: clickedShape.color,
            width: clickedShape.width,
            fill: clickedShape.fill,
            dashStyle: clickedShape.dashStyle
          });
        } else {
          // Apply style (Paste Style)
          saveHistoryState(shapes);
          setShapes(prev => prev.map(s => {
            if (s.id === clickedShape.id) {
              if (s.isLocked) return s; // skip locked
              return {
                ...s,
                color: styleSourceBuffer.color,
                width: styleSourceBuffer.width,
                fill: styleSourceBuffer.fill,
                dashStyle: styleSourceBuffer.dashStyle
              };
            }
            return s;
          }));
        }
      }
      return;
    }

    if (activeTool === 'select') {
      // Find what shape was selected, iterating backwards to find the topmost one
      const clickedShape = [...shapes].reverse().find(shape => {
        if (['rectangle', 'circle', 'cylinder', 'cloud', 'server', 'boundary'].includes(shape.type)) {
          const minX = Math.min(shape.x1, shape.x2);
          const maxX = Math.max(shape.x1, shape.x2);
          const minY = Math.min(shape.y1, shape.y2);
          const maxY = Math.max(shape.y1, shape.y2);
          const thresh = 10;
          return coords.x >= (minX - thresh) && coords.x <= (maxX + thresh) && coords.y >= (minY - thresh) && coords.y <= (maxY + thresh);
        }
        if (shape.type === 'text') {
          const widthEstimate = (shape.text?.length || 5) * 8;
          return coords.x >= shape.x1 && coords.x <= shape.x1 + widthEstimate && coords.y >= shape.y1 - 15 && coords.y <= shape.y1 + 5;
        }
        
        // Match line/arrow bounds with segment heuristic
        const A = coords.x - shape.x1;
        const B = coords.y - shape.y1;
        const C = shape.x2 - shape.x1;
        const D = shape.y2 - shape.y1;
        const dot = A * C + B * D;
        const lenSq = C * C + D * D;
        let param = -1;
        if (lenSq !== 0) param = dot / lenSq;
        let xx, yy;
        if (param < 0) {
          xx = shape.x1;
          yy = shape.y1;
        } else if (param > 1) {
          xx = shape.x2;
          yy = shape.y2;
        } else {
          xx = shape.x1 + param * C;
          yy = shape.y1 + param * D;
        }
        const distToSegment = Math.hypot(coords.x - xx, coords.y - yy);
        return distToSegment < 16;
      });

      if (clickedShape) {
        setGrabbedShapeId(clickedShape.id);
        
        if (clickedShape.groupId) {
          const siblingIds = shapes.filter(s => s.groupId === clickedShape.groupId || s.id === clickedShape.groupId).map(s => s.id);
          if (e.shiftKey) {
            setSelectedShapeIds(prev => {
              const inside = prev.includes(clickedShape.id);
              if (inside) {
                return prev.filter(id => !siblingIds.includes(id));
              } else {
                return [...new Set([...prev, ...siblingIds])];
              }
            });
          } else {
            setSelectedShapeIds(siblingIds);
          }
        } else if (clickedShape.isGroupContainer && clickedShape.childIds) {
          const groupIds = [clickedShape.id, ...clickedShape.childIds];
          if (e.shiftKey) {
            setSelectedShapeIds(prev => {
              const inside = prev.includes(clickedShape.id);
              if (inside) {
                return prev.filter(id => !groupIds.includes(id));
              } else {
                return [...new Set([...prev, ...groupIds])];
              }
            });
          } else {
            setSelectedShapeIds(groupIds);
          }
        } else {
          if (e.shiftKey) {
            setSelectedShapeIds(prev =>
              prev.includes(clickedShape.id)
                ? prev.filter(id => id !== clickedShape.id)
                : [...prev, clickedShape.id]
            );
          } else {
            setSelectedShapeIds(prev => prev.includes(clickedShape.id) ? prev : [clickedShape.id]);
          }
        }

        setDragOffset({
          x: coords.x - clickedShape.x1,
          y: coords.y - clickedShape.y1
        });
      } else {
        setSelectedShapeIds([]);
      }
      return;
    }

    if (activeTool === 'eraser') {
      if (eraserType === 'area') {
        const collidingShapes = shapes.filter(s => checkShapeCollision(s, coords, eraserSize));
        if (collidingShapes.length > 0) {
          saveHistoryState(shapes);
          setShapes(prev => prev.filter(s => !collidingShapes.some(cs => cs.id === s.id)));
        }
      } else if (eraserType === 'all') {
        if (shapes.length > 0) {
          saveHistoryState(shapes);
          setShapes([]);
        }
      } else {
        // point mode
        const clickedShape = [...shapes].reverse().find(shape => checkShapeCollision(shape, coords, 25));
        if (clickedShape) {
          saveHistoryState(shapes);
          setShapes(prev => prev.filter(s => s.id !== clickedShape.id));
        }
      }
      return;
    }

    if (activeTool === 'text') {
      setTextInputNode({ x: coords.x, y: coords.y });
      setTextInputValue('');
      return;
    }

    // Create a new shape structure
    setIsDrawing(true);
    setDrawingStart(coords);

    const newId = `shape_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
    const newShape: DrawShape = {
      id: newId,
      type: activeTool,
      points: activeTool === 'pencil' ? [coords] : undefined,
      x1: coords.x,
      y1: coords.y,
      x2: coords.x,
      y2: coords.y,
      color: selectedColor,
      width: strokeWidth,
      fill: isFilled,
      dashStyle: dashStyle,
      arrowStyle: (activeTool === 'arrow') ? 'forward' : arrowStyle
    };

    setCurrentShape(newShape);
  };

  // Pointer movement on board canvas
  const handlePointerMove = (e: React.MouseEvent<SVGSVGElement>) => {
    if (isPanning) {
      setPanOffset({
        x: e.clientX - panStart.x,
        y: e.clientY - panStart.y
      });
      return;
    }

    if (isResizing && resizingShapeId) {
      const s = shapes.find(sh => sh.id === resizingShapeId);
      if (s) {
        const dx = (e.clientX - resizingStart.x) / zoom;
        const dy = (e.clientY - resizingStart.y) / zoom;
        
        let newX2 = originalShapeCoords.x2 + dx;
        let newY2 = originalShapeCoords.y2 + dy;
        
        if (snapToGrid) {
          newX2 = Math.round(newX2 / gridSpacing) * gridSpacing;
          newY2 = Math.round(newY2 / gridSpacing) * gridSpacing;
        }
        
        setShapes(prev => prev.map(sh => {
          if (sh.id === resizingShapeId) {
            return {
              ...sh,
              x2: newX2,
              y2: newY2
            };
          }
          
          if (s.isGroupContainer && s.childIds?.includes(sh.id)) {
            const origW = Math.max(10, originalShapeCoords.x2 - originalShapeCoords.x1);
            const origH = Math.max(10, originalShapeCoords.y2 - originalShapeCoords.y1);
            const newW = Math.max(10, newX2 - s.x1);
            const newH = Math.max(10, newY2 - s.y1);
            
            const scaleX = newW / origW;
            const scaleY = newH / origH;
            
            const rx1 = sh.x1 - originalShapeCoords.x1;
            const ry1 = sh.y1 - originalShapeCoords.y1;
            const rx2 = sh.x2 - originalShapeCoords.x1;
            const ry2 = sh.y2 - originalShapeCoords.y1;
            
            return {
              ...sh,
              x1: s.x1 + rx1 * scaleX,
              y1: s.y1 + ry1 * scaleY,
              x2: s.x1 + rx2 * scaleX,
              y2: s.y1 + ry2 * scaleY
            };
          }
          
          return sh;
        }));
      }
      return;
    }

    const coords = getCanvasCoords(e, true);

    if (activeTool === 'eraser') {
      setEraserHoverCoords(coords);
    } else {
      if (eraserHoverCoords) setEraserHoverCoords(null);
    }

    if (activeTool === 'eraser' && e.buttons === 1) {
      if (eraserType === 'area') {
        const collidingShapes = shapes.filter(s => checkShapeCollision(s, coords, eraserSize));
        if (collidingShapes.length > 0) {
          setShapes(prev => prev.filter(s => !collidingShapes.some(cs => cs.id === s.id)));
        }
      } else if (eraserType === 'all') {
        if (shapes.length > 0) {
          setShapes([]);
        }
      } else {
        // point mode
        const clickedShape = [...shapes].reverse().find(shape => checkShapeCollision(shape, coords, 25));
        if (clickedShape) {
          setShapes(prev => prev.filter(s => s.id !== clickedShape.id));
        }
      }
      return;
    }

    if (activeTool === 'select' && grabbedShapeId) {
      const grabbedShape = shapes.find(s => s.id === grabbedShapeId);
      if (grabbedShape) {
        if (grabbedShape.isLocked) return; // skip if locked
        
        let dx = coords.x - dragOffset.x - grabbedShape.x1;
        let dy = coords.y - dragOffset.y - grabbedShape.y1;

        let snapX: number | null = null;
        let snapY: number | null = null;
        let guideX: number | null = null;
        let guideY: number | null = null;
        
        const threshold = 10;
        const w = grabbedShape.x2 - grabbedShape.x1;
        const h = grabbedShape.y2 - grabbedShape.y1;
        
        const newX1 = coords.x - dragOffset.x;
        const newY1 = coords.y - dragOffset.y;
        const newX2 = newX1 + w;
        const newY2 = newY1 + h;
        const newCenterX = (newX1 + newX2) / 2;
        const newCenterY = (newY1 + newY2) / 2;
        
        for (const other of shapes) {
          if (selectedShapeIds.includes(other.id)) continue;
          
          const otherX1 = other.x1;
          const otherX2 = other.x2;
          const otherCX = (other.x1 + other.x2) / 2;
          
          const otherY1 = other.y1;
          const otherY2 = other.y2;
          const otherCY = (other.y1 + other.y2) / 2;
          
          if (Math.abs(newX1 - otherX1) < threshold) { snapX = otherX1; guideX = otherX1; }
          else if (Math.abs(newX1 - otherX2) < threshold) { snapX = otherX2; guideX = otherX2; }
          else if (Math.abs(newX1 - otherCX) < threshold) { snapX = otherCX; guideX = otherCX; }
          else if (Math.abs(newX2 - otherX1) < threshold) { snapX = otherX1 - w; guideX = otherX1; }
          else if (Math.abs(newX2 - otherX2) < threshold) { snapX = otherX2 - w; guideX = otherX2; }
          else if (Math.abs(newX2 - otherCX) < threshold) { snapX = otherCX - w; guideX = otherCX; }
          else if (Math.abs(newCenterX - otherX1) < threshold) { snapX = otherX1 - w / 2; guideX = otherX1; }
          else if (Math.abs(newCenterX - otherX2) < threshold) { snapX = otherX2 - w / 2; guideX = otherX2; }
          else if (Math.abs(newCenterX - otherCX) < threshold) { snapX = otherCX - w / 2; guideX = otherCX; }
          
          if (Math.abs(newY1 - otherY1) < threshold) { snapY = otherY1; guideY = otherY1; }
          else if (Math.abs(newY1 - otherY2) < threshold) { snapY = otherY2; guideY = otherY2; }
          else if (Math.abs(newY1 - otherCY) < threshold) { snapY = otherCY; guideY = otherCY; }
          else if (Math.abs(newY2 - otherY1) < threshold) { snapY = otherY1 - h; guideY = otherY1; }
          else if (Math.abs(newY2 - otherY2) < threshold) { snapY = otherY2 - h; guideY = otherY2; }
          else if (Math.abs(newY2 - otherCY) < threshold) { snapY = otherCY - h; guideY = otherCY; }
          else if (Math.abs(newCenterY - otherY1) < threshold) { snapY = otherY1 - h / 2; guideY = otherY1; }
          else if (Math.abs(newCenterY - otherY2) < threshold) { snapY = otherY2 - h / 2; guideY = otherY2; }
          else if (Math.abs(newCenterY - otherCY) < threshold) { snapY = otherCY - h / 2; guideY = otherCY; }
        }
        
        if (snapX !== null) dx = snapX - grabbedShape.x1;
        if (snapY !== null) dy = snapY - grabbedShape.y1;
        
        setActiveGuides({ x: guideX, y: guideY });

        if (snapToGrid && snapX === null && snapY === null) {
          const gridDx = Math.round((grabbedShape.x1 + dx) / gridSpacing) * gridSpacing - grabbedShape.x1;
          const gridDy = Math.round((grabbedShape.y1 + dy) / gridSpacing) * gridSpacing - grabbedShape.y1;
          dx = gridDx;
          dy = gridDy;
        }

        if (dx !== 0 || dy !== 0) {
          setShapes(prev => prev.map(s => {
            if (s.isLocked) return s; // skip locked
            if (selectedShapeIds.includes(s.id)) {
              if (s.type === 'pencil' && s.points) {
                return {
                  ...s,
                  x1: s.x1 + dx,
                  y1: s.y1 + dy,
                  points: s.points.map(pt => ({ x: pt.x + dx, y: pt.y + dy }))
                };
              } else {
                return {
                  ...s,
                  x1: s.x1 + dx,
                  y1: s.y1 + dy,
                  x2: s.x2 + dx,
                  y2: s.y2 + dy
                };
              }
            }
            return s;
          }));
        }
      }
      return;
    }

    if (!isDrawing || !currentShape) return;

    if (currentShape.type === 'pencil') {
      setCurrentShape(prev => {
        if (!prev) return null;
        const currentPoints = prev.points || [];
        return {
          ...prev,
          points: [...currentPoints, coords]
        };
      });
    } else {
      setCurrentShape(prev => {
        if (!prev) return null;
        return {
          ...prev,
          x2: coords.x,
          y2: coords.y
        };
      });
    }
  };

  // Double click handling with geometric center auto-focus
  const handleDoubleClick = (e: React.MouseEvent<SVGSVGElement>) => {
    const coords = getCanvasCoords(e, true);
    
    // Find doubleclicked shape to edit its text
    const clickedShape = [...shapes].reverse().find(shape => {
      if (['rectangle', 'circle', 'cylinder', 'cloud', 'server', 'boundary'].includes(shape.type)) {
        const minX = Math.min(shape.x1, shape.x2);
        const maxX = Math.max(shape.x1, shape.x2);
        const minY = Math.min(shape.y1, shape.y2);
        const maxY = Math.max(shape.y1, shape.y2);
        return coords.x >= minX - 10 && coords.x <= maxX + 10 && coords.y >= minY - 10 && coords.y <= maxY + 10;
      }
      if (shape.type === 'text' || shape.type === 'line' || shape.type === 'arrow') {
        const minX = Math.min(shape.x1, shape.x2);
        const maxX = Math.max(shape.x1, shape.x2);
        const minY = Math.min(shape.y1, shape.y2);
        const maxY = Math.max(shape.y1, shape.y2);
        const touchOffset = 15;
        return coords.x >= minX - touchOffset && coords.x <= maxX + touchOffset && coords.y >= minY - touchOffset && coords.y <= maxY + touchOffset;
      }
      return false;
    });

    if (clickedShape) {
      if (clickedShape.isLocked) return; // skip if locked
      setSelectedShapeId(clickedShape.id);
      
      // Calculate geometric center of the element block
      let textX = clickedShape.x1;
      let textY = clickedShape.y1;
      
      if (['rectangle', 'circle', 'cylinder', 'cloud', 'server', 'boundary', 'line', 'arrow'].includes(clickedShape.type)) {
        textX = (clickedShape.x1 + clickedShape.x2) / 2;
        textY = (clickedShape.y1 + clickedShape.y2) / 2;
      }
      
      setTextInputNode({ x: textX, y: textY, id: clickedShape.id });
      setTextInputValue(clickedShape.text || '');
    } else {
      setTextInputNode({ x: coords.x, y: coords.y });
      setTextInputValue('');
    }
  };

  // Lifting trigger Up
  const handlePointerUp = () => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (isResizing) {
      setIsResizing(false);
      setResizingShapeId(null);
      return;
    }

    if (activeTool === 'select' && grabbedShapeId) {
      setGrabbedShapeId(null);
      setActiveGuides({ x: null, y: null });
      return;
    }

    if (!isDrawing) return;
    setIsDrawing(false);

    if (currentShape) {
      // Avoid saving click-accidents as zero-dimension shapes
      let isValid = true;
      if (currentShape.type === 'pencil') {
        isValid = (currentShape.points?.length || 0) > 1;
      } else {
        const dist = Math.hypot(currentShape.x2 - currentShape.x1, currentShape.y2 - currentShape.y1);
        if (dist < 3 && currentShape.type !== 'text') {
          isValid = false;
        }
      }

      if (isValid) {
        saveHistoryState(shapes);
        setShapes(prev => [...prev, currentShape]);
      }
    }

    setCurrentShape(null);
  };

  const finalizeTextInput = () => {
    if (!textInputNode) {
      setTextInputNode(null);
      return;
    }

    saveHistoryState(shapes);
    
    if (textInputNode.id) {
      // Edit in-place label text
      setShapes(prev => prev.map(s => {
        if (s.id === textInputNode.id) {
          return { ...s, text: textInputValue };
        }
        return s;
      }));
    } else {
      if (textInputValue.trim()) {
        const newId = `text_${Date.now()}_${Math.random().toString(36).substr(2, 5)}`;
        const newTextShape: DrawShape = {
          id: newId,
          type: 'text',
          x1: textInputNode.x,
          y1: textInputNode.y,
          x2: textInputNode.x,
          y2: textInputNode.y,
          color: selectedColor,
          width: strokeWidth,
          text: textInputValue
        };
        setShapes(prev => [...prev, newTextShape]);
      }
    }

    setTextInputNode(null);
    setTextInputValue('');
  };

  // Whitehall Whiteboard complete keyboard shortcuts & hotkeys integration
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      // Ignore if user is writing in any input/textarea field
      const activeEl = document.activeElement;
      if (activeEl) {
        const tag = activeEl.tagName.toLowerCase();
        if (tag === 'input' || tag === 'textarea' || activeEl.getAttribute('contenteditable') === 'true') {
          return;
        }
      }

      // Hotkey Actions with Command / Control modifiers
      const hasMeta = e.ctrlKey || e.metaKey;
      
      if (hasMeta) {
        // Ctrl/Cmd + Z: Undo
        if (e.key.toLowerCase() === 'z') {
          e.preventDefault();
          handleUndo();
          return;
        }
        // Ctrl/Cmd + Y: Redo
        if (e.key.toLowerCase() === 'y') {
          e.preventDefault();
          handleRedo();
          return;
        }
        // Ctrl/Cmd + G: Group / Ungroup
        if (e.key.toLowerCase() === 'g') {
          e.preventDefault();
          if (e.shiftKey) {
            ungroupShapes();
          } else {
            groupSelectedShapes();
          }
          return;
        }
        // Ctrl/Cmd + U: Ungroup
        if (e.key.toLowerCase() === 'u') {
          e.preventDefault();
          ungroupShapes();
          return;
        }
        // Ctrl/Cmd + L: Lock/Unlock toggle
        if (e.key.toLowerCase() === 'l') {
          e.preventDefault();
          toggleLockSelectedShapes();
          return;
        }
        // Ctrl/Cmd + A: Select All elements
        if (e.key.toLowerCase() === 'a') {
          e.preventDefault();
          setSelectedShapeIds(shapes.map(s => s.id));
          return;
        }
      }

      // Standard single character keys
      if (!e.ctrlKey && !e.metaKey && !e.altKey) {
        if (e.key === 'Delete' || e.key === 'Backspace') {
          if (selectedShapeIds.length > 0) {
            saveHistoryState(shapes);
            setShapes(prev => prev.filter(s => {
              if (selectedShapeIds.includes(s.id)) {
                return s.isLocked; // keep locked elements on board
              }
              return true;
            }));
            setSelectedShapeIds([]);
            setGrabbedShapeId(null);
          }
          return;
        }

        // Tool swap state bindings
        const toolKey = e.key.toLowerCase();
        if (toolKey === 'v' || toolKey === 's' || toolKey === '1') {
          setActiveTool('select');
          setSelectedShapeIds([]);
        } else if (toolKey === 'p' || toolKey === '2') {
          setActiveTool('pencil');
          setSelectedShapeIds([]);
        } else if (toolKey === 'r' || toolKey === '3') {
          setActiveTool('rectangle');
          setSelectedShapeIds([]);
        } else if (toolKey === 'c' || toolKey === 'o' || toolKey === '4') {
          setActiveTool('circle');
          setSelectedShapeIds([]);
        } else if (toolKey === 'l' || toolKey === '5') {
          setActiveTool('line');
          setSelectedShapeIds([]);
        } else if (toolKey === 'a' || toolKey === '6') {
          setActiveTool('arrow');
          setSelectedShapeIds([]);
        } else if (toolKey === 't' || toolKey === '7') {
          setActiveTool('text');
          setSelectedShapeIds([]);
        } else if (toolKey === 'k' || toolKey === 'i' || toolKey === '8') {
          setActiveTool('copystyle');
          setSelectedShapeIds([]);
        } else if (toolKey === 'e' || toolKey === '9') {
          setActiveTool('eraser');
          setSelectedShapeIds([]);
        } else if (e.key === 'Escape') {
          setSelectedShapeIds([]);
          setActiveTool('select');
        }
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTool, selectedShapeIds, shapes, boardContext]);

  // Grouping, Ungrouping, and Locking helper handlers
  const groupSelectedShapes = () => {
    if (selectedShapeIds.length < 2) return;
    saveHistoryState(shapes);
    
    // Calculate bounding box
    const selectedShapes = shapes.filter(s => selectedShapeIds.includes(s.id));
    let minX = Infinity;
    let minY = Infinity;
    let maxX = -Infinity;
    let maxY = -Infinity;
    
    selectedShapes.forEach(s => {
      minX = Math.min(minX, s.x1, s.x2);
      minY = Math.min(minY, s.y1, s.y2);
      maxX = Math.max(maxX, s.x1, s.x2);
      maxY = Math.max(maxY, s.y1, s.y2);
    });
    
    const groupId = `group_${Date.now()}`;
    const newGroupContainer: DrawShape = {
      id: groupId,
      type: 'boundary',
      x1: minX,
      y1: minY,
      x2: maxX,
      y2: maxY,
      color: '#818cf8',
      width: 2,
      dashStyle: 'dashed',
      text: 'System Group Bound',
      isGroupContainer: true,
      childIds: selectedShapes.map(s => s.id)
    };
    
    setShapes(prev => {
      const updated = prev.map(s => {
        if (selectedShapeIds.includes(s.id)) {
          return { ...s, groupId };
        }
        return s;
      });
      return [...updated, newGroupContainer];
    });
    
    setSelectedShapeIds(prev => [...prev, groupId]);
  };

  const ungroupShapes = () => {
    saveHistoryState(shapes);
    // Find groups in current selection
    const selectedContainers = shapes.filter(s => selectedShapeIds.includes(s.id) && s.isGroupContainer);
    const containerIds = selectedContainers.map(s => s.id);
    
    setShapes(prev => {
      return prev
        .filter(s => !containerIds.includes(s.id))
        .map(s => {
          if (s.groupId && containerIds.includes(s.groupId)) {
            const { groupId, ...rest } = s;
            return rest as DrawShape;
          }
          return s;
        });
    });
    
    setSelectedShapeIds(prev => prev.filter(id => !containerIds.includes(id)));
  };

  const toggleLockSelectedShapes = () => {
    saveHistoryState(shapes);
    const anyUnlocked = shapes.some(s => selectedShapeIds.includes(s.id) && !s.isLocked);
    setShapes(prev => prev.map(s => {
      if (selectedShapeIds.includes(s.id)) {
        return { ...s, isLocked: anyUnlocked };
      }
      return s;
    }));
  };

  // Export board as SVG drawing
  const exportSVG = () => {
    const svgElement = document.getElementById('drawboard-svg-element');
    if (!svgElement) return;

    const svgString = new XMLSerializer().serializeToString(svgElement);
    const svgBlob = new Blob([svgString], { type: 'image/svg+xml;charset=utf-8' });
    const url = URL.createObjectURL(svgBlob);
    
    const element = document.createElement('a');
    element.href = url;
    element.download = `architecture_sketch_${boardContext}.svg`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
  };

  // Helper code to escape special XML characters safely
  const escapeXml = (unsafe: string): string => {
    return unsafe.replace(/[<>&'"]/g, (c) => {
      switch (c) {
        case '<': return '&lt;';
        case '>': return '&gt;';
        case '&': return '&amp;';
        case '\'': return '&apos;';
        case '"': return '&quot;';
        default: return c;
      }
    });
  };

  // Convert individual drawing shapes to pure vector markup compliant with PS & AI layers
  const renderShapeToSvgString = (s: DrawShape) => {
    const dash = s.dashStyle === 'dashed' ? 'stroke-dasharray="6,4"' : s.dashStyle === 'dotted' ? 'stroke-dasharray="2,3"' : '';
    const fillTinge = s.fill ? `fill="${s.color}" fill-opacity="0.12"` : 'fill="none"';
    const drawColor = s.color;
    
    let labelG = '';
    if (s.text) {
      const textLines = s.text.split('\n');
      const midX = (s.x1 + s.x2) / 2;
      const midY = (s.y1 + s.y2) / 2;
      const size = 11;
      labelG = textLines.map((line, idx) => {
        const lineY = midY - ((textLines.length - 1) * 14) / 2 + (idx * 14);
        return `<text x="${midX}" y="${lineY}" fill="#ffffff" font-family="'Courier New', monospace" font-size="${size}" font-weight="bold" text-anchor="middle" dominant-baseline="middle">${escapeXml(line)}</text>`;
      }).join('\n');
    }

    if (s.type === 'pencil' && s.points) {
      const pathD = s.points.reduce((acc, p, idx) => acc + `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)} `, '');
      return `<path d="${pathD}" fill="none" stroke="${drawColor}" stroke-width="${s.width}" stroke-linecap="round" stroke-linejoin="round" />`;
    }
    
    if (s.type === 'rectangle' || s.type === 'boundary') {
      const x = Math.min(s.x1, s.x2);
      const y = Math.min(s.y1, s.y2);
      const w = Math.max(10, Math.abs(s.x2 - s.x1));
      const h = Math.max(10, Math.abs(s.y2 - s.y1));
      const radius = s.type === 'boundary' ? '8' : '4';
      const rectStroke = s.type === 'boundary' ? `stroke="${drawColor}" stroke-dasharray="8,5"` : `stroke="${drawColor}" ${dash}`;
      return `<g id="rect_${s.id}">
        <rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${radius}" ${fillTinge} ${rectStroke} stroke-width="${s.width}" />
        ${labelG}
      </g>`;
    }
    
    if (s.type === 'circle') {
      const x = Math.min(s.x1, s.x2);
      const y = Math.min(s.y1, s.y2);
      const w = Math.max(10, Math.abs(s.x2 - s.x1));
      const h = Math.max(10, Math.abs(s.y2 - s.y1));
      const cx = x + w / 2;
      const cy = y + h / 2;
      const rx = w / 2;
      const ry = h / 2;
      return `<g id="circle_${s.id}">
        <ellipse cx="${cx}" cy="${cy}" rx="${rx}" ry="${ry}" ${fillTinge} stroke="${drawColor}" ${dash} stroke-width="${s.width}" />
        ${labelG}
      </g>`;
    }
    
    if (s.type === 'line' || s.type === 'arrow') {
      const markerId = `arrow-head-marker-${s.color.replace('#', '')}`;
      const hasFwd = s.arrowStyle === 'forward' || s.arrowStyle === 'bidirectional' || s.type === 'arrow';
      const hasBwd = s.arrowStyle === 'backward' || s.arrowStyle === 'bidirectional';
      const markerEnd = hasFwd ? `marker-end="url(#${markerId})"` : '';
      const markerStart = hasBwd ? `marker-start="url(#${markerId})"` : '';
      return `<g id="line_${s.id}">
        <line x1="${s.x1}" y1="${s.y1}" x2="${s.x2}" y2="${s.y2}" stroke="${drawColor}" stroke-width="${s.width}" ${dash} ${markerEnd} ${markerStart} />
        ${labelG}
      </g>`;
    }
    
    if (s.type === 'text') {
      return `<text x="${s.x1}" y="${s.y1}" fill="${drawColor}" font-family="'Courier New', monospace" font-size="12" font-weight="bold">${escapeXml(s.text || '')}</text>`;
    }

    if (s.type === 'cylinder') {
      const x = Math.min(s.x1, s.x2);
      const y = Math.min(s.y1, s.y2);
      const w = Math.max(10, Math.abs(s.x2 - s.x1));
      const h = Math.max(10, Math.abs(s.y2 - s.y1));
      const rx = w / 2;
      const ry = Math.min(15, h / 4);
      const pathD = `M ${x} ${y + ry} L ${x} ${y + h - ry} A ${rx} ${ry} 0 0 0 ${x + w} ${y + h - ry} L ${x + w} ${y + ry} A ${rx} ${ry} 0 0 0 ${x} ${y + ry}`;
      return `<g id="cylinder_${s.id}">
        <path d="${pathD}" ${fillTinge} stroke="${drawColor}" stroke-width="${s.width}" ${dash} />
        <ellipse cx="${x + rx}" cy="${y + ry}" rx="${rx}" ry="${ry}" ${fillTinge} stroke="${drawColor}" stroke-width="${s.width}" ${dash} />
        ${labelG}
      </g>`;
    }
    
    if (s.type === 'cloud') {
      const x = Math.min(s.x1, s.x2);
      const y = Math.min(s.y1, s.y2);
      const w = Math.max(10, Math.abs(s.x2 - s.x1));
      const h = Math.max(10, Math.abs(s.y2 - s.y1));
      const r = w / 6;
      const pathD = `M ${x + r*2} ${y + r} 
        A ${r} ${r} 0 0 1 ${x + r*4} ${y + r} 
        A ${r} ${r} 0 0 1 ${x + w - r} ${y + r*2} 
        A ${r} ${r} 0 0 1 ${x + w - r} ${y + h - r*2} 
        A ${r} ${r} 0 0 1 ${x + r*3} ${y + h - r} 
        A ${r} ${r} 0 0 1 ${x + r} ${y + h - r*2} 
        A ${r} ${r} 0 0 1 ${x + r*2} ${y + r} Z`;
      return `<g id="cloud_${s.id}">
        <path d="${pathD}" ${fillTinge} stroke="${drawColor}" stroke-width="${s.width}" ${dash} />
        ${labelG}
      </g>`;
    }
    
    if (s.type === 'server') {
      const x = Math.min(s.x1, s.x2);
      const y = Math.min(s.y1, s.y2);
      const w = Math.max(10, Math.abs(s.x2 - s.x1));
      const h = Math.max(10, Math.abs(s.y2 - s.y1));
      const trayH = h / 3;
      
      let serverStr = `<g id="server_${s.id}">`;
      for (let i = 0; i < 3; i++) {
         const trayY = y + i * trayH;
         serverStr += `
           <rect x="${x}" y="${trayY + 2}" width="${w}" height="${trayH - 4}" rx="3" ${fillTinge} stroke="${drawColor}" stroke-width="${s.width}" ${dash} />
           <circle cx="${x + 12}" cy="${trayY + trayH/2}" r="3" fill="${drawColor}" />
           <circle cx="${x + w - 12}" cy="${trayY + trayH/2}" r="1.5" fill="${drawColor}" opacity="0.6"/>
           <circle cx="${x + w - 20}" cy="${trayY + trayH/2}" r="1.5" fill="${drawColor}" opacity="0.6"/>
         `;
      }
      serverStr += `${labelG}</g>`;
      return serverStr;
    }
    
    return '';
  };

  // Export board as Adobe Illustrator compatible layered vector file
  const exportAI = () => {
    const backgroundGroup = shapes.filter(s => s.type === 'boundary').map(s => renderShapeToSvgString(s)).join('\n');
    const nodesGroup = shapes.filter(s => ['rectangle', 'circle', 'cylinder', 'cloud', 'server'].includes(s.type)).map(s => renderShapeToSvgString(s)).join('\n');
    const connectorsGroup = shapes.filter(s => ['line', 'arrow'].includes(s.type)).map(s => renderShapeToSvgString(s)).join('\n');
    const illustrationsGroup = shapes.filter(s => s.type === 'pencil').map(s => renderShapeToSvgString(s)).join('\n');
    const annotationsGroup = shapes.filter(s => s.type === 'text').map(s => renderShapeToSvgString(s)).join('\n');

    const aiSvg = `<?xml version="1.0" encoding="utf-8"?>
<!-- Custom Adobe Illustrator Vector Engine Layer System -->
<svg version="1.1" id="Illustrator_Blueprint" xmlns="http://www.w3.org/2000/svg" xmlns:xlink="http://www.w3.org/1999/xlink" viewBox="0 0 2000 1200">
  <defs>
    ${WHITEBOARD_COLORS.map(c => {
      const hex = c.hex.replace('#', '');
      return `<marker id="arrow-head-marker-${hex}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="${c.hex}" /></marker>`;
    }).join('\n')}
  </defs>

  <rect width="2000" height="1200" fill="#05060a" />
  
  <g id="Layer_1_Boundaries" data-name="01 Scope Boundaries">
    ${backgroundGroup}
  </g>
  <g id="Layer_2_Structural_Nodes" data-name="02 Structural Nodes">
    ${nodesGroup}
  </g>
  <g id="Layer_3_Connectors" data-name="03 Flow Connectors">
    ${connectorsGroup}
  </g>
  <g id="Layer_4_Sketches" data-name="04 Freeform Sketches">
    ${illustrationsGroup}
  </g>
  <g id="Layer_5_Annotations" data-name="05 Titles and Annotations">
    ${annotationsGroup}
  </g>
</svg>`;

    const blob = new Blob([aiSvg], { type: 'application/postscript' });
    const url = URL.createObjectURL(blob);
    
    const element = document.createElement('a');
    element.href = url;
    element.download = `illustrator_blueprint_${boardContext}.ai`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    triggerSuccessNotification('Adobe Illustrator vector file successfully downloaded!');
  };

  // Export board as Adobe Photoshop layered vector graphic path schema
  const exportPSD = () => {
    const backgroundGroup = shapes.filter(s => s.type === 'boundary').map(s => renderShapeToSvgString(s)).join('\n');
    const nodesGroup = shapes.filter(s => ['rectangle', 'circle', 'cylinder', 'cloud', 'server'].includes(s.type)).map(s => renderShapeToSvgString(s)).join('\n');
    const connectorsGroup = shapes.filter(s => ['line', 'arrow'].includes(s.type)).map(s => renderShapeToSvgString(s)).join('\n');
    const illustrationsGroup = shapes.filter(s => s.type === 'pencil').map(s => renderShapeToSvgString(s)).join('\n');
    const annotationsGroup = shapes.filter(s => s.type === 'text').map(s => renderShapeToSvgString(s)).join('\n');

    const psdStructure = `<?xml version="1.0" encoding="utf-8"?>
<!-- Generated for Adobe Photoshop Layer Vector Imports -->
<svg version="1.1" id="Photoshop_Root" xmlns="http://www.w3.org/2000/svg" xmlns:photoshop="http://ns.adobe.com/Photoshop/1.0/" viewBox="0 0 2000 1200">
  <defs>
    ${WHITEBOARD_COLORS.map(c => {
      const hex = c.hex.replace('#', '');
      return `<marker id="arrow-head-marker-${hex}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="${c.hex}" /></marker>`;
    }).join('\n')}
  </defs>

  <rect width="2000" height="1200" fill="#05060a" photoshop:layerType="solidColor" id="Photoshop_Backdrop" />
  
  <g id="PSD_Group_1" photoshop:layerType="layerGroup" name="Boundaries">
    ${backgroundGroup}
  </g>
  <g id="PSD_Group_2" photoshop:layerType="layerGroup" name="Components">
    ${nodesGroup}
  </g>
  <g id="PSD_Group_3" photoshop:layerType="layerGroup" name="Flow_Lines">
    ${connectorsGroup}
  </g>
  <g id="PSD_Group_4" photoshop:layerType="layerGroup" name="Pencil_Drawings">
    ${illustrationsGroup}
  </g>
  <g id="PSD_Group_5" photoshop:layerType="layerGroup" name="Text_Labels">
    ${annotationsGroup}
  </g>
</svg>`;

    const blob = new Blob([psdStructure], { type: 'image/vnd.adobe.photoshop' });
    const url = URL.createObjectURL(blob);
    
    const element = document.createElement('a');
    element.href = url;
    element.download = `photoshop_blueprint_${boardContext}.psd`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    triggerSuccessNotification('Adobe Photoshop layered blueprint downloaded!');
  };

  // Export board as self-contained highly interactive html web preview
  const exportHTML = () => {
    const renderedShapes = shapes.map(s => renderShapeToSvgString(s)).join('\n');
    const gridDot = `<circle cx="2" cy="2" r="1.0" fill="#2d3748" opacity="0.65" />`;
    
    const htmlSvgContent = `<svg id="interactive-viewer-svg" width="100%" height="100%" style="background-color: #05060a; cursor: grab;">
      <defs>
        <pattern id="htmlDotGrid" width="20" height="20" patternUnits="userSpaceOnUse">
          ${gridDot}
        </pattern>
        ${WHITEBOARD_COLORS.map(c => {
          const hex = c.hex.replace('#', '');
          return `<marker id="arrow-head-marker-${hex}" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="6" markerHeight="6" orient="auto-start-reverse"><path d="M 0 1.5 L 8 5 L 0 8.5 z" fill="${c.hex}" /></marker>`;
        }).join('\n')}
      </defs>
      
      <rect width="100%" height="100%" fill="url(#htmlDotGrid)" />
      
      <g id="interactive-viewport-group" transform="translate(100, 100) scale(0.85)">
        ${renderedShapes}
      </g>
    </svg>`;

    const htmlContent = `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Architecture Blueprint Interactive Web Viewer</title>
  <style>
    body {
      margin: 0;
      padding: 0;
      width: 100vw;
      height: 100vh;
      overflow: hidden;
      background-color: #020408;
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif;
      color: #cbd5e1;
    }
    #viewer-container {
      width: 100%;
      height: 100%;
      position: relative;
    }
    #hud-panel {
      position: absolute;
      top: 16px;
      left: 16px;
      background: rgba(5, 6, 10, 0.85);
      backdrop-filter: blur(8px);
      border: 1px solid #1e293b;
      padding: 12px 16px;
      border-radius: 12px;
      box-shadow: 0 10px 25px -5px rgba(0, 0, 0, 0.5);
      z-index: 10;
    }
    #hud-title {
      font-family: monospace;
      font-size: 11px;
      text-transform: uppercase;
      letter-spacing: 0.1em;
      color: #818cf8;
      margin: 0 0 4px 0;
    }
    #hud-desc {
      font-size: 13px;
      font-weight: 500;
      color: #f8fafc;
      margin: 0;
    }
    #controls {
      position: absolute;
      bottom: 24px;
      left: 50%;
      transform: translateX(-50%);
      background: rgba(5, 6, 10, 0.9);
      backdrop-filter: blur(10px);
      border: 1px solid #1e293b;
      padding: 6px;
      border-radius: 30px;
      box-shadow: 0 15px 30px -10px rgba(0,0,0,0.7);
      display: flex;
      gap: 6px;
      z-index: 10;
    }
    .btn {
      background: transparent;
      border: none;
      color: #94a3b8;
      font-size: 14px;
      font-weight: bold;
      width: 36px;
      height: 36px;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      transition: all 0.2s;
    }
    .btn:hover {
      background: #1e293b;
      color: #ffffff;
    }
    #instruction-tip {
      position: absolute;
      bottom: 24px;
      right: 24px;
      font-size: 11px;
      color: #475569;
      font-family: monospace;
      pointer-events: none;
      z-index: 10;
    }
  </style>
</head>
<body>

  <div id="viewer-container">
    <div id="hud-panel">
      <div id="hud-title">Blueprint Web Viewer</div>
      <div id="hud-desc">Active Layout: ${boardContext === 'global' ? 'Global Space' : `Component: ${boardContext}`}</div>
    </div>
    
    ${htmlSvgContent}

    <div id="controls">
      <button class="btn" title="Zoom In" onclick="zoomIn()">+</button>
      <button class="btn" title="Zoom Out" onclick="zoomOut()">-</button>
      <button class="btn" title="Reset View" onclick="resetView()">R</button>
    </div>

    <div id="instruction-tip">
      DRAG TO PAN | SCROLL TO ZOOM
    </div>
  </div>

  <script>
    const svg = document.getElementById('interactive-viewer-svg');
    const viewport = document.getElementById('interactive-viewport-group');
    
    let panX = 100;
    let panY = 100;
    let scale = 0.85;
    let isDragging = false;
    let startX = 0;
    let startY = 0;

    function applyTransform() {
      viewport.setAttribute('transform', 'translate(' + panX + ', ' + panY + ') scale(' + scale + ')');
    }

    applyTransform();

    svg.addEventListener('mousedown', function(e) {
      isDragging = true;
      svg.style.cursor = 'grabbing';
      startX = e.clientX - panX;
      startY = e.clientY - panY;
    });

    window.addEventListener('mousemove', function(e) {
      if (!isDragging) return;
      panX = e.clientX - startX;
      panY = e.clientY - startY;
      applyTransform();
    });

    window.addEventListener('mouseup', function() {
      isDragging = false;
      svg.style.cursor = 'grab';
    });

    svg.addEventListener('wheel', function(e) {
      e.preventDefault();
      const zoomFactor = 1.1;
      const mouseX = e.clientX;
      const mouseY = e.clientY;
      
      const rect = svg.getBoundingClientRect();
      const relativeX = mouseX - rect.left;
      const relativeY = mouseY - rect.top;

      let newScale;
      if (e.deltaY < 0) {
        newScale = scale * zoomFactor;
      } else {
        newScale = scale / zoomFactor;
      }

      newScale = Math.max(0.2, Math.min(5, newScale));

      panX = relativeX - (relativeX - panX) * (newScale / scale);
      panY = relativeY - (relativeY - panY) * (newScale / scale);
      scale = newScale;
      applyTransform();
    });

    function zoomIn() {
      scale = Math.min(5, scale * 1.2);
      applyTransform();
    }

    function zoomOut() {
      scale = Math.max(0.2, scale / 1.2);
      applyTransform();
    }

    function resetView() {
      panX = 100;
      panY = 100;
      scale = 0.85;
      applyTransform();
    }
  </script>
</body>
</html>`;

    const blob = new Blob([htmlContent], { type: 'text/html;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    
    const element = document.createElement('a');
    element.href = url;
    element.download = `interactive_viewer_${boardContext}.html`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    triggerSuccessNotification('HTML Interactive web viewer successfully downloaded!');
  };

  // Export board as draft JSON for raw reloading later
  const exportJSON = () => {
    const rawData = {
      boardContext,
      shapes,
      zoom,
      panOffset,
      gridSpacing,
      snapToGrid,
      exporterVersion: "2.1"
    };

    const blob = new Blob([JSON.stringify(rawData, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    
    const element = document.createElement('a');
    element.href = url;
    element.download = `whiteboard_blueprint_${boardContext}.json`;
    document.body.appendChild(element);
    element.click();
    document.body.removeChild(element);
    triggerSuccessNotification('JSON Drawing Draft successfully exported!');
  };

  // Import draft drawing from JSON back into whiteboard state
  const handleImportJSON = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const data = JSON.parse(event.target?.result as string);
        if (data && Array.isArray(data.shapes)) {
          saveHistoryState(shapes);
          setShapes(data.shapes);
          if (data.zoom !== undefined) setZoom(data.zoom);
          if (data.panOffset !== undefined) setPanOffset(data.panOffset);
          triggerSuccessNotification('Whiteboard blueprint successfully restored!');
        } else {
          triggerSuccessNotification('Could not import: Invalid blueprint file structure.');
        }
      } catch (err) {
        console.error(err);
        triggerSuccessNotification('Could not import: Failed to parse blueprint document.');
      }
    };
    reader.readAsText(file);
    // Clear input so same file can be uploaded again if needed
    e.target.value = '';
  };

  // Dynamic success toast notifier
  const triggerSuccessNotification = (msg: string) => {
    setStatusNotification(msg);
    setTimeout(() => {
      setStatusNotification(null);
    }, 4500);
  };

  const generateMermaidString = (): string => {
    let doc = "graph TD\n";
    
    const nodeShapes = shapes.filter(s => 
      ['rectangle', 'circle', 'cylinder', 'cloud', 'server', 'boundary'].includes(s.type)
    );
    
    const connectionShapes = shapes.filter(s => 
      ['line', 'arrow'].includes(s.type)
    );
    
    if (nodeShapes.length === 0) {
      return "graph TD\n  empty[Blank Workspace Canvas Ready]\n";
    }
    
    nodeShapes.forEach(s => {
      const cleanId = `node_${s.id.replace(/[^a-zA-Z0-9]/g, '')}`;
      const rawLabel = s.text ? s.text.replace(/[\n\r]+/g, ' ').replace(/[\[\]\(\)\{\}\"]+/g, '') : s.type;
      
      if (s.type === 'circle') {
        doc += `  ${cleanId}((${rawLabel}))\n`;
      } else if (s.type === 'cylinder') {
        doc += `  ${cleanId}[(${rawLabel})]\n`;
      } else if (s.type === 'cloud') {
        doc += `  ${cleanId}>${rawLabel}]\n`;
      } else if (s.type === 'boundary') {
        doc += `  ${cleanId}["${rawLabel}"]\n`;
      } else {
        doc += `  ${cleanId}[${rawLabel}]\n`;
      }
    });
    
    doc += "\n";
    
    connectionShapes.forEach(s => {
      let startNode: DrawShape | null = null;
      let minStartDist = Infinity;
      
      let endNode: DrawShape | null = null;
      let minEndDist = Infinity;
      
      nodeShapes.forEach(ns => {
        const nx = Math.min(ns.x1, ns.x2);
        const ny = Math.min(ns.y1, ns.y2);
        const nw = Math.max(5, Math.abs(ns.x2 - ns.x1));
        const nh = Math.max(5, Math.abs(ns.y2 - ns.y1));
        
        const ncx = nx + nw / 2;
        const ncy = ny + nh / 2;
        
        const distStart = Math.hypot(s.x1 - ncx, s.y1 - ncy);
        if (distStart < minStartDist) {
          minStartDist = distStart;
          startNode = ns;
        }
        
        const distEnd = Math.hypot(s.x2 - ncx, s.y2 - ncy);
        if (distEnd < minEndDist) {
          minEndDist = distEnd;
          endNode = ns;
        }
      });
      
      const threshold = 350;
      if (startNode && endNode && startNode !== endNode && minStartDist < threshold && minEndDist < threshold) {
        const id1 = `node_${(startNode as DrawShape).id.replace(/[^a-zA-Z0-9]/g, '')}`;
        const id2 = `node_${(endNode as DrawShape).id.replace(/[^a-zA-Z0-9]/g, '')}`;
        const flowLabel = s.text ? s.text.replace(/[\n\r]+/g, ' ').replace(/[|]+/g, '') : '';
        
        if (flowLabel) {
          if (s.dashStyle === 'dashed' || s.dashStyle === 'dotted') {
            doc += `  ${id1} -. ${flowLabel} .-> ${id2}\n`;
          } else {
            doc += `  ${id1} -->|${flowLabel}| ${id2}\n`;
          }
        } else {
          if (s.dashStyle === 'dashed' || s.dashStyle === 'dotted') {
            doc += `  ${id1} -.-> ${id2}\n`;
          } else {
            doc += `  ${id1} --> ${id2}\n`;
          }
        }
      }
    });
    
    return doc;
  };

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-[#080b11] text-slate-200">
          {/* LEFT BOARD PROPERTIES/BAR CONFIGURATION DRAWER */}
      <div className="w-full md:w-[330px] bg-[#0c0f17]/95 border-b md:border-b-0 md:border-r border-slate-900 flex flex-col justify-between shrink-0 font-sans text-xs select-none p-4 space-y-4 overflow-y-auto max-h-screen">
        
        <div className="space-y-4">
          
          {/* Section: Interaction Mode / Simulation Selector */}
          <div className="space-y-1.5 shrink-0">
            <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block">System Board Mode:</span>
            <div className="grid grid-cols-3 gap-1 bg-slate-900 p-1 rounded-xl border border-slate-850">
              {[
                { id: 'design', label: 'Design', icon: Settings, color: 'text-indigo-400' },
                { id: 'simulate', label: 'Simulate', icon: Play, color: 'text-emerald-400' },
                { id: 'audit', label: 'IaC Audit', icon: CheckCircle, color: 'text-rose-400' }
              ].map((mode) => {
                const IconComp = mode.icon;
                return (
                  <button
                    key={mode.id}
                    onClick={() => setInteractionMode(mode.id as any)}
                    className={`py-1.5 px-0.5 rounded-lg flex flex-col items-center justify-center font-mono text-[9px] font-bold uppercase transition-all cursor-pointer ${
                      interactionMode === mode.id
                        ? 'bg-indigo-600 text-white shadow-md font-extrabold'
                        : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                    }`}
                  >
                    <IconComp className={`w-3.5 h-3.5 mb-1 ${interactionMode === mode.id ? 'text-white' : mode.color}`} />
                    <span>{mode.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Whiteboard Scope Manager */}
          <div className="space-y-1.5">
            <label className="text-[10px] text-indigo-400 font-mono tracking-wider uppercase font-bold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5 text-indigo-400" />
              <span>Sketch Context Board</span>
            </label>
            <div className="grid grid-cols-1 gap-1 bg-slate-900/60 p-1.5 rounded-lg border border-slate-800">
              <button
                onClick={() => {
                  setBoardContext('global');
                  onSelectNode(null);
                  setSelectedShapeId(null);
                }}
                className={`w-full text-left p-1.5 px-2 rounded-md font-mono text-[10px] font-bold tracking-tight transition-all flex items-center gap-2 ${
                  boardContext === 'global' ? 'bg-indigo-650 text-white' : 'text-slate-400 hover:bg-slate-800 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-400 fill-amber-300" />
                <span>Global Workspace Canvas</span>
              </button>

              {nodes.length > 0 && (
                <div className="border-t border-slate-850 my-1 pb-1" />
              )}

              {nodes.map(n => (
                <button
                  key={n.id}
                  onClick={() => {
                    setBoardContext(n.id);
                    onSelectNode(n);
                    setSelectedShapeId(null);
                  }}
                  className={`w-full text-left p-1 px-2 rounded font-sans text-[10px] font-bold tracking-tight transition-all flex items-center justify-between truncate ${
                    boardContext === n.id ? 'bg-rose-600 text-white' : 'text-slate-450 hover:bg-slate-800 hover:text-slate-200'
                  }`}
                  title={`WHITEBOARD LINKED TO: ${n.label}`}
                >
                  <span className="flex items-center gap-1.5 truncate">
                    <Link2 className={`w-3 h-3 ${boardContext === n.id ? 'text-white' : 'text-rose-400'}`} />
                    <span className="truncate">{n.label}</span>
                  </span>
                  <span className="text-[8px] bg-black/35 text-slate-400 px-1.5 py-0.2 rounded font-mono shrink-0">
                    {n.type.slice(0, 3).toUpperCase()}
                  </span>
                </button>
              ))}
            </div>
          </div>

          {/* Tab Selection Bar */}
          <div className="flex border-b border-slate-850 text-slate-400 font-mono text-[10px] tracking-tight shrink-0">
            <button
              onClick={() => setActiveTab('draw')}
              className={`flex-1 pb-1.5 text-center font-bold relative transition-all ${
                activeTab === 'draw' ? 'text-indigo-400 border-b-2 border-indigo-505' : 'hover:text-slate-250 cursor-pointer'
              }`}
            >
              Drafting Tools
            </button>
            <button
              onClick={() => setActiveTab('modules')}
              className={`flex-1 pb-1.5 text-center font-bold relative transition-all ${
                activeTab === 'modules' ? 'text-indigo-400 border-b-2 border-indigo-505' : 'hover:text-slate-250 cursor-pointer'
              }`}
              title="70+ Cloud Architecture Modules and Containers"
            >
              70+ Nodes
            </button>
            <button
              onClick={() => setActiveTab('protocols')}
              className={`flex-1 pb-1.5 text-center font-bold relative transition-all ${
                activeTab === 'protocols' ? 'text-indigo-400 border-b-2 border-indigo-505' : 'hover:text-slate-250 cursor-pointer'
              }`}
              title="50+ Real Network Transfer Protocols and Flows"
            >
              50+ Flows
            </button>
          </div>

          {/* TAB 1 CONTENT: DRAFTING CANVAS CONTROLS */}
          {activeTab === 'draw' && (
            <div className="space-y-4 animate-fadeIn">
              
              {/* Interaction Modes Panel */}
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block">1. Interaction Modes:</span>
                <div className="grid grid-cols-5 gap-1">
                  {[
                    { id: 'select', icon: MousePointer, label: 'Select' },
                    { id: 'pencil', icon: Pencil, label: 'Pen' },
                    { id: 'text', icon: Type, label: 'Text' },
                    { id: 'copystyle', icon: Palette, label: 'Style' },
                    { id: 'eraser', icon: Eraser, label: 'Erase', flag: true }
                  ].map(t => {
                    const IconComp = t.icon;
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          setActiveTool(t.id as any);
                          if (t.id !== 'select') setSelectedShapeIds([]);
                        }}
                        className={`p-1.5 rounded-lg flex flex-col items-center justify-center border transition-all cursor-pointer ${
                          activeTool === t.id 
                            ? t.flag
                              ? 'bg-rose-950/40 border-rose-500 text-rose-300 shadow-md'
                              : 'bg-indigo-950/60 border-indigo-500 text-indigo-300 shadow-sm' 
                            : 'bg-slate-900/60 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                        }`}
                        title={t.label}
                      >
                        <IconComp className={`w-3.5 h-3.5 mb-1 ${t.flag && activeTool === 'eraser' ? 'text-rose-400' : ''}`} />
                        <span className="text-[7.5px] font-mono text-center truncate w-full leading-none">{t.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* System Modules Geometries */}
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block">2. Geometric Infrastructure blocks:</span>
                <div className="grid grid-cols-3 gap-1">
                  {[
                    { id: 'rectangle', icon: Square, label: 'Block Server' },
                    { id: 'circle', icon: Circle, label: 'Gateway Node' },
                    { id: 'cylinder', icon: Database, label: 'Data Cylinder' },
                    { id: 'server', icon: Server, label: 'Server Blade' },
                    { id: 'cloud', icon: Cloud, label: 'Cloud Web' },
                    { id: 'boundary', icon: Layers, label: 'Subnet Boundary' }
                  ].map(t => {
                    const IconComp = t.icon;
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          setActiveTool(t.id as any);
                          setSelectedShapeId(null);
                        }}
                        className={`p-2 rounded-lg flex flex-col items-center justify-center border transition-all cursor-pointer ${
                          activeTool === t.id 
                            ? 'bg-indigo-950/60 border-indigo-500 text-indigo-300 shadow-sm' 
                            : 'bg-slate-900/60 border-slate-850 text-slate-400 hover:text-white hover:border-slate-750'
                        }`}
                        title={t.label}
                      >
                        <IconComp className="w-3.5 h-3.5 mb-0.5 text-indigo-400" />
                        <span className="text-[8px] scale-90 font-mono text-center w-full truncate leading-none mt-0.5">{t.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Connections / Lines */}
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block">3. Communications / Connectors:</span>
                <div className="grid grid-cols-2 gap-1 bg-slate-900/40 p-1 border border-slate-850 rounded-lg">
                  {[
                    { id: 'line', icon: Minus, label: 'Plain Connection' },
                    { id: 'arrow', icon: MoveRight, label: 'Flow Direction Arrow' }
                  ].map(t => {
                    const IconComp = t.icon;
                    return (
                      <button
                        key={t.id}
                        onClick={() => {
                          setActiveTool(t.id as any);
                          setSelectedShapeId(null);
                        }}
                        className={`p-1.5 rounded flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                          activeTool === t.id 
                            ? 'bg-indigo-950 text-indigo-300 font-bold' 
                            : 'text-slate-450 hover:text-slate-200'
                        }`}
                      >
                        <IconComp className="w-3.5 h-3.5 text-indigo-400" />
                        <span className="text-[9.5px] font-mono">{t.label.split(' ')[0]}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Selected Component Inspector (Compact Excalidraw Styling) */}
              {activeTool === 'select' && selectedShapeIds.length > 0 && (
                (() => {
                  const selectedShape = shapes.find(s => s.id === selectedShapeId);
                  const isMultiSelection = selectedShapeIds.length > 1;
                  const anyLocked = shapes.some(s => selectedShapeIds.includes(s.id) && s.isLocked);
                  const hasGroup = shapes.some(s => selectedShapeIds.includes(s.id) && (s.isGroupContainer || s.groupId));

                  return (
                    <div className="bg-indigo-950/20 p-2.5 rounded-lg border border-indigo-500/25 animate-fadeIn space-y-2.5">
                      <div className="flex items-center justify-between border-b border-indigo-500/10 pb-1.5">
                        <span className="text-[9.5px] font-mono font-bold text-indigo-400 uppercase tracking-wider flex items-center gap-1">
                          <Sliders className="w-3.5 h-3.5" />
                          {isMultiSelection ? `Selection (${selectedShapeIds.length})` : 'Inspector'}
                        </span>
                        <div className="flex items-center gap-1.5">
                          <button
                            onClick={toggleLockSelectedShapes}
                            className={`p-1 rounded transition-all cursor-pointer ${
                              anyLocked ? 'bg-amber-950/50 text-amber-400 hover:text-amber-300 border border-amber-600/30' : 'bg-slate-900 border border-slate-800 text-slate-400 hover:text-slate-300'
                            }`}
                            title={anyLocked ? "Unlock selection" : "Lock position & properties"}
                          >
                            {anyLocked ? <Lock className="w-3.5 h-3.5 text-amber-400" /> : <Unlock className="w-3.5 h-3.5" />}
                          </button>
                          
                          <button 
                            onClick={() => {
                              saveHistoryState(shapes);
                              setShapes(prev => prev.filter(s => {
                                if (selectedShapeIds.includes(s.id)) {
                                  return s.isLocked; // if locked, keep it
                                }
                                return true;
                              }));
                              setSelectedShapeIds([]);
                            }}
                            className="p-1 rounded hover:bg-rose-950/40 text-rose-400 hover:text-rose-300 transition-all cursor-pointer border border-transparent hover:border-rose-500/30"
                            title="Delete selected elements"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Multi-Select Grouping Panel */}
                      {isMultiSelection && (
                        <div className="grid grid-cols-2 gap-1.5 bg-indigo-950/40 p-1.5 border border-indigo-500/10 rounded-lg">
                          <button
                            onClick={groupSelectedShapes}
                            className="py-1 bg-indigo-650 hover:bg-indigo-600 text-white font-mono text-[8.5px] font-bold rounded uppercase transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Layers className="w-3 h-3" /> Group
                          </button>
                          <button
                            onClick={ungroupShapes}
                            disabled={!hasGroup}
                            className="py-1 bg-slate-800 hover:bg-slate-700 text-slate-350 disabled:opacity-40 font-mono text-[8.5px] rounded uppercase transition-all flex items-center justify-center gap-1 cursor-pointer"
                          >
                            <Sliders className="w-3 h-3" /> Ungroup
                          </button>
                        </div>
                      )}

                      {!isMultiSelection && selectedShape && (
                        <>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between">
                              <label className="text-[8.5px] text-slate-400 font-mono uppercase">Label Content:</label>
                              {selectedShape.isLocked && (
                                <span className="text-[7.5px] bg-amber-950/60 border border-amber-600/30 text-amber-400 px-1 py-0.2 rounded font-mono uppercase flex items-center gap-0.5">
                                  <Lock className="w-2 h-2" /> Locked
                                </span>
                              )}
                            </div>
                            <textarea
                              rows={2}
                              value={selectedShape.text || ''}
                              disabled={selectedShape.isLocked}
                              onChange={(e) => {
                                const val = e.target.value;
                                setShapes(prev => prev.map(s => {
                                  if (s.id === selectedShapeId) return { ...s, text: val };
                                  return s;
                                }));
                              }}
                              placeholder="Double click to edit or write here..."
                              className="w-full bg-slate-950 border border-slate-800 rounded px-1.5 py-1 text-[11px] text-white focus:outline-none focus:border-indigo-500 font-mono resize-none leading-tight disabled:opacity-40"
                            />
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[8.5px] text-slate-400 font-mono">
                            <div className="space-y-0.5">
                              <span>Stroke Weight:</span>
                              <select
                                value={selectedShape.width}
                                disabled={selectedShape.isLocked}
                                onChange={(e) => {
                                  const val = parseInt(e.target.value);
                                  setShapes(prev => prev.map(s => {
                                    if (s.id === selectedShapeId) return { ...s, width: val };
                                    return s;
                                  }));
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-1 py-0.5 text-[9.5px] text-white focus:outline-none focus:border-indigo-500 cursor-pointer disabled:opacity-40"
                              >
                                {[1, 2, 3, 4, 6, 8].map(w => (
                                  <option key={w} value={w}>{w}px</option>
                                ))}
                              </select>
                            </div>

                            <div className="space-y-0.5">
                              <span>Tinge fill:</span>
                              <select
                                value={selectedShape.fill ? 'filled' : 'outline'}
                                disabled={selectedShape.isLocked || ['pencil', 'line', 'arrow', 'text'].includes(selectedShape.type)}
                                onChange={(e) => {
                                  const val = e.target.value === 'filled';
                                  setShapes(prev => prev.map(s => {
                                    if (s.id === selectedShapeId) return { ...s, fill: val };
                                    return s;
                                  }));
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-1 py-0.5 text-[9.5px] text-white focus:outline-none focus:border-indigo-500 cursor-pointer disabled:opacity-40"
                              >
                                <option value="outline">Empty</option>
                                <option value="filled">Tinge Fill</option>
                              </select>
                            </div>
                          </div>

                          <div className="grid grid-cols-2 gap-2 text-[8.5px] text-slate-400 font-mono">
                            <div className="space-y-0.5">
                              <span>Line Style:</span>
                              <select
                                value={selectedShape.dashStyle || 'solid'}
                                disabled={selectedShape.isLocked}
                                onChange={(e) => {
                                  const val = e.target.value as any;
                                  setShapes(prev => prev.map(s => {
                                    if (s.id === selectedShapeId) return { ...s, dashStyle: val };
                                    return s;
                                  }));
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-1 py-0.5 text-[9.5px] text-white focus:outline-none disabled:opacity-40"
                              >
                                <option value="solid">─ Solid</option>
                                <option value="dashed">╌ Dashed</option>
                                <option value="dotted">┈ Dotted</option>
                              </select>
                            </div>

                            <div className="space-y-0.5">
                              <span>Arrowhead:</span>
                              <select
                                value={selectedShape.arrowStyle || 'none'}
                                disabled={selectedShape.isLocked || !['line', 'arrow'].includes(selectedShape.type)}
                                onChange={(e) => {
                                  const val = e.target.value as any;
                                  setShapes(prev => prev.map(s => {
                                    if (s.id === selectedShapeId) return { ...s, arrowStyle: val };
                                    return s;
                                  }));
                                }}
                                className="w-full bg-slate-950 border border-slate-800 rounded px-1 py-0.5 text-[9.5px] text-white focus:outline-none disabled:opacity-40"
                              >
                                <option value="none">Line Only</option>
                                <option value="forward">Forward →</option>
                                <option value="backward">Backward ←</option>
                                <option value="bidirectional">Dual ↔</option>
                              </select>
                            </div>
                          </div>

                          <div className="space-y-1 pt-1.5 border-t border-indigo-950">
                            <span className="text-[8.5px] text-slate-400">Override Color Swatch:</span>
                            <div className="flex flex-wrap gap-1">
                              {WHITEBOARD_COLORS.map(c => (
                                <button
                                  key={c.hex}
                                  disabled={selectedShape.isLocked}
                                  onClick={() => {
                                    setShapes(prev => prev.map(s => {
                                      if (s.id === selectedShapeId) return { ...s, color: c.hex };
                                      return s;
                                    }));
                                  }}
                                  style={{ backgroundColor: c.hex }}
                                  className={`w-4 h-4 rounded-full border cursor-pointer hover:scale-110 transition-all disabled:opacity-40 ${
                                    selectedShape.color === c.hex ? 'ring-1 ring-white border-slate-900' : 'border-slate-800'
                                  }`}
                                  title={c.name}
                                />
                              ))}
                            </div>
                          </div>

                          <div className="flex items-center gap-1 mt-1 pt-1 border-t border-indigo-950">
                            <button
                              onClick={() => {
                                saveHistoryState(shapes);
                                const newId = `shape_${Date.now()}_dup`;
                                const dup: DrawShape = {
                                  ...selectedShape,
                                  id: newId,
                                  x1: selectedShape.x1 + 30,
                                  y1: selectedShape.y1 + 30,
                                  x2: selectedShape.x2 + 30,
                                  y2: selectedShape.y2 + 30,
                                  points: selectedShape.points ? selectedShape.points.map(p => ({ x: p.x + 30, y: p.y + 30 })) : undefined
                                };
                                setShapes(prev => [...prev, dup]);
                                setSelectedShapeId(newId);
                              }}
                              className="flex-1 py-0.5 bg-indigo-650 hover:bg-indigo-600 text-white font-mono text-[8.5px] font-bold rounded uppercase transition-all flex items-center justify-center gap-0.5 cursor-pointer"
                            >
                              <PlusCircle className="w-2.5 h-2.5" /> Dup
                            </button>
                            <button
                              onClick={() => {
                                setShapes(prev => {
                                  const current = prev.find(s => s.id === selectedShapeId);
                                  if (!current) return prev;
                                  const filtered = prev.filter(s => s.id !== selectedShapeId);
                                  return [...filtered, current];
                                });
                              }}
                              className="flex-1 py-0.5 bg-slate-800 hover:bg-slate-700 text-slate-350 font-mono text-[8.5px] rounded uppercase transition-all flex items-center justify-center gap-0.5 cursor-pointer"
                            >
                              Front
                            </button>
                          </div>
                        </>
                      )}
                    </div>
                  );
                })()
              )}

              {/* Design Presets Global Swatches Picker */}
              {!selectedShapeId && activeTool !== 'eraser' && (
                <div className="space-y-3 pt-2 border-t border-slate-900">
                  <div className="space-y-1">
                    <span className="text-[9px] text-slate-450 font-mono uppercase tracking-wider block">Palette Brush Color:</span>
                    <div className="flex flex-wrap gap-1">
                      {WHITEBOARD_COLORS.map(c => (
                        <button
                          key={c.hex}
                          onClick={() => setSelectedColor(c.hex)}
                          style={{ backgroundColor: c.hex }}
                          className={`w-5 h-5 rounded-full border cursor-pointer hover:scale-105 transition-all ${
                            selectedColor === c.hex ? 'ring-2 ring-indigo-500 border-white' : 'border-slate-850'
                          }`}
                          title={c.name}
                        />
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2">
                    <div className="space-y-0.5">
                      <span className="text-[9px] text-slate-450 font-mono">Line Thickness:</span>
                      <select
                        value={strokeWidth}
                        onChange={e => setStrokeWidth(parseInt(e.target.value))}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-[10px] text-white focus:outline-none cursor-pointer"
                      >
                        {[1, 2, 3, 4, 6, 8, 10].map(w => (
                          <option key={w} value={w}>{w}px thickness</option>
                        ))}
                      </select>
                    </div>

                    <div className="space-y-0.5">
                      <span className="text-[9px] text-slate-455 font-mono">Drawing style:</span>
                      <select
                        value={dashStyle}
                        onChange={e => setDashStyle(e.target.value as any)}
                        className="w-full bg-slate-900 border border-slate-800 rounded px-1 py-0.5 text-[10px] text-white focus:outline-none cursor-pointer"
                      >
                        <option value="solid">─ Solid Line</option>
                        <option value="dashed">╌ Dashed link</option>
                        <option value="dotted">┈ Dotted link</option>
                      </select>
                    </div>
                  </div>

                  {['rectangle', 'circle', 'cylinder', 'cloud', 'server', 'boundary'].includes(activeTool) && (
                    <div className="flex items-center justify-between py-1 bg-slate-900/45 px-2 rounded-lg border border-slate-850">
                      <span className="text-[9px] text-slate-450 font-mono uppercase">Fill volume tinge</span>
                      <input 
                        type="checkbox"
                        checked={isFilled}
                        onChange={e => setIsFilled(e.target.checked)}
                        className="w-3.5 h-3.5 rounded text-indigo-600 focus:ring-indigo-500 bg-slate-950 border-slate-800 cursor-pointer"
                      />
                    </div>
                  )}
                </div>
              )}

              {/* Advanced Eraser Hub & Brush Inspector */}
              {!selectedShapeId && activeTool === 'eraser' && (
                <div className="space-y-4 pt-2.5 border-t border-slate-900 animate-fadeIn text-slate-300">
                  <div className="bg-rose-950/20 p-3 rounded-lg border border-rose-500/20 space-y-3">
                    <div className="flex items-center gap-1.5 border-b border-rose-950/30 pb-2">
                      <Eraser className="w-4 h-4 text-rose-400 animate-bounce" />
                      <div>
                        <h4 className="text-[10px] font-mono font-bold uppercase tracking-wider text-rose-300">Eraser Studio</h4>
                        <p className="text-[8px] text-slate-500 font-mono">Select eraser brush type & size</p>
                      </div>
                    </div>

                    {/* Dynamic Eraser Type Selection Cards */}
                    <div className="space-y-1.5">
                      <span className="text-[9px] text-slate-500 font-mono uppercase tracking-wider block">1. Select Eraser Type:</span>
                      <div className="grid grid-cols-1 gap-1.5">
                        {[
                          { id: 'point', label: '🎯 Point Click Eraser', desc: 'Click individual shape element to vanish it instantly.', badge: 'Snaps Shape' },
                          { id: 'area', label: '🖌️ Continuous Swipe Eraser', desc: 'Sweep / drag mouse brush cursor to clear shapes within range.', badge: 'Sweeps Brush' },
                          { id: 'all', label: '🧹 Wipe Out Canvas', desc: 'Clears the entire active sketch drawing canvas.', badge: 'Full Purge' },
                        ].map(typeOpt => (
                          <button
                            key={typeOpt.id}
                            onClick={() => setEraserType(typeOpt.id as any)}
                            className={`p-2 rounded-lg text-left border flex items-start gap-2.5 transition-all cursor-pointer ${
                              eraserType === typeOpt.id
                                ? 'bg-rose-950/40 border-rose-500 text-rose-200'
                                : 'bg-slate-900/40 border-slate-850 text-slate-400 hover:border-slate-700 hover:text-slate-350'
                            }`}
                          >
                            <div className="mt-0.5 shrink-0">
                              <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center ${
                                eraserType === typeOpt.id ? 'border-rose-400 bg-rose-950/20' : 'border-slate-800'
                              }`}>
                                {eraserType === typeOpt.id && (
                                  <div className="w-1.5 h-1.5 rounded-full bg-rose-400" />
                                )}
                              </div>
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center justify-between gap-1">
                                <span className="text-[10px] font-mono font-bold leading-tight truncate">{typeOpt.label}</span>
                                <span className={`text-[7.5px] px-1 font-mono rounded leading-none shrink-0 ${
                                  eraserType === typeOpt.id 
                                    ? 'bg-rose-500/20 text-rose-300 border border-rose-500/30' 
                                    : 'bg-slate-950 text-slate-500'
                                }`}>{typeOpt.badge}</span>
                              </div>
                              <p className="text-[8.5px] leading-tight text-slate-500 mt-0.5 font-sans">{typeOpt.desc}</p>
                            </div>
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* Adjustable Brush Size range slider (ONLY for Area/Swipe mode) */}
                    {eraserType === 'area' && (
                      <div className="space-y-1.5 pt-1.5 border-t border-rose-950/20">
                        <div className="flex items-center justify-between text-[8px] font-mono text-slate-400">
                          <span className="uppercase">2. Brush Radius Width:</span>
                          <span className="px-1 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-900/30 text-[8.5px] font-bold">{eraserSize}px</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <input
                            type="range"
                            min="10"
                            max="100"
                            step="5"
                            value={eraserSize}
                            onChange={(e) => setEraserSize(parseInt(e.target.value))}
                            className="w-full h-1 bg-slate-950 rounded-lg appearance-none cursor-pointer accent-rose-500 border border-slate-850"
                          />
                        </div>
                        <div className="flex justify-between text-[7.5px] font-mono text-slate-500">
                          <span>10px (Tiny)</span>
                          <span>55px (Medium)</span>
                          <span>100px (Huge)</span>
                        </div>
                      </div>
                    )}

                    {/* Quick wipes direct trigger for 'all' mode */}
                    {eraserType === 'all' && (
                      <div className="space-y-2 pt-2 border-t border-rose-950/20 animate-slideDown">
                        <button
                          onClick={() => {
                            if (shapes.length === 0) return;
                            if (confirm('Are you sure you want to clear all drawing shapes from the canvas? This action is undoable.')) {
                              saveHistoryState(shapes);
                              setShapes([]);
                            }
                          }}
                          disabled={shapes.length === 0}
                          className="w-full py-2 bg-rose-600 hover:bg-rose-500 text-white font-mono text-[10px] font-bold rounded-lg uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow border border-rose-550 disabled:opacity-40 disabled:cursor-not-allowed"
                        >
                          <Trash2 className="w-3.5 h-3.5" /> Purge Everything Now
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* Grid & Alignment configuration */}
              <div className="space-y-2 pt-2 border-t border-slate-900">
                <div className="flex items-center justify-between py-1 bg-slate-900/40 px-2 rounded-lg border border-slate-850 text-slate-400 font-mono text-[9px]">
                  <span className="uppercase flex items-center gap-1.5">
                    <Grid className="w-3.5 h-3.5 text-indigo-400" /> Snap Grid Matrix
                  </span>
                  <input 
                    type="checkbox"
                    checked={showGrid}
                    onChange={e => setShowGrid(e.target.checked)}
                    className="w-4 h-4 text-indigo-500 cursor-pointer"
                  />
                </div>

                <div className="grid grid-cols-2 gap-1.5 bg-slate-900/40 p-1.5 rounded-lg border border-slate-850 text-[10px] text-slate-450 font-mono">
                  <div className="space-y-0.5 col-span-1">
                    <span>Align Gap:</span>
                    <select
                      value={gridSpacing}
                      onChange={e => setGridSpacing(parseInt(e.target.value))}
                      className="w-full bg-slate-950 border border-slate-800 rounded px-1 py-0.5 text-[9.5px] text-white focus:outline-none cursor-pointer"
                    >
                      <option value={10}>10px</option>
                      <option value={20}>20px</option>
                      <option value={30}>30px</option>
                      <option value={40}>40px</option>
                    </select>
                  </div>

                  <div className="space-y-0.5 col-span-1">
                    <span>Smart Align:</span>
                    <div className="flex items-center h-6 justify-center bg-slate-950 rounded border border-slate-800">
                      <input 
                        type="checkbox"
                        checked={snapToGrid}
                        onChange={e => setSnapToGrid(e.target.checked)}
                        className="w-3.5 h-3.5 text-indigo-500 cursor-pointer"
                      />
                    </div>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* TAB 2 CONTENT: OVER 70+ SYSTEM MODULE TEMPLATE PRESETS */}
          {activeTab === 'modules' && (
            <div className="space-y-3.5 animate-fadeIn">
              
              {/* Search Bar for items */}
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 font-mono uppercase">Quick Search (70+ System components):</span>
                <input
                  type="text"
                  value={presetSearch}
                  onChange={e => setPresetSearch(e.target.value)}
                  placeholder="e.g. Postgres, Lambda, Kafka..."
                  className="w-full bg-slate-900 border border-slate-850 rounded-lg px-2.5 py-1.5 text-xs text-white placeholder-slate-500 font-mono focus:outline-none focus:ring-1 focus:ring-indigo-500"
                />
              </div>

              {/* Collapsible presets list */}
              <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1">
                {SENIOR_SYSTEM_MODULES_CATEGORIES.map(category => {
                  const filteredItems = category.items.filter(item => {
                    const term = presetSearch.toLowerCase();
                    return item.label.toLowerCase().includes(term) || item.tech.toLowerCase().includes(term) || item.desc.toLowerCase().includes(term);
                  });

                  if (presetSearch && filteredItems.length === 0) return null;

                  const isExpanded = expandedCategory === category.name || !!presetSearch;

                  return (
                    <div key={category.name} className="border border-slate-900 bg-[#0c101d]/35 rounded-lg overflow-hidden">
                      <button
                        onClick={() => setExpandedCategory(isExpanded ? null : category.name)}
                        className="w-full flex items-center justify-between p-2 py-1.5 font-mono text-[9px] font-bold text-slate-300 uppercase tracking-tight bg-slate-900 hover:bg-slate-850/70 border-b border-slate-950 text-left transition-colors"
                      >
                        <span className="truncate">{category.name}</span>
                        <span className="text-[8px] bg-slate-955 text-indigo-400 px-1 py-0.2 rounded font-sans shrink-0 ml-1">
                          {filteredItems.length}
                        </span>
                      </button>

                      {isExpanded && (
                        <div className="p-1 px-1.5 space-y-1 animate-fadeIn">
                          {filteredItems.map(item => (
                            <button
                              key={item.label}
                              onClick={() => dropSystemModuleToBoard(item)}
                              className="w-full text-left p-1.5 rounded border border-slate-900 hover:border-indigo-500/40 bg-slate-950/60 hover:bg-slate-900/60 flex items-start gap-2 transition-all cursor-pointer group"
                              title={`Click to drop: ${item.desc}`}
                            >
                              <span 
                                className="w-1.5 h-6 rounded-full shrink-0 group-hover:scale-y-110 transition-transform mt-0.5" 
                                style={{ backgroundColor: item.color }} 
                              />
                              <div className="min-w-0 flex-1">
                                <div className="flex justify-between items-center gap-1.5 min-w-0">
                                  <span className="text-[10px] font-bold text-slate-200 group-hover:text-indigo-300 transition-colors truncate">{item.label}</span>
                                  <span className="text-[7.5px] bg-[#1a1f33] text-indigo-350 px-1.5 py-0.2 rounded font-mono shrink-0 uppercase tracking-tight truncate border border-slate-850">{item.tech.split(' ')[0]}</span>
                                </div>
                                <p className="text-[7.5px] text-slate-500 leading-none truncate mt-0.5">{item.desc}</p>
                              </div>
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>

              <div className="bg-slate-900/30 p-2.5 border border-slate-900 rounded-lg text-[9px] text-slate-500 space-y-1">
                <p className="font-mono text-indigo-400 font-bold uppercase flex items-center gap-1">
                  <Award className="w-3 h-3 text-indigo-400" /> Senior Architect Presets:
                </p>
                <p className="leading-tight">Click any blueprint module to inject it into your active viewport frame. You can then reposition and double-click to adjust labels.</p>
              </div>

            </div>
          )}

          {/* TAB 3 CONTENT: 50+ STYLED COMMUNICATION PROTOCOLS */}
          {activeTab === 'protocols' && (
            <div className="space-y-4 animate-fadeIn">
              
              <div className="space-y-1">
                <span className="text-[9px] text-slate-500 font-mono uppercase block">Active Transmission Protocols (50+ styles):</span>
                <p className="text-[8px] text-slate-500 leading-tight">These load standard industry styles directly. Clicking drops a ready-made connector arrow!</p>
              </div>

              <div className="space-y-1.5 max-h-[350px] overflow-y-auto pr-1">
                {['Client-to-Edge', 'Internal RPC', 'Event-Streaming', 'DB-Storage', 'Telemetry-Log', 'Bridges'].map(group => {
                  const itemsInGroup = NETWORK_PROTOCOLS.filter(p => p.category === group);
                  return (
                    <div key={group} className="space-y-1 border-t border-slate-900 pt-2 first:border-0 first:pt-0">
                      <span className="text-[8px] text-indigo-400 font-mono tracking-widest font-bold uppercase block mb-1">{group} flows</span>
                      <div className="grid grid-cols-1 gap-1">
                        {itemsInGroup.map(proto => (
                          <button
                            key={proto.name}
                            onClick={() => dropCommunicationProtocolToBoard(proto)}
                            className="bg-[#0b0e15] border border-slate-900 hover:border-slate-800 p-1.5 rounded text-left flex items-center justify-between gap-2 cursor-pointer hover:bg-slate-900/40 group transition-colors"
                            title={proto.desc}
                          >
                            <div className="min-w-0">
                              <span className="text-[9.5px] font-mono font-bold text-slate-350 group-hover:text-white transition-colors">{proto.name}</span>
                              <p className="text-[7px] text-slate-500 leading-none truncate mt-0.5">{proto.desc}</p>
                            </div>
                            <span 
                              className={`text-[8.5px] px-1 rounded font-mono font-bold shrink-0`}
                              style={{ color: proto.color, border: `1px solid ${proto.color}50` }}
                            >
                              {proto.dash.toUpperCase()}
                            </span>
                          </button>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          )}

          {/* INTERACTION MODE CO-PANEL OVERLAYS */}
          
          {/* SIMULATION BENCH CONTROL */}
          {interactionMode === 'simulate' && (
            <div className="space-y-2.5 pt-3 border-t border-slate-900 bg-emerald-950/10 p-2.5 rounded-lg border border-emerald-500/15 animate-fadeIn shrink-0">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest flex items-center gap-1.5">
                  <Activity className="w-3.5 h-3.5 text-emerald-400 animate-pulse" />
                  Telemetry Benchmark
                </span>
                <span className="text-[8px] bg-emerald-955 text-emerald-300 font-mono py-0.2 px-1.5 rounded animate-pulse">
                  SIM ACTIVE
                </span>
              </div>

              {/* Speed Controller */}
              <div className="grid grid-cols-2 gap-2 text-[9px] text-slate-450 font-mono">
                <div className="space-y-0.5">
                  <span>Transfer Speed:</span>
                  <select
                    value={simPacketSpeed}
                    onChange={e => setSimPacketSpeed(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-850 rounded px-1 py-0.5 text-[9px] text-slate-200 focus:outline-none"
                  >
                    <option value="5s">0.2x (Slow Sync)</option>
                    <option value="3s">0.5x (Calibrated)</option>
                    <option value="2s">1.0x (Standard)</option>
                    <option value="1s">2.0x (Sustained)</option>
                    <option value="0.5s">4.0x (Stress Limit)</option>
                  </select>
                </div>

                <div className="space-y-0.5">
                  <span>Packet Size:</span>
                  <select
                    className="w-full bg-slate-950 border border-slate-850 rounded px-1 py-0.5 text-[9px] text-slate-200 focus:outline-none"
                  >
                    <option value="64">64 KB (MTU)</option>
                    <option value="1024">1 MB Payload</option>
                    <option value="2048">2 MB Federated</option>
                  </select>
                </div>
              </div>

              {/* Console log display */}
              <div className="bg-black/80 font-mono p-2 rounded border border-slate-850 text-[7px] text-emerald-500 leading-tight space-y-1 min-h-[55px] select-text">
                <p className="text-slate-500 text-[6.5px]">── LIVE SYNTHETIC EVENT POOL ──</p>
                <p className="truncate">▶ INGRESS: CF Edge Worker SSL Cert verified (HTTP/3)</p>
                <p className="truncate">▶ GATEWAY: Dispatched 14 RPC packets through gRPC</p>
                <p className="truncate">▶ SQL: Postgres primary transaction committed (Lag 1.4ms)</p>
              </div>
            </div>
          )}

          {/* SECURITY & IACOB CODE REVIEW ADVISOR */}
          {interactionMode === 'audit' && (
            <div className="space-y-3 pt-3 border-t border-slate-900 bg-rose-950/10 p-2.5 rounded-lg border border-rose-500/15 animate-fadeIn shrink-0">
              <span className="text-[10px] font-mono font-bold text-rose-400 uppercase tracking-widest flex items-center gap-1.5">
                <Radio className="w-3.5 h-3.5 text-rose-400" />
                IaC Copilot & Advisor
              </span>

              {/* Audit analysis output boxes */}
              <div className="text-[9px] font-sans leading-tight text-slate-400 space-y-1">
                <p className="flex items-start gap-1">
                  <span className="text-[8px] bg-rose-950 text-rose-400 font-bold rounded px-1">SECURITY</span>
                  <span>Enforce mTLS on all internal gRPC and PostgreSQL connections inside isolation boundaries.</span>
                </p>
                <p className="flex items-start gap-1">
                  <span className="text-[8px] bg-emerald-950 text-emerald-400 font-bold rounded px-1">RESILIENCE</span>
                  <span>Redis caching should utilize Read-Aside with primary/replica clusters for multi-pod stability.</span>
                </p>
              </div>

              {/* Generate Mermaid button options */}
              <div className="space-y-1.5 pt-1 border-t border-slate-900">
                <button
                  onClick={() => {
                    const mermaidString = generateMermaidString();
                    navigator.clipboard.writeText(mermaidString);
                    setCopiedMermaid(true);
                    setTimeout(() => setCopiedMermaid(false), 2000);
                  }}
                  className="w-full bg-[#1b1c2b] hover:bg-slate-800 border border-slate-800 text-[9.5px] py-1 px-2 font-mono font-bold rounded-lg text-indigo-300 transition-colors flex items-center justify-center gap-1.5 cursor-pointer leading-none"
                  title="Copy Diagram to Mermaid flow structure"
                >
                  <FileCode className="w-3.5 h-3.5 text-indigo-400" />
                  <span>{copiedMermaid ? "✓ Copied Blueprint Code!" : "Copy Live Mermaid Script"}</span>
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Global Blueprint Operations */}
        <div className="space-y-1 pt-2 border-t border-slate-900 shrink-0">
          <button 
            onClick={() => setShowExportModal(true)}
            className="w-full bg-[#1b1c2b] hover:bg-slate-800 text-slate-200 border border-slate-800 p-2 font-bold tracking-tight rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer font-sans text-xs"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Export Pro Whiteboard...</span>
          </button>
          
          <button 
            onClick={() => setShowResetModal(true)}
            className="w-full select-none text-slate-500 hover:text-white border border-transparent hover:bg-rose-955/20 p-1.5 rounded-lg flex items-center justify-center gap-1 transition-colors cursor-pointer font-mono text-[10px]"
            title="Erase or configurable reset options"
          >
            <Trash2 className="w-3 h-3 text-rose-500" />
            <span>Reset Sketch Board...</span>
          </button>
        </div>

      </div>

      {/* RIGHT WORKSPACE WHITEBOARD DRAG DRAW CANVAS */}
      <div className="flex-grow h-full flex flex-col relative overflow-hidden min-h-0 min-w-0" ref={boardRef}>
        
        {/* Floating actions board bar */}
        <div className="absolute top-4 left-4 right-4 z-40 flex justify-between gap-4 pointer-events-none">
          <div className="flex items-center gap-2 bg-slate-950/85 backdrop-blur-md border border-slate-850 p-2 px-3.5 rounded-xl shadow-lg pointer-events-auto shrink-0">
            <span className="w-2 h-2 rounded-full bg-indigo-500 animate-pulse shrink-0" />
            <span className="text-xs font-mono font-extrabold uppercase tracking-widest text-indigo-400">
              BOARD ACTIVE: {boardContext === 'global' ? 'Global Space' : `Component: ${nodes.find(n => n.id === boardContext)?.label || boardContext}`}
            </span>
          </div>

          <div className="flex items-center gap-2 bg-slate-950/85 backdrop-blur-md border border-slate-850 p-1 px-2 rounded-xl shadow-lg pointer-events-auto select-none shrink-0 text-slate-350">
            <button
              onClick={handleUndo}
              disabled={!(undoStack[boardContext] && undoStack[boardContext].length > 0)}
              className="p-1 px-2 rounded hover:bg-slate-900 disabled:opacity-30 disabled:hover:bg-transparent text-xs hover:text-white transition-colors cursor-pointer flex items-center gap-1 font-mono font-bold"
              title="Undo sketch action"
            >
              <Undo2 className="w-3.5 h-3.5 text-rose-450" />
              <span>Undo</span>
            </button>
            <div className="w-px h-4 bg-slate-800" />
            
            <button
              onClick={handleRedo}
              disabled={!(redoStack[boardContext] && redoStack[boardContext].length > 0)}
              className="p-1 px-2 rounded hover:bg-slate-900 disabled:opacity-30 disabled:hover:bg-transparent text-xs hover:text-white transition-colors cursor-pointer flex items-center gap-1 font-mono font-bold"
              title="Redo sketch action"
            >
              <Redo2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Redo</span>
            </button>

            <div className="w-px h-4 bg-slate-800" />

            <button
              onClick={() => handleZoom(1.15)}
              className="p-1.5 rounded hover:bg-slate-900 cursor-pointer"
              title="Zoom In"
            >
              <ZoomIn className="w-3.5 h-3.5 text-indigo-400" />
            </button>
            
            <button
              onClick={() => handleZoom(0.85)}
              className="p-1.5 rounded hover:bg-slate-900 cursor-pointer"
              title="Zoom Out"
            >
              <ZoomOut className="w-3.5 h-3.5 text-indigo-400" />
            </button>

            <button
              onClick={handleResetViewport}
              className="p-1.5 rounded hover:bg-slate-900 text-[10px] font-mono cursor-pointer font-bold"
              title="Reset view standard dimensions"
            >
              <Maximize2 className="w-3.5 h-3.5 text-indigo-400" />
            </button>
          </div>
        </div>

        {/* Core Draw Layer SVG element canvas */}
        <svg
          id="drawboard-svg-element"
          className="w-full h-full relative cursor-crosshair bg-[#05060a]/90 select-none outline-none overflow-hidden"
          onMouseDown={handlePointerDown}
          onMouseMove={handlePointerMove}
          onMouseUp={handlePointerUp}
          onMouseLeave={handlePointerUp}
          onTouchStart={handlePointerDown}
          onTouchMove={handlePointerMove}
          onTouchEnd={handlePointerUp}
        >
          {/* Grid pattern elements definitions */}
          <defs>
            {showGrid && (
              <pattern id="dotGrid" width="20" height="20" patternUnits="userSpaceOnUse">
                <circle cx="2" cy="2" r="1.0" fill="#2d3748" opacity="0.65" />
              </pattern>
            )}
            
            {/* Arrowhead marker for Flow connector lines */}
            <marker
              id="arrow-head-marker"
              viewBox="0 0 10 10"
              refX="6"
              refY="5"
              markerWidth="8"
              markerHeight="8"
              orient="auto-start-reverse"
            >
              <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={selectedColor} />
            </marker>
            {WHITEBOARD_COLORS.map(c => {
              const hex = c.hex.replace('#', '');
              return (
                <marker
                  key={`marker-${hex}`}
                  id={`arrow-head-marker-${hex}`}
                  viewBox="0 0 10 10"
                  refX="6"
                  refY="5"
                  markerWidth="8"
                  markerHeight="8"
                  orient="auto-start-reverse"
                >
                  <path d="M 0 1.5 L 8 5 L 0 8.5 z" fill={c.hex} />
                </marker>
              );
            })}
          </defs>

          {/* Grid pattern alignment filler */}
          {showGrid && (
            <rect width="100%" height="100%" fill="url(#dotGrid)" />
          )}

          {/* Nested transform canvas viewport */}
          <g transform={`translate(${panOffset.x}, ${panOffset.y}) scale(${zoom})`}>
             {/* Paint all stored shape paths */}
            {shapes.map((s) => {
              const isSelected = activeTool === 'select' && s.id === selectedShapeId;
              
              const sDash = s.dashStyle === 'dashed' ? '6 4' : s.dashStyle === 'dotted' ? '2 3' : undefined;
              
              const selectionProps = isSelected ? {
                strokeDasharray: '3 2',
                filter: 'drop-shadow(0 0 5px rgba(99,102,241,0.8))'
              } : sDash ? {
                strokeDasharray: sDash
              } : {};

              const drawColor = s.color;

              // Setup line marker configurations
              const colorHex = s.color.replace('#', '');
              const markerEnd = (s.arrowStyle === 'forward' || s.arrowStyle === 'bidirectional') ? `url(#arrow-head-marker-${colorHex})` : undefined;
              const markerStart = (s.arrowStyle === 'backward' || s.arrowStyle === 'bidirectional') ? `url(#arrow-head-marker-${colorHex})` : undefined;

              if (s.type === 'pencil' && s.points && s.points.length > 0) {
                // Generate SVG Path data coordinates automatically
                const pathData = s.points.reduce((acc, p, idx) => {
                  return acc + `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
                }, '');

                return (
                  <path
                    key={s.id}
                    d={pathData}
                    fill="none"
                    stroke={drawColor}
                    strokeWidth={s.width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    {...selectionProps}
                  />
                );
              }

              if (s.type === 'rectangle') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const width = Math.max(1, Math.abs(s.x2 - s.x1));
                const height = Math.max(1, Math.abs(s.y2 - s.y1));

                return (
                  <g key={s.id}>
                    <rect
                      x={x}
                      y={y}
                      width={width}
                      height={height}
                      rx="4"
                      fill={s.fill ? `${drawColor}15` : 'none'}
                      stroke={drawColor}
                      strokeWidth={s.width}
                      {...selectionProps}
                    />
                    {s.text && renderTextLines(s.text, x + width / 2, y + height / 2, 11)}
                  </g>
                );
              }

              if (s.type === 'circle') {
                const cx = (s.x1 + s.x2) / 2;
                const cy = (s.y1 + s.y2) / 2;
                const r = Math.max(1, Math.hypot(s.x2 - s.x1, s.y2 - s.y1) / 2);

                return (
                  <g key={s.id}>
                    <circle
                      cx={cx}
                      cy={cy}
                      r={r}
                      fill={s.fill ? `${drawColor}15` : 'none'}
                      stroke={drawColor}
                      strokeWidth={s.width}
                      {...selectionProps}
                    />
                    {s.text && renderTextLines(s.text, cx, cy, 11)}
                  </g>
                );
              }

              if (s.type === 'cylinder') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const w = Math.max(15, Math.abs(s.x2 - s.x1));
                const h = Math.max(15, Math.abs(s.y2 - s.y1));
                const rx = w / 2;
                const ry = Math.min(h / 4, 15);

                const mainCylPath = `M ${x + w} ${y + ry} L ${x + w} ${y + h - ry} A ${rx} ${ry} 0 0 1 ${x} ${y + h - ry} L ${x} ${y + ry}`;

                return (
                  <g key={s.id} color={drawColor}>
                    {/* cylinder bottom/sides path */}
                    <path
                      d={mainCylPath}
                      fill={s.fill ? `${drawColor}15` : 'none'}
                      stroke={drawColor}
                      strokeWidth={s.width}
                      {...selectionProps}
                    />
                    {/* cylinder top lid ellipse */}
                    <ellipse
                      cx={x + rx}
                      cy={y + ry}
                      rx={rx}
                      ry={ry}
                      fill={s.fill ? `${drawColor}25` : 'none'}
                      stroke={drawColor}
                      strokeWidth={s.width}
                      {...selectionProps}
                    />
                    {s.text && renderTextLines(s.text, x + rx, y + h / 2, 11)}
                  </g>
                );
              }

              if (s.type === 'cloud') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const w = Math.max(15, Math.abs(s.x2 - s.x1));
                const h = Math.max(15, Math.abs(s.y2 - s.y1));

                // A gorgeous comic cloud outline
                const mainCloudPath = `M ${x + w * 0.25} ${y + h * 0.75}
                  A ${w * 0.18} ${h * 0.18} 0 0 1 ${x + w * 0.12} ${y + h * 0.45}
                  A ${w * 0.18} ${h * 0.18} 0 0 1 ${x + w * 0.38} ${y + h * 0.2}
                  A ${w * 0.24} ${h * 0.24} 0 0 1 ${x + w * 0.72} ${y + h * 0.22}
                  A ${w * 0.2} ${h * 0.2} 0 0 1 ${x + w * 0.88} ${y + h * 0.52}
                  A ${w * 0.18} ${h * 0.18} 0 0 1 ${x + w * 0.72} ${y + h * 0.78}
                  A ${w * 0.18} ${h * 0.18} 0 0 1 ${x + w * 0.25} ${y + h * 0.75} Z`;

                return (
                  <g key={s.id}>
                    <path
                      d={mainCloudPath}
                      fill={s.fill ? `${drawColor}15` : 'none'}
                      stroke={drawColor}
                      strokeWidth={s.width}
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      {...selectionProps}
                    />
                    {s.text && renderTextLines(s.text, x + w / 2, y + h / 2, 11)}
                  </g>
                );
              }

              if (s.type === 'server') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const w = Math.max(15, Math.abs(s.x2 - s.x1));
                const h = Math.max(15, Math.abs(s.y2 - s.y1));

                const bladeHeight = h / 3.4;
                const gap = h / 12;

                return (
                  <g key={s.id}>
                    {[0, 1, 2].map((idx) => {
                      const by = y + idx * (bladeHeight + gap);
                      return (
                        <g key={idx}>
                          <rect
                            x={x}
                            y={by}
                            width={w}
                            height={bladeHeight}
                            rx="2"
                            fill={s.fill ? `${drawColor}20` : 'none'}
                            stroke={drawColor}
                            strokeWidth={s.width}
                            {...selectionProps}
                          />
                          {/* LED circles */}
                          <circle cx={x + 6} cy={by + bladeHeight / 2} r="1.5" fill={drawColor} />
                          <circle cx={x + 12} cy={by + bladeHeight / 2} r="1.5" fill="#10b981" />
                        </g>
                      );
                    })}
                    {s.text && renderTextLines(s.text, x + w / 2, y - 10, 10)}
                  </g>
                );
              }

              if (s.type === 'boundary') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const w = Math.max(15, Math.abs(s.x2 - s.x1));
                const h = Math.max(15, Math.abs(s.y2 - s.y1));

                return (
                  <g key={s.id}>
                    <rect
                      x={x}
                      y={y}
                      width={w}
                      height={h}
                      rx="8"
                      fill={s.fill ? `${drawColor}0a` : 'none'}
                      stroke={drawColor}
                      strokeWidth={s.width}
                      strokeDasharray="6 4"
                      {...selectionProps}
                    />
                    {s.text && renderTextLines(s.text.toUpperCase(), x + w / 2, y + h / 2, 10, drawColor)}
                  </g>
                );
              }

              if (s.type === 'line' || s.type === 'arrow') {
                return (
                  <g key={s.id} color={drawColor}>
                    <line
                      x1={s.x1}
                      y1={s.y1}
                      x2={s.x2}
                      y2={s.y2}
                      stroke={drawColor}
                      strokeWidth={s.width}
                      strokeLinecap="round"
                      markerEnd={markerEnd}
                      markerStart={markerStart}
                      {...selectionProps}
                    />
                    {s.text && renderTextLines(s.text, (s.x1 + s.x2) / 2, (s.y1 + s.y2) / 2 - 8, 10)}
                    {interactionMode === 'simulate' && (
                      <circle r="4.5" fill="#a855f7" className="filter drop-shadow-[0_0_4px_#c084fc]">
                        <animate attributeName="cx" from={s.x1} to={s.x2} dur={simPacketSpeed} repeatCount="indefinite" />
                        <animate attributeName="cy" from={s.y1} to={s.y2} dur={simPacketSpeed} repeatCount="indefinite" />
                      </circle>
                    )}
                  </g>
                );
              }

              if (s.type === 'text' && s.text) {
                return (
                  <text
                    key={s.id}
                    x={s.x1}
                    y={s.y1}
                    fill={drawColor}
                    fontSize="13px"
                    fontWeight="bold"
                    fontFamily="monospace"
                    className="select-none pointer-events-none"
                    filter={isSelected ? 'drop-shadow(0 0 3px rgba(255,255,255,0.3))' : ''}
                  >
                    {s.text}
                  </text>
                );
              }

              return null;
            })}

            {/* Render temporary live shape while actively drawing */}
            {currentShape && (() => {
              const s = currentShape;
              const drawColor = s.color;
              
              const sDash = s.dashStyle === 'dashed' ? '6 4' : s.dashStyle === 'dotted' ? '2 3' : undefined;
              const tempDashProps = sDash ? { strokeDasharray: sDash } : {};

              const colorHex = s.color.replace('#', '');
              const markerEnd = (s.arrowStyle === 'forward' || s.arrowStyle === 'bidirectional') ? `url(#arrow-head-marker-${colorHex})` : undefined;
              const markerStart = (s.arrowStyle === 'backward' || s.arrowStyle === 'bidirectional') ? `url(#arrow-head-marker-${colorHex})` : undefined;

              if (s.type === 'pencil' && s.points && s.points.length > 0) {
                const pathData = s.points.reduce((acc, p, idx) => {
                  return acc + `${idx === 0 ? 'M' : 'L'} ${p.x.toFixed(1)} ${p.y.toFixed(1)} `;
                }, '');

                return (
                  <path
                    d={pathData}
                    fill="none"
                    stroke={drawColor}
                    strokeWidth={s.width}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    opacity="0.8"
                  />
                );
              }

              if (s.type === 'rectangle') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const width = Math.max(1, Math.abs(s.x2 - s.x1));
                const height = Math.max(1, Math.abs(s.y2 - s.y1));

                return (
                  <rect
                    x={x}
                    y={y}
                    width={width}
                    height={height}
                    rx="4"
                    fill={s.fill ? `${drawColor}15` : 'none'}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    opacity="0.85"
                    {...tempDashProps}
                  />
                );
              }

              if (s.type === 'circle') {
                const cx = (s.x1 + s.x2) / 2;
                const cy = (s.y1 + s.y2) / 2;
                const r = Math.max(1, Math.hypot(s.x2 - s.x1, s.y2 - s.y1) / 2);

                return (
                  <circle
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={s.fill ? `${drawColor}15` : 'none'}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    opacity="0.85"
                    {...tempDashProps}
                  />
                );
              }

              if (s.type === 'cylinder') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const w = Math.max(15, Math.abs(s.x2 - s.x1));
                const h = Math.max(15, Math.abs(s.y2 - s.y1));
                const rx = w / 2;
                const ry = Math.min(h / 4, 15);

                const mainCylPath = `M ${x + w} ${y + ry} L ${x + w} ${y + h - ry} A ${rx} ${ry} 0 0 1 ${x} ${y + h - ry} L ${x} ${y + ry}`;

                return (
                  <g color={drawColor} opacity="0.8">
                    <path
                      d={mainCylPath}
                      fill={s.fill ? `${drawColor}15` : 'none'}
                      stroke={drawColor}
                      strokeWidth={s.width}
                      {...tempDashProps}
                    />
                    <ellipse
                      cx={x + rx}
                      cy={y + ry}
                      rx={rx}
                      ry={ry}
                      fill={s.fill ? `${drawColor}25` : 'none'}
                      stroke={drawColor}
                      strokeWidth={s.width}
                      {...tempDashProps}
                    />
                  </g>
                );
              }

              if (s.type === 'cloud') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const w = Math.max(15, Math.abs(s.x2 - s.x1));
                const h = Math.max(15, Math.abs(s.y2 - s.y1));

                const mainCloudPath = `M ${x + w * 0.25} ${y + h * 0.75}
                  A ${w * 0.18} ${h * 0.18} 0 0 1 ${x + w * 0.12} ${y + h * 0.45}
                  A ${w * 0.18} ${h * 0.18} 0 0 1 ${x + w * 0.38} ${y + h * 0.2}
                  A ${w * 0.24} ${h * 0.24} 0 0 1 ${x + w * 0.72} ${y + h * 0.22}
                  A ${w * 0.2} ${h * 0.2} 0 0 1 ${x + w * 0.88} ${y + h * 0.52}
                  A ${w * 0.18} ${h * 0.18} 0 0 1 ${x + w * 0.72} ${y + h * 0.78}
                  A ${w * 0.18} ${h * 0.18} 0 0 1 ${x + w * 0.25} ${y + h * 0.75} Z`;

                return (
                  <path
                    d={mainCloudPath}
                    fill={s.fill ? `${drawColor}15` : 'none'}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    opacity="0.8"
                    {...tempDashProps}
                  />
                );
              }

              if (s.type === 'server') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const w = Math.max(15, Math.abs(s.x2 - s.x1));
                const h = Math.max(15, Math.abs(s.y2 - s.y1));

                const bladeHeight = h / 3.4;
                const gap = h / 12;

                return (
                  <g opacity="0.8">
                    {[0, 1, 2].map((idx) => {
                      const by = y + idx * (bladeHeight + gap);
                      return (
                        <rect
                          key={idx}
                          x={x}
                          y={by}
                          width={w}
                          height={bladeHeight}
                          rx="2"
                          fill={s.fill ? `${drawColor}20` : 'none'}
                          stroke={drawColor}
                          strokeWidth={s.width}
                          {...tempDashProps}
                        />
                      );
                    })}
                  </g>
                );
              }

              if (s.type === 'boundary') {
                const x = Math.min(s.x1, s.x2);
                const y = Math.min(s.y1, s.y2);
                const w = Math.max(15, Math.abs(s.x2 - s.x1));
                const h = Math.max(15, Math.abs(s.y2 - s.y1));

                return (
                  <rect
                    x={x}
                    y={y}
                    width={w}
                    height={h}
                    rx="8"
                    fill={s.fill ? `${drawColor}0a` : 'none'}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    strokeDasharray="6 4"
                    opacity="0.7"
                  />
                );
              }

              if (s.type === 'line' || s.type === 'arrow') {
                return (
                  <line
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    strokeLinecap="round"
                    markerEnd={markerEnd}
                    markerStart={markerStart}
                    opacity="0.85"
                    {...tempDashProps}
                  />
                );
              }

              return null;
            })}

            {/* Draw floating eraser cursor preview circle */}
            {activeTool === 'eraser' && eraserHoverCoords && (
              <circle
                cx={eraserHoverCoords.x}
                cy={eraserHoverCoords.y}
                r={eraserType === 'area' ? eraserSize : eraserType === 'all' ? 12 : 8}
                fill={eraserType === 'area' ? 'rgba(239, 68, 68, 0.15)' : eraserType === 'all' ? 'rgba(239, 68, 68, 0.25)' : 'none'}
                stroke="#ef4444"
                strokeWidth={1.5}
                strokeDasharray="4 3"
                className="animate-pulse"
                style={{ pointerEvents: 'none', animationDuration: '2s' }}
              />
            )}

            {/* Visual alignment guides */}
            {activeGuides.x !== null && (
              <line
                x1={activeGuides.x}
                y1={-10000}
                x2={activeGuides.x}
                y2={10000}
                stroke="#6366f1"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                style={{ pointerEvents: 'none' }}
              />
            )}
            {activeGuides.y !== null && (
              <line
                x1={-10000}
                y1={activeGuides.y}
                x2={10000}
                y2={activeGuides.y}
                stroke="#6366f1"
                strokeWidth={1.5}
                strokeDasharray="4 4"
                style={{ pointerEvents: 'none' }}
              />
            )}

            {/* Selection outlines and lock indicators */}
            {activeTool === 'select' && selectedShapeIds.map(id => {
              const s = shapes.find(sh => sh.id === id);
              if (!s) return null;
              
              const x = Math.min(s.x1, s.x2);
              const y = Math.min(s.y1, s.y2);
              const w = Math.max(10, Math.abs(s.x2 - s.x1));
              const h = Math.max(10, Math.abs(s.y2 - s.y1));
              
              const rightX = s.x2;
              const bottomY = s.y2;
              
              return (
                <g key={`select_bounds_${s.id}`} style={{ pointerEvents: 'none' }}>
                  {/* Outer selection border */}
                  <rect
                    x={x - 4}
                    y={y - 4}
                    width={w + 8}
                    height={h + 8}
                    fill="none"
                    stroke="#818cf8"
                    strokeWidth={1.5}
                    strokeDasharray="3 3"
                  />
                  
                  {/* Padlock display badge if locked */}
                  {s.isLocked && (
                    <g transform={`translate(${x - 12}, ${y - 12})`} style={{ pointerEvents: 'all' }}>
                      <circle cx="8" cy="8" r="8" fill="#d97706" />
                      <rect x="4.5" y="7" width="7" height="5" rx="1" fill="#fff" />
                      <path d="M5.5 7V5.5a2.5 2.5 0 0 1 5 0V7" stroke="#fff" strokeWidth="1" strokeLinecap="round" fill="none" />
                    </g>
                  )}
                  
                  {/* Resize handle bottom-right corner anchor point */}
                  {!s.isLocked && s.type !== 'pencil' && s.type !== 'line' && s.type !== 'arrow' && s.type !== 'text' && (
                    <rect
                      x={rightX - 5}
                      y={bottomY - 5}
                      width={10}
                      height={10}
                      fill="#fff"
                      stroke="#4f46e5"
                      strokeWidth={1.5}
                      style={{ cursor: 'se-resize', pointerEvents: 'all' }}
                      onMouseDown={(e) => {
                        e.stopPropagation();
                        e.preventDefault();
                        setIsResizing(true);
                        setResizingShapeId(s.id);
                        setResizingStart({ x: e.clientX, y: e.clientY });
                        setOriginalShapeCoords({ x1: s.x1, y1: s.y1, x2: s.x2, y2: s.y2 });
                      }}
                    />
                  )}
                </g>
              );
            })}

          </g>
        </svg>

        {/* On-screen floating manual input overlay for TEXT annotations tool */}
        {textInputNode && (
          <div 
            className="absolute z-50 p-1 bg-slate-950 border border-indigo-500 rounded shadow-2xl flex items-center shrink-0"
            style={{
              left: `${textInputNode.x * zoom + panOffset.x}px`,
              top: `${textInputNode.y * zoom + panOffset.y}px`,
            }}
            onMouseDown={e => e.stopPropagation()}
            onTouchStart={e => e.stopPropagation()}
          >
            <input
              type="text"
              ref={textInputRef}
              value={textInputValue}
              onChange={e => setTextInputValue(e.target.value)}
              onKeyDown={e => {
                if (e.key === 'Enter') finalizeTextInput();
                if (e.key === 'Escape') setTextInputNode(null);
              }}
              placeholder="Type annotation..."
              className="bg-transparent text-white border-none outline-none font-mono text-xs px-2 py-1 placeholder-slate-600 focus:ring-0 min-w-[140px]"
            />
            <button 
              onClick={finalizeTextInput}
              className="bg-indigo-600 hover:bg-indigo-550 text-white font-mono text-[9px] uppercase font-bold p-1 px-2.5 rounded shrink-0 cursor-pointer"
            >
              Add
            </button>
          </div>
        )}

        {/* Global Toast Success Notification banner */}
        {statusNotification && (
          <div className="absolute top-20 right-6 z-50 bg-indigo-950 border border-indigo-500 text-indigo-100 text-xs px-4 py-3 rounded-xl shadow-2xl backdrop-blur-md max-w-sm flex items-center gap-2.5 animate-bounce">
            <span className="w-1.5 h-1.5 rounded-full bg-green-400 shrink-0" />
            <p className="font-sans font-medium">{statusNotification}</p>
          </div>
        )}

        {/* Professional Board Reset Configuration Drawer Overlay Modal */}
        {showResetModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 backdrop-blur-sm p-4">
            <div className="w-full max-w-md bg-slate-950 border border-slate-900 rounded-2xl shadow-2xl overflow-hidden p-6 text-slate-200">
              <div className="flex items-center justify-between pb-4 border-b border-slate-900">
                <h3 className="text-sm font-bold tracking-tight uppercase text-indigo-400 font-mono">Reset Whitehall Sketch Board</h3>
                <button 
                  onClick={() => setShowResetModal(false)}
                  className="text-slate-500 hover:text-white transition-colors text-xs font-bold px-2 py-1 bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <p className="text-xs text-slate-400 mt-3 mb-5 font-sans leading-relaxed">
                Choose the scope of the reset. Locking shapes preserves them from accidental purges or clearing.
              </p>

              <div className="space-y-3">
                <button
                  onClick={() => {
                    handleClearBoard('unlocked');
                    setShowResetModal(false);
                  }}
                  className="w-full text-left bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between group animate-none"
                >
                  <div>
                    <h4 className="text-xs font-bold text-white font-sans">Clear Unlocked Elements Only</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Keeps locked design structures untouched.</p>
                  </div>
                  <span className="text-[11px] font-mono text-indigo-400 group-hover:translate-x-1 transition-transform">➜</span>
                </button>

                <button
                  onClick={() => {
                    handleClearBoard('all');
                    setShowResetModal(false);
                  }}
                  className="w-full text-left bg-slate-900 hover:bg-rose-950/20 border border-slate-800 hover:border-rose-900/30 p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between group animate-none"
                >
                  <div>
                    <h4 className="text-xs font-bold text-rose-300 font-sans">Complete Hard Purge (Delete All)</h4>
                    <p className="text-[10px] text-rose-400/80 mt-0.5">Clears all shapes and elements including locked ones.</p>
                  </div>
                  <span className="text-[11px] font-mono text-rose-400 group-hover:translate-x-1 transition-transform">➜</span>
                </button>

                <button
                  onClick={() => {
                    handleClearBoard('viewport');
                    setShowResetModal(false);
                  }}
                  className="w-full text-left bg-slate-900 hover:bg-slate-850 border border-slate-800 hover:border-slate-700 p-3 rounded-xl transition-all cursor-pointer flex items-center justify-between group animate-none"
                >
                  <div>
                    <h4 className="text-xs font-bold text-white font-sans">Reset Viewport Only</h4>
                    <p className="text-[10px] text-slate-400 mt-0.5">Resets zoom level to 100% and centers workspace view.</p>
                  </div>
                  <span className="text-[11px] font-mono text-indigo-400 group-hover:translate-x-1 transition-transform">➜</span>
                </button>
              </div>

              <div className="mt-5 pt-4 border-t border-slate-900 flex justify-end">
                <button
                  onClick={() => setShowResetModal(false)}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800 text-xs py-1.5 px-4 rounded-lg transition-colors cursor-pointer font-bold"
                >
                  Cancel
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Dynamic Architectural Blueprint Exporter & Draft Importer Center */}
        {showExportModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
            <div className="w-full max-w-2xl bg-slate-950 border border-slate-900 rounded-2xl shadow-2xl overflow-hidden p-6 text-slate-200 animate-none">
              <div className="flex items-center justify-between pb-4 border-b border-slate-900">
                <div>
                  <h3 className="text-sm font-bold tracking-tight uppercase text-indigo-400 font-mono">System Blueprint Export & Import</h3>
                  <p className="text-[11px] text-slate-400 mt-0.5">Download professional vectors, mockups, or restore sketch state</p>
                </div>
                <button 
                  onClick={() => setShowExportModal(false)}
                  className="text-slate-500 hover:text-white transition-colors text-xs font-bold px-2 py-1 bg-slate-900 hover:bg-slate-800 rounded-lg cursor-pointer"
                >
                  ✕
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-5">
                {/* Vector Export Column */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">Vector Layout Formats</h4>
                  
                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      onClick={() => {
                        exportSVG();
                        setShowExportModal(false);
                      }}
                      className="flex items-center justify-between bg-slate-900 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-xl transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 bg-indigo-950/45 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                          <Download className="w-3.5 h-3.5 text-indigo-400" />
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-white font-sans">SVG Vector Image</span>
                          <span className="block text-[9.5px] text-slate-400 font-sans">Scalable layout markup</span>
                        </div>
                      </div>
                      <span className="text-[9.5px] font-mono text-slate-500 font-bold bg-slate-950 border border-slate-850 py-0.5 px-2 rounded-md shrink-0">.svg</span>
                    </button>

                    <button
                      onClick={() => {
                        exportAI();
                        setShowExportModal(false);
                      }}
                      className="flex items-center justify-between bg-slate-900 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-xl transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 bg-amber-955/45 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                          <Download className="w-3.5 h-3.5 text-amber-500" />
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-white font-sans">Adobe Illustrator</span>
                          <span className="block text-[9.5px] text-slate-400 font-sans">Vector artwork project file</span>
                        </div>
                      </div>
                      <span className="text-[9.5px] font-mono text-slate-500 font-bold bg-slate-950 border border-slate-850 py-0.5 px-2 rounded-md shrink-0">.ai</span>
                    </button>

                    <button
                      onClick={() => {
                        exportPSD();
                        setShowExportModal(false);
                      }}
                      className="flex items-center justify-between bg-slate-900 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-xl transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 bg-blue-950/45 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                          <Download className="w-3.5 h-3.5 text-blue-400" />
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-white font-sans">Adobe Photoshop</span>
                          <span className="block text-[9.5px] text-slate-400 font-sans">Layered vector smart path</span>
                        </div>
                      </div>
                      <span className="text-[9.5px] font-mono text-slate-500 font-bold bg-slate-950 border border-slate-850 py-0.5 px-2 rounded-md shrink-0">.psd</span>
                    </button>

                    <button
                      onClick={() => {
                        exportHTML();
                        setShowExportModal(false);
                      }}
                      className="flex items-center justify-between bg-slate-900 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-xl transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 bg-emerald-950/45 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                          <Download className="w-3.5 h-3.5 text-emerald-400" />
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-white font-sans">Interactive Web Layout</span>
                          <span className="block text-[9.5px] text-slate-400 font-sans">Pannable HTML reader applet</span>
                        </div>
                      </div>
                      <span className="text-[9.5px] font-mono text-slate-500 font-bold bg-slate-950 border border-slate-850 py-0.5 px-2 rounded-md shrink-0">.html</span>
                    </button>
                  </div>
                </div>

                {/* Draft Management Column */}
                <div className="space-y-4">
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400 font-mono">Workspace Blueprint Drafts</h4>
                  
                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      onClick={() => {
                        exportJSON();
                        setShowExportModal(false);
                      }}
                      className="w-full flex items-center justify-between bg-slate-900 hover:bg-slate-850 border border-slate-800 p-2.5 rounded-xl transition-all text-left cursor-pointer group"
                    >
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 bg-indigo-950/45 rounded-lg flex items-center justify-center group-hover:scale-105 transition-transform shrink-0">
                          <Download className="w-3.5 h-3.5 text-indigo-400" />
                        </div>
                        <div>
                          <span className="block text-xs font-bold text-indigo-300 font-sans">Backup Raw Blueprint Draft</span>
                          <span className="block text-[9.5px] text-slate-400 font-sans">Save drawing state document</span>
                        </div>
                      </div>
                      <span className="text-[9.5px] font-mono text-indigo-400 font-bold bg-slate-950 border border-slate-850 py-0.5 px-2 rounded-md shrink-0">JSON</span>
                    </button>
                    
                    <div className="border border-dashed border-slate-800 hover:border-indigo-800/40 rounded-xl p-4 transition-colors relative flex flex-col items-center justify-center text-center">
                      <Upload className="w-5 h-5 text-indigo-400 mb-2 shrink-0" />
                      <span className="block text-xs font-bold text-white font-sans font-sans">Restore Drawing Blueprint</span>
                      <span className="block text-[10px] text-slate-400 mt-1 max-w-[200px] font-sans">Drag or choose a raw Whitehall JSON drawing backup file</span>
                      
                      <input 
                        type="file" 
                        accept="application/json"
                        onChange={handleImportJSON}
                        className="absolute inset-0 opacity-0 w-full h-full cursor-pointer font-sans"
                      />
                    </div>
                  </div>
                </div>

              </div>

              <div className="mt-8 pt-4 border-t border-slate-900 flex justify-end">
                <button
                  onClick={() => setShowExportModal(false)}
                  className="bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800 text-xs py-1.5 px-4 rounded-lg transition-colors cursor-pointer font-bold font-sans"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

      </div>

    </div>
  );
}
