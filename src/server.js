const config = require('./config');
const { createLogger } = require('./utils/logger');
const seed = require('./database/seed');
const app = require('./app');

const log = createLogger('Server');

process.on('uncaughtException', (err) => {
  log.error('uncaughtException', { message: err.message, stack: err.stack });
  process.exit(1);
});
process.on('unhandledRejection', (reason) => {
  log.error('unhandledRejection', { reason: String(reason) });
});

seed();

const server = app.listen(config.port, () => {
  log.info(`Servidor iniciado em http://localhost:${config.port}`);
  log.info(`Swagger em http://localhost:${config.port}/api-docs`);
});

function shutdown(signal) {
  log.info(`${signal} recebido, encerrando`);
  server.close(() => process.exit(0));
}
process.on('SIGINT', () => shutdown('SIGINT'));
process.on('SIGTERM', () => shutdown('SIGTERM'));
