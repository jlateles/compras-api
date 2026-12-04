const AppError = require('../errors/AppError');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const userRepository = require('../repositories/userRepository');
const { createLogger } = require('../utils/logger');

const log = createLogger('Service');
const round2 = (n) => Math.round(n * 100) / 100;

module.exports = {
  /**
   * Realiza uma compra: valida itens, confere estoque, baixa o estoque e registra a compra.
   * Tudo é validado ANTES de alterar o estoque, para não haver compra parcial.
   */
  create(userId, { items, deliveryAddress } = {}) {
    log.info('PurchaseService.create: iniciando', { userId, itemsCount: Array.isArray(items) ? items.length : 0 });

    if (!Array.isArray(items) || items.length === 0) {
      throw AppError.badRequest('items deve ser uma lista com ao menos um produto');
    }

    // Agrupa linhas repetidas do mesmo produto
    const wanted = new Map();
    const errors = [];
    items.forEach((it, idx) => {
      const productId = Number(it?.productId);
      const quantity = Number(it?.quantity);
      if (!Number.isInteger(productId) || productId <= 0) errors.push(`items[${idx}].productId inválido`);
      else if (!Number.isInteger(quantity) || quantity <= 0) errors.push(`items[${idx}].quantity deve ser inteiro positivo`);
      else wanted.set(productId, (wanted.get(productId) || 0) + quantity);
    });
    if (errors.length) {
      log.warn('PurchaseService.create: itens inválidos', { errors });
      throw AppError.badRequest('Itens inválidos', errors);
    }

    const user = userRepository.findById(userId);
    if (!user) throw AppError.unauthorized('Usuário do token não existe mais');

    const address = deliveryAddress || user.address;
    if (!address) throw AppError.badRequest('Informe deliveryAddress (o usuário não possui endereço cadastrado)');

    // 1ª passada: valida existência e estoque
    const lines = [];
    const problems = [];
    for (const [productId, quantity] of wanted) {
      const product = productRepository.findById(productId);
      if (!product) problems.push(`Produto ${productId} não encontrado`);
      else if (product.stock < quantity) {
        problems.push(`Estoque insuficiente para "${product.name}" (disponível: ${product.stock}, solicitado: ${quantity})`);
      } else lines.push({ product, quantity });
    }
    if (problems.length) {
      log.warn('PurchaseService.create: compra recusada', { userId, problems });
      throw AppError.unprocessable('Não foi possível concluir a compra', problems);
    }

    // 2ª passada: baixa estoque e monta snapshot dos itens
    const purchaseItems = lines.map(({ product, quantity }) => {
      product.stock -= quantity;
      productRepository.update(product);
      return {
        productId: product.id, name: product.name, unitPrice: product.price,
        quantity, subtotal: round2(product.price * quantity),
      };
    });
    const total = round2(purchaseItems.reduce((s, i) => s + i.subtotal, 0));

    const purchase = purchaseRepository.create({ userId, items: purchaseItems, total, deliveryAddress: address });
    log.info('PurchaseService.create: compra concluída', { purchaseId: purchase.id, userId, total });
    return purchase;
  },

  listByUser(userId) {
    const purchases = purchaseRepository.findByUserId(userId);
    log.info('PurchaseService.listByUser', { userId, count: purchases.length });
    return purchases;
  },

  getById(userId, id) {
    const purchase = purchaseRepository.findById(id);
    // 404 também para compra de outro usuário: não revela a existência.
    if (!purchase || purchase.userId !== userId) {
      log.warn('PurchaseService.getById: não encontrada ou de outro usuário', { userId, id });
      throw AppError.notFound('Compra não encontrada');
    }
    return purchase;
  },
};
