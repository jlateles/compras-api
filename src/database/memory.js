// Banco de dados em memória: coleções (Map) vivem enquanto o processo estiver de pé.
// Os dados são reiniciados (e o seed recarregado) a cada start da aplicação.
const db = {
  users: new Map(),
  products: new Map(),
  purchases: new Map(),
};

const counters = { users: 0, products: 0, purchases: 0 };

function nextId(collection) {
  counters[collection] += 1;
  return counters[collection];
}

module.exports = { db, nextId };
