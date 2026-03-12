const express = require('express');
const router = express.Router();
const { dbRun, dbGet, dbAll } = require('../database');

router.get('/', async (req, res) => {
  try {
    const servicos = await dbAll(`
      SELECT s.*, c.nome as cliente_nome, c.cpf as cliente_cpf, c.telefone as cliente_telefone
      FROM servicos s
      LEFT JOIN clientes c ON s.cliente_id = c.id
      ORDER BY s.data_solicitacao DESC
    `);
    res.json(servicos);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const servico = await dbGet(`
      SELECT s.*, c.nome as cliente_nome, c.cpf as cliente_cpf, c.telefone as cliente_telefone, c.endereco as cliente_endereco, c.email as cliente_email
      FROM servicos s
      LEFT JOIN clientes c ON s.cliente_id = c.id
      WHERE s.id = ?
    `, [req.params.id]);
    
    if (!servico) {
      return res.status(404).json({ error: 'Serviço não encontrado' });
    }
    res.json(servico);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { cliente_id, tipo_roupa, tipo_servico, peso, data_entrega_prevista, observacoes } = req.body;
    
    if (!cliente_id || !tipo_roupa || !tipo_servico || !peso) {
      return res.status(400).json({ error: 'Campos obrigatórios: cliente_id, tipo_roupa, tipo_servico, peso' });
    }

    const precos = {
      'lavagem': 5.00,
      'secagem': 4.00,
      'lavagem+secagem': 8.00,
      'passagem': 3.00
    };
    const valorBase = precos[tipo_servico] || 5.00;
    const valor = valorBase * peso;

    const result = await dbRun(
      'INSERT INTO servicos (cliente_id, tipo_roupa, tipo_servico, peso, data_entrega_prevista, estado, valor, observacoes) VALUES (?, ?, ?, ?, ?, ?, ?, ?)',
      [cliente_id, tipo_roupa, tipo_servico, peso, data_entrega_prevista || null, 'SOLICITADO', valor, observacoes || null]
    );

    const servico = await dbGet(`
      SELECT s.*, c.nome as cliente_nome, c.cpf as cliente_cpf, c.telefone as cliente_telefone
      FROM servicos s
      LEFT JOIN clientes c ON s.cliente_id = c.id
      WHERE s.id = ?
    `, [result.id]);
    
    res.status(201).json(servico);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id/estado', async (req, res) => {
  try {
    const { estado } = req.body;
    const estadosValidos = ['SOLICITADO', 'EM_ANDAMENTO', 'CONCLUIDO', 'NOTA_EMITIDA'];
    
    if (!estadosValidos.includes(estado)) {
      return res.status(400).json({ error: 'Estado inválido' });
    }

    let updateQuery = 'UPDATE servicos SET estado = ?';
    const params = [estado];

    if (estado === 'CONCLUIDO') {
      updateQuery += ', data_conclusao = CURRENT_TIMESTAMP';
    }

    updateQuery += ' WHERE id = ?';
    params.push(req.params.id);

    await dbRun(updateQuery, params);

    const servico = await dbGet(`
      SELECT s.*, c.nome as cliente_nome, c.cpf as cliente_cpf, c.telefone as cliente_telefone
      FROM servicos s
      LEFT JOIN clientes c ON s.cliente_id = c.id
      WHERE s.id = ?
    `, [req.params.id]);
    
    res.json(servico);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.put('/:id', async (req, res) => {
  try {
    const { tipo_roupa, tipo_servico, peso, data_entrega_prevista, observacoes, valor } = req.body;
    
    const updates = [];
    const params = [];

    if (tipo_roupa !== undefined) {
      updates.push('tipo_roupa = ?');
      params.push(tipo_roupa);
    }
    if (tipo_servico !== undefined) {
      updates.push('tipo_servico = ?');
      params.push(tipo_servico);
    }
    if (peso !== undefined) {
      updates.push('peso = ?');
      params.push(peso);
    }
    if (data_entrega_prevista !== undefined) {
      updates.push('data_entrega_prevista = ?');
      params.push(data_entrega_prevista);
    }
    if (observacoes !== undefined) {
      updates.push('observacoes = ?');
      params.push(observacoes);
    }
    if (valor !== undefined) {
      updates.push('valor = ?');
      params.push(valor);
    }

    if (updates.length === 0) {
      return res.status(400).json({ error: 'Nenhum campo para atualizar' });
    }

    params.push(req.params.id);
    await dbRun(
      `UPDATE servicos SET ${updates.join(', ')} WHERE id = ?`,
      params
    );

    const servico = await dbGet(`
      SELECT s.*, c.nome as cliente_nome, c.cpf as cliente_cpf, c.telefone as cliente_telefone
      FROM servicos s
      LEFT JOIN clientes c ON s.cliente_id = c.id
      WHERE s.id = ?
    `, [req.params.id]);
    
    res.json(servico);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.delete('/:id', async (req, res) => {
  try {
    await dbRun('DELETE FROM servicos WHERE id = ?', [req.params.id]);
    res.json({ message: 'Serviço deletado com sucesso' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

