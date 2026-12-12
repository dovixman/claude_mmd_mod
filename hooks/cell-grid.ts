// Adapted from hellosverre/claude-skins (MIT), hooks/mermaid-art.ts. See THIRD_PARTY_NOTICES.md.

import { renderMermaidASCII } from '../vendor/beautiful-mermaid.js'
import { charWidth, widthOf } from './text-width'

export type Role = 'text' | 'border' | 'line' | 'arrow'

export type Cell = { char: string; role: Role | null }

export type Grid = Cell[][]

export type Layout = { paddingX: number; paddingY: number }

export type GridRequest = { source: string; layout: Layout; useAscii: boolean }

export class WideCharactersDropped extends Error {
  constructor() {
    super('the renderer drops nodes whose id has wide characters')
  }
}

// Colours no theme uses, one per role, so the HTML output says what each cell draws.
const SENTINEL = {
  fg: '#000001',
  border: '#000002',
  line: '#000003',
  arrow: '#000004',
  corner: '#000005',
  junction: '#000006',
  accent: '#000007',
  bg: '#000000',
} as const

const ROLE_OF: Readonly<Record<string, Role>> = {
  [SENTINEL.fg]: 'text',
  [SENTINEL.border]: 'border',
  [SENTINEL.line]: 'line',
  [SENTINEL.arrow]: 'arrow',
  [SENTINEL.corner]: 'line',
  [SENTINEL.junction]: 'border',
}

// The renderer counts code points, so each wide character gets a private-use spare
// after it to take its second column. The spare comes back as an empty cell.
const SPARE = String.fromCodePoint(0xe000)
const SPAN = /<span style="color:(#[0-9a-fA-F]{6})">(.*?)<\/span>/g

export function renderGrid(request: GridRequest): Grid {
  const sent = widen(request.source)
  const html = renderMermaidASCII(sent, {
    ...request.layout,
    useAscii: request.useAscii,
    colorMode: 'html',
    theme: SENTINEL,
  })
  const grid = trimGrid(html.split('\n').map(cellsOf))

  if (sent !== request.source && !drawsWideStretches(request.source, grid)) {
    throw new WideCharactersDropped()
  }

  return grid
}

export const rowText = (row: readonly Cell[]): string => row.map(cell => cell.char).join('')

export const gridWidth = (grid: Grid): number => Math.max(0, ...grid.map(row => widthOf(rowText(row))))

const widen = (text: string): string => [...text].map(char => (charWidth(char) === 2 ? char + SPARE : char)).join('')

function drawsWideStretches(source: string, grid: Grid): boolean {
  const drawn = grid.map(rowText).join('\n')
  const stretches = [...source]
    .map(char => (charWidth(char) === 2 ? char : ' '))
    .join('')
    .split(' ')

  return stretches.every(stretch => drawn.includes(stretch))
}

const unescapeHtml = (text: string): string =>
  text.replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&quot;/g, '"').replace(/&amp;/g, '&')

function cellsOf(line: string): Cell[] {
  const cells: Cell[] = []
  const push = (text: string, role: Role | null) => {
    for (const char of unescapeHtml(text)) {
      cells.push({ char: char === SPARE ? '' : char, role })
    }
  }
  let at = 0

  for (const match of line.matchAll(SPAN)) {
    push(line.slice(at, match.index), null)
    push(match[2] ?? '', ROLE_OF[(match[1] ?? '').toLowerCase()] ?? 'text')
    at = (match.index ?? 0) + match[0].length
  }

  push(line.slice(at), null)

  return cells
}

function trimGrid(grid: Grid): Grid {
  const rows = grid.map(row => {
    let end = row.length

    while (end > 0 && row[end - 1]?.char === ' ') {
      end--
    }

    return row.slice(0, end)
  })

  while (rows[0]?.length === 0) {
    rows.shift()
  }

  while (rows.length > 0 && rows[rows.length - 1]?.length === 0) {
    rows.pop()
  }

  return rows
}
