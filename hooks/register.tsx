import type { Register, ThemeKey } from 'claude-code'

import { DIAGRAM_GUIDANCE, drawsMermaidInChat } from './diagram-guidance'
import type { Run, Tone } from './paint'
import { type Charset, renderDiagram } from './render-diagram'

const MERMAID_FENCE = { component: 'CodeBlock', props: { language: 'mermaid' } } as const

// The transcript indents a reply's blocks under its bullet.
const REPLY_INDENT = 2

const TEXT_COLOR: ThemeKey = 'text'
const MUTED_COLOR: ThemeKey = 'inactive'
const BOX_COLORS: readonly ThemeKey[] = ['claude', 'suggestion', 'success', 'warning', 'merged', 'permission', 'ide', 'remember']

type ColorMode = 'theme' | 'none'

const colorOf = (tone: Tone): ThemeKey =>
  tone === 'text' ? TEXT_COLOR : tone === 'muted' ? MUTED_COLOR : BOX_COLORS[tone.box % BOX_COLORS.length] ?? TEXT_COLOR

export const register: Register = (on, options) => {
  const charset: Charset = options.charset === 'ascii' ? 'ascii' : 'unicode'
  const colorMode: ColorMode = options.colors === 'none' ? 'none' : 'theme'

  on('prompt.compose', async (_, e, next) => {
    const composed = await next(e)
    return drawsMermaidInChat(e) ? { sections: [...composed.sections, DIAGRAM_GUIDANCE] } : composed
  })

  on('ui.render', MERMAID_FENCE, async ($, e, next) => {
    if (!e.props.isClosed) {
      return next(e)
    }

    const { Box, Text } = $.ui.resolve(e)
    const columns = e.viewport?.columns
    const outcome = renderDiagram({
      source: e.props.source,
      charset,
      maxColumns: columns === undefined ? undefined : columns - REPLY_INDENT,
    })

    if (outcome.kind === 'fallback') {
      return (
        <Box flexDirection="column">
          {await next(e)}
          <Text dimColor>mermaid-ascii: {outcome.reason}</Text>
        </Box>
      )
    }

    const drawRun = (run: Run) =>
      colorMode === 'none' || run.tone === null ? run.text : <Text color={colorOf(run.tone)}>{run.text}</Text>

    return (
      <Box flexDirection="column">
        {outcome.title === '' ? null : <Text weight="semibold">{outcome.title}</Text>}
        {outcome.rows.map(row => (
          <Text wrap="clip">{row.length === 0 ? ' ' : row.map(drawRun)}</Text>
        ))}
      </Box>
    )
  })
}
