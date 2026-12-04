const productService = require('../services/productService');
const AppError = require('../errors/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('Controller');

module.exports = {
  list(req, res) {
    log.info('ProductController.list');
    res.json(productService.list());
  },

  getById(req, res) {
    const id = Number(req.params.id);
    log.info('ProductController.getById', { id: req.params.id });
    if (!Number.isInteger(id)) throw AppError.badRequest('id deve ser numérico');
    res.json(productService.getById(id));
  },
};
