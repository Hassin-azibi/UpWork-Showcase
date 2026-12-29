# UpWork Showcase

Six independent business demos built with JavaScript and Node.js. All examples use synthetic data.

| Project                                           | What it does                                                                  |
| ------------------------------------------------- | ----------------------------------------------------------------------------- |
| [Relay support auditor](relay-support-auditor/)   | Review synthetic support tickets with role-scoped policy search and coaching. |
| [Invoice reconciliation](invoice-reconciliation/) | Check vendor invoices for duplicate IDs and totals above the purchase order.  |
| [Studio receptionist](studio-receptionist/)       | Route visitor requests and reserve a sample consultation slot.                |
| [Visual product search](visual-product-search/)   | Find chairs by swatch color and budget.                                       |
| [Competitor pricing](competitor-pricing/)         | Compare the latest two prices for each store against your listing.            |
| [Inventory forecasting](inventory-forecasting/)   | Estimate demand over a supplier lead time and calculate a restock quantity.   |

[Open the live Relay demo](https://hassin-azibi.github.io/UpWork-Showcase/)

## Run locally

With Node.js 22 or newer, run `node server.mjs` from this folder and open http://localhost:3000. Run `node --test` for all projects. No package installation or training is required.

Each folder contains its own instructions, interface, logic and tests. The root server serves only the static demos. Relay has a separate authenticated server and transcript playground.
