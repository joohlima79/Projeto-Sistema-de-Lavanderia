const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');
require('./database');
const authRoutes = require('./routes/auth');
const servicosRoutes = require('./routes/servicos');
const clientesRoutes = require('./routes/clientes');
const notasRoutes = require('./routes/notas');

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

app.use('/api/auth', authRoutes);
app.use('/api/servicos', servicosRoutes);
app.use('/api/clientes', clientesRoutes);
app.use('/api/notas', notasRoutes);

app.get('/api', (req, res) => {
  res.json({ message: 'API do Sistema de Lavanderia está funcionando!' });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
});

