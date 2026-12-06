// Helpers de autenticação reutilizáveis.
const { request } = require('./http');
const env = require('./env');

/** Faz login e devolve o token JWT. Usa o usuário do .env se nenhum for informado. */
async function login(email = env.userEmail, password = env.userPassword) {
  const res = await request('POST', '/auth/login', { body: { email, password } });
  if (res.status !== 200) {
    throw new Error(`Falha no login helper (${res.status}): ${res.text}`);
  }
  return res.body.token;
}

module.exports = { login };
