# Overspec

Overspec tells engineers and founders what their LLM API bill should be. You describe your workload in plain English, check the numbers it fills in, and get a breakdown: what you spend today, which cheaper models fit, and what routing, caching and batch pricing would save. It is a free lead-generation tool for Meterline, a fictional company that sells discounted LLM capacity.

**Live site:** https://credex-assignment-one-sigma.vercel.app
**Demo video:** [docs/demo.mp4](https://github.com/dhruvsoran/credex-assignment/blob/main/docs/demo.mp4) (33 seconds, no sound, recorded from the live site)
**Lighthouse (mobile, PageSpeed Insights, 2026-12-19, live site):** Performance 100, Accessibility 100, Best Practices 100, SEO 100

![Home page with the plain-English box](docs/screenshots/home.png)
![Extracted fields, with guesses marked for checking](docs/screenshots/intake-review.png)
![A report with savings split by lever, in dollars and rupees](docs/screenshots/report.png)
![The recommendation for one workload, with the other options and their trade-offs](docs/screenshots/report-detail.png)
![The link preview image](docs/screenshots/link-preview.png)

## Quick start

You need Node 22 or later.

```bash
npm install
npm run dev
```

Open http://localhost:3000. Nothing else is required: without a `DATABASE_URL` the app uses a temporary Postgres that runs inside Node, and without a `GEMINI_API_KEY` it uses the manual form.

| Command | What it does |
|---|---|
| `npm test` | Runs the tests |
| `npm run lint`, `npm run typecheck` | Checks the code |
| `npm run docs:gen` | Rewrites PRICING_SOURCES.md, MODEL_TIERS.md and PROMPTS.md from the code |
| `npm run intake:try` | Sends sample descriptions to the live intake model and prints what comes back |
| `npm run check:submission` | Checks this repo against the assignment's rules |

## Environment variables

Copy `.env.example` to `.env.local`.

| Name | Needed for | If it's missing |
|---|---|---|
| `DATABASE_URL` (or `POSTGRES_URL`) | Saving reports and leads (any Postgres, such as Neon) | Locally, a temporary database. In production, reports show without a link and the AI stays off. |
| `GEMINI_API_KEY` | Reading plain-English descriptions | Manual form only |
| `LLM_DAILY_CAP_USD` | Daily limit on AI spend, 2 by default | Values above 5 are treated as 5 |
| `RESEND_API_KEY`, `EMAIL_FROM` | Sending the report by email | Leads are saved, no email is sent, and the page says email is off |
| `IP_HASH_SALT` | Hashing IP addresses for rate limits | The database address is used as the salt |
| `NEXT_PUBLIC_SITE_URL` | Share links and emails | On Vercel, the production address |
| `AI_INTAKE` | Set to `off` to switch the AI off | On |

## Free services, and the paid options

This is a student project, so it is set up to run on free tiers only. Nothing in it needs a paid plan. If it had to handle real traffic, these are the upgrades:

| Part | Free option used here | Paid options | Code change to upgrade |
|---|---|---|---|
| Reading descriptions (AI) | Gemini 3.5 Flash-Lite, free tier | The same model on Google's paid tier, at $0.30 in / $2.50 out per 1M tokens | None, only billing on the Google project |
| | | GPT-6 Luna or Claude Haiku 5.5, both at $0.10 in / $0.50 out | A new API call in `src/lib/server/intake.ts` |
| Database | Neon free plan | A paid Neon plan, Supabase or any hosted Postgres | None, only `DATABASE_URL` |
| Email | Resend free plan | A paid Resend plan | None |
| | | Postmark or Amazon SES | A new API call in `src/lib/server/email.ts` |
| Hosting | Vercel Hobby | Vercel Pro, or any host that runs Next.js | None on Vercel |

What the free tiers mean in practice:

- **Limits are lower.** If Gemini's free limit runs out, the visitor gets a message and the manual form, and the report works as usual.
- **Privacy is weaker.** Google can use text sent on the Gemini free tier to improve its products. The page asks people to leave out anything confidential. A real launch should use the paid tier.
- **The daily spend cap still applies.** It counts each call at the paid price, so turning on billing can't lead to a surprise.

Prices were checked on 2026-12-15 and are listed in [PRICING_SOURCES.md](PRICING_SOURCES.md).

## Deploy

1. Import the repo in Vercel.
2. Add Neon from the project's Storage tab, which sets `DATABASE_URL`. On another host, set it yourself.
3. Add `GEMINI_API_KEY` and any other variables from the table above.
4. Redeploy. The tables are created before each build, and existing ones are left alone.
5. Open a report link in a private window to check that it loads.

## Decisions

1. **The report gets its link before we ask for an email.** Asking first would collect more addresses. But the link is how the tool spreads, and a report people can't see yet gives them no reason to trust us.
2. **Savings are counted in a fixed order, so they look smaller.** Adding up each lever separately would give a bigger headline, sometimes more than the whole bill. We credit each lever only with what it takes off the bill the previous one left, and show the gap.
3. **New models are costed pessimistically.** Any model you don't run yet is charged at 1.5x your output tokens, and a move to Claude at 1.3x your tokens. We lose some recommendations that would have worked. The ones that remain hold up better when tested.
4. **No public score means no recommendation.** Ministral 3 (3B) and gpt-oss-20b may well be fine for tagging. We can't point to a comparable score for them, so we don't suggest them.
5. **One database statement does the rate limiting and the spend cap.** Redis would be faster. Postgres was already there, the counters are atomic, and one fewer service means one fewer thing to fail.

## Known gaps

- **Email is built but switched off on the live site.** The code sends the report through [Resend](https://resend.com) once `RESEND_API_KEY` and `EMAIL_FROM` are set. They aren't set yet, so signups are saved and the page tells the visitor that email is off. On Resend's free plan without your own domain, emails can only go to the account owner's address, so a public demo needs a verified domain first.
- Price alerts collect signups, but nothing sends the alerts yet.
- There is no analytics yet. METRICS.md lists what to add first.
- A report keeps the prices from the day it was made. It doesn't update itself.
