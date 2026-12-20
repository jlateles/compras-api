// Carrega os mesmos dados externos usados nos testes funcionais (test/data/*.json).
import { NEW_USER_PASSWORD } from './config.js';

export const authData = JSON.parse(open('../../test/data/auth.json'));
export const productsData = JSON.parse(open('../../test/data/products.json'));
export const purchasesData = JSON.parse(open('../../test/data/purchases.json'));

/** Payload de cadastro com e-mail único por VU/iteração. */
export function newUserPayload() {
  const unique = `${__VU}-${__ITER}-${Date.now()}`;
  const base = authData.register.valid;
  return {
    ...base,
    email: base.email.replace('{{unique}}', unique),
    password: NEW_USER_PASSWORD,
  };
}
