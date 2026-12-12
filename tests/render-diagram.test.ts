import { describe, expect, test } from 'claude-code/testing'

import { renderDiagram } from '../hooks/render-diagram'
import { widthOf } from '../hooks/text-width'

const textOf = (outcome: ReturnType<typeof renderDiagram>): string =>
  outcome.kind === 'diagram' ? outcome.rows.map(row => row.map(run => run.text).join('')).join('\n') : ''

describe('renderDiagram', () => {
  test('joins a link that leaves a decision box detached from its border', () => {
    const source = 'graph LR\n  A[Answer] --> B{mermaid?}\n  B -->|yes| C[Diagram]\n  B -->|no| D[Code]'

    const text = textOf(renderDiagram({ source, charset: 'unicode', maxColumns: 120 }))

    expect(text).toMatch(/mermaid\? ├─+yes─+►│/)
    expect(text).not.toMatch(/│ ├─/)
  })

  test('measures wide characters as two columns', () => {
    const outcome = renderDiagram({ source: 'graph LR\n  A[開始] --> B[終了]', charset: 'unicode', maxColumns: 120 })
    const rows = textOf(outcome).split('\n')

    expect(textOf(outcome)).toContain('開始')
    expect(new Set(rows.filter(row => row.startsWith('┌')).map(widthOf)).size).toBe(1)
  })

  test('falls back when a node id has wide characters the renderer drops', () => {
    const outcome = renderDiagram({ source: 'graph LR\n  開始 --> 請求', charset: 'unicode', maxColumns: 120 })

    expect(outcome).toEqual({ kind: 'fallback', reason: 'the renderer drops nodes whose id has wide characters' })
  })

  test('refuses a source over the line limit', () => {
    const source = ['graph TD', ...Array.from({ length: 90 }, (_, i) => `  N${i} --> N${i + 1}`)].join('\n')

    expect(renderDiagram({ source, charset: 'unicode', maxColumns: 120 }).kind).toBe('fallback')
  })
})
