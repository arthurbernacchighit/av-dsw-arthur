import { useState } from 'react';
import { tarefasApi } from '../api/tarefas.js';
import { useToast } from '../context/ToastContext.jsx';
import { formatarData, prazoRelativo } from '../utils/datas.js';
import { PrioridadeBadge, SituacaoBadge } from './Badges.jsx';

// Detalhes da tarefa + gerenciamento do checklist (itens/pendências).
// Regra do backend: a tarefa só pode ser concluída com todos os itens marcados.
export default function TarefaDetalhe({ tarefa, mostrarDono, onAtualizado, onEditar }) {
  const toast = useToast();
  const [novoItem, setNovoItem] = useState('');
  const [ocupado, setOcupado] = useState(false);
  const concluida = tarefa.situacao === 'CONCLUIDA';
  const feitos = tarefa.itens.filter((i) => i.concluido).length;
  const prazo = prazoRelativo(tarefa);

  const executar = async (acao, msgSucesso) => {
    setOcupado(true);
    try {
      await acao();
      if (msgSucesso) toast.sucesso(msgSucesso);
      await onAtualizado();
    } catch (erro) {
      toast.erro(erro.message);
    } finally {
      setOcupado(false);
    }
  };

  const adicionar = (e) => {
    e.preventDefault();
    if (!novoItem.trim()) return;
    executar(async () => {
      await tarefasApi.adicionarItem(tarefa.id, novoItem);
      setNovoItem('');
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap gap-2">
        <SituacaoBadge valor={tarefa.situacao} />
        <PrioridadeBadge valor={tarefa.prioridade} />
      </div>

      <dl className="grid grid-cols-2 gap-3 text-sm">
        <div>
          <dt className="text-xs text-slate-500 uppercase">Disciplina</dt>
          <dd className="font-medium text-slate-900">{tarefa.disciplina}</dd>
        </div>
        <div>
          <dt className="text-xs text-slate-500 uppercase">Prazo</dt>
          <dd className="font-medium text-slate-900">
            {formatarData(tarefa.prazo)} <span className={`block text-xs ${prazo.cor}`}>{prazo.texto !== formatarData(tarefa.prazo) && prazo.texto}</span>
          </dd>
        </div>
        {mostrarDono && (
          <div className="col-span-2">
            <dt className="text-xs text-slate-500 uppercase">Responsável</dt>
            <dd className="font-medium text-slate-900">{tarefa.usuario.nome} ({tarefa.usuario.email})</dd>
          </div>
        )}
      </dl>

      {tarefa.descricao && <p className="rounded-lg bg-slate-50 p-3 text-sm whitespace-pre-line text-slate-700">{tarefa.descricao}</p>}

      <section>
        <div className="flex items-center justify-between">
          <h3 className="font-semibold text-slate-900">Checklist</h3>
          <span className="text-sm text-slate-500">{feitos}/{tarefa.itens.length} concluídos</span>
        </div>

        {tarefa.itens.length > 0 && (
          <div className="mt-2 h-2 overflow-hidden rounded-full bg-slate-100">
            <div className="h-full rounded-full bg-emerald-500 transition-all" style={{ width: `${(feitos / tarefa.itens.length) * 100}%` }} />
          </div>
        )}

        <ul className="mt-3 divide-y divide-slate-100 rounded-lg border border-slate-200">
          {tarefa.itens.length === 0 && <li className="p-3 text-sm text-slate-500">Nenhum item. Divida a tarefa em passos menores!</li>}
          {tarefa.itens.map((item) => (
            <li key={item.id} className="flex items-center gap-3 p-3">
              <input
                type="checkbox"
                checked={item.concluido}
                disabled={concluida || ocupado}
                onChange={() => executar(() => tarefasApi.atualizarItem(tarefa.id, item.id, { concluido: !item.concluido }))}
                className="size-4 cursor-pointer accent-emerald-600 disabled:cursor-not-allowed"
                aria-label={`Marcar "${item.texto}"`}
              />
              <span className={`flex-1 text-sm ${item.concluido ? 'text-slate-400 line-through' : 'text-slate-800'}`}>{item.texto}</span>
              {!concluida && (
                <button onClick={() => executar(() => tarefasApi.excluirItem(tarefa.id, item.id))} disabled={ocupado} className="text-xs text-slate-400 hover:text-red-600" aria-label="Remover item">✕</button>
              )}
            </li>
          ))}
        </ul>

        {concluida ? (
          <p className="mt-2 text-xs text-slate-500">Tarefa concluída: reabra-a para alterar o checklist.</p>
        ) : (
          <form onSubmit={adicionar} className="mt-3 flex gap-2">
            <input
              value={novoItem}
              onChange={(e) => setNovoItem(e.target.value)}
              maxLength={200}
              placeholder="Novo item do checklist..."
              className="flex-1 rounded-md border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200"
            />
            <button disabled={ocupado || !novoItem.trim()} className="rounded-md bg-indigo-600 px-3 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">Adicionar</button>
          </form>
        )}
      </section>

      <div className="flex justify-end border-t border-slate-100 pt-4">
        <button onClick={() => onEditar(tarefa)} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">✎ Editar tarefa</button>
      </div>
    </div>
  );
}
