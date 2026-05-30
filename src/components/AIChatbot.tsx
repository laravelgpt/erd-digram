/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useRef, useEffect } from 'react';
import { 
  Send, 
  Bot, 
  User, 
  Terminal, 
  Sparkles, 
  FileJson, 
  Play, 
  AlertCircle, 
  ArrowRight,
  RefreshCw,
  Eye,
  Check,
  Copy,
  ChevronDown,
  ChevronUp,
  FileCode
} from 'lucide-react';
import { ChatMessage, NodeData, EdgeData } from '../types';

interface AIChatbotProps {
  currentDiagram: { nodes: NodeData[]; edges: EdgeData[] };
  onApplyDiagramActions: (actions: any) => void;
  selectedNode: NodeData | null;
  onRefactorRequest: (node: NodeData) => void;
  onUnitTestRequest: (node: NodeData) => void;
  onSchemaImport: (raw: string, type: string) => void;
  theme?: string;
}

export default function AIChatbot({
  currentDiagram,
  onApplyDiagramActions,
  selectedNode,
  onRefactorRequest,
  onUnitTestRequest,
  onSchemaImport,
  theme,
}: AIChatbotProps) {
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: 'welcome',
      role: 'assistant',
      text: "👋 Hello! I am your Architecture AI copilot. I can visualize structures, generate Entity-Relationship Diagrams (ERD) from SQL definitions, analyze diagnostics, and write unit tests.\n\nTry pasting a database schema to build a map, or ask me to modify the architecture directly (e.g., 'Add high-performance cache microservice connected to orders service').",
      timestamp: new Date().toLocaleTimeString(),
    }
  ]);

  // Construct dynamic theme class mapper
  const th = React.useMemo(() => {
    return {
      containerBg: theme === 'frosted-glass'
        ? 'bg-white/40 border-slate-200/50 text-indigo-950 backdrop-blur-md shadow-lg rounded-3xl'
        : theme === 'high-density'
        ? 'bg-stone-50 border-stone-250 text-stone-900 rounded-3xl'
        : theme === 'artistic-flair'
        ? 'bg-[#faf6eb] border-2 border-slate-900 text-slate-900 rounded-2xl shadow-[4px_4px_0_0_rgba(15,23,42,1)]'
        : theme === 'geometric-balance'
        ? 'bg-white border border-slate-950 text-slate-955 rounded-none'
        : 'bg-[#0e111a] border border-[#1e293b] text-slate-100 shadow-2xl rounded-3xl',
        
      headerBg: theme === 'frosted-glass'
        ? 'bg-white/50 border-b border-slate-200/50'
        : theme === 'high-density'
        ? 'bg-stone-100 border-b border-stone-200'
        : theme === 'artistic-flair'
        ? 'bg-amber-100/70 border-b-2 border-slate-900'
        : theme === 'geometric-balance'
        ? 'bg-white border-b border-slate-950'
        : 'bg-[#06080d] border-b border-[#131b2d]',

      cardHeaderTitle: theme === 'frosted-glass'
        ? 'text-indigo-950 font-sans font-bold'
        : theme === 'high-density'
        ? 'text-stone-900 font-mono font-bold'
        : theme === 'artistic-flair'
        ? 'text-slate-950 font-black'
        : theme === 'geometric-balance'
        ? 'text-slate-950 font-mono font-bold'
        : 'text-slate-100 font-mono font-bold',
        
      inputBg: theme === 'frosted-glass'
        ? 'bg-white/60 border border-slate-200/80 text-indigo-950 placeholder-slate-400 focus:bg-white focus:ring-1 focus:ring-indigo-400 focus:outline-none'
        : theme === 'high-density'
        ? 'bg-white border border-stone-250 text-stone-900 placeholder-stone-400 focus:ring-1 focus:ring-stone-900 focus:outline-none'
        : theme === 'artistic-flair'
        ? 'bg-[#fcfaf2] border-2 border-slate-900 text-slate-900 placeholder-slate-500 focus:bg-white focus:ring-2 focus:ring-emerald-400 focus:outline-none'
        : theme === 'geometric-balance'
        ? 'bg-white border border-slate-950 text-slate-955 placeholder-slate-400 rounded-none focus:bg-slate-50 focus:outline-none'
        : 'bg-[#0b0d16] border border-[#1e2940] text-[#f1f5f9] placeholder-slate-600 focus:border-indigo-500 focus:outline-none',
        
      navBg: theme === 'frosted-glass'
        ? 'bg-slate-200/40 border border-slate-250'
        : theme === 'high-density'
        ? 'bg-stone-100 border border-stone-200'
        : theme === 'artistic-flair'
        ? 'bg-amber-50 border-2 border-slate-900'
        : theme === 'geometric-balance'
        ? 'bg-slate-100 border border-slate-950 rounded-none'
        : 'bg-slate-950 border border-slate-800',

      btnActive: theme === 'frosted-glass'
        ? 'bg-indigo-600 text-white shadow-xs'
        : theme === 'high-density'
        ? 'bg-stone-900 text-white shadow-none'
        : theme === 'artistic-flair'
        ? 'bg-yellow-300 text-slate-900 border-2 border-slate-900 font-bold'
        : theme === 'geometric-balance'
        ? 'bg-slate-950 text-white rounded-none border border-slate-950'
        : 'bg-indigo-600 text-white shadow-sm',

      btnInactive: theme === 'frosted-glass'
        ? 'text-slate-500 hover:text-slate-800'
        : theme === 'high-density'
        ? 'text-stone-500 hover:text-stone-850'
        : theme === 'artistic-flair'
        ? 'text-slate-600 hover:text-slate-950'
        : theme === 'geometric-balance'
        ? 'text-slate-500 hover:text-slate-950'
        : 'text-slate-400 hover:text-slate-200',

      msgAssistant: theme === 'frosted-glass'
        ? 'bg-indigo-50/70 border border-indigo-100/80 rounded-tl-none text-slate-800 shadow-xs'
        : theme === 'high-density'
        ? 'bg-stone-100/90 border border-stone-200 rounded-tl-none text-stone-850'
        : theme === 'artistic-flair'
        ? 'bg-amber-50/80 border-2 border-slate-900 rounded-md font-bold text-slate-900 shadow-[1.5px_1.5px_0_0_rgba(15,23,42,1)]'
        : theme === 'geometric-balance'
        ? 'bg-slate-50 border border-slate-950 rounded-none text-slate-900'
        : 'bg-slate-850 border border-slate-800 rounded-tl-none text-slate-200',

      msgUser: theme === 'frosted-glass'
        ? 'bg-white border border-indigo-150/65 rounded-tr-none text-slate-800'
        : theme === 'high-density'
        ? 'bg-white border border-stone-250 rounded-tr-none text-stone-900'
        : theme === 'artistic-flair'
        ? 'bg-emerald-100 border-2 border-slate-900 rounded-md font-bold text-slate-900 shadow-[1.5px_1.5px_0_0_rgba(15,23,42,1)]'
        : theme === 'geometric-balance'
        ? 'bg-white border-2 border-slate-950 rounded-none text-slate-910'
        : 'bg-indigo-950 border border-indigo-900/60 rounded-tr-none text-slate-200',
        
      btnPrimary: theme === 'artistic-flair'
        ? 'bg-emerald-400 hover:bg-emerald-350 text-slate-955 font-bold border-2 border-slate-900 shadow-[2px_2px_0_0_rgba(15,23,42,1)]'
        : theme === 'geometric-balance'
        ? 'bg-slate-950 hover:bg-slate-900 text-white rounded-none border border-slate-955'
        : 'bg-indigo-600 hover:bg-indigo-500 text-white',

      tabBg: theme === 'artistic-flair'
        ? 'bg-amber-100/50'
        : theme === 'high-density'
        ? 'bg-stone-100'
        : theme === 'frosted-glass'
        ? 'bg-white/40'
        : theme === 'geometric-balance'
        ? 'bg-white'
        : 'bg-slate-950'
    };
  }, [theme]);

  const [inputText, setInputText] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [activeTab, setActiveTab] = useState<'chat' | 'import'>('chat');
  
  // Custom schema import states
  const [schemaText, setSchemaText] = useState('');
  const [schemaType, setSchemaType] = useState('sql');
  const [isParsingSchema, setIsParsingSchema] = useState(false);
  const [schemaError, setSchemaError] = useState('');

  const chatBottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    chatBottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const handleSendMessage = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputText.trim() || isTyping) return;

    const userMessage: ChatMessage = {
      id: `m_${Date.now()}`,
      role: 'user',
      text: inputText,
      timestamp: new Date().toLocaleTimeString(),
    };

    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsTyping(true);

    try {
      const response = await fetch('/api/gemini/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          messages: [...messages, userMessage],
          currentDiagram
        })
      });

      if (!response.ok) {
        throw new Error('Server connection failed. Make sure your GEMINI_API_KEY is configured.');
      }

      const data = await response.json();
      const rawText = data.text;

      // Extract optional diagram action scripts
      let textWithoutActions = rawText;
      let actionData = null;

      const actionRegex = /===DIAGRAM_ACTIONS===([\s\S]*?)===END_DIAGRAM_ACTIONS===/;
      const match = rawText.match(actionRegex);

      if (match && match[1]) {
        try {
          actionData = JSON.parse(match[1].trim());
          textWithoutActions = rawText.replace(actionRegex, '').trim();
          onApplyDiagramActions(actionData);
        } catch (err) {
          console.error("Failed to parse AI action payload:", err);
        }
      }

      setMessages(prev => [
        ...prev,
        {
          id: `m_reply_${Date.now()}`,
          role: 'assistant',
          text: textWithoutActions,
          timestamp: new Date().toLocaleTimeString(),
          diagramActions: actionData || undefined
        }
      ]);
    } catch (error: any) {
      setMessages(prev => [
        ...prev,
        {
          id: `m_err_${Date.now()}`,
          role: 'assistant',
          text: `⚠️ Error processing: ${error.message || 'Unknown network error. Please try again.'}`,
          timestamp: new Date().toLocaleTimeString(),
        }
      ]);
    } finally {
      setIsTyping(false);
    }
  };

  // Dedicated DB ERD parsing
  const executeSchemaImport = async () => {
    if (!schemaText.trim()) return;
    setIsParsingSchema(true);
    setSchemaError('');

    try {
      const res = await fetch('/api/gemini/parse-schema', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ rawSchema: schemaText, importType: schemaType })
      });

      if (!res.ok) {
        throw new Error('Failed to parse connection structures. Try again with clean SQL syntax.');
      }

      const parsed = await res.json();
      if (!parsed.nodes || parsed.nodes.length === 0) {
        throw new Error('No DB tables or attributes were successfully recognized.');
      }

      onSchemaImport(schemaText, schemaType);
      
      // Inject bot notification message
      setMessages(prev => [
        ...prev,
        {
          id: `schema_${Date.now()}`,
          role: 'assistant',
          text: `🎉 **Successfully compiled schema structures and updated ERD diagram.** Incorporated **${parsed.nodes.length}** schema nodes onto the canvas board!`,
          timestamp: new Date().toLocaleTimeString()
        }
      ]);
      setActiveTab('chat');
      setSchemaText('');
    } catch (err: any) {
      setSchemaError(err.message || 'System failed to execute parsing pipeline.');
    } finally {
      setIsParsingSchema(false);
    }
  };

  return (
    <div className={`flex flex-col h-full overflow-hidden ${th.containerBg}`}>
      {/* Bot Panel Header */}
      <div className={`flex items-center justify-between p-4 ${th.headerBg}`}>
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-indigo-500/10 rounded-xl border border-indigo-500/30">
            <Bot className="w-5 h-5 text-indigo-400" />
          </div>
          <div>
            <h3 className={`text-sm font-bold tracking-tight ${th.cardHeaderTitle}`}>AI Coprocessor Engine</h3>
            <p className="text-[10px] opacity-60 font-medium uppercase font-mono tracking-wider">GEMINI-3.5-FLASH • DEEP SYNC</p>
          </div>
        </div>

        {/* Tab Selection */}
        <div className={`flex p-0.5 rounded-lg text-[11px] font-semibold ${th.navBg}`}>
          <button 
            type="button"
            onClick={() => setActiveTab('chat')}
            className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
              activeTab === 'chat' 
                ? th.btnActive 
                : th.btnInactive
            }`}
          >
            Terminal Chat
          </button>
          <button 
            type="button"
            onClick={() => setActiveTab('import')}
            className={`px-3 py-1 rounded-md transition-all cursor-pointer ${
              activeTab === 'import' 
                ? th.btnActive 
                : th.btnInactive
            }`}
          >
            Import DB / ERD
          </button>
        </div>
      </div>

      {activeTab === 'chat' ? (
        <>
          {/* Chat Transcript Area */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4">
            {messages.map((msg) => {
              const isAssis = msg.role === 'assistant';
              return (
                <div 
                  key={msg.id} 
                  className={`flex gap-3 max-w-[85%] ${
                    isAssis ? 'mr-auto' : 'ml-auto flex-row-reverse'
                  }`}
                >
                  <div className={`w-7 h-7 rounded-lg flex items-center justify-center flex-shrink-0 text-[10px] ${
                    isAssis 
                      ? 'bg-indigo-500/15 border border-indigo-500/30 text-indigo-300' 
                      : 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-300'
                  }`}>
                    {isAssis ? <Bot className="w-4.5 h-4.5" /> : <User className="w-4.5 h-4.5" />}
                  </div>

                  <div className={`flex flex-col gap-1.5`}>
                    <div className={`p-3.5 rounded-2xl text-xs font-normal leading-relaxed ${
                      isAssis ? th.msgAssistant : th.msgUser
                    }`}>
                      <div className="whitespace-pre-line prose prose-invert font-mono text-[11.5px] leading-relaxed">
                        {msg.text}
                      </div>

                      {/* Display Actions Applied Banner */}
                      {msg.diagramActions && (
                        <div className="mt-3 p-2 bg-emerald-950/40 border border-emerald-900/50 rounded-xl flex items-center gap-2 text-[10px] text-emerald-300">
                          <Check className="w-3.5 h-3.5 text-emerald-400 flex-shrink-0" />
                          <span>Generated visual nodes successfully rendered on board mesh!</span>
                        </div>
                      )}
                    </div>
                    <span className="text-[9px] opacity-50 self-end font-mono tracking-wider px-1">
                      {msg.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {isTyping && (
              <div className="flex gap-3 max-w-[100px]">
                <div className="w-7 h-7 rounded-lg bg-indigo-500/10 border border-indigo-500/30 flex items-center justify-center text-indigo-400">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className={`py-2 px-4 rounded-xl flex items-center gap-1.5 border opacity-85 ${theme === 'artistic-flair' ? 'bg-amber-100 border-slate-900 text-slate-905' : 'bg-slate-850/80 border-slate-800 text-slate-350'}`}>
                  <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-1.5 h-1.5 bg-current rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={chatBottomRef} />
          </div>

          {/* Quick Context-Aware Action bar */}
          {selectedNode && (
            <div className={`p-3 border-t flex items-center justify-between text-xs ${th.headerBg}`}>
              <div className="flex items-center gap-2 truncate max-w-[50%]">
                <FileCode className="w-4 h-4 text-rose-500 flex-shrink-0 animate-pulse" />
                <span className="font-mono truncate text-[11px] opacity-90">{selectedNode.label}</span>
              </div>
              <div className="flex gap-1.5">
                <button 
                  onClick={() => onRefactorRequest(selectedNode)}
                  className="bg-indigo-500/10 hover:bg-indigo-500/25 border border-indigo-500/30 rounded px-2.5 py-1 text-[10px] font-mono font-bold tracking-tight uppercase transition-all cursor-pointer text-indigo-400 hover:text-indigo-305"
                >
                  Refactor
                </button>
                <button 
                  onClick={() => onUnitTestRequest(selectedNode)}
                  className="bg-emerald-500/10 hover:bg-emerald-500/25 border border-emerald-500/30 rounded px-2.5 py-1 text-[10px] font-mono font-bold tracking-tight uppercase transition-all cursor-pointer text-emerald-400 hover:text-emerald-305"
                >
                  Generate Tests
                </button>
              </div>
            </div>
          )}

          {/* Input control form */}
          <form onSubmit={handleSendMessage} className={`p-3 border-t flex items-center gap-2 ${th.tabBg}`}>
            <input 
              className={`flex-1 px-3.5 py-2 text-xs font-mono rounded-xl focus:ring-1 focus:outline-none ${th.inputBg}`}
              placeholder="Ask AI to design/modify diagram..."
              value={inputText}
              onChange={e => setInputText(e.target.value)}
              disabled={isTyping}
            />
            <button 
              type="submit"
              disabled={isTyping || !inputText.trim()}
              className={`p-2 rounded-xl transition-colors cursor-pointer shrink-0 ${th.btnPrimary} disabled:opacity-40`}
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      ) : (
        /* SQL parser tab */
        <div className="p-4 flex flex-col gap-3 font-mono flex-1 min-h-0">
          <div className={`flex justify-between items-center p-2.5 rounded-lg border text-xs ${th.headerBg}`}>
            <div className="flex items-center gap-1.5 text-current opacity-90">
              <Sparkles className="w-4 h-4 text-emerald-400" />
              <span>Import Schema to ERD</span>
            </div>
            <select
              value={schemaType}
              onChange={e => setSchemaType(e.target.value)}
              className={`text-[11px] p-1 rounded font-bold bg-transparent outline-none border focus:ring-1 ${th.inputBg}`}
            >
              <option value="sql">PostgreSQL/MySQL DDL</option>
              <option value="prisma">Prisma Schema</option>
              <option value="typescript">TypeScript Interfaces</option>
              <option value="json">JSON Schema format</option>
            </select>
          </div>

          <textarea
            className={`flex-1 p-3 rounded-xl text-xs focus:outline-none font-mono resize-none h-48 focus:ring-1 ${th.inputBg}`}
            placeholder={`-- Paste your CREATE TABLE definitions here...
CREATE TABLE customers (
  id INT PRIMARY KEY,
  full_name VARCHAR(100),
  active BOOLEAN DEFAULT true
);`}
            value={schemaText}
            onChange={e => setSchemaText(e.target.value)}
          />

          {schemaError && (
            <div className="p-2.5 bg-rose-950/60 border border-rose-900/50 text-[11px] rounded-lg text-rose-300 flex items-center gap-2">
              <AlertCircle className="w-4 h-4 text-rose-400 flex-shrink-0" />
              <span>{schemaError}</span>
            </div>
          )}

          <div className="flex gap-2 mt-auto">
            <button
              onClick={() => setActiveTab('chat')}
              className={`flex-1 border hover:bg-black/5 dark:hover:bg-white/5 text-xs py-2 rounded-xl text-center cursor-pointer transition-colors ${theme === 'artistic-flair' ? 'border-slate-900' : 'border-slate-800'}`}
            >
              Cancel
            </button>
            <button
              onClick={executeSchemaImport}
              disabled={isParsingSchema || !schemaText.trim()}
              className={`flex-1 text-center font-bold text-xs py-2 rounded-xl flex items-center justify-center gap-1.5 transition-colors cursor-pointer ${th.btnPrimary} disabled:opacity-40`}
            >
              {isParsingSchema ? (
                <>
                  <RefreshCw className="w-4 h-4 animate-spin" />
                  <span>Generating diagram...</span>
                </>
              ) : (
                <>
                  <Bot className="w-4 h-4" />
                  <span>Compile relational ERD</span>
                </>
              )}
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
