// Chamadas HTTP reutilizáveis. Cada chamada recebe um `name` para agrupar a URL
// (evita uma métrica por id) e checa o status esperado (fluxo principal = 2xx).
import http from 'k6/http';
import { check } from 'k6';
import { BASE_URL } from './config.js';

function headers(token) {
  const h = { 'Content-Type': 'application/json' };
  if (token) h.Authorization = `Bearer ${token}`;
  return h;
}

function verify(res, expectedStatus, label) {
  return check(res, {
    [`${label}: status ${expectedStatus}`]: (r) => r.status === expectedStatus,
  });
}

export function get(path, { token, name, expected = 200 } = {}) {
  const res = http.get(`${BASE_URL}${path}`, { headers: headers(token), tags: { name: name || path } });
  verify(res, expected, `GET ${name || path}`);
  return res;
}

export function post(path, body, { token, name, expected = 200 } = {}) {
  const res = http.post(`${BASE_URL}${path}`, JSON.stringify(body), {
    headers: headers(token),
    tags: { name: name || path },
  });
  verify(res, expected, `POST ${name || path}`);
  return res;
}
