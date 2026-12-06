// Cliente HTTP mínimo (fetch nativo) usado por todos os testes.
const { baseUrl, timeoutMs } = require('./env');

/**
 * @param {string} method  GET | POST ...
 * @param {string} path    ex.: '/products/1'
 * @param {{ token?: string, body?: object, rawBody?: string }} [opts]
 * @returns {Promise<{ status: number, body: any, text: string }>}
 */
async function request(method, path, { token, body, rawBody } = {}) {
  const headers = {};
  let payload;
  if (rawBody !== undefined) payload = rawBody;
  else if (body !== undefined) payload = JSON.stringify(body);
  if (payload !== undefined) headers['Content-Type'] = 'application/json';
  if (token) headers.Authorization = `Bearer ${token}`;

  const res = await fetch(baseUrl + path, {
    method,
    headers,
    body: payload,
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  let parsed;
  try { parsed = JSON.parse(text); } catch { parsed = undefined; }
  return { status: res.status, body: parsed, text };
}

module.exports = { request };
