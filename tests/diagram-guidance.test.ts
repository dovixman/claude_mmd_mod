import type { PromptComposeInput, PromptComposeSection, RenderSurface } from 'claude-code'
import { describe, expect, test } from 'claude-code/testing'

const GUIDANCE_ID = 'mermaid-ascii:diagram-guidance'
const ENGINE_SECTION: PromptComposeSection = { id: 'intro', text: 'engine prompt', scope: 'shared' }

const composeFor = (surface: RenderSurface): PromptComposeInput => ({
  model: 'claude-opus-5-5',
  promptModel: 'claude-opus-5-5',
  surfaces: [surface],
  tools: [],
  outputStyle: null,
  traits: [],
})

describe('the system prompt', () => {
  test('tells the model to write mermaid blocks when the terminal draws the reply', async ($, on) => {
    on('prompt.compose', () => ({ sections: [ENGINE_SECTION] }))

    const { sections } = await $.prompt.compose(composeFor('terminal'))

    expect(sections.map(s => s.id)).toEqual(['intro', GUIDANCE_ID])
    expect(sections.at(-1)?.text).toContain('write a `mermaid` block')
  })

  test('stays unchanged when no terminal draws the reply', async ($, on) => {
    on('prompt.compose', () => ({ sections: [ENGINE_SECTION] }))

    const { sections } = await $.prompt.compose(composeFor('desktop'))

    expect(sections.map(s => s.id)).toEqual(['intro'])
  })
})
