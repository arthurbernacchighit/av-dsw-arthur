import { useCallback, useEffect, useState } from 'react';
import { tarefasApi } from '../api/tarefas.js';
import { PRIORIDADES, SITUACOES } from '../components/Badges.jsx';
import Modal from '../components/Modal.jsx';
import PainelResumo from '../components/PainelResumo.jsx';
import Spinner from '../components/Spinner.jsx';
import TarefaCard from '../components/TarefaCard.jsx';
import TarefaDetalhe from '../components/TarefaDetalhe.jsx';
import TarefaForm from '../components/TarefaForm.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

const COLUNAS = [
  { situacao: 'PENDENTE', titulo: 'Pendentes', cor: 'bg-amber-400' },
  { situacao: 'EM_ANDAMENTO', titulo: 'Em andamento', cor: 'bg-sky-500' },
  { situacao: 'CONCLUIDA', titulo: 'Concluídas', cor: 'bg-emerald-500' },
];

function lerVisao() {
  try {
    return localStorage.getItem('tarefas_visao') || 'quadro';
  } catch {
    return 'quadro';
  }
}

export default function Tarefas() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [tarefas, setTarefas] = useState([]);
  const [resumo, setResumo] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [erroCarga, setErroCarga] = useState('');
  const [filtros, setFiltros] = useState({ busca: '', situacao: '', prioridade: '', ordenar: 'prazo' });
  const [buscaDigitada, setBuscaDigitada] = useState('');
  const [visao, setVisao] = useState(lerVisao);

  const [form, setForm] = useState({ aberto: false, tarefa: null });
  const [detalheId, setDetalheId] = useState(null);
  const [excluindo, setExcluindo] = useState(null);
  const [confirmando, setConfirmando] = useState(false);

  // READ: busca as tarefas e o resumo na API (recarrega quando os filtros mudam)
  const carregar = useCallback(async () => {
    setErroCarga('');
    try {
      const [lista, res] = await Promise.all([tarefasApi.listar(filtros), tarefasApi.resumo()]);
      setTarefas(lista);
      setResumo(res);
    } catch (erro) {
      setErroCarga(erro.message);
    } finally {
      setCarregando(false);
    }
  }, [filtros]);

  useEffect(() => {
    carregar();
  }, [carregar]);

  // Espera o usuário parar de digitar (debounce) antes de filtrar
  useEffect(() => {
    const t = setTimeout(() => setFiltros((f) => ({ ...f, busca: buscaDigitada })), 400);
    return () => clearTimeout(t);
  }, [buscaDigitada]);

  const trocarVisao = (v) => {
    setVisao(v);
    try {
      localStorage.setItem('tarefas_visao', v);
    } catch {
      /* armazenamento indisponível: apenas não lembra a preferência */
    }
  };

  // CREATE / UPDATE
  const salvar = async (dados) => {
    if (form.tarefa) {
      await tarefasApi.atualizar(form.tarefa.id, dados);
      toast.sucesso('Tarefa atualizada com sucesso!');
    } else {
      await tarefasApi.criar(dados);
      toast.sucesso('Tarefa criada com sucesso!');
    }
    setForm({ aberto: false, tarefa: null });
    carregar();
  };

  // UPDATE rápido de situação (Iniciar / Pausar / Concluir / Reabrir)
  const mudarSituacao = async (tarefa, situacao) => {
    try {
      await tarefasApi.atualizar(tarefa.id, { situacao });
      toast.sucesso(`"${tarefa.titulo}" → ${SITUACOES[situacao].rotulo}`);
      carregar();
    } catch (erro) {
      toast.erro(erro.message);
    }
  };

  // DELETE
  const confirmarExclusao = async () => {
    setConfirmando(true);
    try {
      await tarefasApi.excluir(excluindo.id);
      toast.sucesso('Tarefa excluída.');
      setExcluindo(null);
      setDetalheId(null);
      carregar();
    } catch (erro) {
      toast.erro(erro.message);
    } finally {
      setConfirmando(false);
    }
  };

  const abrirEdicao = (tarefa) => {
    setDetalheId(null);
    setForm({ aberto: true, tarefa });
  };

  const detalhe = tarefas.find((t) => t.id === detalheId);
  const temFiltro = filtros.busca || filtros.situacao || filtros.prioridade;
  const acoesCard = {
    mostrarDono: isAdmin,
    onAbrir: (t) => setDetalheId(t.id),
    onEditar: abrirEdicao,
    onExcluir: setExcluindo,
    onMudarSituacao: mudarSituacao,
  };
  const selectCls = 'rounded-md border border-slate-300 bg-white px-3 py-2 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200';

  return (
    <div>
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-slate-900">{isAdmin ? 'Todas as tarefas' : 'Minhas tarefas'}</h1>
          <p className="text-sm text-slate-500">
            {isAdmin ? 'Como administrador, você vê e gerencia as tarefas de todos os usuários.' : 'Organize seus estudos por disciplina, prazo e prioridade.'}
          </p>
        </div>
        <button onClick={() => setForm({ aberto: true, tarefa: null })} className="rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white shadow-sm hover:bg-indigo-700">
          + Nova tarefa
        </button>
      </div>

      {!carregando && !erroCarga && (
        <div className="mt-6">
          <PainelResumo resumo={resumo} isAdmin={isAdmin} />
        </div>
      )}

      {/* Barra de filtros */}
      <div className="mt-6 grid gap-3 rounded-xl border border-slate-200 bg-white p-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto_auto]">
        <input type="search" placeholder="🔍 Buscar por título ou disciplina..." value={buscaDigitada} onChange={(e) => setBuscaDigitada(e.target.value)} className={`${selectCls} sm:col-span-2 lg:col-span-1`} />
        <select value={filtros.situacao} onChange={(e) => setFiltros({ ...filtros, situacao: e.target.value })} className={selectCls} aria-label="Filtrar por situação">
          <option value="">Todas as situações</option>
          {Object.entries(SITUACOES).map(([v, { rotulo }]) => <option key={v} value={v}>{rotulo}</option>)}
        </select>
        <select value={filtros.prioridade} onChange={(e) => setFiltros({ ...filtros, prioridade: e.target.value })} className={selectCls} aria-label="Filtrar por prioridade">
          <option value="">Todas as prioridades</option>
          {Object.entries(PRIORIDADES).map(([v, { rotulo }]) => <option key={v} value={v}>{rotulo}</option>)}
        </select>
        <select value={filtros.ordenar} onChange={(e) => setFiltros({ ...filtros, ordenar: e.target.value })} className={selectCls} aria-label="Ordenar">
          <option value="prazo">Ordenar: prazo</option>
          <option value="prioridade">Ordenar: prioridade</option>
          <option value="recentes">Ordenar: mais recentes</option>
        </select>
        <div className="flex rounded-md border border-slate-300 p-0.5" role="group" aria-label="Modo de exibição">
          {[['quadro', '▦ Quadro'], ['lista', '☰ Lista']].map(([v, rotulo]) => (
            <button key={v} onClick={() => trocarVisao(v)} className={`flex-1 rounded px-3 py-1.5 text-sm font-medium ${visao === v ? 'bg-indigo-600 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              {rotulo}
            </button>
          ))}
        </div>
      </div>

      {/* Lista / Quadro */}
      <section className="mt-6">
        {carregando ? (
          <Spinner texto="Carregando tarefas..." />
        ) : erroCarga ? (
          <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-center">
            <p className="font-medium text-red-700">{erroCarga}</p>
            <button onClick={() => { setCarregando(true); carregar(); }} className="mt-3 rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700">
              Tentar novamente
            </button>
          </div>
        ) : tarefas.length === 0 ? (
          <div className="rounded-xl border-2 border-dashed border-slate-300 p-10 text-center">
            <p className="text-4xl">📚</p>
            <p className="mt-3 font-medium text-slate-700">{temFiltro ? 'Nenhuma tarefa encontrada com esses filtros.' : 'Você ainda não tem tarefas.'}</p>
            {temFiltro ? (
              <button onClick={() => { setBuscaDigitada(''); setFiltros({ busca: '', situacao: '', prioridade: '', ordenar: filtros.ordenar }); }} className="mt-3 text-sm font-medium text-indigo-600 hover:underline">
                Limpar filtros
              </button>
            ) : (
              <p className="text-sm text-slate-500">Clique em &quot;Nova tarefa&quot; para começar.</p>
            )}
          </div>
        ) : visao === 'quadro' ? (
          <div className="grid gap-4 md:grid-cols-3">
            {COLUNAS.filter((c) => !filtros.situacao || c.situacao === filtros.situacao).map((col) => {
              const daColuna = tarefas.filter((t) => t.situacao === col.situacao);
              return (
                <div key={col.situacao} className="rounded-xl bg-slate-100/70 p-3">
                  <h2 className="mb-3 flex items-center gap-2 px-1 text-sm font-semibold text-slate-700">
                    <span className={`size-2.5 rounded-full ${col.cor}`} />
                    {col.titulo}
                    <span className="ml-auto rounded-full bg-white px-2 py-0.5 text-xs text-slate-500">{daColuna.length}</span>
                  </h2>
                  <div className="space-y-3">
                    {daColuna.length === 0 && <p className="rounded-lg border border-dashed border-slate-300 p-4 text-center text-xs text-slate-400">Nada aqui</p>}
                    {daColuna.map((t) => <TarefaCard key={t.id} tarefa={t} compacto {...acoesCard} />)}
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {tarefas.map((t) => <TarefaCard key={t.id} tarefa={t} {...acoesCard} />)}
          </div>
        )}
      </section>

      <Modal aberto={form.aberto} titulo={form.tarefa ? 'Editar tarefa' : 'Nova tarefa'} onFechar={() => setForm({ aberto: false, tarefa: null })}>
        <TarefaForm key={form.tarefa?.id ?? 'nova'} tarefa={form.tarefa} onSalvar={salvar} onCancelar={() => setForm({ aberto: false, tarefa: null })} />
      </Modal>

      <Modal aberto={!!detalhe} titulo={detalhe?.titulo || ''} onFechar={() => setDetalheId(null)}>
        {detalhe && <TarefaDetalhe tarefa={detalhe} mostrarDono={isAdmin} onAtualizado={carregar} onEditar={abrirEdicao} />}
      </Modal>

      <Modal aberto={!!excluindo} titulo="Excluir tarefa" onFechar={() => setExcluindo(null)}>
        <p className="text-sm text-slate-600">
          Tem certeza que deseja excluir <strong className="text-slate-900">{excluindo?.titulo}</strong>? O checklist também será removido. Esta ação não pode ser desfeita.
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button onClick={() => setExcluindo(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Cancelar</button>
          <button onClick={confirmarExclusao} disabled={confirmando} className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60">
            {confirmando ? 'Excluindo...' : 'Excluir'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
