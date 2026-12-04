const express = require('express');
const swaggerUi = require('swagger-ui-express');
const swaggerDocument = require('./docs/swagger.json');
const requestLogger = require('./middlewares/requestContext');
const notFound = require('./middlewares/notFound');
const errorHandler = require('./middlewares/errorHandler');
const routes = require('./routes');

const app = express();

app.use(requestLogger);
app.use(express.json());

app.get('/', (req, res) => res.json({ name: 'compras-api', docs: '/api-docs' }));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerDocument));
app.get('/api-docs.json', (req, res) => res.json(swaggerDocument));

app.use('/', routes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
