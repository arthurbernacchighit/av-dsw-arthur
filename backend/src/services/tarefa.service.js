import { tarefaRepository } from '../repositories/tarefa.repository.js';
import { AppError } from '../utils/AppError.js';

// ===== Regras de negócio =====
// 1) Cada usuário pode ter no máximo LIMITE_EM_ANDAMENTO tarefas "EM_ANDAMENTO" ao mesmo tempo
//    (incentiva foco: termine algo antes de começar outra coisa).
// 2) Uma tarefa só pode ser CONCLUÍDA quando todos os itens do seu checklist estiverem concluídos.
// 3) Uma tarefa CONCLUÍDA é somente leitura (dados e checklist); é preciso reabri-la antes.
// 4) O prazo de uma tarefa nova (ou um prazo alterado) não pode estar no passado.
export const LIMITE_EM_ANDAMENTO = 3;

function hojeISO() {
  // Data de hoje no fuso de Brasília, no formato AAAA-MM-DD
  return new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
}

function somarDias(dataISO, dias) {
  const d = new Date(`${dataISO}T00:00:00Z`);
  d.setUTCDate(d.getUTCDate() + dias);
  return d.toISOString().slice(0, 10);
}

function validarPrazoNaoPassado(prazo) {
  if (prazo.toISOString().slice(0, 10) < hojeISO()) {
    throw new AppError('O prazo não pode ser uma data no passado.', 422, {
      prazo: 'Escolha a data de hoje ou uma data futura.',
    });
  }
}

async function validarLimiteEmAndamento(usuarioId, ignorarId) {
  const emAndamento = await tarefaRepository.contarPorSituacao(usuarioId, 'EM_ANDAMENTO', ignorarId);
  if (emAndamento >= LIMITE_EM_ANDAMENTO) {
    throw new AppError(
      `Limite atingido: já existem ${LIMITE_EM_ANDAMENTO} tarefas em andamento. Conclua ou pause uma delas antes de iniciar outra.`,
      422,
      { situacao: `Máximo de ${LIMITE_EM_ANDAMENTO} tarefas em andamento.` },
    );
  }
}

async function validarChecklistCompleto(tarefaId) {
  const pendentes = await tarefaRepository.contarItensPendentes(tarefaId);
  if (pendentes > 0) {
    throw new AppError(
      `Não é possível concluir: ${pendentes === 1 ? 'há 1 item pendente' : `há ${pendentes} itens pendentes`} no checklist desta tarefa.`,
      422,
      { situacao: 'Conclua todos os itens do checklist primeiro.' },
    );
  }
}

function bloquearSeConcluida(tarefa) {
  if (tarefa.situacao === 'CONCLUIDA') {
    throw new AppError('Tarefas concluídas não podem ser alteradas. Reabra a tarefa antes.', 422);
  }
}

// ===== Autorização =====
// ADMIN pode consultar/alterar/excluir qualquer tarefa; USER apenas as próprias.
function podeAcessar(tarefa, usuario) {
  return usuario.role === 'ADMIN' || tarefa.usuarioId === usuario.id;
}

async function obterTarefaAutorizada(id, usuario) {
  const tarefa = await tarefaRepository.buscarPorId(id);
  if (!tarefa) throw new AppError('Tarefa não encontrada.', 404);
  if (!podeAcessar(tarefa, usuario)) {
    throw new AppError('Você não tem permissão para acessar esta tarefa.', 403);
  }
  return tarefa;
}

async function obterItemAutorizado(tarefaId, itemId, usuario) {
  const tarefa = await obterTarefaAutorizada(tarefaId, usuario);
  const item = await tarefaRepository.buscarItem(itemId);
  if (!item || item.tarefaId !== tarefa.id) throw new AppError('Item do checklist não encontrado.', 404);
  return { tarefa, item };
}

export const tarefaService = {
  listar(usuario, filtros) {
    // USER enxerga apenas as próprias tarefas; ADMIN enxerga todas.
    const where = { ...filtros };
    if (usuario.role !== 'ADMIN') where.usuarioId = usuario.id;
    return tarefaRepository.listar(where);
  },

  // Estatísticas para o painel (do próprio usuário; do sistema todo se ADMIN)
  async resumo(usuario) {
    const escopo = usuario.role === 'ADMIN' ? undefined : usuario.id;
    const tarefas = await tarefaRepository.listarParaResumo(escopo);
    const hoje = hojeISO();
    const daquiA7 = somarDias(hoje, 7);

    const porSituacao = { PENDENTE: 0, EM_ANDAMENTO: 0, CONCLUIDA: 0 };
    const disciplinas = new Map();
    let atrasadas = 0;
    let proximos7Dias = 0;
    let minhasEmAndamento = 0;

    for (const t of tarefas) {
      porSituacao[t.situacao] += 1;
      const prazo = t.prazo.toISOString().slice(0, 10);
      if (t.situacao !== 'CONCLUIDA') {
        if (prazo < hoje) atrasadas += 1;
        else if (prazo <= daquiA7) proximos7Dias += 1;
      }
      if (t.usuarioId === usuario.id && t.situacao === 'EM_ANDAMENTO') minhasEmAndamento += 1;

      const d = disciplinas.get(t.disciplina) || { disciplina: t.disciplina, total: 0, concluidas: 0 };
      d.total += 1;
      if (t.situacao === 'CONCLUIDA') d.concluidas += 1;
      disciplinas.set(t.disciplina, d);
    }

    return {
      total: tarefas.length,
      porSituacao,
      atrasadas,
      proximos7Dias,
      percentualConcluido: tarefas.length ? Math.round((porSituacao.CONCLUIDA / tarefas.length) * 100) : 0,
      emAndamento: { atual: minhasEmAndamento, limite: LIMITE_EM_ANDAMENTO },
      porDisciplina: [...disciplinas.values()].sort((a, b) => b.total - a.total),
    };
  },

  buscar(id, usuario) {
    return obterTarefaAutorizada(id, usuario);
  },

  async criar(dados, usuario) {
    const { itens = [], ...campos } = dados;
    validarPrazoNaoPassado(campos.prazo);
    if (campos.situacao === 'EM_ANDAMENTO') await validarLimiteEmAndamento(usuario.id);
    if (campos.situacao === 'CONCLUIDA' && itens.length) {
      throw new AppError('Não é possível criar uma tarefa concluída com itens pendentes no checklist.', 422);
    }
    return tarefaRepository.criar({
      ...campos,
      usuarioId: usuario.id,
      itens: { create: itens.map((texto) => ({ texto })) },
    });
  },

  async atualizar(id, dados, usuario) {
    const atual = await obterTarefaAutorizada(id, usuario);

    const alterandoOutrosCampos = Object.keys(dados).some((campo) => campo !== 'situacao');
    const continuaConcluida = !dados.situacao || dados.situacao === 'CONCLUIDA';
    if (atual.situacao === 'CONCLUIDA' && alterandoOutrosCampos && continuaConcluida) {
      throw new AppError(
        'Tarefas concluídas não podem ser editadas. Reabra a tarefa (altere a situação) antes de editar.',
        422,
      );
    }

    const prazoMudou = dados.prazo && dados.prazo.getTime() !== atual.prazo.getTime();
    if (prazoMudou) validarPrazoNaoPassado(dados.prazo);

    if (dados.situacao === 'EM_ANDAMENTO' && atual.situacao !== 'EM_ANDAMENTO') {
      // O limite vale para o dono da tarefa (mesmo quando quem edita é o admin)
      await validarLimiteEmAndamento(atual.usuarioId, atual.id);
    }

    if (dados.situacao === 'CONCLUIDA' && atual.situacao !== 'CONCLUIDA') {
      await validarChecklistCompleto(atual.id);
    }

    return tarefaRepository.atualizar(id, dados);
  },

  async excluir(id, usuario) {
    await obterTarefaAutorizada(id, usuario);
    await tarefaRepository.excluir(id);
  },

  // ===== Checklist =====
  async adicionarItem(tarefaId, dados, usuario) {
    const tarefa = await obterTarefaAutorizada(tarefaId, usuario);
    bloquearSeConcluida(tarefa);
    if (tarefa.itens.length >= 30) throw new AppError('Limite de 30 itens por tarefa.', 422);
    return tarefaRepository.criarItem(tarefa.id, dados.texto);
  },

  async atualizarItem(tarefaId, itemId, dados, usuario) {
    const { tarefa } = await obterItemAutorizado(tarefaId, itemId, usuario);
    bloquearSeConcluida(tarefa);
    return tarefaRepository.atualizarItem(itemId, dados);
  },

  async excluirItem(tarefaId, itemId, usuario) {
    const { tarefa } = await obterItemAutorizado(tarefaId, itemId, usuario);
    bloquearSeConcluida(tarefa);
    await tarefaRepository.excluirItem(itemId);
  },
};
