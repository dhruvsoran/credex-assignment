# Pricing sources

Every price the engine uses. All are list prices in US dollars, standard tier, global region, with no regional surcharge.

This file is generated from `src/lib/catalog/pricing.ts` by `npm run docs:gen`, and a test fails if the two differ.

"Checked" is the day the figure was read. Mistral's pages and Groq's caching page were read live. OpenAI, DeepSeek and Groq's price list were read as stored copies less than a day old. Anthropic and Google Cloud were read as stored copies that showed no date. "Second-hand" means the official page couldn't be opened and the figure comes from sites quoting it.

## OpenAI
- GPT-6.3 Astra (flagship): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Prompt caching: write $10.00 / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Batch: input $4.00 / output $20.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Prompts over 272,000 tokens: input $16.00 / output $60.00 per 1M tokens — https://agentping.io/llm-api-pricing/openai — checked 2026-12-15 (second-hand, see below)
- GPT-6.2 Sol (mid-tier): input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Prompt caching: write $2.50 / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Batch: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Prompts over 272,000 tokens: input $4.00 / output $15.00 per 1M tokens — https://agentping.io/llm-api-pricing/openai — checked 2026-12-15 (second-hand, see below)
- GPT-6.1 Terra (mid-tier): input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Batch: input $0.50 / output $2.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Prompts over 272,000 tokens: input $2.00 / output $7.50 per 1M tokens — https://agentping.io/llm-api-pricing/openai — checked 2026-12-15 (second-hand, see below)
- GPT-6 Luna (smallest): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-15
  - Prompts over 272,000 tokens: input $0.20 / output $0.75 per 1M tokens — https://agentping.io/llm-api-pricing/openai — checked 2026-12-15 (second-hand, see below)

Notes:
- Cache write is the 30-minute price. The page also lists a 12-hour write at double that, which we don't use.
- Prompts over 272,000 tokens are costed at 2x input and 1.5x output. The official page has a long-context switch whose values we couldn't read, so this rule is second-hand.
- 1,024-token minimum for caching: our assumption, based on OpenAI's long-standing rule. Not re-checked.

## Anthropic
- Claude Fable 5.2 (flagship): input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
  - Prompt caching: write $10.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
  - Batch: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Opus 5.5 (mid-tier): input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
  - Prompt caching: write $5.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
  - Batch: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Sonnet 5.5 (mid-tier): input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
  - Prompt caching: write $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
  - Batch: input $1.00 / output $5.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
- Claude Haiku 5.5 (smallest): input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15
  - Prompts over 100,000 tokens: input $0.50 / output $2.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-15

Notes:
- Cache write is the 5-minute price. A 1-hour write costs 2x input, which we don't use.
- Batch and cache discounts stack, according to the pricing page.
- The same page says Claude 4.7 and later models produce about 30% more tokens for the same text. The engine adds 1.3x when someone moves to Claude from another provider.
- 4,096-token minimum for caching: our cautious assumption. The real minimum differs by model and can be lower.

## Google
- Gemini 4 Carbon (flagship): input $4.00 / output $20.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15 (second-hand, see below)
  - Prompt caching: write $4.00 / read $0.20 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15 (second-hand, see below)
  - Batch: input $2.00 / output $10.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15 (second-hand, see below)
  - From 2027-01-12: input $4.00 / output $20.00, cache write $5.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15 (second-hand, see below)
- Gemini 4 Neon (flagship): input $3.00 / output $15.00 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15 (second-hand, see below)
  - Prompt caching: write $3.00 / read $0.15 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15 (second-hand, see below)
  - Batch: input $1.50 / output $7.50 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15 (second-hand, see below)
  - From 2027-01-12: input $3.00 / output $15.00, cache write $3.75 per 1M tokens — https://ai.google.dev/gemini-api/docs/pricing — checked 2026-12-15 (second-hand, see below)
- Gemini 3.8 Flash (mid-tier): input $0.75 / output $3.75 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15
  - Prompt caching: write $0.75 / read $0.075 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15
  - Batch: input $0.375 / output $1.875 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15
  - From 2027-01-01: input $1.50 / output $7.50, cache write $1.50 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15
- Gemini 3.5 Flash-Lite (smallest): input $0.30 / output $2.50 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15
  - Prompt caching: write $0.30 / read $0.03 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15
  - Batch: input $0.15 / output $1.25 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-15

Notes:
- Gemini 4 Carbon and Neon are second-hand. The only official copy we could open predated Gemini 4, so these come from sites quoting Google's page: https://hourtick.com/ai-work-costs/gemini-api-pricing and https://www.maximem.ai/blog/gemini-api-pricing-2026 (Carbon), https://www.datacamp.com/blog/gemini-4-neon and https://aiprices.app/models/gemini-4-neon/ (Neon).
- Cache writes on Gemini 4 models start costing 1.25x input on 2027-01-12. Also second-hand: https://ustechautomations.com/resources/blog/gemini-4-neon-prompt-caching-january-12-write-fee
- Gemini 3.8 Flash doubles in price on 2027-01-01. Anyone moving to it is costed at the later price.
- Explicit caches also cost $1 per 1M tokens per hour to store. We assume implicit caching, which has no storage fee.
- 4,096-token minimum and 5-minute lifetime for caching: our assumptions.

## Mistral
- Mistral Large 4 (flagship): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
  - Prompt caching: write $0.70 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
  - Batch: input $0.35 / output $1.05 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Mistral Small 4 (mid-tier): input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
  - Prompt caching: no cached price published — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
  - Batch: input $0.075 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
- Ministral 3 (3B) (smallest): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
  - Prompt caching: no cached price published — https://docs.mistral.ai/inference/pricing — checked 2026-12-15
  - Batch: input $0.05 / output $0.05 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-15

Notes:
- Batch prices were read from the same page with its Batch switch on. Every rate halves, cached input included.
- Cache blocks are 64 tokens, which sets the minimum: https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-15. No cache lifetime is published, so we assume 5 minutes.
- The page lists no cached price for Mistral Small 4 or Ministral 3, so they get no caching credit.

## DeepSeek
- DeepSeek V4 Pro (flagship): input $0.7975 / output $2.3925 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
  - Prompt caching: write $0.7975 / read $0.02658 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
  - Off-peak: input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
- DeepSeek V4.1 Flash (smallest): input $0.18125 / output $0.725 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
  - Prompt caching: write $0.18125 / read $0.00362 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15
  - Off-peak: input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-15

Notes:
- Published rates are off-peak and peak. Flash: $0.15 in / $0.60 out / $0.003 cached off-peak, and double that at peak. V4 Pro: $0.66 / $1.98 / $0.022 off-peak, and double that at peak.
- Peak is 01:00-04:00 and 06:00-10:00 UTC on weekdays: 35 of the week's 168 hours. The prices above are the blend for traffic spread evenly over the week, off-peak x (1 + 35/168).
- There is no batch API on the pricing page. Work that can wait is costed at off-peak rates instead.
- DeepSeek sells two chat models, so there is no mid-tier entry.
- 1,024-token minimum and 60-minute lifetime for caching: our assumptions.

## Groq (open weights)
- gpt-oss-120b (flagship): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-15
  - Prompt caching: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-15
  - Batch: input $0.165 / output $0.355 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-15
- Qwen3.8 27B (preview) (mid-tier): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-15
  - Prompt caching: no cached price published — https://console.groq.com/docs/models — checked 2026-12-15
  - Batch: input $0.40 / output $2.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-15
- gpt-oss-20b (smallest): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-15
  - Prompt caching: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-15
  - Batch: input $0.085 / output $0.18 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-15

Notes:
- Cached input is 50% off on the two gpt-oss models only, lasts 2 hours and doesn't stack with batch: https://console.groq.com/docs/prompt-caching — checked 2026-12-15.
- Batch is 50% off all tokens, according to the same page.
- Groq's Llama models now say "contact sales" instead of a price, so we list its three priced open-weight models.
- Groq describes Qwen3.8 27B as a preview model, not for production use.

## Meterline
- Committed capacity: flat 20% off list price, as given in the assignment brief. It is shown separately and never counted in the savings.
