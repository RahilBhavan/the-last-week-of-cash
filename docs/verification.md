# Verification

## Engine and evidence

On December 8, 2026, Node.js 24.22.0 ran `node --test` with 9 passing tests. The CLI report matched [the checked-in JSON](../data/results.json) byte for byte. A separate calculation confirmed December baseline ending cash of −$21m and sale ending cash of $129m. A boundary test showed that a week-10 sale may close while a week-11 sale misses the floor at opening. The recovery checks conserve cash around the $550m and $925m breakpoints. The dated source checks allow each balance only on or after its source publication.

The fact and source review used [these five SEC documents](method.md#public-record), retrieved directly from SEC EDGAR and hashed in [the case manifest](../data/case.mjs). A reviewer independently reproduced the model tests and identified the need to state that letter-of-credit cash reserved outside the waterfall is excluded from the distributable pool. The interface and method now state that assumption.

## Browser and visual review

Serve the project root from a loopback-only static server. The optional browser check uses Playwright and a local Chromium executable.

```sh
python3 -m http.server 8765 --bind 127.0.0.1
# In a second shell, provide Playwright and the local Chromium path.
PLAYWRIGHT_MODULE=/path/to/node_modules/playwright CHROMIUM_PATH=/path/to/chromium node scripts/browser-check.mjs
```

Chromium 158.0.8127.88 passed widths of 320, 390 and 1440 pixels. The test checks date-keyboard focus, publication-date balance changes, option selection, acceleration, forbearance, delayed closing, invalid controls, reset, keyboard interaction with the recovery slider, the 14-row cash ledger, loaded fonts, horizontal overflow and response/JavaScript errors. An early run exposed focus loss after selecting a date and 320 px overflow with the ledger open. Both regressions passed on the final run. A separate reviewer identified that the minimum cash line and beginning/end-of-week convention were easy to miss. The screenshot now shows a dotted reference with its exact value and states the convention below the chart.

Design owner is Proofline / Rahil Bhavan 1.0.0. The [desktop](desktop.png) and [phone](phone.png) captures are actual Chromium renders. Exact file hashes are in [artifact-sha256.txt](artifact-sha256.txt). The review inspected the wide layout and the phone view including the runway figure and compared figure values with the CLI. Proofline ink on paper measured 13.20:1, muted text on paper 6.02:1, and ink on the selected citrus panel 12.82:1. The figure uses one timeline, separate explicitly labeled scales only when losses extend below −$200m, a dotted floor, dashed baseline, and a text ledger. No hover or color-only comparison is required. Reduced-motion mode shows the full static state.

Scope is Chromium on Linux and the modeled interactions. Safari, Firefox, actual restructuring outcomes and reader comprehension were not tested.
