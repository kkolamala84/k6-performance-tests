// Load: expected everyday traffic. Minimal by design (public demo API):
// ramp to 3 VUs, hold, ramp down. Override with LOAD_VUS (capped by MAX_VUS).
import { login, browseWorkload } from '../lib/api.js';
import { THRESHOLDS, assertSafeVus } from '../config/env.js';

const vus = Number(__ENV.LOAD_VUS || 3);
assertSafeVus(vus, 'load');
export const options = {
  scenarios: {
    load: {
      executor: 'ramping-vus', startVUs: 0,
      stages: [
        { duration: '30s', target: vus },
        { duration: '1m', target: vus },
        { duration: '15s', target: 0 },
      ],
    },
  },
  thresholds: THRESHOLDS,
};
export function setup() { return { token: login() }; }
export default function (data) { browseWorkload(data.token); }
