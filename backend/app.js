const express = require('express');
const cors = require('cors');
const { CORS_ORIGIN } = require('./config/config');
const routes = require('./routes/index');

const app = express();

app.disable('x-powered-by');
app.use(express.json({ limit: '100kb' }));
app.use(cors({ origin: CORS_ORIGIN }));

app.use(routes);

module.exports = app;
