# UpWork-Showcase
showcase of different personal projects for potential upwork clients

## Relay · Support quality dashboard

[Launch interactive demo](https://hassin-azibi.github.io/UpWork-Showcase/) · [Dashboard](docs/ui.mjs) · [Retrieval and permissions](docs/core.mjs) · [Authenticated server](relay.mjs)

An agent promises an immediate $250 refund without a receipt. Open ticket #1048 as a manager, compare the reply with RET-14 and FIN-02, then switch to Maya. The queue narrows from five tickets to three and the finance policy disappears. Try searching for “approval” under each role.

The static demo uses synthetic data, scripted flags, keyword retrieval and example rewrites. All demo data is public. The role selector illustrates access rules and provides no security. Never put private information in docs/.

### Running the separate authenticated version

Use Node.js 22+ behind a trusted HTTPS reverse proxy pointing to 127.0.0.1:3100. Configure a GitHub OAuth app with the callback path /callback on that origin. Set these server environment variables through your host's secret store.

- ORIGIN is the exact HTTPS origin without a trailing slash.
- GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET belong to the OAuth app.
- RELAY_USERS maps numeric GitHub user IDs to assignments. Example `{"123":{"role":"agent","agent":"Maya"},"456":{"role":"manager"}}`. Replace both sample IDs.
- Optional OPENAI_API_KEY enables the coaching button. It sends the selected synthetic exchange and up to two retrieved excerpts to OpenAI. Usage can incur charges.

Run `node relay.mjs`. Session cookies expire after one hour. The server checks the authenticated assignment before returning tickets or retrieving policies. Run `node --test test.mjs relay.test.mjs` for regression tests.

This single-workspace prototype uses in-memory sessions. External providers require configuration and live validation. Before handling real tickets, replace the public fixtures with private storage, add retention controls, monitoring and service-wide spending limits, and evaluate retrieval and coaching against labeled examples.

## Fieldwork · Six interactive business prototypes

Run **node server.mjs** with Node.js 22+ and open [the demo](http://localhost:3000). No package installation, training, model downloads or API key required for the default experience. Run **node --test test.mjs** for regression checks.

| Project | Try this | How it works |
| --- | --- | --- |
| [Support auditor](http://localhost:3000/#1) | Switch to manager on the $250 refund case | Server filters policies by tenant and role, ranks word overlap and optionally generates grounded coaching |
| [Invoice review](http://localhost:3000/#2) | Change the last invoice ID | Case-insensitive duplicate checks and purchase order comparison on pasted rows |
| [Receptionist](http://localhost:3000/#3) | Ask to book, then reserve Friday at 11 | Intent rules, browser speech output where available and in-memory slots |
| [Product search](http://localhost:3000/#4) | Upload a swatch and lower the price ceiling | Canvas downsamples the image in-browser and ranks six chairs by RGB distance |
| [Price monitor](http://localhost:3000/#5) | Paste a new observation for Harbor | Compares successive prices and your listing for one product |
| [Inventory planner](http://localhost:3000/#6) | Compare 7 and 21 days of lead time | Same-weekday estimates weight last week 70% and the preceding week 30%, plus 15% safety stock |

### Optional hosted RAG

Set OPENAI_API_KEY in the server environment before starting. Only the explicit coaching button sends the transcript and retrieved excerpts to OpenAI. Usage may incur charges. Use synthetic data. Keep keys outside the repository.

The agent and manager are selectable test personas. The authorization filter is exercised on the server, but anyone can select either role. Before deployment, derive identity from verified sessions, enforce tenant membership, restrict usage and audit access. Keep this sandbox on localhost.

### Scope

The prototypes share a single interface and use synthetic examples. Input rows are simple comma-separated values without quoted fields. Invoice flags require human review. No OCR, telephony, external calendar sync, semantic image model, live price feed or trained forecasting model is connected. Reservations reset on refresh. Forecasts are illustrative and have not been validated on business data.
