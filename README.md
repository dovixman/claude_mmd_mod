# mermaid-ascii

A Claude Code mod that draws `mermaid` code blocks in assistant replies as text diagrams in the terminal. It uses the ASCII renderer of [beautiful-mermaid](https://github.com/lukilabs/beautiful-mermaid) (MIT).

In a terminal session, the mod also adds a section to the system prompt. The section tells Claude to write diagrams in replies as `mermaid` blocks.

## Example

Without the plugin, Claude Code shows the mermaid source:

![A mermaid code block shown as source text](docs/screenshots/before.png)

With the plugin, the same reply shows the diagram:

![The same mermaid block drawn as a coloured box diagram](docs/screenshots/after.png)

## Supported diagrams

- Flowchart (`flowchart`, `graph`)
- State (`stateDiagram`, `stateDiagram-v2`)
- Sequence (`sequenceDiagram`)
- Class (`classDiagram`)
- Entity relationship (`erDiagram`)
- XY chart (`xychart`)

## Install

This repository is a plugin marketplace named `claude-mmd-mod`. It lists one plugin, `mermaid-ascii`.

1. Add the marketplace:

   ```sh
   claude plugin marketplace add dovixman/claude_mmd_mod
   ```

2. Install the plugin:

   ```sh
   claude plugin install mermaid-ascii@claude-mmd-mod
   ```

3. Restart Claude Code.

In a session, `/plugin marketplace add dovixman/claude_mmd_mod` and `/plugin install mermaid-ascii@claude-mmd-mod` do the same.

To get a new version, run `claude plugin marketplace update claude-mmd-mod`, then `claude plugin update mermaid-ascii@claude-mmd-mod`.

## Options

| Field | Values | Default |
|---|---|---|
| `charset` | `unicode` (box-drawing characters), `ascii` (`+`, `-`, `|`, `>`) | `unicode` |
| `colors` | `theme` (Claude Code theme colours), `none` (plain text) | `theme` |

Change it in `/config`, or in settings under `pluginConfigs["mermaid-ascii"]`.

## Development

```sh
bun install
bun run build:vendor   # rebuild vendor/beautiful-mermaid.js from the pinned package
bun run check          # tsc, claude plugin validate, claude plugin test
```

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Link repair, colouring by role and box, wide-character handling and frontmatter parsing adapt code from [claude-skins](https://github.com/hellosverre/claude-skins) (MIT). See `THIRD_PARTY_NOTICES.md`.
