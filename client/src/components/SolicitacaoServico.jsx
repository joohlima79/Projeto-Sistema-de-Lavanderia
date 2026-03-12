import React, { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../contexts/AuthContext';
import { clientesAPI, servicosAPI } from '../services/api';
import './SolicitacaoServico.css';

function SolicitacaoServico() {
  const { usuario, isAdmin } = useContext(AuthContext);
  const [clientes, setClientes] = useState([]);
  const [cliente_id, setCliente_id] = useState('');
  const [itens, setItens] = useState([{
    id: Date.now(),
    tipo_roupa: '',
    tipo_servico: '',
    peso: ''
  }]);
  const [observacoes, setObservacoes] = useState('');
  const [novoCliente, setNovoCliente] = useState({
    nome: '',
    cpf: '',
    telefone: '',
    endereco: '',
    email: ''
  });
  const [mostrarNovoCliente, setMostrarNovoCliente] = useState(false);
  const [mensagem, setMensagem] = useState({ tipo: '', texto: '' });

  useEffect(() => {
    if (!usuario) return;
    
    if (isAdmin()) {
      carregarClientes();
    } else {
      carregarOuCriarClienteUsuario();
    }
  }, [usuario]);

  const carregarClientes = async () => {
    try {
      const response = await clientesAPI.listar();
      setClientes(response.data);
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao carregar clientes' });
    }
  };

  const carregarOuCriarClienteUsuario = async () => {
    if (!usuario) return;
    
    try {
      const response = await clientesAPI.buscarPorEmail(usuario.email);
      if (response.data && response.data.id) {
        setCliente_id(response.data.id);
      }
    } catch (error) {
      if (error.response && error.response.status === 404) {
        try {
          const novoCliente = await clientesAPI.criar({
            nome: usuario.nome,
            email: usuario.email
          });
          if (novoCliente.data && novoCliente.data.id) {
            setCliente_id(novoCliente.data.id);
          }
        } catch (err) {
          setMensagem({ tipo: 'erro', texto: 'Erro ao criar cliente' });
        }
      } else {
        setMensagem({ tipo: 'erro', texto: 'Erro ao carregar cliente' });
      }
    }
  };

  const calcularValorItem = (tipo_servico, peso) => {
    const precos = {
      'lavagem': 5.00,
      'secagem': 4.00,
      'lavagem+secagem': 8.00,
      'passagem': 3.00
    };
    const valorBase = precos[tipo_servico] || 5.00;
    return valorBase * parseFloat(peso || 0);
  };

  const calcularValorTotal = () => {
    return itens.reduce((total, item) => {
      return total + calcularValorItem(item.tipo_servico, item.peso);
    }, 0);
  };

  const adicionarItem = () => {
    setItens([...itens, {
      id: Date.now(),
      tipo_roupa: '',
      tipo_servico: '',
      peso: ''
    }]);
  };

  const removerItem = (index) => {
    if (itens.length > 1) {
      const novosItens = itens.filter((_, i) => i !== index);
      setItens(novosItens);
    }
  };

  const atualizarItem = (index, campo, valor) => {
    const novosItens = [...itens];
    novosItens[index][campo] = valor;
    setItens(novosItens);
  };

  const aplicarMascaraCPF = (valor) => {
    const apenasNumeros = valor.replace(/\D/g, '');
    
    if (apenasNumeros.length <= 3) {
      return apenasNumeros;
    } else if (apenasNumeros.length <= 6) {
      return `${apenasNumeros.slice(0, 3)}.${apenasNumeros.slice(3)}`;
    } else if (apenasNumeros.length <= 9) {
      return `${apenasNumeros.slice(0, 3)}.${apenasNumeros.slice(3, 6)}.${apenasNumeros.slice(6)}`;
    } else {
      return `${apenasNumeros.slice(0, 3)}.${apenasNumeros.slice(3, 6)}.${apenasNumeros.slice(6, 9)}-${apenasNumeros.slice(9, 11)}`;
    }
  };

  const aplicarMascaraTelefone = (valor) => {
    const apenasNumeros = valor.replace(/\D/g, '');
    
    if (apenasNumeros.length === 0) {
      return '';
    } else if (apenasNumeros.length <= 2) {
      return `(${apenasNumeros}`;
    } else if (apenasNumeros.length <= 6) {
      return `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2)}`;
    } else if (apenasNumeros.length <= 10) {
      return `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2, 6)}-${apenasNumeros.slice(6, 10)}`;
    } else {
      return `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2, 7)}-${apenasNumeros.slice(7, 11)}`;
    }
  };

  const handleClienteChange = (e) => {
    const { name, value } = e.target;
    let valorFormatado = value;
    
    if (name === 'cpf') {
      valorFormatado = aplicarMascaraCPF(value);
    } else if (name === 'telefone') {
      valorFormatado = aplicarMascaraTelefone(value);
    }
    
    setNovoCliente(prev => ({
      ...prev,
      [name]: valorFormatado
    }));
  };

  const criarCliente = async (e) => {
    e.preventDefault();
    try {
      await clientesAPI.criar(novoCliente);
      setMensagem({ tipo: 'sucesso', texto: 'Cliente criado com sucesso!' });
      setNovoCliente({ nome: '', cpf: '', telefone: '', endereco: '', email: '' });
      setMostrarNovoCliente(false);
      carregarClientes();
      setTimeout(() => {
        setMensagem({ tipo: '', texto: '' });
      }, 3000);
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: 'Erro ao criar cliente' });
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (isAdmin() && !cliente_id) {
      setMensagem({ tipo: 'erro', texto: 'Selecione um cliente' });
      return;
    }
    
    if (!isAdmin() && !cliente_id) {
      setMensagem({ tipo: 'erro', texto: 'Erro: Cliente não encontrado. Tente fazer logout e login novamente.' });
      return;
    }

    const itensValidos = itens.filter(item => 
      item.tipo_roupa && item.tipo_servico && item.peso && parseFloat(item.peso) > 0
    );

    if (itensValidos.length === 0) {
      setMensagem({ tipo: 'erro', texto: 'Adicione pelo menos um item válido' });
      return;
    }

    try {
      const promessas = itensValidos.map(item => 
        servicosAPI.criar({
          cliente_id,
          tipo_roupa: item.tipo_roupa,
          tipo_servico: item.tipo_servico,
          peso: item.peso,
          observacoes: observacoes || null
        })
      );

      await Promise.all(promessas);
      
      setMensagem({ tipo: 'sucesso', texto: `${itensValidos.length} serviço(s) solicitado(s) com sucesso!` });
      if (isAdmin()) {
        setCliente_id('');
      }
      setItens([{
        id: Date.now(),
        tipo_roupa: '',
        tipo_servico: '',
        peso: ''
      }]);
      setObservacoes('');
    } catch (error) {
      setMensagem({ tipo: 'erro', texto: error.response?.data?.error || 'Erro ao criar serviço(s)' });
    }
  };

  return (
    <div className="solicitacao-container">
      <h2>Solicitação de Serviço</h2>

      {mensagem.texto && (
        <div className={`mensagem ${mensagem.tipo}`}>
          {mensagem.texto}
        </div>
      )}

      {isAdmin() && (
        <div className="form-section">
          <button
            type="button"
            onClick={() => setMostrarNovoCliente(true)}
            className="btn-novo-cliente"
          >
            + Novo Cliente
          </button>
        </div>
      )}

      {mostrarNovoCliente && isAdmin() && (
        <div className="modal-overlay" onClick={() => setMostrarNovoCliente(false)}>
          <div className="modal-content" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <h3>Cadastrar Novo Cliente</h3>
              <button
                type="button"
                className="modal-close"
                onClick={() => setMostrarNovoCliente(false)}
              >
                ×
              </button>
            </div>
            <form onSubmit={criarCliente} className="form-novo-cliente">
              <div className="form-group">
                <label>Nome *</label>
                <input
                  type="text"
                  name="nome"
                  value={novoCliente.nome}
                  onChange={handleClienteChange}
                  required
                />
              </div>
              <div className="form-row">
                <div className="form-group">
                  <label>CPF</label>
                  <input
                    type="text"
                    name="cpf"
                    value={novoCliente.cpf}
                    onChange={handleClienteChange}
                    placeholder="000.000.000-00"
                    maxLength="14"
                  />
                </div>
                <div className="form-group">
                  <label>Telefone</label>
                  <input
                    type="text"
                    name="telefone"
                    value={novoCliente.telefone}
                    onChange={handleClienteChange}
                    placeholder="(00) 00000-0000"
                    maxLength="15"
                  />
                </div>
              </div>
              <div className="form-group">
                <label>Endereço</label>
                <input
                  type="text"
                  name="endereco"
                  value={novoCliente.endereco}
                  onChange={handleClienteChange}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  name="email"
                  value={novoCliente.email}
                  onChange={handleClienteChange}
                />
              </div>
              <div className="modal-actions">
                <button
                  type="button"
                  className="btn-cancelar"
                  onClick={() => setMostrarNovoCliente(false)}
                >
                  Cancelar
                </button>
                <button type="submit" className="btn-submit">Cadastrar Cliente</button>
              </div>
            </form>
          </div>
        </div>
      )}

      <form onSubmit={handleSubmit} className="form-servico">
        {isAdmin() && (
          <div className="form-group">
            <label>Cliente *</label>
            <select
              value={cliente_id}
              onChange={(e) => setCliente_id(e.target.value)}
              required
            >
              <option value="">Selecione um cliente</option>
              {clientes.map(cliente => (
                <option key={cliente.id} value={cliente.id}>
                  {cliente.nome} {cliente.cpf ? `- ${cliente.cpf}` : ''} {cliente.telefone ? `- ${cliente.telefone}` : ''}
                </option>
              ))}
            </select>
          </div>
        )}

        <div className="itens-container">
          <div className="itens-header">
            <h3>Itens do Serviço</h3>
            <button
              type="button"
              onClick={adicionarItem}
              className="btn-adicionar-item"
            >
              + Adicionar Item
            </button>
          </div>

          {itens.map((item, index) => (
            <div key={item.id} className="item-servico">
              <div className="item-header">
                <h4>Item {index + 1}</h4>
                {itens.length > 1 && (
                  <button
                    type="button"
                    onClick={() => removerItem(index)}
                    className="btn-remover-item"
                  >
                    Remover
                  </button>
                )}
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Tipo de Roupa *</label>
                  <select
                    value={item.tipo_roupa}
                    onChange={(e) => atualizarItem(index, 'tipo_roupa', e.target.value)}
                    required
                  >
                    <option value="">Selecione o tipo</option>
                    <option value="camisa">Camisa</option>
                    <option value="calca">Calça</option>
                    <option value="casaco">Casaco</option>
                    <option value="vestido">Vestido</option>
                    <option value="saia">Saia</option>
                    <option value="roupa_intima">Roupa Íntima</option>
                    <option value="toalha">Toalha</option>
                    <option value="lencois">Lençóis</option>
                    <option value="outros">Outros</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Tipo de Serviço *</label>
                  <select
                    value={item.tipo_servico}
                    onChange={(e) => atualizarItem(index, 'tipo_servico', e.target.value)}
                    required
                  >
                    <option value="">Selecione o serviço</option>
                    <option value="lavagem">Lavagem (R$ 5,00/kg)</option>
                    <option value="secagem">Secagem (R$ 4,00/kg)</option>
                    <option value="lavagem+secagem">Lavagem + Secagem (R$ 8,00/kg)</option>
                    <option value="passagem">Passagem (R$ 3,00/kg)</option>
                  </select>
                </div>

                <div className="form-group">
                  <label>Peso (kg) *</label>
                  <input
                    type="number"
                    value={item.peso}
                    onChange={(e) => atualizarItem(index, 'peso', e.target.value)}
                    step="0.1"
                    min="0.1"
                    required
                  />
                </div>
              </div>

              {item.tipo_servico && item.peso && (
                <div className="item-valor">
                  <strong>Valor deste item: R$ {calcularValorItem(item.tipo_servico, item.peso).toFixed(2)}</strong>
                </div>
              )}
            </div>
          ))}

          <div className="valor-total">
            <strong>Valor Total: R$ {calcularValorTotal().toFixed(2)}</strong>
          </div>
        </div>

        <div className="form-row">
          <div className="form-group">
            <label>Tempo Estimado de Conclusão</label>
            <input
              type="text"
              value="2 minutos e 20 segundos"
              readOnly
              className="tempo-estimado"
            />
            <small className="info-tempo">O serviço será concluído automaticamente em aproximadamente 2 minutos e 20 segundos</small>
          </div>
        </div>

        <div className="form-group">
          <label>Observações</label>
          <textarea
            value={observacoes}
            onChange={(e) => setObservacoes(e.target.value)}
            rows="4"
          />
        </div>

        <button type="submit" className="btn-submit">Solicitar Serviço(s)</button>
      </form>
    </div>
  );
}

export default SolicitacaoServico;

