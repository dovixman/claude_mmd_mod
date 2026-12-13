import type { PromptComposeInput, PromptComposeSection } from 'claude-code'

import { MAX_SOURCE_LINES } from './render-diagram'

const DRAWING_SURFACE = 'terminal'

export const DIAGRAM_GUIDANCE: PromptComposeSection = {
  id: 'mermaid-ascii:diagram-guidance',
  scope: 'session',
  text: [
    '# Diagrams in chat',
    'The terminal draws `mermaid` code blocks in your replies as diagrams.',
    'For flows, sequences, states, classes and data models in a reply, write a `mermaid` block, not an ASCII drawing.',
    'Supported types: flowchart (graph), stateDiagram, sequenceDiagram, classDiagram, erDiagram and xychart.',
    `Keep each block under ${MAX_SOURCE_LINES} lines. Use plain ASCII node ids.`,
    'For other diagram types (gantt, pie, mindmap, timeline), use a table or an ASCII drawing.',
  ].join('\n'),
}

export const drawsMermaidInChat = (e: PromptComposeInput): boolean => e.surfaces.includes(DRAWING_SURFACE)
