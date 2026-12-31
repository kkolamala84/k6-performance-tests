// Spike: sudden burst (e.g. flash sale / push notification), then recovery.
// Baseline 1 VU -> spike to 10 for 10s -> back to baseline. Watch error rate
// during the spike and latency recovery after it.
import { login, browseWorkload } from '../lib/api.js';
import { THRESHOLDS, assertSafeVus } from '../config/env.js';

const spikeVus = Number(__ENV.SPIKE_VUS || 10);
assertSafeVus(spikeVus, 'spike');
export const options = {
  scenarios: {
    spike: {
      executor: 'ramping-vus', startVUs: 1,
      stages: [
        { duration: '20s', target: 1 },
        { duration: '5s', target: spikeVus },
        { duration: '10s', target: spikeVus },
        { duration: '5s', target: 1 },
        { duration: '20s', target: 1 },
        { duration: '5s', target: 0 },
      ],
    },
  },
  thresholds: THRESHOLDS,
};
export function setup() { return { token: login() }; }
export default function (data) { browseWorkload(data.token); }
