# Inventory forecasting

Estimate demand over a supplier lead time and calculate a restock quantity. Enter at least 14 daily sales values. Each weekday uses 70% of last week and 30% of the prior week. The order includes a 15% buffer.

Serve this folder with any static HTTP server. From the repository root, run `node server.mjs` and open http://localhost:3000/inventory-forecasting/.

Run `node --test logic.test.mjs` inside this folder with Node.js 22 or newer.
