const AppError = require('../errors/AppError');
const authService = require('../services/authService');
const { createLogger } = require('../utils/logger');

const log = createLogger('Middleware');

// Exige o header "Authorization: Bearer <token>" e injeta req.user = { id, email }.
module.exports = function authenticate(req, res, next) {
  const header = req.headers.authorization || '';
  const [scheme, token] = header.split(' ');

  if (scheme !== 'Bearer' || !token) {
    log.warn('auth: header Authorization ausente ou mal formatado');
    return next(AppError.unauthorized('Token não informado. Use "Authorization: Bearer <token>"'));
  }

  const payload = authService.verifyToken(token); // lança AppError 401 se inválido
  req.user = { id: payload.sub, email: payload.email };
  log.debug('auth: usuário autenticado', { userId: req.user.id });
  next();
};
