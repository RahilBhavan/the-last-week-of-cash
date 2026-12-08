# Decision log

This log covers substantive decisions made during the build. Each decision names the tradeoff and where its effect can be checked.

| Decision | Reason and tradeoff | Verification |
| --- | --- | --- |
| Select Bed Bath & Beyond and December 20 through January 26 | Firm public dates make a disappearing option observable. A single case allows exact evidence locators. Generalizing requires more cases. | Five EDGAR documents and four [snapshot records](../data/case.mjs). |
| Compare the selected document dates rather than a daily reconstruction | Later filings give historical values that must stay out of earlier snapshots. Intraday and omitted disclosures remain outside scope. | Source chronology test and source notes. |
| Hold assumed cash constant across the date controls | Isolates evidence changes. An older reported balance can contextualize the case but cannot supply today's cash. | Browser shows the measured date separately. Input edits and reset are exercised. |
| Use 13 weekly periods and a common minimum and cash shortfall pair | Matches the restructuring cash lens and distinguishes the ability to operate from negative net liquidity. Intraweek movements are simplified. | Cash reconciliation and at-floor tests. |
| Model discrete movements and separate coupon and operational burn | An explicit cash identity makes double counting easier to spot. Parameter values remain illustrative. | Weekly ledger, base-case recomputation, all-scenario reconciliation. |
| Use integer $0.1m units for model arithmetic | Exact sums and comparisons. Published $0.001m cash figures stay as reference text. | Model invariants and exact CLI report. |
| Treat sale proceeds as net with recurring cash drag, equity as net cash, and exchange as a fee/coupon trade | Comparing three distinct mechanisms helps expose timing. Terms and financing capacity are assumptions. | Each option has an explicit formula and the report freezes base and stress. |
| Enforce the known exchange deadline and termination | Pending terms can expire even when affordable. Later events never retroactively close the earlier public option. | Week-three vs week-four and pre/post termination tests. |
| Treat disclosed lender demand as an immediate proxy and block sale/equity without assumed forbearance | The January 26 evidence changes feasibility. The exposure proxy uses November figures and excludes unknown fees. | Week-one cash, waiver switch, explicit limitation and separate ledger column. |
| Enumerate permitted closes and measure minimum cash over the horizon | A closing event alone does not ensure survival. Search is tiny and exposes a precise week boundary. | December week 10/11 test and stress comparison. |
| Separate waterfall from the cash model and reserve excluded claims before distributing | Avoids mixing operating runway or letter-of-credit reserves with a hypothetical distributable pot. Simplified tier order is an assumption. | Conservation around both senior breakpoints and visible scope note. |
| Reuse one Node/browser-native ESM engine | One code path makes a CLI receipt and browser comparison agree. A static server is needed for module imports. | No-build UI and byte-for-byte CLI fixture. |
| Use Proofline 1.0.0 with a signed research masthead, a dated rail and one cash figure | Follows the applicable portfolio identity. Dated controls sit beside the public facts, while the ledger gives an exact text path. The broken range is labeled when acceleration dominates. | Exact Chromium renders and keyboard checks in [verification](verification.md). |
| Keep filings external and pin their hashes | Small repo and direct original sources. Reproducing retrieval requires SEC access. | Source manifest and direct source links. |
| Deliver as a public standalone portfolio repository | A recruiter can clone and reproduce the demo directly. The source for each project has its own history and verification. | Local Git and GitHub head readback. |

## GitHub delivery

This is a public repository under RahilBhavan so the project can be reviewed and run as a standalone portfolio case. The implementation and review used separate AI agent passes.

GitHub Pages serves the root of main because the browser demo and shared simulator use portable relative paths, and the same branch contains the method notes.

The published HTML, CSS, browser entry point, model, and case data matched the reviewed source bytes over HTTPS. The method link returned HTTP 200 and JavaScript modules returned a JavaScript content type.
