// Configuração central. Valores podem ser sobrescritos por variáveis de ambiente.
module.exports = {
  port: Number(process.env.PORT) || 3000,
  jwt: {
    secret: process.env.JWT_SECRET || 'dev-secret-troque-em-producao',
    expiresIn: process.env.JWT_EXPIRES_IN || '1h',
  },
  bcryptRounds: 8,
  log: {
    level: (process.env.LOG_LEVEL || 'debug').toLowerCase(), // debug | info | warn | error
    dir: process.env.LOG_DIR || 'logs',
  },
};
