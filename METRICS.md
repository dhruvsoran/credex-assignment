# Metrics

## North Star: qualified leads a week

A qualified lead is **a report showing over $1,000 a month in savings, whose owner left an email address**.

It joins the two things that have to happen together. The tool found something worth finding, and the person believed it enough to want to hear more. Counting reports alone would reward traffic from people with $20 bills. Counting emails alone would reward pushing for addresses.

Daily active users would mislead us. A good user comes two or three times a year: when the bill jumps, when a new model launches, and when planning a budget. Someone who returns every day is probably confused.

## Three inputs that drive it

1. **Finish rate: reports made, divided by visits.** Target 20%. It tells us whether people can describe their workload, which is the hardest part. Split it by AI intake and manual form.
2. **Trust rate: emails left, divided by reports over $1,000.** Target 30%. People who see a large saving and leave anyway didn't believe it.
3. **Loop rate: new reports started from a shared link, divided by reports made.** Target 8%. This decides whether traffic lasts after launch week.

Qualified leads = visits x finish rate x share of large bills x trust rate. Loop rate feeds back into visits.

## What to measure first

In this order:

1. **Where each report came from.** Store the referrer and the parent report id when a visitor arrives from a shared link. Without this, the loop can't be seen at all.
2. **Form steps.** Intake sent, intake succeeded or failed (and why), first field edited, report made. This shows where people give up.
3. **Edits to guessed fields.** If people change the token estimate 70% of the time, the prompt's defaults are wrong.
4. **Opened "What we assumed".** A cheap sign of whether people check the maths.

Today the database can already answer two questions: reports by savings band, and leads per report. The rest needs events, which aren't built yet. None of them need a cookie or personal data.

## What would change our direction

**After 300 reports, if fewer than 10% of the owners of large-saving reports leave an email, the idea of a report as a sales tool is wrong.** At the assumed rate, about 45 of those 300 reports would be over $1,000, so that means four emails or fewer.

I would then call those owners instead of adjusting the button. If they say "I don't believe the cheaper model is good enough", the next thing to build is the live spot-check, which runs their own prompt on both models. If they say "this is right, and I'll do it myself", we have made a good free tool and a poor lead source, and Meterline should sell the gateway's routing instead of the discount.

An early warning: if more than half of finished reports save under $50 a month, we are reaching hobbyists, and the fix is the channel, not the product.
