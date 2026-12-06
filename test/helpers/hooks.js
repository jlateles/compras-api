// Root hooks do Mocha: confere (uma vez) que a API está de pé antes de rodar qualquer teste.
const { baseUrl } = require('./env');
const { request } = require('./http');

exports.mochaHooks = {
  async beforeAll() {
    this.timeout(15000);
    try {
      const res = await request('GET', '/health');
      if (res.status !== 200) throw new Error(`status ${res.status}`);
    } catch (err) {
      throw new Error(`API indisponível em ${baseUrl} (${err.message}). Suba a API com "npm start" antes de testar.`);
    }
  },
};
