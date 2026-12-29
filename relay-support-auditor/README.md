# Relay support auditor

[Review desk](https://hassin-azibi.github.io/UpWork-Showcase/) · [Workspace](https://hassin-azibi.github.io/UpWork-Showcase/relay-support-auditor/public/workspace.html)

Open ticket #1048 as a manager, compare the reply with RET-14 and FIN-02, then switch to Maya. The sample queue narrows from five tickets to three. The public role selector is a simulation. All five example policies are visible in the separate browser workspace.

## Review workspace

Import a text or Markdown policy, paste a conversation and check the reply. Policies are split into passages of up to 800 characters. The workspace ranks up to three excerpts by normalized word overlap. Optional semantic mode uses Transformers.js and quantized Xenova/all-MiniLM-L6-v2 in the browser. It combines 60% embedding similarity with 40% keyword overlap. If a download fails, the interface labels the keyword fallback. Weights and flags are heuristics. Verify the evidence before acting.

The public app saves imported policies and up to 50 reviews in browser storage. Use synthetic data. Export a JSON report before clearing data. GitHub Pages has no private authentication or hosted generation.

## Separate authenticated server

Use Node.js 22.16+ behind an HTTPS reverse proxy pointing to 127.0.0.1:3100. Configure a GitHub OAuth app with callback path /callback. Set these environment variables using a server secret store.

- ORIGIN is the exact HTTPS origin without a trailing slash.
- GITHUB_CLIENT_ID and GITHUB_CLIENT_SECRET belong to your OAuth app.
- RELAY_USERS maps numeric GitHub user IDs to assignments. Replace both IDs in `{"123":{"role":"agent","agent":"Maya"},"456":{"role":"manager"}}`.
- RELAY_DB sets the SQLite path. Choose persistent storage outside the public directory. Default is relay.sqlite in the working directory.
- Optional OPENAI_API_KEY enables paid coaching. The exchange and up to three policy excerpts are sent to OpenAI. The workspace checks returned citation IDs. It cannot establish the truth of generated claims.

Run `node server.mjs` in this folder. The server uses keyword retrieval over role-filtered policy sections. Managers can edit the library. Reviews are scoped by account and role. Removing a policy leaves historical snapshots intact. Sessions last one hour and reset on restart. Run `node --test` for regression tests including simulated provider responses.

The authenticated version is a single-workspace implementation. Validate provider sign-in, monitoring, retention and service-wide spending limits before accepting sensitive data. The [original playground](playground/) remains available for comparison.