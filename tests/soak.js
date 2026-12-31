// Soak (endurance): low steady load for a long time to expose leaks /
// degradation over time. Default 2 VUs for 5m; SOAK_DURATION=30m for real runs
// against your own environment.
import { login, browseWorkload } from '../lib/api.js';
import { THRESHOLDS, assertSafeVus } from '../config/env.js';

const vus = Number(__ENV.SOAK_VUS || 2);
assertSafeVus(vus, 'soak');
export const options = {
  scenarios: {
    soak: {
      executor: 'ramping-vus', startVUs: 0,
      stages: [
        { duration: '30s', target: vus },
        { duration: __ENV.SOAK_DURATION || '5m', target: vus },
        { duration: '15s', target: 0 },
      ],
    },
  },
  thresholds: THRESHOLDS,
};
export function setup() { return { token: login() }; }
export default function (data) { browseWorkload(data.token); }
