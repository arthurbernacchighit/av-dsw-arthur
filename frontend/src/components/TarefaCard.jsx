import { prazoRelativo } from '../utils/datas.js';
import { PrioridadeBadge, SituacaoBadge } from './Badges.jsx';

const bordaPrioridade = { ALTA: 'border-l-red-500', MEDIA: 'border-l-violet-400', BAIXA: 'border-l-slate-300' };

// Cartão de uma tarefa. Estrutura adaptada dos "Cards" do HyperUI (MIT).
export default function TarefaCard({ tarefa, mostrarDono, compacto, onAbrir, onEditar, onExcluir, onMudarSituacao }) {
  const concluida = tarefa.situacao === 'CONCLUIDA';
  const prazo = prazoRelativo(tarefa);
  const total = tarefa.itens.length;
  const feitos = tarefa.itens.filter((i) => i.concluido).length;

  return (
    <article className={`group flex flex-col rounded-xl border border-l-4 border-slate-200 bg-white p-4 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${bordaPrioridade[tarefa.prioridade]} ${concluida ? 'opacity-80' : ''}`}>
      <div className="flex flex-wrap items-center gap-2">
        {!compacto && <SituacaoBadge valor={tarefa.situacao} />}
        <PrioridadeBadge valor={tarefa.prioridade} />
      </div>

      <button onClick={() => onAbrir(tarefa)} className="mt-3 text-left">
        <h3 className={`font-semibold text-slate-900 group-hover:text-indigo-700 ${concluida ? 'line-through decoration-slate-400' : ''}`}>{tarefa.titulo}</h3>
        <p className="text-sm font-medium text-indigo-600">{tarefa.disciplina}</p>
        {tarefa.descricao && !compacto && <p className="mt-2 line-clamp-2 text-sm text-slate-600">{tarefa.descricao}</p>}
      </button>

      {total > 0 && (
        <div className="mt-3">
          <div className="flex justify-between text-xs text-slate-500">
            <span>Checklist</span>
            <span className={feitos === total ? 'font-medium text-emerald-600' : ''}>{feitos}/{total}</span>
          </div>
          <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(feitos / total) * 100}%` }} />
          </div>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-2 text-xs">
        <span className={prazo.cor}>📅 {prazo.texto}</span>
        {mostrarDono && <span className="truncate text-slate-500">👤 {tarefa.usuario.nome}</span>}
      </div>

      <div className="mt-3 flex flex-wrap gap-1.5 border-t border-slate-100 pt-3">
        {tarefa.situacao === 'PENDENTE' && (
          <button onClick={() => onMudarSituacao(tarefa, 'EM_ANDAMENTO')} className="rounded-md bg-sky-50 px-2.5 py-1.5 text-xs font-medium text-sky-700 hover:bg-sky-100">▶ Iniciar</button>
        )}
        {tarefa.situacao === 'EM_ANDAMENTO' && (
          <>
            <button onClick={() => onMudarSituacao(tarefa, 'CONCLUIDA')} className="rounded-md bg-emerald-50 px-2.5 py-1.5 text-xs font-medium text-emerald-700 hover:bg-emerald-100">✓ Concluir</button>
            <button onClick={() => onMudarSituacao(tarefa, 'PENDENTE')} className="rounded-md bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100">⏸ Pausar</button>
          </>
        )}
        {concluida && (
          <button onClick={() => onMudarSituacao(tarefa, 'PENDENTE')} className="rounded-md bg-amber-50 px-2.5 py-1.5 text-xs font-medium text-amber-700 hover:bg-amber-100">↺ Reabrir</button>
        )}
        <button onClick={() => onEditar(tarefa)} className="ml-auto rounded-md px-2.5 py-1.5 text-xs font-medium text-slate-600 hover:bg-slate-100" title="Editar">✎</button>
        <button onClick={() => onExcluir(tarefa)} className="rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50" title="Excluir">🗑</button>
      </div>
    </article>
  );
}
