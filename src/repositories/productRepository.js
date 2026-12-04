const { db, nextId } = require('../database/memory');
const Product = require('../models/Product');
const { createLogger } = require('../utils/logger');

const log = createLogger('Repository');

module.exports = {
  create(data) {
    const product = new Product({ id: nextId('products'), ...data });
    db.products.set(product.id, product);
    log.debug('ProductRepository.create', { id: product.id });
    return product;
  },

  findAll() {
    log.debug('ProductRepository.findAll', { count: db.products.size });
    return [...db.products.values()];
  },

  findById(id) {
    log.debug('ProductRepository.findById', { id });
    return db.products.get(id) || null;
  },

  update(product) {
    db.products.set(product.id, product);
    log.debug('ProductRepository.update', { id: product.id, stock: product.stock });
    return product;
  },
};
