const AppError = require('../errors/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('Middleware');

// Handler global de erros: erros esperados (AppError) viram resposta amigável; o resto vira 500 com stack no log.
// eslint-disable-next-line no-unused-vars
module.exports = function errorHandler(err, req, res, next) {
  if (err.type === 'entity.parse.failed') err = AppError.badRequest('JSON inválido no corpo da requisição');

  if (err instanceof AppError) {
    log.warn(`erro tratado: ${err.code}`, { status: err.statusCode, message: err.message, details: err.details });
    return res.status(err.statusCode).json({
      error: { code: err.code, message: err.message, ...(err.details && { details: err.details }) },
    });
  }

  log.error('erro inesperado', { message: err.message, stack: err.stack });
  res.status(500).json({ error: { code: 'INTERNAL_ERROR', message: 'Erro interno do servidor', requestId: req.id } });
};
