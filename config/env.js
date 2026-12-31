// Central config. Secrets come from the environment / GitHub Secrets /
// local .env (gitignored) — never hard-code credentials here.
export const BASE_URL = __ENV.BASE_URL || 'https://dummyjson.com';
export const USERNAME = __ENV.API_USERNAME || 'emilys';
export const PASSWORD = __ENV.API_PASSWORD || '';

// Safety cap: this targets a public demo API. Refuse to run above the cap
// unless the operator explicitly raises it for their own environment.
export const MAX_VUS = Number(__ENV.MAX_VUS || 20);

export function assertSafeVus(vus, label) {
  if (vus > MAX_VUS) {
    throw new Error(
      `${label} requests ${vus} VUs but MAX_VUS=${MAX_VUS}. ` +
        'Raise MAX_VUS only against an environment you own.',
    );
  }
}

// Shared thresholds: a run fails (non-zero exit) if these are breached.
export const THRESHOLDS = {
  http_req_failed: ['rate<0.01'], // <1% errors
  http_req_duration: ['p(95)<800', 'p(99)<1500'],
  checks: ['rate>0.99'],
};
