# Sheet JSON

One sheet is one JSON object. The JSON Schema is in [../schema.json](../schema.json). Any field not listed for the sheet type is an error.

## Fields for every sheet

| Field | Required | Type | What it holds |
| --- | --- | --- | --- |
| `type` | yes | `grid`, `golf`, `bracket`, `league`, `frames` or `tally` | The kind of sheet. |
| `title` | yes | text, 120 characters | The headline. |
| `kicker` | no | text, 60 characters | A label above the title, such as a venue or a night. |
| `footer` | no | text, 140 characters | One line at the bottom, such as the house rules. |
| `theme` | no | `clubhouse`, `arcade`, `chalk`, `broadcast`, `parchment` | Default `clubhouse`. See [themes.md](themes.md). |
| `paper` | no | `a4`, `letter` or `pocket` | Default `a4`. `pocket` is one A6 card. |
| `orientation` | no | `portrait` or `landscape` | Default portrait. Bracket and frames default to landscape. |
| `copies` | no | 1, 2 or 4 | Copies on one A4 or Letter page, with cut lines. Pocket is always 1. |
| `lang` | no | language tag | Default `en`. `ar`, `he`, `fa` and `ur` set the page right to left. |
| `labels` | no | object of words | Replace words, for example `{"total": "Summe", "round": "Runde"}`. Keys: round, player, team, total, tot, hole, par, out, in, toPar, pos, played, won, drawn, lost, for, against, diff, points, champion, tally, frame, final, semifinals, quarterfinals, roundOf16, roundN, bye. |
| `$schema` | no | URL | Lets editors check the file. |

Names (players, teams, entrants) hold up to 40 characters. Players can be a list of names, or a number for blank name boxes: `"players": 6`.

## grid: players across, rounds down

| Field | Required | What it holds |
| --- | --- | --- |
| `players` | yes | 1 to 10 names, or a number. |
| `rounds` | yes | A number (1 to 30), or a list of round names, or a list of `{"name": "Music", "max": 10}`. A `max` caps the score for that round. |
| `scores` | no | One list per player, one number per round. `null` or a missing entry is a blank cell. Any number is fine, including negatives and decimals. |
| `totals` | no | Totals you expect. `validate` fails when they differ from the engine's sums. |
| `lowWins` | no | `true` when the lowest total leads. The leader is highlighted. |

## golf: holes, par, nines

| Field | Required | What it holds |
| --- | --- | --- |
| `players` | yes | 1 to 8 names, or a number. |
| `holes` | no | 9 or 18. Default: the length of `par`, else 9. |
| `par` | no | One whole number (1 to 8) per hole. Leave it out to print a blank par row. |
| `scores` | no | One list per player, one stroke count (1 to 20) per hole. |
| `totals` | no | Totals you expect, checked against the sums. |

An 18-hole card prints the front nine and the back nine as two tables, with Out, In, Total and the score against par. A half-played card shows a running total against the par of the holes played.

## bracket: 4, 8 or 16 knockout

| Field | Required | What it holds |
| --- | --- | --- |
| `entrants` | one of the two | Names in draw order. Slots 1 and 2 meet first, then 3 and 4. |
| `size` | one of the two | 4, 8 or 16. Needed when `entrants` does not hold exactly 4, 8 or 16 names. Open slots stay blank for writing in. |
| `results` | no | One list per round. Each match is `[score, score]` or `null` when not played. The higher score wins and moves on. A match cannot end level. |
| `champion` | no | The winner you expect. `validate` fails when the results give someone else. |

Example: `"results": [[[11, 7], [9, 11]], [[11, 9]]]` plays two first-round matches and the final of a four-player bracket.

## league: table from results

| Field | Required | What it holds |
| --- | --- | --- |
| `teams` | yes | 2 to 16 unique names, or a number for blank rows. |
| `results` | no | A list of `{"home": "A", "away": "B", "score": [2, 1]}`. Names must be in `teams`. |
| `points` | no | `{"win": 3, "draw": 1, "loss": 0}`. These are the defaults. |

The table sorts by points, then difference, then scores for. With no results it keeps the order you gave.

## frames: ten-pin bowling

| Field | Required | What it holds |
| --- | --- | --- |
| `players` | yes | 1 to 8 names, or a number. |
| `rolls` | no | One flat list per player, in the order bowled: pins knocked down by each ball (0 to 10). The engine draws X and / and scores the strikes and spares. |
| `totals` | no | Totals you expect. |

Impossible rolls are errors, such as 7 then 5 in one frame. A strike waits for its two bonus rolls before it shows a score.

## tally: marks in groups of five

| Field | Required | What it holds |
| --- | --- | --- |
| `players` | yes | 1 to 10 names, or a number. |
| `categories` | no | 1 to 6 column names. Default: one column. |
| `tallies` | no | One list per player, one count (0 to 60) per category. |

## Example

```json
{
  "type": "bracket",
  "title": "Ping-Pong Cup",
  "entrants": ["Priya", "Marcus", "Elena", "Sam"],
  "results": [[[11, 7], [9, 11]], [[11, 8]]],
  "champion": "Priya",
  "theme": "broadcast"
}
```

The `examples/` folder in the repository has a file for every type.
