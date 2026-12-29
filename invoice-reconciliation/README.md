# Invoice reconciliation

Check vendor invoices for duplicate IDs and totals above the purchase order. Enter one row per invoice with vendor, invoice ID, total and purchase order amount. Matching ignores case. Flags require human review.

Serve this folder with any static HTTP server. From the repository root, run `node server.mjs` and open http://localhost:3000/invoice-reconciliation/.

Run `node --test logic.test.mjs` inside this folder with Node.js 22 or newer.
