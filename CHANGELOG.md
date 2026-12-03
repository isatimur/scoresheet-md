# Changelog

All notable changes to this project are listed here.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.1.0] - 2026-12-03

First release.

### Added

- Agent skill `scoresheet-md` for Claude Code, Cursor, Codex and other agents. The skill asks for missing details, writes a JSON file, validates it, shows theme previews and renders the page.
- Six sheet types: `grid`, `golf`, `bracket` (4, 8 or 16), `league`, `frames` (ten-pin bowling) and `tally`. Blank or prefilled.
- A scoring engine that adds totals, plays brackets forward, builds league tables and scores bowling. `validate` checks totals a file claims.
- Zero-dependency Node CLI (Node 20 or newer) with the commands `validate`, `totals`, `render`, `preview`, `pdf` and `themes`.
- Print-ready HTML for A4, US Letter and a pocket card, with 1, 2 or 4 copies per page. The text shrinks to fit one page.
- Five themes: `clubhouse`, `arcade`, `chalk`, `broadcast` and `parchment`.
- Right-to-left pages for Arabic, Hebrew, Persian and Urdu. All user text is escaped.
- Website on GitHub Pages, built from real engine output.

[Unreleased]: https://github.com/isatimur/scoresheet-md/compare/v0.1.0...HEAD
[0.1.0]: https://github.com/isatimur/scoresheet-md/releases/tag/v0.1.0
