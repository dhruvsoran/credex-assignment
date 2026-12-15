# Go-to-market

## Who it's for

The founding engineer or engineering lead at a 10 to 50 person SaaS company, seed to Series A. They shipped an LLM feature at least six months ago and now pay $3,000 to $30,000 a month for it. They picked the model in a week, it worked, and nobody has looked since. They own the API key and the outcome, so they can act on a report without asking anyone.

Not for: hobby projects (the bill is too small to matter), or large companies with a platform team and a negotiated contract.

## The moment they need it

One of these has just happened:

- The monthly invoice crossed a round number, and a co-founder asked why.
- Finance wants a forecast for next year.
- A provider launched a cheaper model, and someone posted "should we switch?" in Slack.

Then they search: "reduce OpenAI API cost", "Claude vs GPT price per token", "is prompt caching worth it", "LLM cost calculator".

## Where they are

- **Hacker News**, above all the comments under model launches and price changes
- **Reddit**: r/LLMDevs, r/LocalLLaMA and r/SaaS
- **Chat groups**: the Latent Space Discord and the MLOps Community Slack
- **Newsletters**: TLDR AI, Latent Space, Ben's Bites
- **X**: people who reply to Simon Willison and swyx when prices change

## First 100 users in 30 days, with no budget

A "user" here is someone who finishes a report with their own numbers.

**Days 1 to 7: 20 users, by hand.** Find 40 founders who have written publicly about their LLM costs. For each, build a report from what they posted and send the link: "You said you run X on Y. This is what it should cost. What did I get wrong?" They get something useful before we ask for anything, and a correction is worth as much as a click.

**Days 8 to 14: 50 users, one launch.** Post a Show HN titled "Show HN: Find out which of your LLM calls are over-specced". The first comment explains the double-counting problem and links the price and tier files. That crowd will check the maths, so the maths is the pitch. Stay in the thread all day, and fix wrong prices within the hour.

**Days 15 to 30: 30 users, from useful answers.** When a provider changes a price, post a short breakdown the same day: "What this change does to a 40,000-chat support bot", with a live report attached. Post it where the question is already being asked. Send the two best ones to newsletter editors.

Each report carries a link and a preview image with the saving on it, so some of these users bring the next ones.

## The channel only Meterline has

Meterline's gateway sees which requests small models handle well. No calculator site has that data. Publish it every month, in aggregate and with customers' agreement: "The share of support chats a small model answered without escalation". Link each figure to Overspec with that split already filled in. Existing customers can also get a "share your saving" link on their monthly statement, which opens a public report. Both reach exactly the right people, and a competitor can't copy either.

## A good first week

| Measure | Good |
|---|---|
| Visits | 500 |
| Reports finished | 100 (20% of visits) |
| Reports saving over $1,000 a month | 15 |
| Emails left | 12 |
| Calls requested | 2 |
| New reports started from a shared link | 8 |

These are targets, not forecasts: there is no past data to base them on. If visits are fine but fewer than 10% finish a report, the form is the problem. If people finish but nobody shares, the result isn't surprising or trusted enough.
