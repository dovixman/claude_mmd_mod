// Adapted from hellosverre/claude-skins (MIT), hooks/mermaid-lex.ts. See THIRD_PARTY_NOTICES.md.

export type Frontmatter = { title: string; body: string }

const FENCE = '---'
const TITLE_LINE = /^\s*title\s*:\s*(.*)$/

const unquote = (text: string): string => text.trim().replace(/^"(.*)"$/s, '$1').trim()

export function splitFrontmatter(source: string): Frontmatter {
  const lines = source.replace(/\r/g, '').split('\n')
  const start = lines.findIndex(line => line.trim() !== '')
  const end = lines.findIndex((line, i) => i > start && line.trim() === FENCE)

  if (lines[start]?.trim() !== FENCE || end === -1) {
    return { title: '', body: lines.join('\n').trim() }
  }

  const title = lines
    .slice(start + 1, end)
    .map(line => TITLE_LINE.exec(line)?.[1])
    .find(found => found !== undefined)

  return { title: unquote(title ?? ''), body: lines.slice(end + 1).join('\n').trim() }
}
