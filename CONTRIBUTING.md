# Contributing

Suggestions, bug reports and pull requests are welcome.

## Report a bug or suggest a change

Open an [issue](https://github.com/dovixman/claude_mmd_mod/issues). For a rendering bug, include:

- The mermaid source.
- What you expected and what you got (a screenshot helps).
- Your Claude Code version (`claude --version`) and terminal width.

To report a security problem, see [SECURITY.md](SECURITY.md). Do not open a public issue.

## Send a pull request

1. Fork the repository and create a branch from `main`.
2. Install the dependencies with `bun install`.
3. Make one change per pull request. Add or update a test in `tests/` for each change in behavior.
4. Run `bun run check`. It must pass.
5. Open the pull request against `main`. Describe what changes and why.

To try your change in Claude Code, start a session with `claude --plugin-dir <path-to-your-clone>`.

## Project rules

- `vendor/beautiful-mermaid.js` is generated. Change it only with `bun run build:vendor`, after a version change of `beautiful-mermaid` in `package.json`.
- Do not change `version` in `.claude-plugin/plugin.json`. The maintainer sets it when a release is due.
- Pull requests are squash-merged. The maintainer reviews and merges them.

By contributing, you agree that your contribution is licensed under the [MIT License](LICENSE).
