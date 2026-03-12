const express = require('express');
const router = express.Router();
const { dbRun, dbGet } = require('../database');
const crypto = require('crypto');

function hashSenha(senha) {
  return crypto.createHash('sha256').update(senha).digest('hex');
}

router.post('/cadastro', async (req, res) => {
  try {
    const { nome, email, senha, cpf, telefone, endereco } = req.body;
    
    if (!nome || !email || !senha) {
      return res.status(400).json({ error: 'Nome, email e senha são obrigatórios' });
    }

    const usuarioExistente = await dbGet('SELECT * FROM usuarios WHERE email = ?', [email]);
    if (usuarioExistente) {
      return res.status(400).json({ error: 'Email já cadastrado' });
    }

    const senhaHash = hashSenha(senha);

    const usuarioResult = await dbRun(
      'INSERT INTO usuarios (nome, email, senha, tipo) VALUES (?, ?, ?, ?)',
      [nome, email, senhaHash, 'usuario']
    );

    const usuario = await dbGet('SELECT id, nome, email, tipo FROM usuarios WHERE id = ?', [usuarioResult.id]);

    const clienteExistente = await dbGet('SELECT * FROM clientes WHERE email = ?', [email]);
    
    if (!clienteExistente) {
      await dbRun(
        'INSERT INTO clientes (nome, cpf, telefone, endereco, email) VALUES (?, ?, ?, ?, ?)',
        [nome, cpf || null, telefone || null, endereco || null, email]
      );
    } else {
      await dbRun(
        'UPDATE clientes SET nome = ?, cpf = ?, telefone = ?, endereco = ? WHERE email = ?',
        [nome, cpf || null, telefone || null, endereco || null, email]
      );
    }

    res.status(201).json({ usuario, message: 'Usuário cadastrado com sucesso!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/login', async (req, res) => {
  try {
    const { email, senha } = req.body;
    
    if (!email || !senha) {
      return res.status(400).json({ error: 'Email e senha são obrigatórios' });
    }

    const senhaHash = hashSenha(senha);
    const usuario = await dbGet('SELECT * FROM usuarios WHERE email = ? AND senha = ?', [email, senhaHash]);
    
    if (!usuario) {
      return res.status(401).json({ error: 'Email ou senha incorretos' });
    }

    const { senha: _, ...usuarioSemSenha } = usuario;
    res.json({ usuario: usuarioSemSenha, message: 'Login realizado com sucesso!' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/verificar/:id', async (req, res) => {
  try {
    const usuario = await dbGet('SELECT id, nome, email, tipo FROM usuarios WHERE id = ?', [req.params.id]);
    
    if (!usuario) {
      return res.status(404).json({ error: 'Usuário não encontrado' });
    }

    res.json(usuario);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

