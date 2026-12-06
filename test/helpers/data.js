// Utilitários para dados de teste.

/** Torna um e-mail único: "maria.{{unique}}@teste.com" -> "maria.1733500000000@teste.com" */
function uniqueEmail(template) {
  return template.replace('{{unique}}', `${Date.now()}${Math.floor(Math.random() * 1000)}`);
}

module.exports = { uniqueEmail };
