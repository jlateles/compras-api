const { request } = require('../helpers/http');
const { assertResponse } = require('../helpers/schema');
const { login } = require('../helpers/auth');
const data = require('../data/products.json');

describe('Produtos', () => {
  let token;
  before(async () => { token = await login(); });

  describe('GET /products', () => {
    const route = '/products';

    it('200 - lista de produtos respeita o schema (array de Product)', async () => {
      const res = await request('GET', route, { token });
      assertResponse(res, 'get', route, 200);
    });

    it('401 - sem token respeita o schema Error', async () => {
      const res = await request('GET', route);
      assertResponse(res, 'get', route, 401);
    });
  });

  describe('GET /products/{id}', () => {
    const route = '/products/{id}';

    it('200 - produto existente respeita o schema Product', async () => {
      const res = await request('GET', `/products/${data.existingId}`, { token });
      assertResponse(res, 'get', route, 200);
    });

    it('400 - id não numérico respeita o schema Error', async () => {
      const res = await request('GET', `/products/${data.invalidId}`, { token });
      assertResponse(res, 'get', route, 400);
    });

    it('401 - sem token respeita o schema Error', async () => {
      const res = await request('GET', `/products/${data.existingId}`);
      assertResponse(res, 'get', route, 401);
    });

    it('404 - produto inexistente respeita o schema Error', async () => {
      const res = await request('GET', `/products/${data.nonexistentId}`, { token });
      assertResponse(res, 'get', route, 404);
    });
  });
});
