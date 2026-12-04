class Purchase {
  /**
   * items: [{ productId, name, unitPrice, quantity, subtotal }]  (snapshot do momento da compra)
   */
  constructor({ id, userId, items, total, deliveryAddress, status = 'PAGA', createdAt = new Date().toISOString() }) {
    this.id = id;
    this.userId = userId;
    this.items = items;
    this.total = total;
    this.deliveryAddress = deliveryAddress;
    this.status = status;
    this.createdAt = createdAt;
  }
}

module.exports = Purchase;
