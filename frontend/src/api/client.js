// Cliente HTTP central: todas as chamadas à API passam por aqui.
// - Adiciona o token JWT no cabeçalho Authorization
// - Converte respostas de erro em ApiError (com status, mensagem e detalhes por campo)
// - Avisa a aplicação quando a sessão expira (401) para forçar novo login

const API_URL = (import.meta.env.VITE_API_URL || 'http://localhost:3000').replace(/\/$/, '');
const TOKEN_KEY = 'tarefas_token';

export class ApiError extends Error {
  constructor(message, status, detalhes) {
    super(message);
    this.status = status;
    this.detalhes = detalhes || {};
  }
}

export const tokenStorage = {
  get: () => localStorage.getItem(TOKEN_KEY),
  set: (token) => localStorage.setItem(TOKEN_KEY, token),
  clear: () => localStorage.removeItem(TOKEN_KEY),
};

// Callback registrado pelo AuthContext para tratar sessão inválida/expirada
let onSessaoInvalida = () => {};
export function registrarSessaoInvalida(callback) {
  onSessaoInvalida = callback;
}

export async function api(caminho, { method = 'GET', body, auth = true } = {}) {
  const headers = { 'Content-Type': 'application/json' };
  const token = tokenStorage.get();
  if (auth && token) headers.Authorization = `Bearer ${token}`;

  let resposta;
  try {
    resposta = await fetch(`${API_URL}/api${caminho}`, {
      method,
      headers,
      body: body ? JSON.stringify(body) : undefined,
    });
  } catch {
    throw new ApiError(
      'Não foi possível conectar ao servidor. Verifique sua conexão e tente novamente.',
      0,
    );
  }

  if (resposta.status === 204) return null;

  const dados = await resposta.json().catch(() => null);

  if (!resposta.ok) {
    const mensagem = dados?.erro || 'Ocorreu um erro inesperado.';
    // 401 em rota autenticada = token ausente, inválido ou expirado
    if (resposta.status === 401 && auth) onSessaoInvalida(mensagem);
    const { codigo, ...detalhesCampos } = dados?.detalhes || {};
    throw new ApiError(mensagem, resposta.status, detalhesCampos);
  }

  return dados;
}
