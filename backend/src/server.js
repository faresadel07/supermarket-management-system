const express = require('express');
const cors    = require('cors');
require('dotenv').config();

const app = express();
app.use(cors());
app.use(express.json());

app.use('/api/categories', require('./routes/categories'));
app.use('/api/products',   require('./routes/products'));
app.use('/api/warehouses', require('./routes/warehouses'));
app.use('/api/inventory',  require('./routes/inventory'));
app.use('/api/customers',  require('./routes/customers'));
app.use('/api/orders',     require('./routes/orders'));
app.use('/api/reports',    require('./routes/reports'));
app.use('/api/suppliers',  require('./routes/suppliers'));
app.use('/api/dbstudio',   require('./routes/dbstudio'));

app.get('/api/health', (_, res) => res.json({ ok: true, service: 'supermarket-api' }));

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(err.status || 500).json({ error: err.message || 'Internal server error' });
});

const PORT = process.env.PORT || 4000;
app.listen(PORT, () => console.log(`SuperMarket API running on http://localhost:${PORT}`));
