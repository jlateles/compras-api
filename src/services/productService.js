const AppError = require('../errors/AppError');
const productRepository = require('../repositories/productRepository');
const { createLogger } = require('../utils/logger');

const log = createLogger('Service');

module.exports = {
  list() {
    const products = productRepository.findAll();
    log.info('ProductService.list', { count: products.length });
    return products;
  },

  getById(id) {
    const product = productRepository.findById(id);
    if (!product) {
      log.warn('ProductService.getById: não encontrado', { id });
      throw AppError.notFound('Produto não encontrado');
    }
    return product;
  },
};
