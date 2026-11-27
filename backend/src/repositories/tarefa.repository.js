import { prisma } from '../lib/prisma.js';

// Camada de acesso aos dados (Model) das tarefas e dos itens de checklist.
const incluir = {
  usuario: { select: { id: true, nome: true, email: true } },
  itens: { orderBy: { id: 'asc' } },
};

const ORDENACOES = {
  prazo: [{ prazo: 'asc' }, { id: 'asc' }],
  prioridade: [{ prioridade: 'desc' }, { prazo: 'asc' }], // enum: ALTA > MEDIA > BAIXA
  recentes: [{ criadoEm: 'desc' }],
};

function montarWhere(filtros = {}) {
  const where = {};
  if (filtros.usuarioId) where.usuarioId = filtros.usuarioId;
  if (filtros.situacao) where.situacao = filtros.situacao;
  if (filtros.prioridade) where.prioridade = filtros.prioridade;
  if (filtros.busca) {
    where.OR = [
      { titulo: { contains: filtros.busca, mode: 'insensitive' } },
      { disciplina: { contains: filtros.busca, mode: 'insensitive' } },
    ];
  }
  return where;
}

export const tarefaRepository = {
  listar(filtros = {}) {
    return prisma.tarefa.findMany({
      where: montarWhere(filtros),
      include: incluir,
      orderBy: ORDENACOES[filtros.ordenar] || ORDENACOES.prazo,
    });
  },

  // Versão enxuta para cálculo das estatísticas
  listarParaResumo(usuarioId) {
    return prisma.tarefa.findMany({
      where: usuarioId ? { usuarioId } : {},
      select: { situacao: true, prazo: true, disciplina: true, usuarioId: true },
    });
  },

  buscarPorId(id) {
    return prisma.tarefa.findUnique({ where: { id }, include: incluir });
  },

  contarPorSituacao(usuarioId, situacao, ignorarId) {
    return prisma.tarefa.count({
      where: { usuarioId, situacao, ...(ignorarId ? { id: { not: ignorarId } } : {}) },
    });
  },

  criar(dados) {
    return prisma.tarefa.create({ data: dados, include: incluir });
  },

  atualizar(id, dados) {
    return prisma.tarefa.update({ where: { id }, data: dados, include: incluir });
  },

  excluir(id) {
    return prisma.tarefa.delete({ where: { id } });
  },

  // ===== Itens de checklist =====
  contarItensPendentes(tarefaId) {
    return prisma.itemChecklist.count({ where: { tarefaId, concluido: false } });
  },

  buscarItem(id) {
    return prisma.itemChecklist.findUnique({ where: { id } });
  },

  criarItem(tarefaId, texto) {
    return prisma.itemChecklist.create({ data: { tarefaId, texto } });
  },

  atualizarItem(id, dados) {
    return prisma.itemChecklist.update({ where: { id }, data: dados });
  },

  excluirItem(id) {
    return prisma.itemChecklist.delete({ where: { id } });
  },
};
