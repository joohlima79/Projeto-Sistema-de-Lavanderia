import axios from 'axios';

const api = axios.create({
  baseURL: 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

export const clientesAPI = {
  listar: () => api.get('/clientes'),
  buscar: (id) => api.get(`/clientes/${id}`),
  buscarPorEmail: (email) => api.get(`/clientes/email/${email}`),
  criar: (data) => api.post('/clientes', data),
  atualizar: (id, data) => api.put(`/clientes/${id}`, data),
  deletar: (id) => api.delete(`/clientes/${id}`),
};

export const servicosAPI = {
  listar: () => api.get('/servicos'),
  buscar: (id) => api.get(`/servicos/${id}`),
  criar: (data) => api.post('/servicos', data),
  atualizar: (id, data) => api.put(`/servicos/${id}`, data),
  atualizarEstado: (id, estado) => api.put(`/servicos/${id}/estado`, { estado }),
  deletar: (id) => api.delete(`/servicos/${id}`),
};

export const notasAPI = {
  listar: () => api.get('/notas'),
  buscar: (id) => api.get(`/notas/${id}`),
  buscarPorServico: (servicoId) => api.get(`/notas/servico/${servicoId}`),
  gerar: (data) => api.post('/notas', data),
};

export const authAPI = {
  login: (data) => api.post('/auth/login', data),
  cadastro: (data) => api.post('/auth/cadastro', data),
  verificar: (id) => api.get(`/auth/verificar/${id}`),
};

export default api;

