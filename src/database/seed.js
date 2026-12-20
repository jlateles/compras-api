// Dados de teste carregados na inicialização.
const bcrypt = require('bcryptjs');
const config = require('../config');
const userRepository = require('../repositories/userRepository');
const productRepository = require('../repositories/productRepository');
const purchaseRepository = require('../repositories/purchaseRepository');
const { createLogger } = require('../utils/logger');

const log = createLogger('Database');

function seed() {
  // Multiplicador de estoque, usado só nos testes de carga (padrão 1 = estoque normal).
  const stockMultiplier = Number(process.env.SEED_STOCK_MULTIPLIER) || 1;
  const hash = (p) => bcrypt.hashSync(p, config.bcryptRounds);

  const ana = userRepository.create({
    name: 'Ana Silva', email: 'ana@teste.com', passwordHash: hash('Senha@123'),
    address: 'Rua das Flores, 100 - São Paulo/SP',
  });
  const bruno = userRepository.create({
    name: 'Bruno Costa', email: 'bruno@teste.com', passwordHash: hash('Senha@123'),
    address: 'Av. Brasil, 2500 - Rio de Janeiro/RJ',
  });
  userRepository.create({
    name: 'Carla Souza', email: 'carla@teste.com', passwordHash: hash('Senha@123'),
    address: 'Rua XV de Novembro, 45 - Curitiba/PR',
  });

  const p = [
    { name: 'Arroz 5kg', description: 'Arroz branco tipo 1', price: 28.9, stock: 100 },
    { name: 'Feijão 1kg', description: 'Feijão carioca', price: 8.5, stock: 150 },
    { name: 'Café 500g', description: 'Café torrado e moído', price: 18.75, stock: 80 },
    { name: 'Leite 1L', description: 'Leite integral', price: 5.2, stock: 200 },
    { name: 'Azeite 500ml', description: 'Azeite extra virgem', price: 39.9, stock: 40 },
    { name: 'Macarrão 500g', description: 'Espaguete', price: 6.3, stock: 120 },
    { name: 'Produto Esgotado', description: 'Usado para testar estoque zerado', price: 10, stock: 0 },
  ].map((d) => productRepository.create({ ...d, stock: d.stock * stockMultiplier }));

  // Compras de teste (decrementam estoque como uma compra real)
  const buy = (user, lines) => {
    const items = lines.map(([prod, quantity]) => {
      prod.stock -= quantity;
      productRepository.update(prod);
      return {
        productId: prod.id, name: prod.name, unitPrice: prod.price, quantity,
        subtotal: Math.round(prod.price * quantity * 100) / 100,
      };
    });
    const total = Math.round(items.reduce((s, i) => s + i.subtotal, 0) * 100) / 100;
    return purchaseRepository.create({ userId: user.id, items, total, deliveryAddress: user.address });
  };

  buy(ana, [[p[0], 2], [p[1], 3]]);
  buy(ana, [[p[2], 1]]);
  buy(bruno, [[p[3], 6], [p[5], 4]]);

  log.info('Seed carregado', { users: 3, products: p.length, purchases: 3 });
}

module.exports = seed;
