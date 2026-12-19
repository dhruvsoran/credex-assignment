# Build log

## Day 1 — 2026-12-15
**Hours worked:** 1
**Shipped today:** The first full version of Overspec, generated with Claude from the brief: cost engine, plain-English intake with a manual fallback, report page, share links with preview images, lead form, 48 tests and CI. Pushed to GitHub with green checks. Drafts of the engineering and business documents are in too.
**Learned:** Savings overlap. On the sample workload, adding up each lever separately claimed more than the whole bill, so the engine applies them in order and credits each one only with what it takes off.
**Stuck on:** Google's current pricing page wouldn't open, so the Gemini 4 Carbon and Neon prices come from sites quoting it and are marked that way in PRICING_SOURCES.md. The intake has only been tested with prepared answers, not with the real Gemini API.
**Tomorrow:** Deploy with a database and API keys, run the intake against the real model, fix what breaks, and ask people who pay for LLM APIs for a 10-minute conversation.

## Day 2 — 2026-12-16
**Hours worked:** 1
**Shipped today:** Deployed to Vercel, connected Neon and added the Gemini key. Share links, link previews and the AI intake now work on the live site. Tables are created automatically on each deploy (written with Claude). Added the live link to the README.
**Learned:** New environment variables on Vercel do nothing until the next deploy. I also talked to one developer who uses Gemini's free tier and GPT-6 Luna in his projects because they are free or cheap, so for someone like him the right answer may be "you're already lean".
**Stuck on:** The database connection. Neon's settings were in Vercel, but reports still failed to save: the site hadn't been redeployed and the tables didn't exist yet. Both are fixed.
**Tomorrow:** Test the intake with harder descriptions. Gemini set "prompt that repeats" to 60% without marking it as a guess, so percentages need the same check as volumes. Finish the notes from the first conversation and arrange the next two.

## Day 3 — 2026-12-17
**Hours worked:** 0.5
**Shipped today:** Ran seven descriptions through the real Gemini model on the live site, with Claude. Four came back right. The others showed four bugs, now fixed with tests: a batch discount nobody had mentioned, plain "Claude" read as the most expensive Claude model, a month counted as four weeks, and a 60% guess that wasn't marked. I also fixed a sentence in the report that blamed caching when caching didn't apply.
**Learned:** The model fills gaps with confident numbers, and some of them would have created savings that don't exist. Asking it to list its guesses isn't enough, so the code has to check them too. I also talked to a startup co-founder who uses different LLMs for different jobs, open-source models included. He tried the live site and liked it.
**Stuck on:** The conversation notes. I have the gist of what the co-founder said, but not his exact words or which parts of the tool he doubted.
**Tomorrow:** Get direct quotes from him, hold the next conversation, check every price against its official page, and set up email.

## Day 4 — 2026-12-18
**Hours worked:** 1
**Shipped today:** Checked every price against its official page, with Claude. None had changed. Gemini 4 Carbon and Neon are now confirmed on Google Cloud's own pricing page instead of second-hand sites, and so is OpenAI's long-prompt rule. Mistral has two new models, which we left out because they have no public quality score yet. Email is built but switched off, so the site now says that plainly instead of showing an error, and the README explains it.
**Learned:** How Resend works: an API key, a "from" address, and a verified domain before you can email anyone other than yourself. Arjun, the co-founder I talked to, said the product is good and would help in his work.
**Stuck on:** The Resend settings. Without my own domain the free plan only sends to my own address, so I decided to leave email off for now rather than ship a half-working feature.
**Tomorrow:** The third conversation, exact quotes from the first two, and one change to the app based on what they said.

## Day 5 — 2026-12-19
**Hours worked:** 1
**Shipped today:** Reports now show rupees next to the dollar savings, at ₹95 to the dollar from Wise's mid-market rate today, with a test. Both people I talked to are in India, and Arjun gave his spend in rupees. Ran Lighthouse (PageSpeed Insights, mobile) on the live site: 100 for performance, accessibility, best practices and SEO. Got feedback from a third person, H.B., who used the tool and suggested ways to improve the interface. Wrote the retro and the notes from all three conversations, with Claude.
**Learned:** Arjun's spend of ₹10,000 a month is about $105, a figure that means less to him than the rupee amount, so the report shows both.
**Stuck on:** I didn't write down exact words in any of the three conversations, so the notes say that instead of giving quotes. H.B.'s interface suggestions aren't built yet.
**Tomorrow:** Submitting today, on day 5.

## Day 6 — not used
Submitted on day 5 (2026-12-19), so there is no day 6 entry.
