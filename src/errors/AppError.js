// Erro de negócio/HTTP com status e código para o cliente.
class AppError extends Error {
  constructor(message, statusCode = 500, code = 'INTERNAL_ERROR', details) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.code = code;
    this.details = details;
  }

  static badRequest(msg, details) { return new AppError(msg, 400, 'BAD_REQUEST', details); }
  static unauthorized(msg = 'Não autenticado') { return new AppError(msg, 401, 'UNAUTHORIZED'); }
  static forbidden(msg = 'Acesso negado') { return new AppError(msg, 403, 'FORBIDDEN'); }
  static notFound(msg = 'Recurso não encontrado') { return new AppError(msg, 404, 'NOT_FOUND'); }
  static conflict(msg) { return new AppError(msg, 409, 'CONFLICT'); }
  static unprocessable(msg, details) { return new AppError(msg, 422, 'UNPROCESSABLE', details); }
}

module.exports = AppError;
