// Adapted from hellosverre/claude-skins (MIT), hooks/mermaid-art.ts. See THIRD_PARTY_NOTICES.md.

import type { Cell, Grid } from './cell-grid'

export type Tone = 'text' | 'muted' | { box: number }

export type Run = { text: string; tone: Tone | null }

// Diamond corners come back as label text, but they belong to the box.
const BOX_GLYPHS = new Set(['◇'])

const cellKey = (x: number, y: number): string => `${x},${y}`

export function paint(grid: Grid): Run[][] {
  const boxes = boxColours(grid)

  return grid.map((row, y) => runsOf(row, x => toneOf(row[x], boxes.get(cellKey(x, y)))))
}

function runsOf(row: readonly Cell[], toneAt: (x: number) => Tone | null): Run[] {
  const runs: Run[] = []

  row.forEach((cell, x) => {
    const tone = toneAt(x)
    const last = runs[runs.length - 1]

    if (last !== undefined && sameTone(last.tone, tone)) {
      last.text += cell.char
    } else {
      runs.push({ text: cell.char, tone })
    }
  })

  return runs
}

function toneOf(cell: Cell | undefined, box: number | undefined): Tone | null {
  if (box !== undefined) {
    return { box }
  }

  switch (cell?.role) {
    case 'text':
    case 'arrow':
      return 'text'
    case 'border':
    case 'line':
      return 'muted'
    default:
      return null
  }
}

const sameTone = (a: Tone | null, b: Tone | null): boolean =>
  a === b || (typeof a === 'object' && typeof b === 'object' && a?.box === b?.box)

const isBorder = (cell: Cell | undefined): boolean =>
  cell !== undefined && (cell.role === 'border' || (cell.role === 'text' && BOX_GLYPHS.has(cell.char)))

// Each box outline mapped to a colour index. Outlines with the same label share one, so
// an actor drawn at both ends of a sequence diagram matches itself.
function boxColours(grid: Grid): Map<string, number> {
  const seen = new Set<string>()
  const colours = new Map<string, number>()
  const byLabel = new Map<string, number>()

  grid.forEach((row, y) => {
    row.forEach((cell, x) => {
      if (!isBorder(cell) || seen.has(cellKey(x, y))) {
        return
      }

      const outline = floodBorder(grid, x, y, seen)
      const label = labelInside(grid, outline)
      const colour = byLabel.get(label) ?? byLabel.size

      byLabel.set(label, colour)
      outline.forEach(([cx, cy]) => colours.set(cellKey(cx, cy), colour))
    })
  })

  return colours
}

function floodBorder(grid: Grid, x: number, y: number, seen: Set<string>): [number, number][] {
  const outline: [number, number][] = []
  const stack: [number, number][] = [[x, y]]
  seen.add(cellKey(x, y))

  while (stack.length > 0) {
    const [cx, cy] = stack.pop() ?? [0, 0]
    outline.push([cx, cy])

    for (const [nx, ny] of [[cx + 1, cy], [cx - 1, cy], [cx, cy + 1], [cx, cy - 1]] as const) {
      if (!seen.has(cellKey(nx, ny)) && isBorder(grid[ny]?.[nx])) {
        seen.add(cellKey(nx, ny))
        stack.push([nx, ny])
      }
    }
  }

  return outline
}

function labelInside(grid: Grid, outline: readonly [number, number][]): string {
  const xs = outline.map(([x]) => x)
  const ys = outline.map(([, y]) => y)
  const [left, right, top, bottom] = [Math.min(...xs), Math.max(...xs), Math.min(...ys), Math.max(...ys)]
  let label = ''

  for (let y = top + 1; y < bottom; y++) {
    for (let x = left + 1; x < right; x++) {
      const cell = grid[y]?.[x]
      label += cell?.role === 'text' ? cell.char : ' '
    }
  }

  return label.replace(/\s+/g, ' ').trim() || `@${left},${top}`
}
