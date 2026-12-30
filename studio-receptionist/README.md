# Studio receptionist

Route English visitor messages into booking, hours, handoff or other. Try “Could you reserve a time slot?” and confirm a free weekday time. Speech input depends on browser support and may use an online provider. A typed request works without microphone permissions. Staff requests, bookings and cancellations stay in browser storage. Export a schedule as JSON. No phone, employee notification or external calendar service is connected.

## Model

The hosted workflow fits inverse document frequency weights from 42 written examples. Word and character trigram features feed a three-neighbor classifier. Squared cosine similarity weights each vote. Low evidence falls back to Other. Explicit escalation terms override votes. Vote shares are not calibrated probabilities.

The 32 separate English messages include eight per class. The full router correctly handled 30 (93.75%) with 93.89% macro F1. One hours request and one other request were routed to booking. Speech transcription quality is outside this evaluation. Production work needs shared scheduling, conflict checks and representative multilingual traffic.

[Live workspace](https://hassin-azibi.github.io/UpWork-Showcase/studio-receptionist/) · [Metrics and predictions](https://hassin-azibi.github.io/UpWork-Showcase/studio-receptionist/#metrics) · [Hosted training run](https://github.com/Hassin-azibi/UpWork-Showcase/actions/runs/52827815981)

Run `node server.mjs` in the repository root and open http://localhost:3000/studio-receptionist/. The browser loads stored parameters and evaluation records from model.json. The implementation and benchmark examples are in model.mjs. The older baseline remains in logic.mjs for reference.