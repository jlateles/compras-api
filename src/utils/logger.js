const fs = require('fs');
const path = require('path');
const { AsyncLocalStorage } = require('async_hooks');
const config = require('../config');

const LEVELS = { debug: 10, info: 20, warn: 30, error: 40 };
const requestContext = new AsyncLocalStorage();

const logDir = path.resolve(process.cwd(), config.log.dir);
fs.mkdirSync(logDir, { recursive: true });

// Um arquivo por camada (server.log, controller.log...) + app.log com tudo + error.log só com erros.
const streams = {};
function stream(name) {
  if (!streams[name]) {
    streams[name] = fs.createWriteStream(path.join(logDir, `${name}.log`), { flags: 'a' });
  }
  return streams[name];
}

function safe(meta) {
  try {
    return JSON.stringify(meta);
  } catch {
    return '"[meta não serializável]"';
  }
}

/**
 * Cria um logger para uma camada. Cada linha: timestamp LEVEL [Camada] [reqId] mensagem {meta}
 * O requestId é obtido automaticamente do contexto da requisição (AsyncLocalStorage),
 * permitindo rastrear uma requisição por todas as camadas.
 */
function createLogger(layer) {
  const file = layer.toLowerCase();

  function write(level, message, meta) {
    if (LEVELS[level] < LEVELS[config.log.level]) return;
    const reqId = requestContext.getStore()?.requestId;
    const line =
      `${new Date().toISOString()} ${level.toUpperCase().padEnd(5)} [${layer}]` +
      `${reqId ? ` [${reqId}]` : ''} ${message}${meta !== undefined ? ' ' + safe(meta) : ''}`;

    (level === 'error' ? console.error : console.log)(line);
    stream(file).write(line + '\n');
    stream('app').write(line + '\n');
    if (level === 'error') stream('error').write(line + '\n');
  }

  return {
    debug: (m, meta) => write('debug', m, meta),
    info: (m, meta) => write('info', m, meta),
    warn: (m, meta) => write('warn', m, meta),
    error: (m, meta) => write('error', m, meta),
  };
}

module.exports = { createLogger, requestContext };
