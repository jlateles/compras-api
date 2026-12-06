// Valida respostas contra os JSON Schemas descritos em src/docs/swagger.json.
const path = require('path');
const { expect } = require('chai');
const Ajv = require('ajv');
const addFormats = require('ajv-formats');

const swagger = require(path.resolve(__dirname, '../../src/docs/swagger.json'));

const ajv = new Ajv({ strict: false, allErrors: true });
addFormats(ajv);

// Resolve $ref (#/components/...) recursivamente.
function resolve(node) {
  if (Array.isArray(node)) return node.map(resolve);
  if (node && typeof node === 'object') {
    if (node.$ref) {
      const target = node.$ref.replace('#/', '').split('/').reduce((o, k) => o[k], swagger);
      return resolve(target);
    }
    return Object.fromEntries(Object.entries(node).map(([k, v]) => [k, resolve(v)]));
  }
  return node;
}

const cache = new Map();

/** Retorna a função de validação do schema da resposta (operação + status) documentada no Swagger. */
function getValidator(method, route, status) {
  const key = `${method} ${route} ${status}`;
  if (!cache.has(key)) {
    const response = swagger.paths[route]?.[method.toLowerCase()]?.responses?.[status];
    expect(response, `Swagger não documenta ${method.toUpperCase()} ${route} -> ${status}`).to.exist;
    const schema = resolve(response).content?.['application/json']?.schema;
    expect(schema, `Swagger não define schema para ${method.toUpperCase()} ${route} -> ${status}`).to.exist;
    cache.set(key, ajv.compile(schema));
  }
  return cache.get(key);
}

/**
 * Asserção principal: confere o status code e a conformidade do corpo com o JSON Schema do Swagger.
 */
function assertResponse(res, method, route, status) {
  expect(res.status, `status code (corpo: ${res.text})`).to.equal(status);
  expect(res.body, 'corpo da resposta deve ser JSON válido').to.not.be.undefined;
  const validate = getValidator(method, route, status);
  const valid = validate(res.body);
  expect(valid, `corpo fora do schema: ${JSON.stringify(validate.errors)}`).to.equal(true);
}

module.exports = { assertResponse };
