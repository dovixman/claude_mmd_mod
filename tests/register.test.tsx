import { describe, expect, test } from 'claude-code/testing'

const FLOWCHART = 'graph LR\n  A[Start] --> B[End]'
const DEFAULT_COLUMNS = 120

const mermaidFence = (source: string, columns = DEFAULT_COLUMNS) => ({
  plugin: 'mermaid-ascii',
  surface: 'terminal',
  component: 'CodeBlock',
  viewport: { columns, rows: 40 },
  props: { language: 'mermaid', source, isClosed: true },
}) as const

describe('a closed mermaid fence', () => {
  test('draws the diagram with box-drawing characters by default', async $ => {
    const ui = await $.ui.mount(mermaidFence(FLOWCHART))

    expect(await ui.find({ type: 'Text', text: /┌/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Start/ })).toBeDefined()
    await ui.unmount()
  })

  test('colours each box with its own theme colour', async $ => {
    const ui = await $.ui.mount(mermaidFence(FLOWCHART))

    const tree = JSON.stringify(await ui.drawn())

    expect(tree).toContain('"color":"claude"')
    expect(tree).toContain('"color":"suggestion"')
    await ui.unmount()
  })

  test('draws plain text when colors is none', { options: { colors: 'none' } }, async $ => {
    const ui = await $.ui.mount(mermaidFence(FLOWCHART))

    expect(JSON.stringify(await ui.drawn())).not.toContain('"color"')
    await ui.unmount()
  })

  test('draws only ASCII characters when charset is ascii', { options: { charset: 'ascii' } }, async $ => {
    const ui = await $.ui.mount(mermaidFence(FLOWCHART))

    expect(await ui.find({ type: 'Text', text: /\+-+\+/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /┌/ })).toBeUndefined()
    await ui.unmount()
  })

  test('shows the frontmatter title above the diagram', async $ => {
    const ui = await $.ui.mount(mermaidFence('---\ntitle: Checkout\n---\n' + FLOWCHART))

    expect(await ui.find({ type: 'Text', text: 'Checkout' })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /Start/ })).toBeDefined()
    await ui.unmount()
  })

  test('draws a left to right flowchart top down when it is too wide', async $ => {
    const wide = 'graph LR\n  A[Alpha] --> B[Bravo] --> C[Charlie] --> D[Delta]'
    const ui = await $.ui.mount(mermaidFence(wide, 30))

    expect(await ui.find({ type: 'Text', text: /Delta/ })).toBeDefined()
    expect(await ui.find({ type: 'Text', text: /mermaid-ascii:/ })).toBeUndefined()
    await ui.unmount()
  })

  test('keeps the source and explains why when the diagram type is not supported', async $ => {
    const ui = await $.ui.mount(mermaidFence('pie\n  "A" : 1'))

    expect(await ui.find({ type: 'Text', text: /mermaid-ascii: Invalid mermaid header/ })).toBeDefined()
    await ui.unmount()
  })

  test('keeps the source when the source draws an empty diagram', async $ => {
    const ui = await $.ui.mount(mermaidFence('erDiagram\n  A ||--'))

    expect(await ui.find({ type: 'Text', text: /empty diagram/ })).toBeDefined()
    await ui.unmount()
  })

  test('keeps the source when the diagram is wider than the terminal', async $ => {
    const ui = await $.ui.mount(mermaidFence(FLOWCHART, 10))

    expect(await ui.find({ type: 'Text', text: /needs \d+ columns, terminal has 8/ })).toBeDefined()
    await ui.unmount()
  })
})

describe('an open mermaid fence', () => {
  test('streams its source untouched', async $ => {
    const ui = await $.ui.mount({ ...mermaidFence(''), props: { language: 'mermaid', source: '', isClosed: false } })

    expect(await ui.find({ type: 'Text', text: /┌/ })).toBeUndefined()
    await ui.unmount()
  })
})
