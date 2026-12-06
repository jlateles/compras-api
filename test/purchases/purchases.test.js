const { expect } = require('chai');
const { request } = require('../helpers/http');
const { assertResponse } = require('../helpers/schema');
const { login } = require('../helpers/auth');
const data = require('../data/purchases.json');

describe('Compras', () => {
  let token;
  let createdPurchase; // compra criada no teste de POST, reutilizada no GET /purchases/{id}

  before(async () => { token = await login(); });

  describe('POST /purchases', () => {
    const route = '/purchases';

    it('201 - compra válida respeita o schema Purchase', async () => {
      const res = await request('POST', route, { token, body: data.valid });
      assertResponse(res, 'post', route, 201);
      createdPurchase = res.body;
    });

    it('400 - compra sem itens respeita o schema Error', async () => {
      const res = await request('POST', route, { token, body: data.emptyItems });
      assertResponse(res, 'post', route, 400);
    });

    it('401 - sem token respeita o schema Error', async () => {
      const res = await request('POST', route, { body: data.unauthorized });
      assertResponse(res, 'post', route, 401);
    });

    it('422 - produto esgotado respeita o schema Error', async () => {
      const res = await request('POST', route, { token, body: data.outOfStock });
      assertResponse(res, 'post', route, 422);
    });
  });

  describe('GET /purchases', () => {
    const route = '/purchases';

    it('200 - lista de compras respeita o schema (array de Purchase)', async () => {
      const res = await request('GET', route, { token });
      assertResponse(res, 'get', route, 200);
    });

    it('401 - sem token respeita o schema Error', async () => {
      const res = await request('GET', route);
      assertResponse(res, 'get', route, 401);
    });
  });

  describe('GET /purchases/{id}', () => {
    const route = '/purchases/{id}';

    before(function () {
      if (!createdPurchase) this.skip(); // depende do 201 de POST /purchases
    });

    it('200 - compra existente respeita o schema Purchase', async () => {
      const res = await request('GET', `/purchases/${createdPurchase.id}`, { token });
      assertResponse(res, 'get', route, 200);
      expect(res.body.id).to.equal(createdPurchase.id);
    });

    it('400 - id não numérico respeita o schema Error', async () => {
      const res = await request('GET', `/purchases/${data.invalidId}`, { token });
      assertResponse(res, 'get', route, 400);
    });

    it('401 - sem token respeita o schema Error', async () => {
      const res = await request('GET', `/purchases/${createdPurchase.id}`);
      assertResponse(res, 'get', route, 401);
    });

    it('404 - compra inexistente respeita o schema Error', async () => {
      const res = await request('GET', `/purchases/${data.nonexistentId}`, { token });
      assertResponse(res, 'get', route, 404);
    });
  });
});
