# Inventory forecasting

Choose a simulated product or load consecutive daily sales as a single CSV series, without headings. Adjust stock, lead time, buffer and demand shift. Export daily projections as CSV. Stockout timing assumes no delivery during the lead time. Order quantities exclude outstanding purchase orders.

## Model

Ridge regression uses normalized sales at lags of 7, 14, 21 and 28 days, a weekly trend and the last observation. The model predicts recursively for 1–60 days. It falls back to the seven-day lag where longer history is missing. Use 28 or more observations for full features.

Training uses 420 windows from the first 168 days of each of three simulated products. Eight weekly forecast origins per product yield 168 future daily predictions. Each origin uses the observed history available then. Forecasts achieved MAE 5.04 and RMSE 6.84 units. Repeating the prior week scored MAE 6.55. The 23.0% reduction describes synthetic data at a seven-day horizon. It does not predict performance on another business or horizon.

[Live workspace](https://hassin-azibi.github.io/UpWork-Showcase/inventory-forecasting/) · [Metrics and predictions](https://hassin-azibi.github.io/UpWork-Showcase/inventory-forecasting/#metrics) · [Hosted training run](https://github.com/Hassin-azibi/UpWork-Showcase/actions/runs/52827815981)

Run `node server.mjs` in the repository root and open http://localhost:3000/inventory-forecasting/. The browser loads stored parameters and evaluation records from model.json. The implementation and benchmark examples are in model.mjs. The older baseline remains in logic.mjs for reference.