# Model tiers

How good each model is for each kind of task, and why. This file is generated from `src/lib/catalog/tiers.ts` by `npm run docs:gen`, and a test fails if the two differ.

## How a tier is decided

1. **Score.** We use the [Artificial Analysis Intelligence Index](https://artificialanalysis.ai/leaderboards/models), the one public score that covers most of these models on the same tests. Each task has its own pass marks.
2. **Grounding check.** For RAG and summarisation, a model above 12% on [Vectara's hallucination leaderboard](https://github.com/vectara/hallucination-leaderboard) is capped at Basic, whatever its index. A model Vectara doesn't list is neither helped nor hurt.
3. **No score, no recommendation.** A model without a public score can be picked as the one you use now, but we never suggest it.

What the user picks maps to a tier: "must stay frontier" needs Frontier, "good enough is fine" needs Strong, and "cheapest that works" needs Capable.

## Evidence

Index scores were read on 2026-12-15. Hallucination rates were last updated by Vectara on 2026-10-22.

| Model | Intelligence Index | Hallucination rate |
|---|---|---|
| Claude Fable 5.2 | [65](https://artificialanalysis.ai/leaderboards/models) | not listed |
| GPT-6.3 Astra | [64](https://artificialanalysis.ai/leaderboards/models) | not listed |
| Gemini 4 Neon | [62](https://artificialanalysis.ai/leaderboards/models) | not listed |
| Gemini 4 Carbon | [60](https://artificialanalysis.ai/leaderboards/models) | not listed |
| Claude Opus 5.5 | [59](https://artificialanalysis.ai/leaderboards/models) | [9.9%](https://github.com/vectara/hallucination-leaderboard) |
| GPT-6.2 Sol | [57](https://artificialanalysis.ai/leaderboards/models) | not listed |
| Claude Sonnet 5.5 | [55](https://artificialanalysis.ai/leaderboards/models) | not listed |
| GPT-6.1 Terra | [51](https://artificialanalysis.ai/leaderboards/models) | not listed |
| Claude Haiku 5.5 | [37](https://artificialanalysis.ai/leaderboards/models) | not listed |
| DeepSeek V4.1 Flash | [32](https://artificialanalysis.ai/leaderboards/models) | [4.2%](https://github.com/vectara/hallucination-leaderboard) |
| Gemini 3.8 Flash | [31](https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/) | not listed |
| GPT-6 Luna | [28](https://artificialanalysis.ai/leaderboards/models) | not listed |
| Mistral Large 4 | [26](https://artificialanalysis.ai/leaderboards/models) | not listed |
| DeepSeek V4 Pro | [23](https://artificialanalysis.ai/leaderboards/models) | [8.6%](https://github.com/vectara/hallucination-leaderboard) |
| Gemini 3.5 Flash-Lite | [12](https://artificialanalysis.ai/leaderboards/models) | not listed |
| Mistral Small 4 | [4](https://artificialanalysis.ai/leaderboards/models) | not listed |
| gpt-oss-120b | [4](https://artificialanalysis.ai/leaderboards/models) | [14.2%](https://github.com/vectara/hallucination-leaderboard) |
| Ministral 3 (3B) | no score | not listed |
| Qwen3.8 27B (preview) | no score | not listed |
| gpt-oss-20b | no score | not listed |

Gemini 3.8 Flash wasn't in the part of the leaderboard we could read. Its score comes from [an article comparing index versions](https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/) published about five weeks earlier.

## Tiers by task

### Chat

The index measures general ability, which is most of what open chat needs. The line at 30 is a judgment call: it keeps Claude Haiku 5.5, DeepSeek V4.1 Flash and Gemini 3.8 Flash in Strong and GPT-6 Luna out.

| Tier | Index needed | Models (score, linked to its source) |
|---|---|---|
| Frontier | 55+ | Claude Fable 5.2 ([65](https://artificialanalysis.ai/leaderboards/models)), GPT-6.3 Astra ([64](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Neon ([62](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Carbon ([60](https://artificialanalysis.ai/leaderboards/models)), Claude Opus 5.5 ([59](https://artificialanalysis.ai/leaderboards/models)), GPT-6.2 Sol ([57](https://artificialanalysis.ai/leaderboards/models)), Claude Sonnet 5.5 ([55](https://artificialanalysis.ai/leaderboards/models)) |
| Strong | 30+ | GPT-6.1 Terra ([51](https://artificialanalysis.ai/leaderboards/models)), Claude Haiku 5.5 ([37](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4.1 Flash ([32](https://artificialanalysis.ai/leaderboards/models)), Gemini 3.8 Flash ([31](https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/)) |
| Capable | 20+ | GPT-6 Luna ([28](https://artificialanalysis.ai/leaderboards/models)), Mistral Large 4 ([26](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4 Pro ([23](https://artificialanalysis.ai/leaderboards/models)) |
| Basic | below 20 | Gemini 3.5 Flash-Lite ([12](https://artificialanalysis.ai/leaderboards/models)), Mistral Small 4 ([4](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-120b ([4](https://artificialanalysis.ai/leaderboards/models)) |
| Not rated | no public score | Ministral 3 (3B) ([no score](https://artificialanalysis.ai/leaderboards/models)), Qwen3.8 27B (preview) ([no score](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-20b ([no score](https://artificialanalysis.ai/leaderboards/models)) |

### Classification / extraction

Short answers from a fixed list. The index is dominated by long, hard tasks, so it understates small models here. This is the most generous set of marks and the one we trust least.

| Tier | Index needed | Models (score, linked to its source) |
|---|---|---|
| Frontier | 50+ | Claude Fable 5.2 ([65](https://artificialanalysis.ai/leaderboards/models)), GPT-6.3 Astra ([64](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Neon ([62](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Carbon ([60](https://artificialanalysis.ai/leaderboards/models)), Claude Opus 5.5 ([59](https://artificialanalysis.ai/leaderboards/models)), GPT-6.2 Sol ([57](https://artificialanalysis.ai/leaderboards/models)), Claude Sonnet 5.5 ([55](https://artificialanalysis.ai/leaderboards/models)), GPT-6.1 Terra ([51](https://artificialanalysis.ai/leaderboards/models)) |
| Strong | 20+ | Claude Haiku 5.5 ([37](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4.1 Flash ([32](https://artificialanalysis.ai/leaderboards/models)), Gemini 3.8 Flash ([31](https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/)), GPT-6 Luna ([28](https://artificialanalysis.ai/leaderboards/models)), Mistral Large 4 ([26](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4 Pro ([23](https://artificialanalysis.ai/leaderboards/models)) |
| Capable | 4+ | Gemini 3.5 Flash-Lite ([12](https://artificialanalysis.ai/leaderboards/models)), Mistral Small 4 ([4](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-120b ([4](https://artificialanalysis.ai/leaderboards/models)) |
| Basic | below 4 | none |
| Not rated | no public score | Ministral 3 (3B) ([no score](https://artificialanalysis.ai/leaderboards/models)), Qwen3.8 27B (preview) ([no score](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-20b ([no score](https://artificialanalysis.ai/leaderboards/models)) |

### Summarisation

Easier than open chat, as the answer is already in the text, so the lower marks drop to 25 and 10. The hallucination check applies.

| Tier | Index needed | Models (score, linked to its source) |
|---|---|---|
| Frontier | 55+ | Claude Fable 5.2 ([65](https://artificialanalysis.ai/leaderboards/models)), GPT-6.3 Astra ([64](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Neon ([62](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Carbon ([60](https://artificialanalysis.ai/leaderboards/models)), Claude Opus 5.5 ([59](https://artificialanalysis.ai/leaderboards/models)), GPT-6.2 Sol ([57](https://artificialanalysis.ai/leaderboards/models)), Claude Sonnet 5.5 ([55](https://artificialanalysis.ai/leaderboards/models)) |
| Strong | 25+ | GPT-6.1 Terra ([51](https://artificialanalysis.ai/leaderboards/models)), Claude Haiku 5.5 ([37](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4.1 Flash ([32](https://artificialanalysis.ai/leaderboards/models)), Gemini 3.8 Flash ([31](https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/)), GPT-6 Luna ([28](https://artificialanalysis.ai/leaderboards/models)), Mistral Large 4 ([26](https://artificialanalysis.ai/leaderboards/models)) |
| Capable | 10+ | DeepSeek V4 Pro ([23](https://artificialanalysis.ai/leaderboards/models)), Gemini 3.5 Flash-Lite ([12](https://artificialanalysis.ai/leaderboards/models)) |
| Basic | below 10 | Mistral Small 4 ([4](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-120b ([4](https://artificialanalysis.ai/leaderboards/models)) |
| Not rated | no public score | Ministral 3 (3B) ([no score](https://artificialanalysis.ai/leaderboards/models)), Qwen3.8 27B (preview) ([no score](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-20b ([no score](https://artificialanalysis.ai/leaderboards/models)) |

### Code generation

Small mistakes break the result, so Strong starts at 45 and Capable at 30.

| Tier | Index needed | Models (score, linked to its source) |
|---|---|---|
| Frontier | 55+ | Claude Fable 5.2 ([65](https://artificialanalysis.ai/leaderboards/models)), GPT-6.3 Astra ([64](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Neon ([62](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Carbon ([60](https://artificialanalysis.ai/leaderboards/models)), Claude Opus 5.5 ([59](https://artificialanalysis.ai/leaderboards/models)), GPT-6.2 Sol ([57](https://artificialanalysis.ai/leaderboards/models)), Claude Sonnet 5.5 ([55](https://artificialanalysis.ai/leaderboards/models)) |
| Strong | 45+ | GPT-6.1 Terra ([51](https://artificialanalysis.ai/leaderboards/models)) |
| Capable | 30+ | Claude Haiku 5.5 ([37](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4.1 Flash ([32](https://artificialanalysis.ai/leaderboards/models)), Gemini 3.8 Flash ([31](https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/)) |
| Basic | below 30 | GPT-6 Luna ([28](https://artificialanalysis.ai/leaderboards/models)), Mistral Large 4 ([26](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4 Pro ([23](https://artificialanalysis.ai/leaderboards/models)), Gemini 3.5 Flash-Lite ([12](https://artificialanalysis.ai/leaderboards/models)), Mistral Small 4 ([4](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-120b ([4](https://artificialanalysis.ai/leaderboards/models)) |
| Not rated | no public score | Ministral 3 (3B) ([no score](https://artificialanalysis.ai/leaderboards/models)), Qwen3.8 27B (preview) ([no score](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-20b ([no score](https://artificialanalysis.ai/leaderboards/models)) |

### RAG / Q&A

Same pass marks as chat, because the model has to understand both question and source. The hallucination check matters more here than a few index points.

| Tier | Index needed | Models (score, linked to its source) |
|---|---|---|
| Frontier | 55+ | Claude Fable 5.2 ([65](https://artificialanalysis.ai/leaderboards/models)), GPT-6.3 Astra ([64](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Neon ([62](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Carbon ([60](https://artificialanalysis.ai/leaderboards/models)), Claude Opus 5.5 ([59](https://artificialanalysis.ai/leaderboards/models)), GPT-6.2 Sol ([57](https://artificialanalysis.ai/leaderboards/models)), Claude Sonnet 5.5 ([55](https://artificialanalysis.ai/leaderboards/models)) |
| Strong | 30+ | GPT-6.1 Terra ([51](https://artificialanalysis.ai/leaderboards/models)), Claude Haiku 5.5 ([37](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4.1 Flash ([32](https://artificialanalysis.ai/leaderboards/models)), Gemini 3.8 Flash ([31](https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/)) |
| Capable | 20+ | GPT-6 Luna ([28](https://artificialanalysis.ai/leaderboards/models)), Mistral Large 4 ([26](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4 Pro ([23](https://artificialanalysis.ai/leaderboards/models)) |
| Basic | below 20 | Gemini 3.5 Flash-Lite ([12](https://artificialanalysis.ai/leaderboards/models)), Mistral Small 4 ([4](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-120b ([4](https://artificialanalysis.ai/leaderboards/models)) |
| Not rated | no public score | Ministral 3 (3B) ([no score](https://artificialanalysis.ai/leaderboards/models)), Qwen3.8 27B (preview) ([no score](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-20b ([no score](https://artificialanalysis.ai/leaderboards/models)) |

### Agentic / multi-step

Errors build up over many steps. Same marks as code, and we route only 10% of requests.

| Tier | Index needed | Models (score, linked to its source) |
|---|---|---|
| Frontier | 55+ | Claude Fable 5.2 ([65](https://artificialanalysis.ai/leaderboards/models)), GPT-6.3 Astra ([64](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Neon ([62](https://artificialanalysis.ai/leaderboards/models)), Gemini 4 Carbon ([60](https://artificialanalysis.ai/leaderboards/models)), Claude Opus 5.5 ([59](https://artificialanalysis.ai/leaderboards/models)), GPT-6.2 Sol ([57](https://artificialanalysis.ai/leaderboards/models)), Claude Sonnet 5.5 ([55](https://artificialanalysis.ai/leaderboards/models)) |
| Strong | 45+ | GPT-6.1 Terra ([51](https://artificialanalysis.ai/leaderboards/models)) |
| Capable | 30+ | Claude Haiku 5.5 ([37](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4.1 Flash ([32](https://artificialanalysis.ai/leaderboards/models)), Gemini 3.8 Flash ([31](https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/)) |
| Basic | below 30 | GPT-6 Luna ([28](https://artificialanalysis.ai/leaderboards/models)), Mistral Large 4 ([26](https://artificialanalysis.ai/leaderboards/models)), DeepSeek V4 Pro ([23](https://artificialanalysis.ai/leaderboards/models)), Gemini 3.5 Flash-Lite ([12](https://artificialanalysis.ai/leaderboards/models)), Mistral Small 4 ([4](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-120b ([4](https://artificialanalysis.ai/leaderboards/models)) |
| Not rated | no public score | Ministral 3 (3B) ([no score](https://artificialanalysis.ai/leaderboards/models)), Qwen3.8 27B (preview) ([no score](https://artificialanalysis.ai/leaderboards/models)), gpt-oss-20b ([no score](https://artificialanalysis.ai/leaderboards/models)) |

## Where we used judgment

- **The pass marks are ours.** The index gives an order, not a line where "good enough" starts. Where scores leave a gap we put the line inside it: 55 to 51 for Frontier, 51 to 37 for code and agents, 23 to 12 for Capable. Chat's Strong line at 30 has no such gap (the neighbours score 31 and 28), so it is the weakest one.
- **Scores are measured at each model's highest reasoning setting.** At lower settings a model scores less: the [same article](https://capitalandcompute.net/blog/artificial-analysis-index-v5-which-models-dropped/) reports a 29-point spread for Claude Sonnet 5.5 and 20 points for GPT-6.1 Sol. Smaller models also need more tokens to reach their score. To allow for this, the engine costs any model the user doesn't already run at 1.5x their output tokens.
- **One general index stands in for six tasks.** We looked for a task-specific board covering these models and couldn't open a current one. Different pass marks are our substitute. A per-task benchmark would be better, and is the first thing to add.
- **Claude Haiku 5.5 is the most sensitive placement.** At 37 it is Strong for chat and RAG, and it is very cheap, so it wins often. If you think Strong should start at 40 for chat, change that number in `CUTOFFS` and GPT-6.1 Terra takes its place.
- **Classification is lenient.** Mistral Small 4 and gpt-oss-120b score only 4, yet we call them Capable for tagging. Neither is the cheapest option today, so this doesn't change a recommendation.
- **Vectara lists only some exact versions.** We didn't borrow a score from a model's predecessor.
- **Data location isn't part of the tier.** DeepSeek's own API processes data in China. The report says so wherever it appears as an option.
