const { request } = require('../helpers/http');
const { assertResponse } = require('../helpers/schema');
const { uniqueEmail } = require('../helpers/data');
const env = require('../helpers/env');
const data = require('../data/auth.json').register;

describe('Auth - POST /auth/register', () => {
  const route = '/auth/register';

  it('201 - cadastro válido respeita o schema User', async () => {
    const body = { ...data.valid, email: uniqueEmail(data.valid.email), password: env.newUserPassword };
    const res = await request('POST', route, { body });
    assertResponse(res, 'post', route, 201);
  });

  it('400 - dados inválidos respeita o schema Error', async () => {
    const res = await request('POST', route, { body: data.invalid });
    assertResponse(res, 'post', route, 400);
  });

  it('409 - e-mail já cadastrado respeita o schema Error', async () => {
    const body = { ...data.duplicate, email: env.userEmail, password: env.newUserPassword };
    const res = await request('POST', route, { body });
    assertResponse(res, 'post', route, 409);
  });
});
