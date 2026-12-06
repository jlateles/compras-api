const { request } = require('../helpers/http');
const { assertResponse } = require('../helpers/schema');
const env = require('../helpers/env');
const data = require('../data/auth.json').login;

describe('Auth - POST /auth/login', () => {
  const route = '/auth/login';

  it('200 - login válido respeita o schema LoginResponse', async () => {
    const res = await request('POST', route, { body: { email: env.userEmail, password: env.userPassword } });
    assertResponse(res, 'post', route, 200);
  });

  it('400 - login sem senha respeita o schema Error', async () => {
    const res = await request('POST', route, { body: { email: env.userEmail, ...data.missingPassword } });
    assertResponse(res, 'post', route, 400);
  });

  it('401 - senha errada respeita o schema Error', async () => {
    const res = await request('POST', route, { body: { email: env.userEmail, ...data.wrongPassword } });
    assertResponse(res, 'post', route, 401);
  });
});
