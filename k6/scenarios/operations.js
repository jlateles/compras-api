// Fluxo principal (2xx) de cada operação da API.
import { sleep } from 'k6';
import { get, post } from '../helpers/http.js';
import { THINK_TIME_S } from '../helpers/config.js';
import { newUserPayload, productsData, purchasesData } from '../helpers/data.js';
import { USER_EMAIL, USER_PASSWORD } from '../helpers/config.js';

export function health() {
  get('/health', { name: 'GET /health' });
  sleep(THINK_TIME_S);
}

export function register() {
  post('/auth/register', newUserPayload(), { name: 'POST /auth/register', expected: 201 });
  sleep(THINK_TIME_S);
}

export function loginOp() {
  post('/auth/login', { email: USER_EMAIL, password: USER_PASSWORD }, { name: 'POST /auth/login' });
  sleep(THINK_TIME_S);
}

export function listProducts(data) {
  get('/products', { token: data.token, name: 'GET /products' });
  sleep(THINK_TIME_S);
}

export function getProduct(data) {
  get(`/products/${productsData.existingId}`, { token: data.token, name: 'GET /products/{id}' });
  sleep(THINK_TIME_S);
}

export function createPurchase(data) {
  post('/purchases', purchasesData.valid, { token: data.token, name: 'POST /purchases', expected: 201 });
  sleep(THINK_TIME_S);
}

export function listPurchases(data) {
  get('/purchases', { token: data.token, name: 'GET /purchases' });
  sleep(THINK_TIME_S);
}

export function getPurchase(data) {
  get(`/purchases/${data.purchaseId}`, { token: data.token, name: 'GET /purchases/{id}' });
  sleep(THINK_TIME_S);
}
