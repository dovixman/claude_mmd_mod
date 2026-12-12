// Adapted from hellosverre/claude-skins (MIT), hooks/mermaid-art.ts. See THIRD_PARTY_NOTICES.md.

import type { Cell, Grid } from './cell-grid'

// The widest gap the renderer leaves between a box and a link starting from it.
const MAX_GAP = 3

const LINE: Cell = { char: '─', role: 'line' }
const BLANK: Cell = { char: ' ', role: null }

const isGap = (cell: Cell | undefined): boolean => cell?.char === ' '
const isEdgeLabel = (cell: Cell | undefined): boolean => cell?.role === 'text' && cell.char !== ' '

// Puts back links the renderer loses at a box's side. Three slips seen in real replies:
// a link leaving sideways starts a few cells out from the border, one leaving upward
// starts on the row inside the border, and a label next to a box blanks the link's last
// cells, arrowhead included.
export function reattach(grid: Grid): Grid {
  const rows = grid.map(row => row.slice())

  grid.forEach((cells, y) => {
    const row = rows[y] ?? []

    cells.forEach((cell, x) => {
      if (cell.char === '├' || cell.char === '┤') {
        joinSideways(row, x, cell.char === '├' ? -1 : 1)
      } else if (cell.char === '┴') {
        joinUpward(rows, x, y)
      } else if (cell.char === '│' && cell.role === 'border') {
        rejoinLabel(row, x, 1)
        rejoinLabel(row, x, -1)
      }
    })
  })

  return rows
}

function joinSideways(row: Cell[], x: number, step: -1 | 1): void {
  let border = x + step

  while (Math.abs(border - x) <= MAX_GAP && isGap(row[border])) {
    border += step
  }

  const onBorder = row[border]
  const onward = row[x - step]?.char ?? ''

  if (border === x + step || onBorder?.char !== '│' || !'─┼◄►'.includes(onward)) {
    return
  }

  for (let at = border - step; at !== x - step; at -= step) {
    row[at] = LINE
  }

  if (onward === (step < 0 ? '◄' : '►')) {
    row[x - step] = LINE
    row[border - step] = { char: onward, role: 'arrow' }
  } else {
    row[border] = { ...onBorder, char: step < 0 ? '├' : '┤' }
  }
}

function joinUpward(rows: Cell[][], x: number, y: number): void {
  const row = rows[y] ?? []
  const border = rows[y - 1]?.[x]

  if (border?.char !== '─' || !isGap(row[x - 1]) || !isGap(row[x + 1])) {
    return
  }

  if (rows[y - 2]?.[x]?.char === '│') {
    rows[y - 1]?.splice(x, 1, { ...border, char: '┴' })
  }

  row[x] = BLANK
}

function rejoinLabel(row: Cell[], x: number, step: -1 | 1): void {
  let label = x + step

  while (Math.abs(label - x) <= MAX_GAP && isGap(row[label])) {
    label += step
  }

  if (label === x + step || !isEdgeLabel(row[label])) {
    return
  }

  let end = label

  while (isEdgeLabel(row[end])) {
    end += step
  }

  if (row[end]?.role !== 'line') {
    return
  }

  row[x + step] = { char: step > 0 ? '◄' : '►', role: 'arrow' }

  for (let at = x + 2 * step; at !== label; at += step) {
    row[at] = LINE
  }
}
