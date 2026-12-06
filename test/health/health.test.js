const { expect } = require('chai');
const { request } = require('../helpers/http');

describe('Sistema - GET /health', () => {
  // O Swagger documenta apenas um exemplo (sem schema) para esta resposta,
  // então validamos status code e a estrutura mínima do exemplo.
  it('200 - API está no ar', async () => {
    const res = await request('GET', '/health');
    expect(res.status).to.equal(200);
    expect(res.body).to.be.an('object');
    expect(res.body).to.have.property('status', 'ok');
    expect(res.body).to.have.property('uptime').that.is.a('number');
  });
});
