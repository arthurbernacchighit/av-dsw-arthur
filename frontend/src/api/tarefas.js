import { api } from './client.js';

// Funções de acesso aos endpoints da API (uma por operação)
export const authApi = {
  login: (email, senha) => api('/auth/login', { method: 'POST', body: { email, senha }, auth: false }),
  cadastro: (nome, email, senha) =>
    api('/auth/cadastro', { method: 'POST', body: { nome, email, senha }, auth: false }),
  me: () => api('/auth/me'),
  atualizarPerfil: (dados) => api('/auth/me', { method: 'PUT', body: dados }),
};

export const tarefasApi = {
  listar: (filtros = {}) => {
    const params = new URLSearchParams(Object.entries(filtros).filter(([, valor]) => valor)).toString();
    return api(`/tarefas${params ? `?${params}` : ''}`);
  },
  resumo: () => api('/tarefas/resumo'),
  criar: (dados) => api('/tarefas', { method: 'POST', body: dados }),
  atualizar: (id, dados) => api(`/tarefas/${id}`, { method: 'PUT', body: dados }),
  excluir: (id) => api(`/tarefas/${id}`, { method: 'DELETE' }),

  // Checklist
  adicionarItem: (id, texto) => api(`/tarefas/${id}/itens`, { method: 'POST', body: { texto } }),
  atualizarItem: (id, itemId, dados) => api(`/tarefas/${id}/itens/${itemId}`, { method: 'PATCH', body: dados }),
  excluirItem: (id, itemId) => api(`/tarefas/${id}/itens/${itemId}`, { method: 'DELETE' }),
};

export const usuariosApi = {
  listar: () => api('/usuarios'),
  alterarRole: (id, role) => api(`/usuarios/${id}/role`, { method: 'PATCH', body: { role } }),
  excluir: (id) => api(`/usuarios/${id}`, { method: 'DELETE' }),
};
