const { db, nextId } = require('../database/memory');
const Purchase = require('../models/Purchase');
const { createLogger } = require('../utils/logger');

const log = createLogger('Repository');

module.exports = {
  create(data) {
    const purchase = new Purchase({ id: nextId('purchases'), ...data });
    db.purchases.set(purchase.id, purchase);
    log.debug('PurchaseRepository.create', { id: purchase.id, userId: purchase.userId });
    return purchase;
  },

  findById(id) {
    log.debug('PurchaseRepository.findById', { id });
    return db.purchases.get(id) || null;
  },

  findByUserId(userId) {
    log.debug('PurchaseRepository.findByUserId', { userId });
    return [...db.purchases.values()].filter((p) => p.userId === userId);
  },
};
