const express = require('express');
const router = express.Router();
const { dbRun, dbGet, dbAll } = require('../database');

function gerarChaveAcesso(numero, serie) {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 1000000);
  return `${timestamp}${numero}${serie}${random}`.replace(/\s/g, '');
}

router.get('/', async (req, res) => {
  try {
    const notas = await dbAll(`
      SELECT nf.*, s.tipo_roupa, s.tipo_servico, s.peso, s.valor,
             c.nome as cliente_nome, c.cpf as cliente_cpf, c.endereco as cliente_endereco
      FROM notas_fiscais nf
      LEFT JOIN servicos s ON nf.servico_id = s.id
      LEFT JOIN clientes c ON s.cliente_id = c.id
      ORDER BY nf.data_emissao DESC
    `);
    res.json(notas);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/:id', async (req, res) => {
  try {
    const nota = await dbGet(`
      SELECT nf.*, s.tipo_roupa, s.tipo_servico, s.peso, s.valor, s.observacoes,
             c.nome as cliente_nome, c.cpf as cliente_cpf, c.telefone as cliente_telefone,
             c.endereco as cliente_endereco, c.email as cliente_email
      FROM notas_fiscais nf
      LEFT JOIN servicos s ON nf.servico_id = s.id
      LEFT JOIN clientes c ON s.cliente_id = c.id
      WHERE nf.id = ?
    `, [req.params.id]);
    
    if (!nota) {
      return res.status(404).json({ error: 'Nota fiscal não encontrada' });
    }
    res.json(nota);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.get('/servico/:servicoId', async (req, res) => {
  try {
    const nota = await dbGet(`
      SELECT nf.*, s.tipo_roupa, s.tipo_servico, s.peso, s.valor, s.observacoes,
             c.nome as cliente_nome, c.cpf as cliente_cpf, c.telefone as cliente_telefone,
             c.endereco as cliente_endereco, c.email as cliente_email
      FROM notas_fiscais nf
      LEFT JOIN servicos s ON nf.servico_id = s.id
      LEFT JOIN clientes c ON s.cliente_id = c.id
      WHERE nf.servico_id = ?
    `, [req.params.servicoId]);
    
    if (!nota) {
      return res.status(404).json({ error: 'Nota fiscal não encontrada para este serviço' });
    }
    res.json(nota);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

router.post('/', async (req, res) => {
  try {
    const { servico_id, forma_pagamento } = req.body;
    
    if (!servico_id) {
      return res.status(400).json({ error: 'servico_id é obrigatório' });
    }

    const servico = await dbGet('SELECT * FROM servicos WHERE id = ?', [servico_id]);
    if (!servico) {
      return res.status(404).json({ error: 'Serviço não encontrado' });
    }

    if (servico.estado !== 'CONCLUIDO') {
      return res.status(400).json({ error: 'Serviço deve estar concluído para gerar nota fiscal' });
    }

    const notaExistente = await dbGet('SELECT * FROM notas_fiscais WHERE servico_id = ?', [servico_id]);
    if (notaExistente) {
      return res.status(400).json({ error: 'Já existe nota fiscal para este serviço' });
    }

    const ultimaNota = await dbGet('SELECT MAX(numero) as max_numero FROM notas_fiscais');
    const proximoNumero = (ultimaNota?.max_numero || 0) + 1;
    const serie = 1;

    const chaveAcesso = gerarChaveAcesso(proximoNumero, serie);

    const valorTotal = servico.valor || 0;

    const qrCode = `https://www.nfce.fazenda.sp.gov.br/NFCeConsultaPublica/Paginas/ConsultaPublica.aspx?chaveAcesso=${chaveAcesso}`;

    const result = await dbRun(
      'INSERT INTO notas_fiscais (servico_id, numero, serie, chave_acesso, valor_total, forma_pagamento, qr_code) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [servico_id, proximoNumero, serie, chaveAcesso, valorTotal, forma_pagamento || 'Dinheiro', qrCode]
    );

    await dbRun('UPDATE servicos SET estado = ? WHERE id = ?', ['NOTA_EMITIDA', servico_id]);

    const nota = await dbGet(`
      SELECT nf.*, s.tipo_roupa, s.tipo_servico, s.peso, s.valor, s.observacoes,
             c.nome as cliente_nome, c.cpf as cliente_cpf, c.telefone as cliente_telefone,
             c.endereco as cliente_endereco, c.email as cliente_email
      FROM notas_fiscais nf
      LEFT JOIN servicos s ON nf.servico_id = s.id
      LEFT JOIN clientes c ON s.cliente_id = c.id
      WHERE nf.id = ?
    `, [result.id]);

    res.status(201).json(nota);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;

