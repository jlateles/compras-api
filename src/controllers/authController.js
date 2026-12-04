const authService = require('../services/authService');
const { createLogger } = require('../utils/logger');

const log = createLogger('Controller');

module.exports = {
  register(req, res) {
    log.info('AuthController.register');
    const user = authService.register(req.body);
    res.status(201).json(user);
  },

  login(req, res) {
    log.info('AuthController.login');
    res.status(200).json(authService.login(req.body));
  },
};
