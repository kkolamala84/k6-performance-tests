# Performance test categories

| Category | Question it answers | Shape (defaults here) | Watch |
|----------|--------------------|------------------------|-------|
| Smoke | Does the script + API work at all? | 1 VU, 3 iterations | checks pass, no errors |
| Load | Does it handle expected traffic? | ramp → 3 VUs, hold 1m | p95 < 800ms, errors < 1% |
| Spike | What happens on a sudden burst? | 1 → 10 VUs in 5s, hold 10s, recover | error rate during spike, recovery time |
| Stress | How does it degrade beyond expected load? | 5 → 10 → 15 VUs steps | graceful degradation, bounded errors |
| Soak | Does it leak/degrade over time? | 2 VUs for 5m (extend for real runs) | latency drift, memory, error creep |
| Breakpoint | Where is the ceiling? | ramp 1 → 20 VUs, abort on breach | VU count at first threshold breach |

## Rate-limit etiquette (why defaults are minimal)

The default target is DummyJSON, a public demo API. Defaults keep peak load
at or below 20 VUs with 1–2s pacing sleeps, one shared login token, and a
read-only workload. `MAX_VUS` is a hard cap enforced in `config/env.js`;
raising it is for environments you own. CI is manual-dispatch only.

## Reading results

- `http_req_duration p(95)` — 95% of requests faster than this; the headline latency number.
- `http_req_failed` — error rate; thresholds fail the run (non-zero exit) when breached.
- Per-endpoint tags (`endpoint:products-search` etc.) show which route degrades first.
- Compare runs by summary JSON (`results/summary.json` in CI artifacts), not by single averages.
