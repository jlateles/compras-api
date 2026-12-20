// Helpers de autenticação.
import { post } from './http.js';
import { USER_EMAIL, USER_PASSWORD } from './config.js';

/** Faz login e devolve o token JWT (usuário do seed por padrão). */
export function login(email = USER_EMAIL, password = USER_PASSWORD) {
  const res = post('/auth/login', { email, password }, { name: 'POST /auth/login', expected: 200 });
  return res.json('token');
}
