const crypto = require('crypto');
const { requestContext, createLogger } = require('../utils/logger');

const log = createLogger('Middleware');

// Atribui um requestId a cada requisição (propagado a todas as camadas nos logs) e loga entrada/saída.
module.exports = function requestLogger(req, res, next) {
  const requestId = req.headers['x-request-id'] || crypto.randomUUID().slice(0, 8);
  req.id = requestId;
  res.setHeader('X-Request-Id', requestId);

  requestContext.run({ requestId }, () => {
    const start = Date.now();
    log.info(`--> ${req.method} ${req.originalUrl}`, { ip: req.ip });
    res.on('finish', () => {
      const level = res.statusCode >= 500 ? 'error' : res.statusCode >= 400 ? 'warn' : 'info';
      log[level](`<-- ${req.method} ${req.originalUrl} ${res.statusCode}`, { ms: Date.now() - start });
    });
    next();
  });
};
