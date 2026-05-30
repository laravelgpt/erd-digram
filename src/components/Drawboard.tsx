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
  Layers,
  Sparkles,
  Link2,
  Palette
} from 'lucide-react';
import { NodeData, ThemeType } from '../types';

interface DrawShape {
  id: string;
  type: 'pencil' | 'rectangle' | 'circle' | 'line' | 'arrow' | 'text';
  points?: { x: number; y: number }[]; // For pencil paths
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  color: string;
  width: number;
  text?: string;
  fill?: boolean;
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
  const [activeTool, setActiveTool] = useState<'select' | 'pencil' | 'rectangle' | 'circle' | 'line' | 'arrow' | 'text'>('pencil');
  const [selectedColor, setSelectedColor] = useState<string>('#6366f1'); // Default elegant indigo
  const [strokeWidth, setStrokeWidth] = useState<number>(3);
  const [isFilled, setIsFilled] = useState<boolean>(false);
  const [showGrid, setShowGrid] = useState<boolean>(true);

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

  const handleClearBoard = () => {
    if (window.confirm('Erase all drawing elements in this whiteboard blueprint?')) {
      saveHistoryState(shapes);
      setShapes([]);
    }
  };

  const handleZoom = (factor: number) => {
    setZoom(prev => Math.max(0.4, Math.min(2.5, prev * factor)));
  };

  const handleResetViewport = () => {
    setPanOffset({ x: 0, y: 0 });
    setZoom(1.0);
  };

  // Convert browser-screen coordinate space to active canvas-grid-space
  const getCanvasCoords = (e: React.MouseEvent | React.TouchEvent): { x: number; y: number } => {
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

    return {
      x: (clientX - rect.left - panOffset.x) / zoom,
      y: (clientY - rect.top - panOffset.y) / zoom
    };
  };

  // Pressing pointer down triggered
  const handlePointerDown = (e: React.MouseEvent<SVGSVGElement>) => {
    // Only capture primary clicking
    if (e.button !== 0) return;

    const coords = getCanvasCoords(e);

    // Context close for text creation
    if (textInputNode) {
      finalizeTextInput();
      return;
    }

    // Spacebar or scroll click or manual trackpad handles navigation Panning
    if (e.shiftKey || activeTool === 'select' && e.target === e.currentTarget) {
      setIsPanning(true);
      setPanStart({ x: e.clientX - panOffset.x, y: e.clientY - panOffset.y });
      return;
    }

    if (activeTool === 'select') {
      // Find what shape was selected, iterating backwards to find the topmost one
      const clickedShape = [...shapes].reverse().find(shape => {
        if (shape.type === 'rectangle' || shape.type === 'circle') {
          const minX = Math.min(shape.x1, shape.x2);
          const maxX = Math.max(shape.x1, shape.x2);
          const minY = Math.min(shape.y1, shape.y2);
          const maxY = Math.max(shape.y1, shape.y2);
          return coords.x >= minX && coords.x <= maxX && coords.y >= minY && coords.y <= maxY;
        }
        if (shape.type === 'text') {
          const widthEstimate = (shape.text?.length || 5) * 8;
          return coords.x >= shape.x1 && coords.x <= shape.x1 + widthEstimate && coords.y >= shape.y1 - 15 && coords.y <= shape.y1 + 5;
        }
        // Minimal distance heuristic for regular lines or paths
        const dist = Math.hypot(shape.x1 - coords.x, shape.y1 - coords.y);
        return dist < 18;
      });

      if (clickedShape) {
        setGrabbedShapeId(clickedShape.id);
        setDragOffset({
          x: coords.x - clickedShape.x1,
          y: coords.y - clickedShape.y1
        });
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
      type: activeTool === 'pencil' ? 'pencil' : activeTool,
      points: activeTool === 'pencil' ? [coords] : undefined,
      x1: coords.x,
      y1: coords.y,
      x2: coords.x,
      y2: coords.y,
      color: selectedColor,
      width: strokeWidth,
      fill: isFilled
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

    const coords = getCanvasCoords(e);

    if (activeTool === 'select' && grabbedShapeId) {
      setShapes(prev => prev.map(s => {
        if (s.id === grabbedShapeId) {
          const dx = coords.x - dragOffset.x - s.x1;
          const dy = coords.y - dragOffset.y - s.y1;
          
          if (s.type === 'pencil' && s.points) {
            return {
              ...s,
              x1: s.x1 + dx,
              y1: s.y1 + dy,
              points: s.points.map(pt => ({ x: pt.x + dx, y: pt.y + dy }))
            };
          }

          return {
            ...s,
            x1: s.x1 + dx,
            y1: s.y1 + dy,
            x2: s.x2 + dx,
            y2: s.y2 + dy
          };
        }
        return s;
      }));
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

  // Lifting trigger Up
  const handlePointerUp = () => {
    if (isPanning) {
      setIsPanning(false);
      return;
    }

    if (activeTool === 'select' && grabbedShapeId) {
      setGrabbedShapeId(null);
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
    if (!textInputNode || !textInputValue.trim()) {
      setTextInputNode(null);
      return;
    }

    saveHistoryState(shapes);
    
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
    setTextInputNode(null);
    setTextInputValue('');
  };

  // Shape deletion support in select tool
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (activeTool === 'select' && grabbedShapeId && (e.key === 'Delete' || e.key === 'Backspace')) {
        saveHistoryState(shapes);
        setShapes(prev => prev.filter(s => s.id !== grabbedShapeId));
        setGrabbedShapeId(null);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [activeTool, grabbedShapeId, shapes, boardContext]);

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

  return (
    <div className="w-full h-full flex flex-col md:flex-row bg-[#080b11] text-slate-200">
      
      {/* LEFT BOARD PROPERTIES/BAR CONFIGURATION DRAWER */}
      <div className="w-full md:w-64 bg-slate-950/80 border-b md:border-b-0 md:border-r border-slate-900 p-4 flex flex-col justify-between shrink-0 font-sans text-xs select-none p-5 space-y-4">
        
        <div className="space-y-5">
          {/* Section: Whiteboard Scope Manager */}
          <div className="space-y-2">
            <label className="text-[10px] text-indigo-400 font-mono tracking-wider uppercase font-bold flex items-center gap-1.5">
              <Layers className="w-3.5 h-3.5" />
              <span>Sketch Context Board</span>
            </label>
            <div className="grid grid-cols-1 gap-1.5 bg-slate-900/60 p-1 rounded-lg border border-slate-800">
              <button
                onClick={() => {
                  setBoardContext('global');
                  onSelectNode(null);
                }}
                className={`w-full text-left p-2 rounded-md font-mono text-[10.5px] font-bold tracking-tight transition-all flex items-center gap-2 ${
                  boardContext === 'global' ? 'bg-indigo-600 text-white' : 'text-slate-450 hover:bg-slate-850 hover:text-slate-200'
                }`}
              >
                <Sparkles className="w-3.5 h-3.5 text-yellow-405 fill-amber-300" />
                <span>Global Workspace</span>
              </button>

              {nodes.length > 0 && (
                <div className="border-t border-slate-850/50 my-1 pb-1" />
              )}

              {nodes.map(n => (
                <button
                  key={n.id}
                  onClick={() => {
                    setBoardContext(n.id);
                    onSelectNode(n);
                  }}
                  className={`w-full text-left p-1.5 px-2 rounded-md font-sans text-[10.5px] font-bold tracking-tight transition-all flex items-center justify-between truncate ${
                    boardContext === n.id ? 'bg-rose-500 text-white' : 'text-slate-400 hover:bg-slate-850 hover:text-slate-200'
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
            
            <p className="text-[9px] text-slate-500 font-mono leading-relaxed mt-0.5">
              Draw specific component diagrams or jot down dynamic layout rules for each node.
            </p>
          </div>

          {/* Section: Whiteboard Tools Palette */}
          <div className="space-y-2">
            <h4 className="text-[10px] text-indigo-400 font-mono tracking-wider uppercase font-bold flex items-center gap-1.5">
              <Palette className="w-3.5 h-3.5" />
              <span>Drawing Tool tools</span>
            </h4>
            <div className="grid grid-cols-4 gap-1">
              {[
                { id: 'select', icon: MousePointer, label: 'Move / Delete' },
                { id: 'pencil', icon: Pencil, label: 'Freehand' },
                { id: 'rectangle', icon: Square, label: 'Rectangle' },
                { id: 'circle', icon: Circle, label: 'Circle' },
                { id: 'line', icon: Minus, label: 'Connector' },
                { id: 'arrow', icon: MoveRight, label: 'Flow Arrow' },
                { id: 'text', icon: Type, label: 'Text Annotate' }
              ].map(t => {
                const IconComp = t.icon;
                return (
                  <button
                    key={t.id}
                    onClick={() => setActiveTool(t.id as any)}
                    className={`p-2.5 rounded-lg flex flex-col items-center justify-center border transition-all cursor-pointer ${
                      activeTool === t.id 
                        ? 'bg-[#1e1b4b] border-indigo-500/80 text-indigo-300 shadow-sm' 
                        : 'bg-slate-900 border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
                    }`}
                    title={t.label}
                  >
                    <IconComp className="w-4 h-4" />
                  </button>
                );
              })}
            </div>
          </div>

          {/* Section: Palette Colors and Attributes */}
          <div className="space-y-4 pt-2 border-t border-slate-900">
            <div className="space-y-1.5">
              <span className="text-[9px] text-slate-400 font-mono uppercase tracking-wider">Color Swatch:</span>
              <div className="grid grid-cols-4 gap-1.5">
                {WHITEBOARD_COLORS.map(c => (
                  <button
                    key={c.hex}
                    onClick={() => setSelectedColor(c.hex)}
                    style={{ backgroundColor: c.hex }}
                    className={`w-6 h-6 rounded-full border cursor-pointer hover:scale-105 transition-all ${
                      selectedColor === c.hex ? 'ring-2 ring-indigo-500 border-white' : 'border-slate-800'
                    }`}
                    title={c.name}
                  />
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <div className="flex justify-between items-center text-[9px] text-slate-400 font-mono uppercase tracking-wider">
                <span>Thickness:</span>
                <span className="font-bold text-slate-350">{strokeWidth}px</span>
              </div>
              <input 
                type="range"
                min="1"
                max="10"
                value={strokeWidth}
                onChange={e => setStrokeWidth(parseInt(e.target.value))}
                className="w-full accent-indigo-500 cursor-pointer text-slate-650"
              />
            </div>

            {(activeTool === 'rectangle' || activeTool === 'circle') && (
              <div className="flex items-center justify-between py-1 bg-slate-900/40 px-2 rounded-lg border border-slate-850">
                <span className="text-[10px] text-slate-400 font-mono uppercase">Fill Shape Volume</span>
                <input 
                  type="checkbox"
                  checked={isFilled}
                  onChange={e => setIsFilled(e.target.checked)}
                  className="w-4 h-4 rounded text-indigo-600 focus:ring-indigo-500 font-mono bg-slate-950 border-slate-800"
                />
              </div>
            )}
          </div>

          {/* Canvas alignment configs */}
          <div className="space-y-2 pt-2 border-t border-slate-900">
            <div className="flex items-center justify-between py-1 bg-slate-900/40 px-2 rounded-lg border border-slate-850 text-slate-400 font-mono text-[9px]">
              <span className="uppercase flex items-center gap-1">
                <Grid className="w-3.5 h-3.5 text-indigo-400" /> Grid Alignment Dot:
              </span>
              <input 
                type="checkbox"
                checked={showGrid}
                onChange={e => setShowGrid(e.target.checked)}
                className="w-4 h-4 text-indigo-505"
              />
            </div>
            
            <div className="bg-slate-900/60 p-2 border border-slate-850 rounded-lg space-y-1 text-[9px] text-slate-450 leading-relaxed font-sans">
              <p className="flex items-start gap-1 font-mono uppercase text-indigo-400 font-bold mb-1">
                <Info className="w-3 h-3 shrink-0" /> Drawing Guide:
              </p>
              <ul className="list-disc list-inside space-y-1">
                <li>Double click to select and move items.</li>
                <li>Press <kbd className="bg-slate-800 px-1 rounded text-white font-mono font-black text-[8px]">Delete</kbd> to trash hovered item.</li>
                <li>Hold <kbd className="bg-slate-800 px-1 rounded text-white font-mono font-black text-[8px]">Shift</kbd> to drag-scroll the board canvas around.</li>
              </ul>
            </div>
          </div>

        </div>

        {/* Global Blueprint Operations */}
        <div className="space-y-2 pt-3 border-t border-slate-900 shrink-0">
          <button 
            onClick={exportSVG}
            className="w-full bg-slate-850 hover:bg-slate-800 text-white border border-slate-700/60 p-2 font-bold tracking-tight rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer font-serif"
          >
            <Download className="w-3.5 h-3.5 text-indigo-400" />
            <span>Download SVG Vector</span>
          </button>
          
          <button 
            onClick={handleClearBoard}
            className="w-full select-none text-slate-400 hover:text-white border border-transparent hover:bg-rose-950/20 p-2 rounded-lg flex items-center justify-center gap-1.5 transition-colors cursor-pointer font-mono"
            title="Erase all items"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-500" />
            <span>Reset Sketch Board</span>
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
          </defs>

          {/* Grid pattern alignment filler */}
          {showGrid && (
            <rect width="100%" height="100%" fill="url(#dotGrid)" />
          )}

          {/* Nested transform canvas viewport */}
          <g transform={`translate(${panOffset.x}, ${panOffset.y}) scale(${zoom})`}>
            
            {/* Paint all stored shape paths */}
            {shapes.map((s) => {
              const isSelected = activeTool === 'select' && s.id === grabbedShapeId;
              const selectionProps = isSelected ? {
                strokeDasharray: '4',
                filter: 'drop-shadow(0 0 4px rgba(99,102,241,0.5))'
              } : {};

              const drawColor = s.color;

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
                  <rect
                    key={s.id}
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
                );
              }

              if (s.type === 'circle') {
                const cx = (s.x1 + s.x2) / 2;
                const cy = (s.y1 + s.y2) / 2;
                const r = Math.max(1, Math.hypot(s.x2 - s.x1, s.y2 - s.y1) / 2);

                return (
                  <circle
                    key={s.id}
                    cx={cx}
                    cy={cy}
                    r={r}
                    fill={s.fill ? `${drawColor}15` : 'none'}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    {...selectionProps}
                  />
                );
              }

              if (s.type === 'line') {
                return (
                  <line
                    key={s.id}
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    strokeLinecap="round"
                    {...selectionProps}
                  />
                );
              }

              if (s.type === 'arrow') {
                return (
                  <line
                    key={s.id}
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    strokeLinecap="round"
                    markerEnd={`url(#arrow-head-marker)`}
                    {...selectionProps}
                  />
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
                  />
                );
              }

              if (s.type === 'line') {
                return (
                  <line
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    strokeLinecap="round"
                    opacity="0.85"
                  />
                );
              }

              if (s.type === 'arrow') {
                return (
                  <line
                    x1={s.x1}
                    y1={s.y1}
                    x2={s.x2}
                    y2={s.y2}
                    stroke={drawColor}
                    strokeWidth={s.width}
                    strokeLinecap="round"
                    markerEnd={`url(#arrow-head-marker)`}
                    opacity="0.85"
                  />
                );
              }

              return null;
            })()}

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

      </div>

    </div>
  );
}
