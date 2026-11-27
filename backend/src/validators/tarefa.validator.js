import { AppError } from '../utils/AppError.js';

export const PRIORIDADES = ['BAIXA', 'MEDIA', 'ALTA'];
export const SITUACOES = ['PENDENTE', 'EM_ANDAMENTO', 'CONCLUIDA'];
export const ORDENACOES = ['prazo', 'prioridade', 'recentes'];

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

// Valida o corpo de criação (parcial = false) ou de atualização (parcial = true).
// Na atualização, apenas os campos enviados são validados e retornados.
export function validarTarefa(body = {}, { parcial = false } = {}) {
  const erros = {};
  const dados = {};
  const enviado = (campo) => body[campo] !== undefined;

  if (!parcial || enviado('titulo')) {
    const titulo = texto(body.titulo);
    if (titulo.length < 3 || titulo.length > 120) {
      erros.titulo = 'O título é obrigatório e deve ter entre 3 e 120 caracteres.';
    } else dados.titulo = titulo;
  }

  if (!parcial || enviado('disciplina')) {
    const disciplina = texto(body.disciplina);
    if (disciplina.length < 2 || disciplina.length > 60) {
      erros.disciplina = 'A disciplina é obrigatória e deve ter entre 2 e 60 caracteres.';
    } else dados.disciplina = disciplina;
  }

  if (enviado('descricao')) {
    if (body.descricao !== null && typeof body.descricao !== 'string') {
      erros.descricao = 'A descrição deve ser um texto.';
    } else {
      const descricao = texto(body.descricao);
      if (descricao.length > 1000) erros.descricao = 'A descrição deve ter no máximo 1000 caracteres.';
      else dados.descricao = descricao || null;
    }
  }

  if (!parcial || enviado('prazo')) {
    const prazo = new Date(body.prazo);
    if (!body.prazo || Number.isNaN(prazo.getTime())) {
      erros.prazo = 'Informe um prazo válido (formato de data ISO, ex.: 2026-12-01).';
    } else dados.prazo = prazo;
  }

  if (enviado('prioridade') || !parcial) {
    const prioridade = body.prioridade ?? 'MEDIA';
    if (!PRIORIDADES.includes(prioridade)) {
      erros.prioridade = `Prioridade inválida. Use: ${PRIORIDADES.join(', ')}.`;
    } else dados.prioridade = prioridade;
  }

  if (enviado('situacao') || !parcial) {
    const situacao = body.situacao ?? 'PENDENTE';
    if (!SITUACOES.includes(situacao)) {
      erros.situacao = `Situação inválida. Use: ${SITUACOES.join(', ')}.`;
    } else dados.situacao = situacao;
  }

  // Na criação, é possível já enviar os itens do checklist: ["Ler cap. 1", "Resumo"]
  if (!parcial && enviado('itens')) {
    if (!Array.isArray(body.itens) || body.itens.length > 30) {
      erros.itens = 'Itens deve ser uma lista com no máximo 30 textos.';
    } else {
      const itens = body.itens.map(texto).filter(Boolean);
      if (itens.some((i) => i.length > 200)) erros.itens = 'Cada item deve ter no máximo 200 caracteres.';
      else dados.itens = itens;
    }
  }

  if (Object.keys(erros).length) throw new AppError('Dados inválidos.', 400, erros);
  if (parcial && Object.keys(dados).length === 0) {
    throw new AppError('Nenhum campo válido enviado para atualização.', 400);
  }
  return dados;
}

export function validarItem(body = {}, { parcial = false } = {}) {
  const erros = {};
  const dados = {};

  if (!parcial || body.texto !== undefined) {
    const t = texto(body.texto);
    if (t.length < 1 || t.length > 200) erros.texto = 'O item deve ter entre 1 e 200 caracteres.';
    else dados.texto = t;
  }
  if (body.concluido !== undefined) {
    if (typeof body.concluido !== 'boolean') erros.concluido = 'Use true ou false.';
    else dados.concluido = body.concluido;
  }

  if (Object.keys(erros).length) throw new AppError('Dados inválidos.', 400, erros);
  if (parcial && !Object.keys(dados).length) throw new AppError('Nenhum campo para atualizar.', 400);
  return dados;
}

export function validarId(valor) {
  const id = Number(valor);
  if (!Number.isInteger(id) || id <= 0) throw new AppError('ID inválido.', 400);
  return id;
}

export function validarFiltros(query = {}) {
  const filtros = {};
  if (query.situacao) {
    if (!SITUACOES.includes(query.situacao)) throw new AppError('Filtro de situação inválido.', 400);
    filtros.situacao = query.situacao;
  }
  if (query.prioridade) {
    if (!PRIORIDADES.includes(query.prioridade)) throw new AppError('Filtro de prioridade inválido.', 400);
    filtros.prioridade = query.prioridade;
  }
  if (query.ordenar) {
    if (!ORDENACOES.includes(query.ordenar)) {
      throw new AppError(`Ordenação inválida. Use: ${ORDENACOES.join(', ')}.`, 400);
    }
    filtros.ordenar = query.ordenar;
  }
  if (typeof query.busca === 'string' && query.busca.trim()) filtros.busca = query.busca.trim();
  return filtros;
}
