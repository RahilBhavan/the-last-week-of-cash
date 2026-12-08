# Cash and recovery methods

## Public record

| First available in this replay | Source location | What it supports |
| --- | --- | --- |
| September 30, 2022 | [Q2 Form 10-Q, Consolidated Balance Sheets](https://www.sec.gov/Archives/edgar/data/886158/000088615822000150/bbby-20220827.htm) | $135.270m cash and equivalents as of August 27. The debt note describes the February 1 and August 1 coupon dates. |
| December 20, 2022 | [Form 8-K, Item 8.01](https://www.sec.gov/Archives/edgar/data/886158/000119312522308768/d432604d8k.htm) | Exchange and consent solicitations extended through January 4, 2023. |
| January 5, 2023 | [Form 8-K, Item 8.01](https://www.sec.gov/Archives/edgar/data/886158/000119312523002004/d427733d8k.htm) | Offers were terminated after conditions went unsatisfied. No notes were accepted. |
| January 10, 2023 | [Earnings release, Exhibit 99.1](https://www.sec.gov/Archives/edgar/data/886158/000088615823000002/exhibit991-pressreleaseq32.htm) | $153.521m cash and equivalents as of November 26. Quarter cash used in operations of $307.6m and capex of $95.594m. |
| January 26, 2023 | [Q3 Form 10-Q, Notes 1 and 12 and MD&A](https://www.sec.gov/Archives/edgar/data/886158/000088615823000026/bbby-20221126.htm) | January 25 acceleration and requirement to cash-collateralize letters of credit, plus $550m ABL principal, $375m FILO principal and $186.2m letters of credit as of November 26. |

[Source manifest](../data/case.mjs) pins the accession paths, publication dates and SHA-256 hashes of source HTML fetched from SEC EDGAR on December 8, 2026 UTC. The repository contains selected facts and links; the source HTML remains with the SEC. The UI shows when the public model learns a fact and when that fact was measured. This is an event-date replay of selected filings and does not reconstruct every public statement or intraday publication time.

## Thirteen-week cash model

All simulated amounts use integer tenths of USD millions. Closing happens at the opening of the specified model week. The weekly operating burn and the coupon debit post within their corresponding week. The learner can toggle four hypothetical policies with a common opening balance, floor, current date and forecast horizon.

| Input or policy | Illustration | Rationale and limit |
| --- | --- | --- |
| Opening cash | $160m | Same editable starting condition across snapshot dates to isolate changes in the evidence. Historical reported cash is never substituted for it. |
| Cash operating burn | $12m per week; benchmark stress $24m | Round scenario assumptions. The Q3 reported operating outflow plus capex averaged about $31.0m/week, but the quarter does not establish the forward profile or split the modeled coupon cleanly. |
| Minimum cash | $25m | An illustrative operating buffer, with breach strictly below the floor. Zero cash is a separate threshold. |
| Coupon | $25m on February 1 | A rounded scenario amount for the known calendar event. The weekly burn excludes this separate debit. |
| No new action | No proceeds or fees | Same operating, coupon and acceleration assumptions. |
| Debt exchange | $8m cash cost at closing, benefit limited to skipping the modeled coupon | Illustrative economics and one-week minimum lead. The real offer terms, take-up and consents were different modeling questions. The option disappears on public termination and never closes past the stated expiration. |
| Asset sale | $180m net, four-week minimum lead, $3m/week extra cash burn starting at closing | Illustrative loss of contribution or stranded overhead. Sale and other financing amounts are scenario assumptions. |
| New equity | $150m net, two-week minimum lead | Illustrative capacity and fees already netted. No equity value or dilution claim. |
| Acceleration | $1,111.2m at week one after January 26, absent forbearance | Uses the last reported ABL and FILO principals plus letters of credit as a transparent exposure proxy. Actual January balances, interest, fees and premiums are unknown here. Lender forbearance is entirely hypothetical. |

End cash equals opening cash plus financing, operating, coupon and acceleration movements. Negative values measure a modeled funding gap after obligations rather than a realizable negative cash account. Insolvency can change priorities, payments and operating flows. The chart continues the stipulated cash needs to make the size of the gap visible.

An option must open at or above the minimum floor to close, and an exchange fee cannot take it below the floor at closing. A sale or equity option is blocked after the disclosed acceleration unless the user explicitly models forbearance. The model enumerates possible weekly closing dates. The latest viable close is the last modeled closing week that clears restrictions and leaves every week-end at or above the minimum. It is possible for a trade to close and still need financing later. In the December base case, $160m − 13 × $12m − $25m = −$21m without a transaction. With the sale, add $180m and subtract 10 × $3m, reaching $129m at week 13, with an earlier low of $124m.

## Recovery illustration

The slider allocates a separate net liquidation pool in three sequential tiers. It assumes $550m ABL principal ahead of $375m FILO principal, with a fictional $1,000m combined unsecured tier. Any reserved letter-of-credit cash, administrative costs and claims outside these modeled tiers are already excluded from the pool. The waterfall never redistributes the liquidity model’s accelerated letters-of-credit reserve. It does not model collateral pools, intercreditor terms, vendor claims, accrued amounts, or court outcomes.

At a $1,000m net pool, the toy priority allocates $550m to the modeled ABL, $375m to the modeled FILO and the remaining $75m to the fictional unsecured tier. The result is conditional on the stipulated priority and pool. It is separate from cash forecasts and is never used to fund the operating scenarios.
