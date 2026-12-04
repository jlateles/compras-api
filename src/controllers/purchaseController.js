const purchaseService = require('../services/purchaseService');
const AppError = require('../errors/AppError');
const { createLogger } = require('../utils/logger');

const log = createLogger('Controller');

module.exports = {
  create(req, res) {
    log.info('PurchaseController.create', { userId: req.user.id });
    const purchase = purchaseService.create(req.user.id, req.body);
    res.status(201).json(purchase);
  },

  list(req, res) {
    log.info('PurchaseController.list', { userId: req.user.id });
    res.json(purchaseService.listByUser(req.user.id));
  },

  getById(req, res) {
    const id = Number(req.params.id);
    log.info('PurchaseController.getById', { userId: req.user.id, id: req.params.id });
    if (!Number.isInteger(id)) throw AppError.badRequest('id deve ser numérico');
    res.json(purchaseService.getById(req.user.id, id));
  },
};
