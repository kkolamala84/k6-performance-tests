// Stress: step beyond expected load to find degradation behaviour.
// 5 -> 10 -> 15 VUs in short steps (capped by MAX_VUS=20 by default).
// Success = graceful degradation (latency up, errors still low), not zero errors.
import { login, browseWorkload } from '../lib/api.js';
import { THRESHOLDS, assertSafeVus } from '../config/env.js';

const peak = Number(__ENV.STRESS_VUS || 15);
assertSafeVus(peak, 'stress');
export const options = {
  scenarios: {
    stress: {
      executor: 'ramping-vus', startVUs: 0,
      stages: [
        { duration: '30s', target: Math.ceil(peak / 3) },
        { duration: '30s', target: Math.ceil((peak * 2) / 3) },
        { duration: '30s', target: peak },
        { duration: '15s', target: 0 },
      ],
    },
  },
  thresholds: {
    ...THRESHOLDS,
    http_req_failed: ['rate<0.05'], // stress tolerates more, still bounded
  },
};
export function setup() { return { token: login() }; }
export default function (data) { browseWorkload(data.token); }
