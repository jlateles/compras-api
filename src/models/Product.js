class Product {
  constructor({ id, name, description = '', price, stock }) {
    this.id = id;
    this.name = name;
    this.description = description;
    this.price = String(price); // BUG PROPOSITAL: preço como texto (quebra o schema do Swagger)
    this.stock = stock;
  }
}

module.exports = Product;
