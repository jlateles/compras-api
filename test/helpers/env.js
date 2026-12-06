// Carrega o .env da raiz do projeto e expõe as configurações de ambiente.
const path = require('path');
require('dotenv').config({ path: path.resolve(__dirname, '../../.env'), quiet: true });

const required = ['BASE_URL', 'USER_EMAIL', 'USER_PASSWORD', 'NEW_USER_PASSWORD'];
const missing = required.filter((k) => !process.env[k]);
if (missing.length) {
  throw new Error(`Variáveis ausentes no .env: ${missing.join(', ')} (veja .env.example)`);
}

module.exports = {
  baseUrl: process.env.BASE_URL.replace(/\/$/, ''),
  userEmail: process.env.USER_EMAIL,
  userPassword: process.env.USER_PASSWORD,
  newUserPassword: process.env.NEW_USER_PASSWORD,
  timeoutMs: Number(process.env.REQUEST_TIMEOUT_MS) || 8000,
};
