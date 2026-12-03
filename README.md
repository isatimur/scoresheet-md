# scoresheet-md

[![CI](https://github.com/isatimur/scoresheet-md/actions/workflows/ci.yml/badge.svg)](https://github.com/isatimur/scoresheet-md/actions/workflows/ci.yml)
[![License: MIT](https://img.shields.io/badge/license-MIT-blue.svg)](LICENSE)
[![Release](https://img.shields.io/github/v/release/isatimur/scoresheet-md)](https://github.com/isatimur/scoresheet-md/releases)
[![Website](https://img.shields.io/badge/site-isatimur.github.io-17181b)](https://isatimur.github.io/scoresheet-md/)

Turn a short JSON file into printable score sheets for any game.

![Four score sheets in four themes: a golf card, a pub quiz grid, a card game grid and a ping-pong bracket](site/og.png)

scoresheet-md is an agent skill for Claude Code, Cursor, Codex and other coding agents, with a zero-dependency Node CLI. Website: https://isatimur.github.io/scoresheet-md/

## What it does

- Turns a short JSON file into one print-ready HTML page: blank or prefilled.
- Six sheet types: grid scoring, golf card, 4, 8 or 16 bracket, league table, bowling frames and tally marks.
- Adds up the scores for you. `validate` checks any totals the file claims.
- Prints on A4, US Letter or a pocket card, with 1, 2 or 4 copies to a page.
- Five themes, each with its own type and layout.
- Escapes all user text, and sets right-to-left pages for Arabic, Hebrew, Persian and Urdu.
- Runs on Node 20 or newer with no dependencies. Playwright is optional, for PDF export.

## Install

Claude Code:

```text
/plugin marketplace add isatimur/scoresheet-md
/plugin install scoresheet-md@scoresheet-md
```

Cursor, Codex and other agents ([skills.sh](https://skills.sh)):

```bash
npx skills add isatimur/scoresheet-md
```

Command line (Node 20 or newer):

```bash
npx github:isatimur/scoresheet-md render sheet.json --out sheet.html
```

## Ask your agent

> Make a score sheet for our office ping-pong cup. Eight players, knockout.

The skill will:

1. Ask for the details it does not have yet.
2. Write a small JSON file.
3. Validate it and fix every problem it finds.
4. Show your sheet in every theme, so you can pick one.
5. Render the page and open it for you to print.

The skill never invents scores or names.

## Themes

| | | |
| --- | --- | --- |
| ![Clubhouse: ivory, racing green, brass](site/shots/theme-clubhouse.jpg) **clubhouse**: country-club classic | ![Arcade: midnight violet and neon](site/shots/theme-arcade.jpg) **arcade**: neon cabinet | ![Chalk: slate board in an oak frame](site/shots/theme-chalk.jpg) **chalk**: pub quiz blackboard |
| ![Broadcast: navy chyron, red leader](site/shots/theme-broadcast.jpg) **broadcast**: sports TV bold | ![Parchment: vellum and oxblood ink](site/shots/theme-parchment.jpg) **parchment**: tabletop ledger | |

More in [skills/scoresheet-md/references/themes.md](skills/scoresheet-md/references/themes.md).

## Use the CLI

From a clone, run `node cli/scoresheet-md.mjs <command>`.

From a clone, run `node cli/scoresheet-md.mjs <command>`.

```text
scoresheet-md validate <sheet.json>
scoresheet-md totals   <sheet.json>
scoresheet-md render   <sheet.json> [--theme clubhouse|arcade|chalk|broadcast|parchment]
                       [--paper a4|letter|pocket] [--orientation portrait|landscape]
                       [--copies 1|2|4] [--out sheet.html]
scoresheet-md preview  <sheet.json> [--themes a,b,c] [--out previews.html]
scoresheet-md pdf      <sheet.html> [--out sheet.pdf]    # only when Playwright is installed
scoresheet-md themes
```

The input format is in [skills/scoresheet-md/references/schema.md](skills/scoresheet-md/references/schema.md) and [schema/scoresheet-md.schema.json](schema/scoresheet-md.schema.json). The examples in [examples/](examples/) are fictional.

## Develop

```bash
npm test             # engine, XSS, CLI and repo tests (node --test, no dependencies)
npm run check        # manifests, versions, layout, site links, npm pack contents
npm run print-check  # every example x theme x paper prints on one page (needs Playwright)
npm run site         # rebuild site/examples, site/shots and the sitemap (needs Playwright)
npm run og           # rebuild og.png, the favicons and the plugin icon (needs Playwright)
npm run shots        # screenshot the site at 1440, 768 and 390 px (needs Playwright)
```

Set `PLAYWRIGHT_PATH` if Playwright is installed where Node cannot find it. See [CONTRIBUTING.md](CONTRIBUTING.md).

## More agent skills

[presentation-md](https://github.com/isatimur/presentation-md) (slide decks), [menu-md](https://github.com/isatimur/menu-md) (menus), [invoice-md](https://github.com/isatimur/invoice-md) (invoices) and [certificate-md](https://github.com/isatimur/certificate-md) (certificates).

## License

MIT. See [LICENSE](LICENSE). Report security problems in private, as [SECURITY.md](SECURITY.md) explains.
