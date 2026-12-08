# The Last Week of Cash: replay four disclosures before a retailer ran out of options


**Live:** https://rahilbhavan.github.io/the-last-week-of-cash/
![December base case showing Bed Bath & Beyond’s exchange extension and a modeled sale that can close as late as week 10 while preserving the cash floor.](docs/desktop.png)

A browser case study replays four Bed Bath & Beyond disclosures from December 2022 to January 2023. It keeps dated SEC facts separate from an editable 13-week scenario and compares a debt exchange, an asset sale, and new equity against a no-action baseline.

## Results

- At the December 20 snapshot, the no-action base case first breaches its $25m floor in week 10 and reaches negative cash in week 12. The modeled sale and equity each preserve the floor when closing by week 10.
- At $24m of modeled weekly burn, every December option ends below the cash floor. The sale delays a cash shortfall to week 13, versus week 7 without additional action.
- The January 26 disclosure changes the decision again. With no modeled forbearance, acceleration produces a week-one shortfall and blocks both the sale and equity paths. The filing reports the acceleration; the $1,111.2m modeled exposure is a proxy from November balances.

These are scenario results in [the frozen report](data/results.json). The reported $135.270m and $153.521m cash balances have different dates, and neither is the scenario opening cash.

## How it works

The static interface reads [dated source facts](data/case.mjs) and applies the same integer cash engine as the [report CLI](report.mjs). It shows closing limits, an exact weekly ledger and a separate post-acceleration recovery illustration.

## Run it

Use Node.js 24 and Python 3. The browser demo requires no build, API key or install. After starting the server, open `http://127.0.0.1:8765/`.

```sh
node --test
node report.mjs
python3 -m http.server 8765 --bind 127.0.0.1
```

Nine Node tests check publication cutoffs, an independently computed balance, closing boundaries, acceleration, cash and recovery accounting and CLI reproduction.

## Repository layout

- `data/` holds the historical source manifest and frozen benchmark output.
- `docs/` holds the decision log, source methodology and verification.
- `scripts/` and `tests/` hold browser and model checks.

## Documentation

- [Decision log](docs/decisions.md) records the substantive choices and tradeoffs.
- [Method and sources](docs/method.md) documents input rationale, SEC facts, mechanics and limits.
- [Verification](docs/verification.md) records reproducibility and browser checks.

## Sources

The four replay dates and five direct SEC filings or exhibits are listed in [the method](docs/method.md). The repository pins their original paths and retrieved-file hashes in [the manifest](data/case.mjs).

## Scope and limits

This independent historical exercise uses fictional financing terms and cash assumptions. It does not estimate actual January cash, transaction valuation, lender consent or legal recovery. The recovery figure is a separate example with a stipulated priority and net distributable pool.

## License

No project code license file yet. Bundled fonts retain their [Archivo](fonts/OFL-Archivo.txt) and [IBM Plex Sans](fonts/OFL-IBMPlex.txt) licenses.

Part of [Rahil Bhavan's projects](https://github.com/RahilBhavan).
