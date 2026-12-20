// Teste de performance do fluxo principal (2xx) de cada operação da API de Compras.
// 50 VUs, ramp-up de 5s, threshold p(95) < 200ms por operação.
import { login } from './helpers/auth.js';
import { get } from './helpers/http.js';
import { buildOptions } from './helpers/options.js';

export {
  health, register, loginOp, listProducts, getProduct,
  createPurchase, listPurchases, getPurchase,
} from './scenarios/operations.js';

const operations = [
  { name: 'get_health', exec: 'health' },
  { name: 'post_auth_register', exec: 'register' },
  { name: 'post_auth_login', exec: 'loginOp' },
  { name: 'get_products', exec: 'listProducts' },
  { name: 'get_products_id', exec: 'getProduct' },
  { name: 'post_purchases', exec: 'createPurchase' },
  { name: 'get_purchases', exec: 'listPurchases' },
  { name: 'get_purchases_id', exec: 'getPurchase' },
];

export const options = buildOptions(operations);

// Executa uma única vez: autentica e descobre uma compra existente do usuário.
export function setup() {
  const token = login();
  const purchases = get('/purchases', { token, name: 'setup GET /purchases' }).json();
  const list = Array.isArray(purchases) ? purchases : purchases.purchases || purchases.data || [];
  return { token, purchaseId: list.length ? list[0].id : 1 };
}
