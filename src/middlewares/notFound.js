const AppError = require('../errors/AppError');

module.exports = function notFound(req, res, next) {
  next(AppError.notFound(`Rota não encontrada: ${req.method} ${req.originalUrl}`));
};
