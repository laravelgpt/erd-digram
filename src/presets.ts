/**
 * @license
 * SPDX-License-Identifier: Apache-2.5
 */

import { ProjectPreset } from './types';

export const PRESETS: ProjectPreset[] = [
  {
    id: 'ecommerce',
    name: 'Flowchart Workflow',
    description: 'The elegant Christmas Decision Tree. Root logic flows through automated decision points.',
    nodes: [
      {
        id: 'Christmas',
        label: 'Christmas',
        type: 'file',
        x: 420,
        y: 80,
        status: 'ok',
        techStack: 'Action',
        description: 'Holiday trigger point.'
      },
      {
        id: 'Get_money',
        label: 'Get money',
        type: 'file',
        x: 420,
        y: 220,
        status: 'ok',
        techStack: 'Action',
        description: 'Fund accumulation process.'
      },
      {
        id: 'Go_shopping',
        label: 'Go shopping',
        type: 'file',
        x: 420,
        y: 360,
        status: 'ok',
        techStack: 'Action',
        description: 'Acquisition stream activation'
      },
      {
        id: 'Let_me_think',
        label: 'Let me think',
        type: 'interface',
        x: 420,
        y: 500,
        status: 'ok',
        techStack: 'Condition',
        description: 'Choice diamond bifurcation checkpoint.'
      },
      {
        id: 'Laptop',
        label: 'Laptop',
        type: 'file',
        x: 180,
        y: 640,
        status: 'ok',
        techStack: 'Platform',
        description: 'Developer machine specification.'
      },
      {
        id: 'iPhone',
        label: 'iPhone',
        type: 'file',
        x: 420,
        y: 640,
        status: 'ok',
        techStack: 'Mobile',
        description: 'Personal communication node.'
      },
      {
        id: 'Car',
        label: 'Car 🚗',
        type: 'file',
        x: 660,
        y: 640,
        status: 'ok',
        techStack: 'Vehicle',
        description: 'Locomotive structure transport.'
      }
    ],
    edges: [
      { id: 'e1', source: 'Christmas', target: 'Get_money', type: 'call' },
      { id: 'e2', source: 'Get_money', target: 'Go_shopping', type: 'call' },
      { id: 'e3', source: 'Go_shopping', target: 'Let_me_think', type: 'call' },
      { id: 'e4', source: 'Let_me_think', target: 'Laptop', label: 'One', type: 'call' },
      { id: 'e5', source: 'Let_me_think', target: 'iPhone', label: 'Two', type: 'call' },
      { id: 'e6', source: 'Let_me_think', target: 'Car', label: 'Three', type: 'call' }
    ]
  },
  {
    id: 'ai-qna',
    name: 'Relational Database Schema',
    description: 'Clean schema model with customer users and primary/foreign relationship references.',
    nodes: [
      {
        id: 'users',
        label: 'users Table',
        type: 'table',
        x: 200,
        y: 120,
        status: 'ok',
        description: 'User registration ledger table.',
        columns: [
          { name: 'id', type: 'INT', isPrimaryKey: true },
          { name: 'email', type: 'VARCHAR(255)' },
          { name: 'created_at', type: 'TIMESTAMP' }
        ]
      },
      {
        id: 'orders',
        label: 'orders Table',
        type: 'table',
        x: 640,
        y: 120,
        status: 'ok',
        description: 'Order transaction tracking records table.',
        columns: [
          { name: 'id', type: 'INT', isPrimaryKey: true },
          { name: 'user_id', type: 'INT', isForeignKey: true, references: 'users.id' },
          { name: 'total_charge', type: 'DECIMAL(10,2)' }
        ]
      }
    ],
    edges: [
      { id: 'e_rel_1', source: 'orders', target: 'users', label: 'user_id -> users.id', type: 'fk' }
    ]
  }
];
