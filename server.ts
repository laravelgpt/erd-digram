/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { createServer as createViteServer } from 'vite';
import { GoogleGenAI, Type } from '@google/genai';
import dotenv from 'dotenv';

dotenv.config();

const app = express();
app.use(express.json({ limit: '10mb' }));

const PORT = 3000;

// Shared server-side Gemini client helper
// Note the header 'User-Agent': 'aistudio-build' is required for auditing telemetry
const apiKey = process.env.GEMINI_API_KEY;
const ai = apiKey
  ? new GoogleGenAI({
      apiKey: apiKey,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    })
  : null;

// Endpoint 1: Codebase-Aware / ERD Modifying Chatbot
app.post('/api/gemini/chat', async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY environment variable is not defined in Secrets panel.'
      });
    }

    const { messages, currentDiagram } = req.body;
    const latestMessage = messages[messages.length - 1]?.text || '';

    // Build chat context
    const currentStructureStr = JSON.stringify(currentDiagram || { nodes: [], edges: [] }, null, 2);

    const systemInstruction = `You are an expert systems architect, database designer, and principal engineer. 
Your terminal acts as an interactive assistant for the real-time diagram editor.
You have the current architecture diagram details (files, services, directories, or relational SQL database tables with columns).

Current diagram details:
${currentStructureStr}

The user will ask to add directories, database tables, relations, explain elements, analyze diagnostic errors, or build new solutions.
You can respond with standard markdown text AND, if appropriate, action commands to modify, add, or delete components from the diagram in real-time.
To send diagram modifications, include a JSON block in your response matching this strict format:
===DIAGRAM_ACTIONS===
{
  "addNodes": [
    { "id": "unique-id", "label": "E-Commerce User Profile", "type": "file", "x": 400, "y": 300, "techStack": "React", "description": "some description", "functions": ["func()"], "code": "// sample code" },
    { "id": "db-new", "label": "new_table Table", "type": "table", "x": 1000, "y": 600, "description": "Some description", "columns": [{ "name": "id", "type": "INT", "isPrimaryKey": true }] }
  ],
  "addEdges": [
    { "id": "edge-id", "source": "source-node-id", "target": "target-node-id", "label": "connects", "type": "call" }
  ],
  "deleteNodes": ["node-id-to-delete"],
  "updateStatus": [
    { "nodeId": "some-node", "status": "ok" }
  ]
}
===END_DIAGRAM_ACTIONS===

Keep explanations professional, clear, and direct. When generating coordinates (x, y) for new nodes, select values between x: 50-1200 and y: 50-800 so it overlays neatly on the board. Default status to "ok" unless specified otherwise.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: latestMessage,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    const responseText = response.text || "I was unable to process your request.";
    res.json({ text: responseText });
  } catch (error: any) {
    console.error('Chat endpoint error:', error);
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

// Endpoint 2: Database Schema Parser (SQL, Prisma, Interfaces to ERD structures)
app.post('/api/gemini/parse-schema', async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({
        error: 'GEMINI_API_KEY is missing.'
      });
    }

    const { rawSchema, importType } = req.body;

    const systemInstruction = `You are a database ERD mapping analyzer. 
Analyze the provided user input data (which can be MySQL/Postgres DDL statements, prisma schema, typescript classes, JSON schema or plain text description).
Convert it directly into a clean set of interactive DB table nodes or files and links.
Identify the columns, primary keys, foreign keys, and relations!
Output raw JSON object matching the schema below:
{
  "nodes": [
    {
      "id": "db-tablename",
      "label": "tablename Table",
      "type": "table",
      "x": 200,
      "y": 150,
      "description": "Short description of what columns represent",
      "columns": [
        { "name": "id", "type": "INT", "isPrimaryKey": true },
        { "name": "user_id", "type": "UUID", "isForeignKey": true, "references": "users.id" }
      ],
      "code": "CREATE TABLE..."
    }
  ],
  "edges": [
    {
      "id": "e_db-tablename_to_users",
      "source": "db-tablename",
      "target": "db-users",
      "label": "user_id -> users.id",
      "type": "fk"
    }
  ]
}

Position each node elegantly using incremental offsets (e.g. staggering grids x: 150, 450, 750... and y: 150, 350) so they do not overlap. Only output valid, parsable JSON, nothing else. No markdown wrap.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Parse this database schema:\n${rawSchema}\nCategory: ${importType || 'sql'}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    });

    const outputJson = JSON.parse(response.text || '{}');
    res.json(outputJson);
  } catch (error: any) {
    console.error('Schema parser API error:', error);
    res.status(500).json({ error: error.message || 'Parsing failed.' });
  }
});

// Endpoint 3: Unit Test File Builder for a specific node
app.post('/api/gemini/test', async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is not defined.' });
    }

    const { code, name, techStack } = req.body;

    const systemInstruction = `You are a rigorous QA validation bot. 
Given a block of code (functions, controllers, SQL or TypeScript services) for a component named "${name}" developed in "${techStack}",
generate a comprehensive unit test suite using Vitest/Jest or testing libraries matching the file style.
Follow clean coding standards and mock external dependencies cleanly. 
Include edge cases, error handlers, and state mutations tests. 
Output ONLY the clean unit test spec code (markdown formatting is allowed).`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Generate a unit test suite for this component:\n\n${code}`,
      config: {
        systemInstruction,
        temperature: 0.2,
      },
    });

    res.json({ testCode: response.text });
  } catch (error: any) {
    console.error('Test builder error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint 4: Refactor and optimize suggestion builder
app.post('/api/gemini/refactor', async (req, res) => {
  try {
    if (!ai) {
      return res.status(500).json({ error: 'GEMINI_API_KEY is missing.' });
    }

    const { code, name, description } = req.body;

    const systemInstruction = `You are an expert refactoring coach. 
Analyze the provided code block for "${name}" (${description}). 
Identify performance bottlenecks, redundant database queries, safety issues (e.g. unhandled exceptions, memory issues, missing parameters), and clean-code anti-patterns.
Propose a refactored version of the code and provide detailed, concise summaries.
Output a JSON response matching the structure below:
{
  "explanation": "Markdown description of why changes are made, detailing optimization metrics.",
  "originalHighlights": ["Line 2: Missing error guard", "Line 12: Leads to infinite processing retry state"],
  "refactoredCode": "The optimized, improved block of code"
}
Output only raw parsable JSON.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.5-flash',
      contents: `Suggest refactoring for this module:\n\n${code}`,
      config: {
        systemInstruction,
        responseMimeType: 'application/json',
        temperature: 0.1,
      },
    });

    res.json(JSON.parse(response.text || '{}'));
  } catch (error: any) {
    console.error('Refactor service error:', error);
    res.status(500).json({ error: error.message });
  }
});

// Endpoint 5: Proxy fetch to bypass CORS on the client for public URLs
app.get('/api/proxy-fetch', async (req, res) => {
  try {
    const { url } = req.query;
    if (!url || typeof url !== 'string') {
      return res.status(400).json({ error: 'URL parameter is required.' });
    }
    
    console.log(`[Proxy Fetch] Fetching external content: ${url}`);
    const fetchResponse = await fetch(url);
    if (!fetchResponse.ok) {
      return res.status(fetchResponse.status).json({ error: `Received status ${fetchResponse.status} from remote host.` });
    }
    
    const text = await fetchResponse.text();
    res.json({ text });
  } catch (error: any) {
    console.error('Proxy fetch failed:', error);
    res.status(500).json({ error: error.message || 'Failed to download external schema.' });
  }
});

// Vite & Static file hosting wrappers
async function bootstrap() {
  if (process.env.NODE_ENV !== 'production') {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`[Architecture Visualizer server] Launched successfully on http://localhost:${PORT}`);
  });
}

bootstrap();
