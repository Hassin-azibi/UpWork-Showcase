# Relay · Support quality dashboard

[Launch interactive demo](https://hassin-azibi.github.io/UpWork-Showcase/) · [Dashboard](public/ui.mjs) · [Retrieval and permissions](public/core.mjs) · [Authenticated server](server.mjs)

An agent promises an immediate $250 refund without a receipt. Open ticket #1048 as a manager, compare the reply with RET-14 and FIN-02, then switch to Maya. The queue narrows from five tickets to three and the finance policy disappears. Try searching for “approval” under each role.

The static demo uses synthetic data, scripted flags, keyword retrieval and example rewrites. All demo data is public. The role selector illustrates access rules and provides no security. Never put private information in public/.

### Running the separate authenticated version

Use Node.js 22+ behind a trusted HTTPS reverse proxy pointing to 127.0.0.1:3100. Configure a GitHub OAuth app with the callback path /callback on that origin. Set these server environment variables through your host's secret store.

- ORIGIN is the exact HTTPS origin without a trailing slash.
- GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET belong to the OAuth app.
- RELAY_USERS maps numeric GitHub user IDs to assignments. Example `{"123":{"role":"agent","agent":"Maya"},"456":{"role":"manager"}}`. Replace both sample IDs.
- Optional OPENAI_API_KEY enables the coaching button. It sends the selected synthetic exchange and up to two retrieved excerpts to OpenAI. Usage can incur charges.

Run `node server.mjs`. Session cookies expire after one hour. The server checks the authenticated assignment before returning tickets or retrieving policies. Run `node --test server.test.mjs` for regression tests.

This single-workspace prototype uses in-memory sessions. External providers require configuration and live validation. Before handling real tickets, replace the public fixtures with private storage, add retention controls, monitoring and service-wide spending limits, and evaluate retrieval and coaching against labeled examples.

Run commands from this folder. For free-form transcript review, see the [local playground](playground/).
