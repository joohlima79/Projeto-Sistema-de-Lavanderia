import React, { useState, useEffect, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { AuthContext } from '../contexts/AuthContext';
import { servicosAPI, notasAPI, clientesAPI } from '../services/api';
import './EstadoServico.css';

function EstadoServico() {
  const navigate = useNavigate();
  const { isAdmin, usuario } = useContext(AuthContext);
  const [servicos, setServicos] = useState([]);
  const [servicoSelecionado, setServicoSelecionado] = useState(null);
  const [novoEstado, setNovoEstado] = useState('');
  const [notaFiscalId, setNotaFiscalId] = useState(null);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });
  const [clienteId, setClienteId] = useState(null);

  useEffect(() => {
    if (usuario && !isAdmin()) {
      carregarClienteUsuario();
    }
  }, [usuario]);

  useEffect(() => {
    if (isAdmin()) {
      carregarServicos();
      const interval = setInterval(carregarServicos, 5000);
      return () => clearInterval(interval);
    } else if (clienteId) {
      carregarServicos();
      const interval = setInterval(carregarServicos, 5000);
      return () => clearInterval(interval);
    }
  }, [clienteId]);

  useEffect(() => {
    const handleServicoAtualizado = (event) => {
      const { id, novoEstado } = event.detail;
      carregarServicos();
      
      if (servicoSelecionado && servicoSelecionado.id === id) {
        selecionarServico(id);
      }
    };

    window.addEventListener('servicoAtualizado', handleServicoAtualizado);
    return () => {
      window.removeEventListener('servicoAtualizado', handleServicoAtualizado);
    };
  }, [servicoSelecionado]);

  const carregarClienteUsuario = async () => {
    if (!usuario) return;
    try {
      const response = await clientesAPI.buscarPorEmail(usuario.email);
      if (response.data && response.data.id) {
        setClienteId(response.data.id);
      }
    } catch (error) {
    }
  };

  const carregarServicos = async () => {
    try {
      const response = await servicosAPI.listar();
      let servicosFiltrados = response.data;
      
      if (!isAdmin() && clienteId) {
        servicosFiltrados = response.data.filter(s => s.cliente_id === clienteId);
      }
      
      setServicos(servicosFiltrados);
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao carregar serviços' });
    }
  };

  const selecionarServico = async (id) => {
    try {
      const response = await servicosAPI.buscar(id);
      setServicoSelecionado(response.data);
      
      if (response.data.estado === 'NOTA_EMITIDA') {
        setNovoEstado('');
        try {
          const notaResponse = await notasAPI.buscarPorServico(id);
          if (notaResponse.data) {
            setNotaFiscalId(notaResponse.data.id);
          }
        } catch (error) {
          setNotaFiscalId(null);
        }
      } else {
        setNovoEstado(response.data.estado);
        setNotaFiscalId(null);
      }
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao carregar serviço' });
    }
  };

  const atualizarEstado = async () => {
    if (!servicoSelecionado || !novoEstado) return;

    if (!isAdmin()) {
      setMensagem({ tipo: 'erro', texto: 'Apenas administradores podem alterar o estado' });
      return;
    }

    if (servicoSelecionado.estado === 'NOTA_EMITIDA') {
      setMensagem({ tipo: 'erro', texto: 'Não é possível alterar o estado de um serviço com nota fiscal emitida' });
      return;
    }

    try {
      await servicosAPI.atualizarEstado(servicoSelecionado.id, novoEstado);
      setMensagem({ tipo: 'sucesso', texto: 'Estado atualizado com sucesso!' });
      carregarServicos();
      selecionarServico(servicoSelecionado.id);
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: error.response?.data?.error || 'Erro ao atualizar estado' });
    }
  };

  const verNotaFiscal = () => {
    if (notaFiscalId) {
      navigate(`/nota/${notaFiscalId}`);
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

      await servicosAPI.atualizarEstado(servicoSelecionado.id, 'NOTA_EMITIDA');
      navigate(`/nota/${response.data.id}`);
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: error.response?.data?.error || 'Erro ao gerar nota fiscal' });
    }
  };

  const formatarCPF = (cpf) => {
    if (!cpf) return 'N/A';
    if (cpf.includes('.')) return cpf;
    const apenasNumeros = cpf.replace(/\D/g, '');
    if (apenasNumeros.length === 11) {
      return `${apenasNumeros.slice(0, 3)}.${apenasNumeros.slice(3, 6)}.${apenasNumeros.slice(6, 9)}-${apenasNumeros.slice(9, 11)}`;
    }
    return cpf;
  };

  const formatarTelefone = (telefone) => {
    if (!telefone) return 'N/A';
    if (telefone.includes('(')) return telefone;
    const apenasNumeros = telefone.replace(/\D/g, '');
    if (apenasNumeros.length === 10) {
      return `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2, 6)}-${apenasNumeros.slice(6, 10)}`;
    } else if (apenasNumeros.length === 11) {
      return `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2, 7)}-${apenasNumeros.slice(7, 11)}`;
    }
    return telefone;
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
    <div className="estado-container">
      <h2>Estado do Serviço</h2>

      {mensagem.texto && (
        <div className={`mensagem ${mensagem.tipo}`}>
          {mensagem.texto}
        </div>
      )}

      <div className="estado-content">
        <div className="servicos-list">
          <h3>Serviços</h3>
          {servicos.length === 0 ? (
            <p>Nenhum serviço encontrado</p>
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
                      <p><strong>Peso:</strong> {servico.peso} kg</p>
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
            <h3>Detalhes do Serviço #{servicoSelecionado.id}</h3>
            
            <div className="detalhes-info">
              <div className="info-item">
                <label>Cliente:</label>
                <span>{servicoSelecionado.cliente_nome || 'N/A'}</span>
              </div>
              <div className="info-item">
                <label>CPF:</label>
                <span>{formatarCPF(servicoSelecionado.cliente_cpf)}</span>
              </div>
              <div className="info-item">
                <label>Telefone:</label>
                <span>{formatarTelefone(servicoSelecionado.cliente_telefone)}</span>
              </div>
              <div className="info-item">
                <label>Tipo de Roupa:</label>
                <span>{servicoSelecionado.tipo_roupa}</span>
              </div>
              <div className="info-item">
                <label>Tipo de Serviço:</label>
                <span>{servicoSelecionado.tipo_servico}</span>
              </div>
              <div className="info-item">
                <label>Peso:</label>
                <span>{servicoSelecionado.peso} kg</span>
              </div>
              <div className="info-item">
                <label>Valor:</label>
                <span>R$ {servicoSelecionado.valor?.toFixed(2) || '0.00'}</span>
              </div>
              <div className="info-item">
                <label>Data de Solicitação:</label>
                <span>{new Date(servicoSelecionado.data_solicitacao).toLocaleString('pt-BR')}</span>
              </div>
              <div className="info-item">
                <label>Tempo Estimado de Conclusão:</label>
                <span>2 minutos e 20 segundos</span>
              </div>
              {servicoSelecionado.data_solicitacao && (
                <div className="info-item">
                  <label>Previsão de Conclusão:</label>
                  <span>
                    {new Date(new Date(servicoSelecionado.data_solicitacao).getTime() + 140 * 1000).toLocaleString('pt-BR')}
                  </span>
                </div>
              )}
              {servicoSelecionado.data_conclusao && (
                <div className="info-item">
                  <label>Data de Conclusão:</label>
                  <span>{new Date(servicoSelecionado.data_conclusao).toLocaleString('pt-BR')}</span>
                </div>
              )}
              {servicoSelecionado.observacoes && (
                <div className="info-item">
                  <label>Observações:</label>
                  <span>{servicoSelecionado.observacoes}</span>
                </div>
              )}
            </div>

            {servicoSelecionado.estado === 'NOTA_EMITIDA' ? (
              <div className="ver-nota-fiscal">
                <h4>Nota Fiscal Emitida</h4>
                <p>Este serviço possui nota fiscal emitida. Não é possível alterar o estado.</p>
                {notaFiscalId && (
                  <button
                    onClick={verNotaFiscal}
                    className="btn-ver-nota"
                  >
                    Ver Nota Fiscal
                  </button>
                )}
              </div>
            ) : servicoSelecionado.estado === 'CONCLUIDO' ? (
              <div className="gerar-nota-fiscal">
                <h4>Serviço Concluído</h4>
                <p>O serviço foi concluído. Clique no botão abaixo para gerar a nota fiscal.</p>
                <button
                  onClick={gerarNotaFiscal}
                  className="btn-gerar-nota"
                >
                  Gerar Nota Fiscal
                </button>
              </div>
            ) : isAdmin() ? (
              <div className="atualizar-estado">
                <h4>Atualizar Estado</h4>
                <div className="estado-select">
                  <select
                    value={novoEstado}
                    onChange={(e) => setNovoEstado(e.target.value)}
                  >
                    <option value="SOLICITADO">Solicitado</option>
                    <option value="EM_ANDAMENTO">Em Andamento</option>
                    <option value="CONCLUIDO">Concluído</option>
                  </select>
                  <button
                    onClick={atualizarEstado}
                    disabled={novoEstado === servicoSelecionado.estado}
                    className="btn-atualizar"
                  >
                    Atualizar Estado
                  </button>
                </div>
                {servicoSelecionado.estado === 'CONCLUIDO' && (
                  <div className="gerar-nota-admin" style={{ marginTop: '1rem' }}>
                    <button
                      onClick={gerarNotaFiscal}
                      className="btn-gerar-nota"
                    >
                      Gerar Nota Fiscal
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <div className="visualizar-estado">
                <h4>Estado Atual</h4>
                <div className="estado-atual">
                  <span className={`estado-badge ${getEstadoClass(servicoSelecionado.estado)}`}>
                    {getEstadoLabel(servicoSelecionado.estado)}
                  </span>
                  <p className="info-estado">Você pode apenas visualizar o estado. Apenas administradores podem alterar.</p>
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default EstadoServico;

