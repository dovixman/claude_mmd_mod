import { gridWidth, type Grid, type Layout, renderGrid } from './cell-grid'
import { splitFrontmatter } from './frontmatter'
import { paint, type Run } from './paint'
import { reattach } from './reattach'

export type Charset = 'unicode' | 'ascii'

export type RenderRequest = {
  source: string
  charset: Charset
  maxColumns?: number
}

export type RenderOutcome =
  | { kind: 'diagram'; title: string; rows: Run[][] }
  | { kind: 'fallback'; reason: string }

export const MAX_SOURCE_LINES = 80
const MAX_SOURCE_CHARS = 8000
const MAX_DRAWN_ROWS = 120
const CACHE_SIZE = 64

// Tried in order for each direction: roomy spacing first, then compact.
const LAYOUTS: readonly Layout[] = [
  { paddingX: 4, paddingY: 2 },
  { paddingX: 2, paddingY: 1 },
]

const HORIZONTAL_FLOWCHART = /^(flowchart|graph)\s+(LR|RL)\b/i

const cache = new Map<string, RenderOutcome>()

export function renderDiagram(request: RenderRequest): RenderOutcome {
  const key = `${request.charset}|${request.maxColumns ?? ''}|${request.source}`
  const cached = cache.get(key)

  if (cached !== undefined) {
    return cached
  }

  const outcome = renderUncached(request)
  remember(key, outcome)

  return outcome
}

function remember(key: string, outcome: RenderOutcome): void {
  if (cache.size >= CACHE_SIZE) {
    cache.delete(cache.keys().next().value ?? '')
  }

  cache.set(key, outcome)
}

function renderUncached(request: RenderRequest): RenderOutcome {
  const { title, body } = splitFrontmatter(request.source)

  if (body.length > MAX_SOURCE_CHARS || body.split('\n').length > MAX_SOURCE_LINES) {
    return fallback(`source is over ${MAX_SOURCE_LINES} lines or ${MAX_SOURCE_CHARS} characters`)
  }

  try {
    return firstFittingDrawing(body, title, request)
  } catch (error) {
    return fallback(error instanceof Error ? error.message : String(error))
  }
}

function firstFittingDrawing(body: string, title: string, request: RenderRequest): RenderOutcome {
  let narrowest: Grid = []

  for (const source of directionsToTry(body)) {
    for (const layout of LAYOUTS) {
      narrowest = reattach(renderGrid({ source, layout, useAscii: request.charset === 'ascii' }))

      if (narrowest.length === 0) {
        return fallback('the source draws an empty diagram')
      }

      if (fits(narrowest, request.maxColumns)) {
        return { kind: 'diagram', title, rows: paint(narrowest) }
      }
    }
  }

  return narrowest.length > MAX_DRAWN_ROWS
    ? fallback(`diagram needs ${narrowest.length} rows, the limit is ${MAX_DRAWN_ROWS}`)
    : fallback(`diagram needs ${gridWidth(narrowest)} columns, terminal has ${request.maxColumns}`)
}

const directionsToTry = (body: string): string[] =>
  HORIZONTAL_FLOWCHART.test(body) ? [body, body.replace(HORIZONTAL_FLOWCHART, '$1 TD')] : [body]

const fits = (grid: Grid, maxColumns: number | undefined): boolean =>
  grid.length <= MAX_DRAWN_ROWS && (maxColumns === undefined || gridWidth(grid) <= maxColumns)

const fallback = (reason: string): RenderOutcome => ({ kind: 'fallback', reason })
