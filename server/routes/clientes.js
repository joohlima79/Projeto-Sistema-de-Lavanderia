const express = require('express');
const router = express.Router();
const { dbRun, dbGet, dbAll } = require('../database');

router.get('/', async (req, res) => {
  try {
    const clientes = await dbAll('SELECT * FROM clientes ORDER BY nome');
    res.json(clientes);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/email/:email', async (req, res) => {
  try {
    const cliente = await dbGet('SELECT * FROM clientes WHERE email = ?', [req.params.email]);
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    res.json(cliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const cliente = await dbGet('SELECT * FROM clientes WHERE id = ?', [req.params.id]);
    if (!cliente) {
      return res.status(404).json({ error: 'Cliente não encontrado' });
    }
    res.json(cliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { nome, cpf, telefone, endereco, email } = req.body;
    
    if (!nome) {
      return res.status(400).json({ error: 'Nome é obrigatório' });
    }

    const result = await dbRun(
      'INSERT INTO clientes (nome, cpf, telefone, endereco, email) VALUES (?, ?, ?, ?, ?)',
      [nome, cpf || null, telefone || null, endereco || null, email || null]
    );

    const cliente = await dbGet('SELECT * FROM clientes WHERE id = ?', [result.id]);
    res.status(201).json(cliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { nome, cpf, telefone, endereco, email } = req.body;
    
    await dbRun(
      'UPDATE clientes SET nome = ?, cpf = ?, telefone = ?, endereco = ?, email = ? WHERE id = ?',
      [nome, cpf, telefone, endereco, email, req.params.id]
    );

    const cliente = await dbGet('SELECT * FROM clientes WHERE id = ?', [req.params.id]);
    res.json(cliente);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await dbRun('DELETE FROM clientes WHERE id = ?', [req.params.id]);
    res.json({ message: 'Cliente deletado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

