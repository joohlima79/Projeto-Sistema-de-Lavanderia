import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { servicosAPI, notasAPI } from '../services/api';
import './ConclusaoServico.css';

function ConclusaoServico() {
  const navigate = useNavigate();
  const [servicos, setServicos] = useState([]);
  const [servicoSelecionado, setServicoSelecionado] = useState(null);
  const [valorAjustado, setValorAjustado] = useState('');
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    carregarServicos();
  }, []);

  const carregarServicos = async () => {
    try {
      const response = await servicosAPI.listar();
      const servicosFiltrados = response.data.filter(s => 
        s.estado !== 'NOTA_EMITIDA'
      );
      setServicos(servicosFiltrados);
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao carregar serviços' });
    }
  };

  const selecionarServico = async (id) => {
    try {
      const response = await servicosAPI.buscar(id);
      setServicoSelecionado(response.data);
      setValorAjustado(response.data.valor?.toFixed(2) || '');
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao carregar serviço' });
    }
  };

  const concluirServico = async () => {
    if (!servicoSelecionado) return;

    try {
      if (valorAjustado && parseFloat(valorAjustado) !== servicoSelecionado.valor) {
        await servicosAPI.atualizar(servicoSelecionado.id, { valor: parseFloat(valorAjustado) });
      }

      await servicosAPI.atualizarEstado(servicoSelecionado.id, 'CONCLUIDO');
      setMensagem({ tipo: 'sucesso', texto: 'Serviço concluído com sucesso!' });
      carregarServicos();
      selecionarServico(servicoSelecionado.id);
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: error.response?.data?.error || 'Erro ao concluir serviço' });
    }
  };

  const gerarNotaFiscal = async () => {
    if (!servicoSelecionado || servicoSelecionado.estado !== 'CONCLUIDO') {
      setMensagem({ tipo: 'erro', texto: 'Serviço deve estar concluído para gerar nota fiscal' });
      return;
    }

    try {
      try {
        const notaExistente = await notasAPI.buscarPorServico(servicoSelecionado.id);
        if (notaExistente.data) {
          navigate(`/nota/${notaExistente.data.id}`);
          return;
        }
      } catch (error) {
      }

      const response = await notasAPI.gerar({
        servico_id: servicoSelecionado.id,
        forma_pagamento: 'Dinheiro'
      });

      navigate(`/nota/${response.data.id}`);
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: error.response?.data?.error || 'Erro ao gerar nota fiscal' });
    }
  };

  const getEstadoLabel = (estado) => {
    const labels = {
      'SOLICITADO': 'Solicitado',
      'EM_ANDAMENTO': 'Em Andamento',
      'CONCLUIDO': 'Concluído',
      'NOTA_EMITIDA': 'Nota Fiscal Emitida'
    };
    return labels[estado] || estado;
  };

  const getEstadoClass = (estado) => {
    const classes = {
      'SOLICITADO': 'estado-solicitado',
      'EM_ANDAMENTO': 'estado-andamento',
      'CONCLUIDO': 'estado-concluido',
      'NOTA_EMITIDA': 'estado-nota'
    };
    return classes[estado] || '';
  };

  return (
    <div className="conclusao-container">
      <h2>Conclusão do Serviço</h2>

      {mensagem.texto && (
        <div className={`mensagem ${mensagem.tipo}`}>
          {mensagem.texto}
        </div>
      )}

      <div className="conclusao-content">
        <div className="servicos-list">
          <h3>Serviços Pendentes</h3>
          {servicos.length === 0 ? (
            <p>Nenhum serviço pendente</p>
          ) : (
            <ul>
              {servicos.map(servico => (
                <li
                  key={servico.id}
                  className={servicoSelecionado?.id === servico.id ? 'ativo' : ''}
                  onClick={() => selecionarServico(servico.id)}
                >
                  <div className="servico-item">
                    <div className="servico-header">
                      <span className="servico-id">#{servico.id}</span>
                      <span className={`estado-badge ${getEstadoClass(servico.estado)}`}>
                        {getEstadoLabel(servico.estado)}
                      </span>
                    </div>
                    <div className="servico-info">
                      <p><strong>Cliente:</strong> {servico.cliente_nome || 'N/A'}</p>
                      <p><strong>Serviço:</strong> {servico.tipo_servico} - {servico.tipo_roupa}</p>
                      <p><strong>Valor:</strong> R$ {servico.valor?.toFixed(2) || '0.00'}</p>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {servicoSelecionado && (
          <div className="servico-detalhes">
            <h3>Serviço #{servicoSelecionado.id}</h3>
            
            <div className="detalhes-info">
              <div className="info-item">
                <label>Cliente:</label>
                <span>{servicoSelecionado.cliente_nome || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>Tipo de Serviço:</label>
                <span>{servicoSelecionado.tipo_servico} - {servicoSelecionado.tipo_roupa}</span>
              </div>
              <div className="info-item">
                <label>Peso:</label>
                <span>{servicoSelecionado.peso} kg</span>
              </div>
              <div className="info-item">
                <label>Valor Calculado:</label>
                <span>R$ {servicoSelecionado.valor?.toFixed(2) || '0.00'}</span>
              </div>
            </div>

            {servicoSelecionado.estado !== 'CONCLUIDO' && (
              <div className="concluir-servico">
                <h4>Finalizar Serviço</h4>
                <div className="valor-ajuste">
                  <label>Valor Final (opcional - ajustar se necessário):</label>
                  <input
                    type="number"
                    value={valorAjustado}
                    onChange={(e) => setValorAjustado(e.target.value)}
                    step="0.01"
                    min="0"
                    placeholder={servicoSelecionado.valor?.toFixed(2)}
                  />
                </div>
                <button onClick={concluirServico} className="btn-concluir">
                  Concluir Serviço
                </button>
              </div>
            )}

            {servicoSelecionado.estado === 'CONCLUIDO' && (
              <div className="gerar-nota">
                <h4>Nota Fiscal</h4>
                <p>Serviço concluído. Clique no botão abaixo para gerar a nota fiscal.</p>
                <button onClick={gerarNotaFiscal} className="btn-gerar-nota">
                  Gerar Nota Fiscal
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default ConclusaoServico;

