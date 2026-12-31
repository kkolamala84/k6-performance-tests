import http from 'k6/http';
import { check, sleep } from 'k6';
import { BASE_URL, USERNAME, PASSWORD } from '../config/env.js';

// One login in setup(), token shared by all VUs — minimal auth traffic.
export function login() {
  if (!PASSWORD) {
    throw new Error('API_PASSWORD is not set. Locally add it to .env; in CI it comes from GitHub Secrets.');
  }
  const res = http.post(
    `${BASE_URL}/auth/login`,
    JSON.stringify({ username: USERNAME, password: PASSWORD, expiresInMins: 30 }),
    { headers: { 'Content-Type': 'application/json' }, tags: { endpoint: 'login' } },
  );
  check(res, { 'login 200': (r) => r.status === 200 });
  return res.json('accessToken');
}

function authHeaders(token) {
  return { headers: { Authorization: `Bearer ${token}` } };
}

// Read-only workload mix (safe for a public API): list, search, detail, me.
// Pacing sleep keeps request rate minimal and realistic.
export function browseWorkload(token) {
  const list = http.get(`${BASE_URL}/products?limit=10`, { tags: { endpoint: 'products-list' } });
  check(list, { 'products 200': (r) => r.status === 200 });
  sleep(1);

  const search = http.get(`${BASE_URL}/products/search?q=phone`, { tags: { endpoint: 'products-search' } });
  check(search, { 'search 200': (r) => r.status === 200 });
  sleep(1);

  const detail = http.get(`${BASE_URL}/products/1`, { tags: { endpoint: 'product-detail' } });
  check(detail, { 'detail 200': (r) => r.status === 200 });
  sleep(1);

  const me = http.get(`${BASE_URL}/auth/me`, {
    ...authHeaders(token),
    tags: { endpoint: 'auth-me' },
  });
  check(me, { 'me 200': (r) => r.status === 200 });
  sleep(2);
}
