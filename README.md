# k6 Performance Tests

Performance testing with [Grafana k6](https://k6.io), organised by category —
**smoke, load, spike, stress, soak, breakpoint** — against the
[DummyJSON](https://dummyjson.com) API (JWT login + product browsing).

> **Minimal load by design.** DummyJSON is a public demo API, so defaults are
> deliberately tiny: peak ≤ 20 VUs (hard cap), 1–2s pacing, one shared login
> token from `setup()`, read-only workload, manual-only CI. Point `BASE_URL`
> at your own environment and raise `MAX_VUS` for real capacity numbers.

## Categories

| Test | Purpose | Default shape |
|------|---------|---------------|
| `tests/smoke.js` | Script + API sanity | 1 VU × 3 iterations |
| `tests/load.js` | Expected traffic | ramp → 3 VUs, hold 1m |
| `tests/spike.js` | Sudden burst + recovery | 1 → 10 VUs in 5s, hold 10s |
| `tests/stress.js` | Degradation beyond expected | 5 → 10 → 15 VU steps |
| `tests/soak.js` | Endurance / leak hunting | 2 VUs × 5m |
| `tests/breakpoint.js` | Find the ceiling | ramp 1 → 20 VUs, abort on breach |

Details and how to read results: [`docs/categories.md`](docs/categories.md).

## Quick start (Mac)

```bash
brew install k6
cp .env.example .env        # fill in API_PASSWORD (.env is gitignored)
set -a; source .env; set +a

npm run smoke               # always first
npm run load
npm run spike
npm run stress
npm run soak
npm run breakpoint
```

Thresholds fail the run (non-zero exit) when breached: error rate < 1%,
p95 < 800ms, p99 < 1500ms, checks > 99% (stress/breakpoint relax error rate
to 5% to observe degradation). Per-endpoint tags show which route degrades
first.

## Configuration

| Env var | Default | Notes |
|---------|---------|-------|
| `BASE_URL` | `https://dummyjson.com` | Target API |
| `API_USERNAME` | `emilys` | DummyJSON demo user |
| `API_PASSWORD` | — (required) | From `.env` locally, GitHub Secrets in CI. Never committed |
| `MAX_VUS` | `20` | Hard safety cap enforced in `config/env.js` |
| `LOAD_VUS` / `SPIKE_VUS` / `STRESS_VUS` / `SOAK_VUS` | 3 / 10 / 15 / 2 | Per-category overrides, still capped |
| `SOAK_DURATION` | `5m` | e.g. `30m` for a real soak |

## CI

`.github/workflows/k6.yml` is **manual dispatch only** (choose the category):
installs k6, injects `API_PASSWORD` from GitHub Secrets, runs the test, and
uploads the summary JSON as an artifact with key numbers in the run summary.
No scheduled runs against a public API.

## Structure

```
config/env.js     target, credentials from env, MAX_VUS cap, thresholds
lib/api.js        one shared login + read-only browse workload (paced)
tests/            one file per category
docs/categories.md
.github/workflows/k6.yml
```
