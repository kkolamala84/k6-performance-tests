// Breakpoint: keep ramping until thresholds break, to find the ceiling.
// Aborts early when error rate or p95 latency breaches — protects the target.
// Default ceiling 20 VUs (MAX_VUS). Only raise against your own environment.
import { login, browseWorkload } from '../lib/api.js';
import { MAX_VUS, assertSafeVus } from '../config/env.js';

const ceiling = Number(__ENV.BREAKPOINT_VUS || MAX_VUS);
assertSafeVus(ceiling, 'breakpoint');
export const options = {
  scenarios: {
    breakpoint: {
      executor: 'ramping-vus', startVUs: 1,
      stages: [{ duration: '3m', target: ceiling }],
    },
  },
  thresholds: {
    http_req_failed: [{ threshold: 'rate<0.05', abortOnFail: true, delayAbortEval: '30s' }],
    http_req_duration: [{ threshold: 'p(95)<1500', abortOnFail: true, delayAbortEval: '30s' }],
  },
};
export function setup() { return { token: login() }; }
export default function (data) { browseWorkload(data.token); }
