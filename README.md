# UpWork-Showcase
showcase of different personal projects for potential upwork clients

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
