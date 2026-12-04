const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const config = require('../config');
const AppError = require('../errors/AppError');
const userRepository = require('../repositories/userRepository');
const { createLogger } = require('../utils/logger');

const log = createLogger('Service');
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function signToken(user) {
  return jwt.sign({ sub: user.id, email: user.email }, config.jwt.secret, { expiresIn: config.jwt.expiresIn });
}

module.exports = {
  register({ name, email, password, address } = {}) {
    log.info('AuthService.register: iniciando', { email });

    const errors = [];
    if (!name || typeof name !== 'string' || !name.trim()) errors.push('name é obrigatório');
    if (!email || typeof email !== 'string' || !EMAIL_RE.test(email)) errors.push('email inválido');
    if (!password || typeof password !== 'string' || password.length < 6) errors.push('password deve ter no mínimo 6 caracteres');
    if (errors.length) {
      log.warn('AuthService.register: dados inválidos', { errors });
      throw AppError.badRequest('Dados inválidos', errors);
    }

    if (userRepository.findByEmail(email)) {
      log.warn('AuthService.register: e-mail já cadastrado', { email });
      throw AppError.conflict('E-mail já cadastrado');
    }

    const user = userRepository.create({
      name: name.trim(),
      email: email.trim().toLowerCase(),
      passwordHash: bcrypt.hashSync(password, config.bcryptRounds),
      address: address || null,
    });
    log.info('AuthService.register: usuário criado', { id: user.id });
    return user.toPublic();
  },

  login({ email, password } = {}) {
    log.info('AuthService.login: iniciando', { email });

    if (typeof email !== 'string' || typeof password !== 'string' || !email || !password) {
      throw AppError.badRequest('email e password são obrigatórios');
    }

    const user = userRepository.findByEmail(email);
    // Mesma mensagem para usuário inexistente e senha errada (evita enumeração de usuários).
    if (!user || !bcrypt.compareSync(password, user.passwordHash)) {
      log.warn('AuthService.login: credenciais inválidas', { email });
      throw AppError.unauthorized('Credenciais inválidas');
    }

    log.info('AuthService.login: sucesso', { id: user.id });
    return { token: signToken(user), tokenType: 'Bearer', expiresIn: config.jwt.expiresIn, user: user.toPublic() };
  },

  verifyToken(token) {
    try {
      return jwt.verify(token, config.jwt.secret);
    } catch (err) {
      log.warn('AuthService.verifyToken: token rejeitado', { reason: err.name });
      throw AppError.unauthorized(err.name === 'TokenExpiredError' ? 'Token expirado' : 'Token inválido');
    }
  },
};
