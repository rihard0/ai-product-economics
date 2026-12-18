# AI Product Economics

Can a €5 subscription support a 90% task pass rate and 70% gross margin? [Try the simulator](https://rihard0.github.io/ai-product-economics/) or open **index.html** locally. Everything runs locally with editable, fictional prices and quality assumptions.

![Simulator](preview.png)

## Decision to test

The Team assistant scenario starts with 750,000 calls across 30,000 active AI users, funded by 3,000 subscribers. At 40% premium traffic, modeled margin is 69.34%. Click **Apply recommendation** to see how 34% premium traffic saves €372.60 per month while retaining a modeled 90.08% pass rate and reaching 71.82% margin.

Switch to Heavy usage to examine an infeasible plan. Try reducing token volume or raising the paid conversion rate. Export the decision to Markdown to compare scenarios.

## Method

The calculator enumerates 101 routing choices and picks the least expensive feasible share. It blends model pass rates and per-token prices linearly. This assumes random routing and comparable task mix. The marginal quality improvement needs validation with real workloads. A difference of 0.08 percentage points above a target offers little protection from uncertainty.

Gross profit deducts inference and other monthly costs of service. The break-even calculation holds adoption constant. The simulator excludes acquisition costs, tax and R&D. No model benchmarks or real customer results are implied.

## Checks

Run `node test.js` for arithmetic and edge cases. No packages or API key are needed.

