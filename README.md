# UpWork Showcase

Six independent business applications built with JavaScript and Node.js.

### Live applications

- [Relay workspace](https://hassin-azibi.github.io/UpWork-Showcase/relay-support-auditor/public/workspace.html) — Import policies, use optional MiniLM search and save a cited review.
- [Invoice review](https://hassin-azibi.github.io/UpWork-Showcase/invoice-reconciliation/) — Read PDFs and scans, check amounts and export CSV.
- [Visual product search](https://hassin-azibi.github.io/UpWork-Showcase/visual-product-search/) — Compare photos with MobileNet and build a shortlist.

- [Studio receptionist](https://hassin-azibi.github.io/UpWork-Showcase/studio-receptionist/) — Route requests, reserve time slots and view intent scores.
- [Competitor pricing](https://hassin-azibi.github.io/UpWork-Showcase/competitor-pricing/) — Match product variants, review pricing history and flag undercutting.
- [Inventory forecast](https://hassin-azibi.github.io/UpWork-Showcase/inventory-forecasting/) — Simulate replenishment and stockouts with a regression model.

The public apps use browser storage. Models and document readers download on demand. Use sample data. The authenticated Relay server requires separate hosting.

### [Pretrained model evaluation](https://github.com/Hassin-azibi/UpWork-Showcase/actions/runs/52831626756)

| Application                                                                                          | Evaluation data                           | Result                          |
| ---------------------------------------------------------------------------------------------------- | ----------------------------------------- | ------------------------------- |
| [Relay](https://hassin-azibi.github.io/UpWork-Showcase/relay-support-auditor/public/metrics.html)    | 25 written queries against five policies  | 21 first choices correct        |
| [Invoice Review](https://hassin-azibi.github.io/UpWork-Showcase/invoice-reconciliation/metrics.html) | 18 simulated scans with four fields each  | 71 exact fields out of 72       |
| [Visual search](https://hassin-azibi.github.io/UpWork-Showcase/visual-product-search/metrics.html)   | 20 transformations of four catalog images | 20 original images ranked first |

Run the Evaluate pretrained models workflow to reproduce these browser benchmarks on GitHub Actions. Each project has a benchmark.mjs script and a benchmark.json file containing per-example outputs. The reference threshold uses the lower quartile of scores on separate examples. It does not change predictions. The pretrained weights remain fixed. These small benchmarks measure specific demo tasks and cannot establish client results.

### [Cloud training run](https://github.com/Hassin-azibi/UpWork-Showcase/actions/runs/52827815981)

| Model                                                                                              | Evaluation data                               | Result                               |
| -------------------------------------------------------------------------------------------------- | --------------------------------------------- | ------------------------------------ |
| [Intent routing](https://hassin-azibi.github.io/UpWork-Showcase/studio-receptionist/#metrics)      | 32 written messages                           | 30 correct, 93.9% macro F1           |
| [Product matching](https://hassin-azibi.github.io/UpWork-Showcase/competitor-pricing/#metrics)     | 36 written pairs across six held-out families | 78.3% precision, 100% recall         |
| [Demand regression](https://hassin-azibi.github.io/UpWork-Showcase/inventory-forecasting/#metrics) | 168 simulated future observations             | 5.04 units MAE vs 6.55 for last week |

These are small demonstration benchmarks. To reproduce them, dispatch the Train portfolio models workflow. Download showcase-models and copy each named JSON file to the corresponding project as model.json. Review results before publishing. The browser loads fitted parameters and performs inference. No local training is required.

| Project                                           | What it does                                                                  |
| ------------------------------------------------- | ----------------------------------------------------------------------------- |
| [Relay support auditor](relay-support-auditor/)   | Review synthetic support tickets with role-scoped policy search and coaching. |
| [Invoice reconciliation](invoice-reconciliation/) | Check vendor invoices for duplicate IDs and totals above the purchase order.  |
| [Studio receptionist](studio-receptionist/)       | Route visitor requests and reserve a sample consultation slot.                |
| [Visual product search](visual-product-search/)   | Rank products by image similarity, keywords or color within a budget.         |
| [Competitor pricing](competitor-pricing/)         | Compare the latest two prices for each store against your listing.            |
| [Inventory forecasting](inventory-forecasting/)   | Estimate demand over a supplier lead time and calculate a restock quantity.   |

[Open the live Relay demo](https://hassin-azibi.github.io/UpWork-Showcase/)

## Run locally

With Node.js 22 or newer, run `node server.mjs` from this folder and open http://localhost:3000. Run `node --test` for all projects. No package installation or training is required.

Each folder contains its own instructions, interface, logic and tests. The root server serves only the static demos. Relay has a separate authenticated server and transcript playground.
