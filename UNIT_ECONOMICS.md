# Unit economics

Every input below is an assumption until real customers replace it. The least certain ones are marked **(guess)**.

## What a customer is worth

| | |
|---|---|
| LLM spend at list price, after optimising **(guess)** | $8,000 a month |
| What they pay Meterline, at 20% off | $6,400 a month, or $76,800 a year |
| Gross margin: Meterline buys capacity at a deeper discount and resells it **(guess)** | 15% |
| Gross profit | $960 a month, or $11,520 a year |
| How long they stay **(guess)** | 24 months |
| **Lifetime gross profit** | **$23,040** |

Reselling capacity is a thin-margin business, so revenue flatters it. Aiming for lifetime profit of 3x acquisition cost, Meterline can spend up to **$7,680** to win a customer.

There is a tension here. Overspec shrinks the spend that Meterline then takes a cut of. A customer who goes from $40,000 to $8,000 is worth a fifth as much in resale. That is still right, because the $40,000 customer would never have called.

## From report to customer

| Step | Rate (guess) | Per 1,000 reports |
|---|---|---|
| Report shows over $1,000 a month in savings | 15% | 150 |
| Of those, asks for a call | 8% | 12 |
| Of those, becomes a customer | 15% | 1.8 |

So 1.2% of reports lead to a call and 0.18% to a customer: one customer per 556 reports.

## Cost per customer, by channel

Time is costed at $50 an hour for marketing. Each sales call takes 1.5 hours at $75, so at a 15% close rate sales adds $750 per customer.

| Channel | Time | Reports | Customers | Marketing cost each | Total with sales |
|---|---|---|---|---|---|
| Gateway data and customer statements | $400 | 120 | 1.50 | $267 | **$717** |
| Show HN | $1,000 | 800 | 1.44 | $694 | **$1,444** |
| Newsletters | $500 | 250 | 0.45 | $1,111 | **$1,861** |
| Community answers | $1,500 | 300 | 0.54 | $2,778 | **$3,528** |
| Reports built by hand | $2,000 | 60 | 0.60 | $3,333 | **$3,896** |

The gateway channel assumes warmer readers: 5% ask for a call and 25% of those close. Reports built by hand assume 5% and 20%. All five come in under $7,680, but Show HN works once, and the hand-built ones don't scale.

The AI intake costs about $0.002 a report, so it doesn't affect any of this.

## Break-even

Say the tool costs $2,400 a month to run: $2,000 of marketing time and $400 keeping prices current. At 400 reports a month, that is $6 a report.

A customer brings $11,520 gross profit in year one, less $750 of sales time: $10,770. So break-even is 6 / 10,770 = **0.056% of reports becoming customers**, or one in 1,795. In practice that means 0.56% of reports asking for a call and 10% of calls closing. Our assumed 0.18% is about three times that.

## $1M ARR in 18 months

$1,000,000 / $76,800 = **14 customers** paying at month 18. At 0.18%, that takes 7,778 reports. Allowing three months from report to signature leaves 15 months to collect them: **about 520 reports a month**.

For that to happen, all of these must be true:

1. **Traffic lasts.** One launch gives a spike, not 520 a month for 15 months. Shared links and search have to carry most of it.
2. **The average customer really spends $8,000 a month** after optimising. At $4,000, it takes 27 customers and twice the reports.
3. **Customers stay a year.** If 15% leave before month 18, we need 17 signatures and about 630 reports a month.
4. **The discount survives.** Providers must keep selling capacity at a price that leaves room for both 20% off and a 15% margin.

The first is the hardest, and the second matters most. $1M of ARR would also bring only about $161,000 a year in gross profit. The real prize is the routing gateway, where margins should be higher. I would track gross profit, and treat ARR as the number for the pitch deck.
