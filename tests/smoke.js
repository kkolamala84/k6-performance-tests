// Smoke: 1 VU, a few iterations. Verifies the script + API before any load.
import { login, browseWorkload } from '../lib/api.js';
import { THRESHOLDS } from '../config/env.js';

export const options = {
  scenarios: { smoke: { executor: 'per-vu-iterations', vus: 1, iterations: 3, maxDuration: '1m' } },
  thresholds: THRESHOLDS,
};
export function setup() { return { token: login() }; }
export default function (data) { browseWorkload(data.token); }
