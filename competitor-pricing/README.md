# Competitor pricing

Submit a CSV without headers. Each row contains a store, a listing title and 2–365 positive prices in chronological order. Use a common currency and omit embedded commas. Confirm comparable items before reviewing the latest price, relative gap and alerts. The product supports manual imports, local snapshots and JSON exports. There is no live retailer feed.

## Model

Logistic regression fits six coefficients on 96 generated pairs from 12 training families. Inputs include word and character overlap, number and variant mismatches, and agreement on the first token. The decision requires a model score of at least 0.75 with no number or variant conflict. Review and Different count as negative decisions.

On 36 manually written pairs from six other families, the system accepted 18 correct and five incorrect matches. It missed no positive pairs. Precision was 78.26%, recall 100% and F1 87.80%. Accessories with similar names are a failure case. The workspace requires human approval before comparisons.

[Live workspace](https://hassin-azibi.github.io/UpWork-Showcase/competitor-pricing/) · [Metrics and predictions](https://hassin-azibi.github.io/UpWork-Showcase/competitor-pricing/#metrics) · [Hosted training run](https://github.com/Hassin-azibi/UpWork-Showcase/actions/runs/52827815981)

Run `node server.mjs` in the repository root and open http://localhost:3000/competitor-pricing/. The browser loads stored parameters and evaluation records from model.json. The implementation and benchmark examples are in model.mjs. The older baseline remains in logic.mjs for reference.