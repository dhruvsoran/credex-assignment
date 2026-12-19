# Retro

Drafted with Claude from the build log, the git history and PROMPTS.md.

## 1. The hardest bug I hit

The database connection on the live site, on day 2.

The app ran fine locally, where it uses PGlite, an in-memory Postgres. On Vercel I connected Neon through Vercel's integration and saw its connection settings listed in the project. Saving a report still failed with the storage error, and every share link depended on that save.

My first suspicion was the connection string itself: a wrong value, or the app reading a different variable name from the one Vercel set. Checking the code showed it read only `DATABASE_URL`. Vercel's Neon integration sets that name and `POSTGRES_URL` too, so this wasn't the cause, but we made the code accept either one so another host can't trip on it.

Two things were actually wrong. First, environment variables added in Vercel do nothing until the next deploy, and the site hadn't been redeployed since I added them. Second, even with a connection, the tables didn't exist. Locally a script created them, but nothing ran that script against Neon.

The fix was to create the tables as part of every deploy. `vercel.json` now runs `npm run db:setup -- --if-configured` before the build. The script uses `CREATE TABLE IF NOT EXISTS`, so running it on every deploy is safe, and `--if-configured` skips it when no database is set, so a fresh clone still builds. After a redeploy, reports saved and share links opened.

What I'd do differently: read the platform's rules on when settings take effect before blaming the code. The error message was the same for "no connection" and "no table", and it should have said which one it was.

## 2. A decision I reversed

I planned to email each report to the visitor through Resend. The brief lists transactional email as part of the lead capture, and Claude built it on day 1: a `sendEmail` function, a lead form that asks for an email address, and a link back to the saved report.

On day 4 I tried to set it up for real. Resend needs an API key, a "from" address and a verified domain. Without a domain of my own, the free plan only sends to my own address. So on the live site, email would work for me and fail for every visitor, which is worse than no email, because the visitor is told to expect something that never arrives.

I decided to switch it off and say so. The code is still there. `emailIsOn()` checks for the Resend key and a sender address. When either is missing, the lead form still saves the lead, and the page says "Email isn't switched on in this demo, so copy the link at the top of this page" instead of claiming an email was sent. The README's known gaps section explains it, and setting two environment variables turns it on.

What changed my mind was seeing the half-working version. A feature that works only for the developer is a bug for everyone else. The lead is still captured, which is the part the business needs, and email can come back once there's a domain to send from.

## 3. How the intake prompt evolved

The first prompt was written before I had a Gemini key, so it was tested against prepared answers. On day 3 we ran seven real descriptions through the live site. Four came back right. Three showed problems, and the clearest one was about model names.

Input:

> We use Claude for code review, roughly 300 PRs a day.

The earlier prompt said:

> If they name an older, newer or vague model ("GPT-4 class", "Claude", "a small Llama"), pick the closest current model from the same provider and the same position in its line-up, and list modelId in inferred.

"Same position in its line-up" means nothing when no position is given. The model picked Claude Fable 5.2, the most expensive Claude model, so today's bill came out several times too high, and so did every saving after it. The same input also came back with 100% of the work able to wait a day, which nobody had said and which would have earned a batch discount that doesn't exist.

The line now says:

> If they name only a provider ("Claude", "GPT", "Gemini") or an older model ("GPT-4 class"), use that provider's everyday model: gpt-6.2-sol, claude-sonnet-5.5, gemini-3.8-flash, mistral-large-4-0 or deepseek-flash. Never assume the flagship.

The batch rule changed from "Nightly, batch or offline jobs: 100" to 100 only when the person says so, and the code now checks the text for words like "nightly" or "next morning". The same run showed "1200 a week" counted as 4,800 a month, because the first prompt only had a rule for daily volumes. Weekly is now × 4.33, which gives 5,196.

The bigger lesson was that the prompt alone can't be trusted to mark its own guesses. The code now looks for every volume, percentage and model name in the visitor's text and marks anything it can't find. The full history is in PROMPTS.md.

## 4. How I used AI coding tools

Claude wrote the first version of the app and of every document in this repo, from the brief, on day 1. The commits it made are under the author name "Claude", so the git history shows which commits are its work and which are mine.

What I did: deployed to Vercel, connected Neon, added the Gemini key, ran the live site, talked to the people in CUSTOMER_CONVERSATIONS.md, decided to leave email off, and fixed one sentence in the report myself (commit `17b9e5e`, which stops the chart blaming caching when caching doesn't apply).

What I didn't trust it with:

- **The conversations.** I never let it write quotes or invent a person. The notes only say what the two people actually told me, and the file says plainly that I didn't record their exact words.
- **Prices.** Every price links to the provider's page, and on day 4 every one was checked again against the official source. Two Gemini prices that first came from second-hand sites were replaced with Google Cloud's own page.
- **Cost maths.** The LLM only reads the description. The savings come from plain code with 54 tests.

One time it was wrong and we caught it: the intake prompt it wrote assumed code review was a batch job and gave it a 100% batch discount nobody asked for. Running real descriptions on the live site showed it, and the fix is in answer 3.

## 5. Self-rating

- **Discipline: 6.** I committed on five separate days and kept a log, but most days were about an hour, and I left the conversations too late to get exact quotes or a third person.
- **Code quality: 7.** The cost engine is plain, typed and covered by 54 tests, and CI runs lint, types, tests and a build on every push. Claude wrote most of it, so the score is for what I checked and kept, not what I typed.
- **Design sense: 7.** The site scores 100 on every Lighthouse category on mobile, and the report leads with one number before the detail. It still looks like one careful layout rather than something I would call distinctive.
- **Problem-solving: 7.** The database bug and the four intake bugs were found on the live site, not guessed at, and each fix has a test. I needed help to see that the database problem was two problems, a missing redeploy and missing tables.
- **Product thinking: 6.** Showing rupees came from noticing how Arjun described his own spend, and turning email off instead of shipping a half-working feature was the right call. But two conversations without exact quotes is thin evidence, and I would want more users before trusting the GTM plan.

The weakest part of this submission is the customer research, and the next thing I would fix is getting three real conversations with notes taken during the call.
