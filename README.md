# mermaid-ascii

A Claude Code mod that draws `mermaid` code blocks in assistant replies as text diagrams in the terminal. It uses the ASCII renderer of [beautiful-mermaid](https://github.com/lukilabs/beautiful-mermaid) (MIT).

## Example

Without the plugin, Claude Code shows the mermaid source:

![A mermaid code block shown as source text](docs/screenshots/before.png)

With the plugin, the same reply shows the diagram:

![The same mermaid block drawn as a coloured box diagram](docs/screenshots/after.png)

## Behavior

- Supported diagrams: flowchart, state, sequence, class, ER and xychart.
- The mod renders a block when the fence closes. While the reply streams, the source shows.
- Each box gets its own Claude Code theme colour. Boxes with the same label share one. Lines are muted.
- A frontmatter `title` shows above the diagram.
- When a diagram is wider than the terminal, the mod tries a compact layout, then draws a `LR` or `RL` flowchart top down.
- The mod repairs links that the renderer draws detached from their box.
- The source shows, with a dim line that gives the reason, when the diagram does not fit, has an unsupported type, draws nothing, is over 80 lines or 8,000 characters, or has a node id in wide characters (the renderer drops those nodes).
- `/copy` and the stored message keep the mermaid source.
- In a terminal session, the mod adds a section to the system prompt. It tells the model to write diagrams in replies as `mermaid` blocks, with the supported types and the size limit.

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

## Continuous integration

The `Test` workflow (`.github/workflows/test.yml`) runs `claude plugin validate --strict .` and `claude plugin test .` on each pull request and each push to `main`.

## Release

To release, change `version` in `.claude-plugin/plugin.json` and merge to `main`. The `Release` workflow (`.github/workflows/release.yml`) then creates the `mermaid-ascii--v<version>` tag and a GitHub release with generated notes. A push that keeps the same version does not release. Users get the new version with `claude plugin update`.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md).

## Credits

Link repair, colouring by role and box, wide-character handling and frontmatter parsing adapt code from [claude-skins](https://github.com/hellosverre/claude-skins) (MIT). See `THIRD_PARTY_NOTICES.md`.
