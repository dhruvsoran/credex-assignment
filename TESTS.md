# Tests

Run everything:

```bash
npm install
npm test
```

Run one file with `npx vitest run tests/cost.test.ts`. No keys, network or database are needed. Database tests use PGlite, which is Postgres running inside Node.

| File | Tests | What it covers |
|---|---|---|
| `tests/cost.test.ts` | 9 | **Cost engine.** A bill worked out by hand, batch on the share that can wait, cache reads and writes, minimum prefix, quiet workloads, long-context prices, extra tokens on new models, announced price changes, and Groq's discounts not stacking |
| `tests/recommend.test.ts` | 10 | **Cost engine.** Levers aren't double-counted, caching is measured on the new model, no lever is ever negative across every model, task and quality, existing discounts aren't credited, tiers are respected, frontier work is never routed, the table agrees with the total, lean setups are called lean, Meterline's discount stays out of the headline, unknown models are rejected |
| `tests/intake-parse.test.ts` | 17 | **Validating LLM output.** One valid answer, eight kinds of invalid one, made-up numbers marked as guesses, nightly volumes, unnamed models, percentages nobody stated, weekly volumes, and reading numbers such as "40k" |
| `tests/server.test.ts` | 12 | Spend cap when calls arrive together, refunds, the $5 ceiling, AI switched off, bad output, timeout, cost recording, rate limits, private text removed from reports, leads kept apart, bad report ids, and the email |
| `tests/format.test.ts` | 2 | Rupee amounts grouped the Indian way, and when dollar amounts show cents |
| `tests/catalog.test.ts` | 4 | Every model has evidence, discounts are real discounts, the hallucination cap works, and PRICING_SOURCES.md, MODEL_TIERS.md and PROMPTS.md match the code |

The double-counting proof is the first test in `tests/recommend.test.ts`. It checks that the four savings add up exactly to the drop in the bill, and that counting each one separately would claim more.

CI runs lint, type-check, tests and a production build on every push to `main`.
