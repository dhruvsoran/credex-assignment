# Pricing sources

Every price the engine uses. All are list prices in US dollars, standard tier, global region, with no regional surcharge.

This file is generated from `src/lib/catalog/pricing.ts` by `npm run docs:gen`, and a test fails if the two differ.

"Checked" is the day the figure was last compared with its page. On 2026-12-18 Mistral's page was read live. OpenAI, Anthropic, DeepSeek, Groq and Google Cloud were read as stored copies less than a day old, or with no date shown. Earlier checks are noted where they still apply. "Second-hand" means the official page couldn't be opened and the figure comes from sites quoting it.

## OpenAI
- GPT-6.3 Astra (flagship): input $8.00 / output $40.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Prompt caching: write $10.00 / read $0.40 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Batch: input $4.00 / output $20.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Prompts over 272,000 tokens: input $16.00 / output $60.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.2 Sol (mid-tier): input $2.00 / output $10.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Prompt caching: write $2.50 / read $0.10 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Batch: input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Prompts over 272,000 tokens: input $4.00 / output $15.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6.1 Terra (mid-tier): input $1.00 / output $5.00 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Prompt caching: write $1.25 / read $0.05 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Batch: input $0.50 / output $2.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Prompts over 272,000 tokens: input $2.00 / output $7.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
- GPT-6 Luna (smallest): input $0.10 / output $0.50 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18
  - Prompts over 272,000 tokens: input $0.20 / output $0.75 per 1M tokens — https://developers.openai.com/api/docs/pricing — checked 2026-12-18

Notes:
- Cache write is the 30-minute price. The page also lists a 12-hour write at double that, which we don't use.
- Prompts over 272,000 tokens are charged at the long-context rates on the same page, which are 2x input and 1.5x output. They apply to the whole request, cached input included.
- 1,024-token minimum for caching: our assumption, based on OpenAI's long-standing rule. Not re-checked.

## Anthropic
- Claude Fable 5.2 (flagship): input $8.00 / output $40.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
  - Prompt caching: write $10.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
  - Batch: input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Opus 5.5 (mid-tier): input $4.00 / output $20.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
  - Prompt caching: write $5.00 / read $0.20 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
  - Batch: input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Sonnet 5.5 (mid-tier): input $2.00 / output $10.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
  - Prompt caching: write $2.50 / read $0.10 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
  - Batch: input $1.00 / output $5.00 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
- Claude Haiku 5.5 (smallest): input $0.10 / output $0.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
  - Prompt caching: write $0.125 / read $0.01 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
  - Batch: input $0.05 / output $0.25 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18
  - Prompts over 100,000 tokens: input $0.50 / output $2.50 per 1M tokens — https://platform.claude.com/docs/en/about-claude/pricing — checked 2026-12-18

Notes:
- Cache write is the 5-minute price. A 1-hour write costs 2x input, which we don't use.
- Batch and cache discounts stack, according to the pricing page.
- The same page says Claude 4.7 and later models produce about 30% more tokens for the same text. The engine adds 1.3x when someone moves to Claude from another provider.
- 4,096-token minimum for caching: our cautious assumption. The real minimum differs by model and can be lower.

## Google
- Gemini 4 Carbon (flagship): input $4.00 / output $20.00 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - Prompt caching: write $4.00 / read $0.20 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - Batch: input $2.00 / output $10.00 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - From 2027-01-12: input $4.00 / output $20.00, cache write $5.00 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
- Gemini 4 Neon (flagship): input $3.00 / output $15.00 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - Prompt caching: write $3.00 / read $0.15 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - Batch: input $1.50 / output $7.50 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - From 2027-01-12: input $3.00 / output $15.00, cache write $3.75 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
- Gemini 3.8 Flash (mid-tier): input $0.75 / output $3.75 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - Prompt caching: write $0.75 / read $0.075 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - Batch: input $0.375 / output $1.875 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - From 2027-01-01: input $1.50 / output $7.50, cache write $1.50 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
- Gemini 3.5 Flash-Lite (smallest): input $0.30 / output $2.50 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - Prompt caching: write $0.30 / read $0.03 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18
  - Batch: input $0.15 / output $1.25 per 1M tokens — https://cloud.google.com/model-garden/pricing — checked 2026-12-18

Notes:
- All four Gemini prices are from Google Cloud's pricing page. Google's Gemini API page still served an older copy without them when we checked.
- Gemini 4 Carbon's introductory price ($2 in, $10 out) ended on 2026-11-30, so only today's price is used.
- Cache writes on Gemini 4 Neon start costing 1.25x input ($3.75) on 2027-01-12, according to Google Cloud. Google Cloud shows no such fee for Carbon. We apply it to Carbon too, because sites quoting the Gemini API page say it covers all Gemini 4 models: https://bearly.ai/guides/gemini-api-pricing
- Gemini 3.8 Flash doubles in price on 2027-01-01. Anyone moving to it is costed at the later price.
- Explicit caches also cost $1 per 1M tokens per hour to store. We assume implicit caching, which has no storage fee.
- 4,096-token minimum and 5-minute lifetime for caching: our assumptions.

## Mistral
- Mistral Large 4 (flagship): input $0.70 / output $2.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
  - Prompt caching: write $0.70 / read $0.07 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
  - Batch: input $0.35 / output $1.05 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Mistral Small 4 (mid-tier): input $0.15 / output $0.60 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
  - Prompt caching: no cached price published — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
  - Batch: input $0.075 / output $0.30 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
- Ministral 3 (3B) (smallest): input $0.10 / output $0.10 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
  - Prompt caching: no cached price published — https://docs.mistral.ai/inference/pricing — checked 2026-12-18
  - Batch: input $0.05 / output $0.05 per 1M tokens — https://docs.mistral.ai/inference/pricing — checked 2026-12-18

Notes:
- Batch prices were read from the same page with its Batch switch on. Every rate halves, cached input included.
- Cache blocks are 64 tokens, which sets the minimum: https://docs.mistral.ai/inference/conversations/advanced/prompt-caching — checked 2026-12-15, not re-checked. No cache lifetime is published, so we assume 5 minutes.
- The page lists no cached price for Mistral Small 4 or Ministral 3, so they get no caching credit.
- Mistral 5 Nano ($0.105 in, $0.30 out) and Mistral 5 Flash ($0.21 in, $0.60 out) appeared on the page by 2026-12-18. They aren't in the catalogue yet: we found no public quality score for them, and a model without one is never recommended.

## DeepSeek
- DeepSeek V4 Pro (flagship): input $0.7975 / output $2.3925 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
  - Prompt caching: write $0.7975 / read $0.02658 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
  - Off-peak: input $0.66 / output $1.98 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
- DeepSeek V4.1 Flash (smallest): input $0.18125 / output $0.725 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
  - Prompt caching: write $0.18125 / read $0.00362 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18
  - Off-peak: input $0.15 / output $0.60 per 1M tokens — https://api-docs.deepseek.com/quick_start/pricing — checked 2026-12-18

Notes:
- Published rates are off-peak and peak. Flash: $0.15 in / $0.60 out / $0.003 cached off-peak, and double that at peak. V4 Pro: $0.66 / $1.98 / $0.022 off-peak, and double that at peak.
- Peak is 01:00-04:00 and 06:00-10:00 UTC on weekdays: 35 of the week's 168 hours. The prices above are the blend for traffic spread evenly over the week, off-peak x (1 + 35/168).
- There is no batch API on the pricing page. Work that can wait is costed at off-peak rates instead.
- DeepSeek sells two chat models, so there is no mid-tier entry.
- 1,024-token minimum and 60-minute lifetime for caching: our assumptions.

## Groq (open weights)
- gpt-oss-120b (flagship): input $0.33 / output $0.71 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Prompt caching: write $0.33 / read $0.165 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Batch: input $0.165 / output $0.355 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
- Qwen3.8 27B (preview) (mid-tier): input $0.80 / output $4.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Prompt caching: no cached price published — https://console.groq.com/docs/models — checked 2026-12-18
  - Batch: input $0.40 / output $2.00 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
- gpt-oss-20b (smallest): input $0.17 / output $0.36 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Prompt caching: write $0.17 / read $0.085 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18
  - Batch: input $0.085 / output $0.18 per 1M tokens — https://console.groq.com/docs/models — checked 2026-12-18

Notes:
- Cached input is 50% off on the two gpt-oss models only, lasts 2 hours and doesn't stack with batch: https://console.groq.com/docs/prompt-caching — checked 2026-12-15, not re-checked.
- Batch is 50% off all tokens, according to the same page.
- Groq's Llama models now say "contact sales" instead of a price, so we list its three priced open-weight models.
- Groq describes Qwen3.8 27B as a preview model, not for production use.

## Meterline
- Rupee amounts in reports use ₹95 per US dollar, rounded from Wise's mid-market rate of ₹94.85 — https://wise.com/in/currency-converter/usd-to-inr-rate — checked 2026-12-19. Every price stays in dollars; rupees are shown beside them as a guide.
- Committed capacity: flat 20% off list price, as given in the assignment brief. It is shown separately and never counted in the savings.
