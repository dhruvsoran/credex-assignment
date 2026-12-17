# Architecture

## System

```mermaid
flowchart TD
  V[Visitor's browser] -->|description| I[POST /api/intake]
  I --> L{Within rate limit<br/>and daily budget?}
  L -->|no| M[Manual form]
  L -->|yes| G[Gemini 3.5 Flash-Lite<br/>JSON output]
  G --> Z{Passes zod schema?}
  Z -->|no| M
  Z -->|yes| R[Filled form<br/>guesses marked]
  V --> M
  R --> C[Person checks the fields]
  M --> C
  C -->|workload lines| P[POST /api/reports]
  P --> E[Cost engine<br/>pure TypeScript]
  E --> D[(Postgres)]
  D --> S["/r/:id report page"]
  D --> O["/r/:id link preview image"]
  S -->|email, optional| F[POST /api/leads]
  F --> D
  F --> N[Resend]
```

## From a sentence to a report

1. The visitor writes a description, up to 1,500 characters. `/api/intake` checks the rate limit, then sets aside the worst-case cost of the call from today's budget.
2. Gemini returns JSON. `parseIntake` checks it against a zod schema: known model ids, sane ranges, at most 8 lines. Anything else is thrown away and the visitor gets the manual form with a message saying why.
3. The model says which fields it guessed, and we don't rely on that. Code looks for each volume, token count, percentage and model name in the visitor's own text, and marks any it can't find as a guess.
4. The visitor checks and edits the fields. Nothing is calculated before this.
5. `/api/reports` validates the lines again and runs the engine on the server. Totals from a browser are never accepted.
6. Workload names are removed, then the result is stored as JSON with its price version. The report page and preview image both read that row.
7. If saving fails, the browser runs the same engine and shows the report without a link.

## The cost engine

`src/lib/engine` has no network, database or clock access. The date is passed in, so a report can be reproduced in a test.

Levers run in this order, each on the bill left by the one before:

1. **Cheaper model.** Comes first because it sets the prices that every other lever is measured in.
2. **Routing.** Decides which requests leave that model. It has to come before caching, as each model has its own cache.
3. **Caching.** Discounts the input that is left, at the new model's cache prices.
4. **Batch.** Comes last because batch traffic loses most of its cache hits. With a long, hot cached prefix batch can cost more, and then the engine leaves it out.

Each lever's saving is the drop it causes, so the four always add up to the total. Meterline's 20% sits outside that total.

**Cache hits** are estimated, not assumed. If requests arrive at random, the chance that one lands within the cache lifetime is `1 - e^(-arrivals per lifetime)`, capped at 95%. A workload with 100 requests a month gets close to nothing.

**Routing shares** run from 10% (agents) to 40% (classification). These are our own cautious estimates. Research such as [RouteLLM](https://arxiv.org/abs/2406.18665) reports cutting cost by more than half on some benchmarks by routing between a strong and a weak model, and we stay well under that because nobody has measured this visitor's traffic.

## Why this stack

- **Next.js with React.** Reports need server-rendered metadata and a generated image for link previews. Both are built in, and the API routes live in the same project.
- **TypeScript, with zod where data enters.** The same types run from the form to the database.
- **Postgres on Neon.** Leads belong to reports, and the rate limit and spend cap need atomic updates. Tests run on PGlite, which is Postgres compiled to WebAssembly, so they use the same SQL.
- **Plain CSS.** One stylesheet. With a handful of components, a utility framework would add more than it removes.

## Keeping LLM cost and latency bounded

| Risk | Limit | What the visitor sees |
|---|---|---|
| One person sends many requests | 10 an hour and 30 a day per IP | Manual form, with a message |
| Very long input | 1,500 characters | The box stops accepting text |
| Very long output | 4,096 tokens, thinking included | Nothing; a cut-off answer fails the schema and falls back |
| Total spend | $2 a day by default, $5 at most, set in code | Manual form, with a message |
| Slow model | 12-second timeout, no retry | Manual form, with a message |
| Database down | The model isn't called, because the cap can't be enforced | Manual form, with a message |

The budget is reserved **before** each call and corrected afterwards. Counting afterwards would let calls made at the same moment go over the cap together. If a call fails, the reservation stays, because we may still be billed for it.

The lead form allows 5 signups an hour per IP and has a hidden field that only bots fill in. IP addresses are stored only as salted hashes.

## At 10,000 reports a day

That is about 7 a minute on average, perhaps 100 a minute in a launch spike. The engine takes well under a millisecond per line, so it isn't the limit.

1. **Cache report pages and preview images at the edge.** A report never changes once made, and shared ones get far more reads than writes. This is the biggest win.
2. **Raise the AI budget on purpose, or cache it.** At roughly $0.002 a call, 10,000 descriptions cost about $20 a day, four times the current ceiling. I would store results by a hash of the description, then ask for a higher cap.
3. **Move rate limiting to Redis or the host's firewall.** It writes a row per request, and abusive traffic shouldn't reach Postgres at all.
4. **Send email from a queue.** It is sent during the request today, so a slow provider slows the form.
5. **Delete old rows on a schedule.** Rate-limit rows are useless after a day, and reports nobody opens could go after a year.
