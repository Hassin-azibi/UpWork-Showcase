# UpWork Showcase

Six independent business applications built with JavaScript and Node.js.

### Live applications

- [Relay workspace](https://hassin-azibi.github.io/UpWork-Showcase/relay-support-auditor/public/workspace.html) — Import policies, use optional MiniLM search and save a cited review.
- [Invoice review](https://hassin-azibi.github.io/UpWork-Showcase/invoice-reconciliation/) — Read PDFs and scans, check amounts and export CSV.
- [Visual product search](https://hassin-azibi.github.io/UpWork-Showcase/visual-product-search/) — Compare photos with MobileNet and build a shortlist.

The public apps use browser storage. Models and document readers download on demand. Use sample data. The authenticated Relay server requires separate hosting.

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
