// Painel de estatísticas alimentado por GET /api/tarefas/resumo.
// Cartões de estatística adaptados dos "Stats" do HyperUI (MIT).
export default function PainelResumo({ resumo, isAdmin }) {
  if (!resumo) return null;
  const { emAndamento } = resumo;
  const noLimite = emAndamento.atual >= emAndamento.limite;

  return (
    <div className="grid gap-3 lg:grid-cols-[2fr_1fr]">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        <Stat titulo="Total" valor={resumo.total} />
        <Stat titulo="Atrasadas" valor={resumo.atrasadas} cor={resumo.atrasadas ? 'text-red-600' : 'text-slate-900'} />
        <Stat titulo="Próx. 7 dias" valor={resumo.proximos7Dias} cor="text-amber-600" />
        <Stat
          titulo={isAdmin ? 'Minhas em andamento' : 'Em andamento'}
          valor={`${emAndamento.atual}/${emAndamento.limite}`}
          cor={noLimite ? 'text-red-600' : 'text-sky-600'}
          dica={noLimite ? 'Limite de foco atingido' : 'Limite de foco'}
        />
        <div className="col-span-2 rounded-xl border border-slate-200 bg-white p-4 sm:col-span-4">
          <div className="flex items-center justify-between text-sm">
            <span className="font-medium text-slate-700">Progresso geral</span>
            <span className="font-bold text-emerald-600">{resumo.percentualConcluido}% concluído</span>
          </div>
          <div className="mt-2 flex h-3 overflow-hidden rounded-full bg-slate-100">
            {['CONCLUIDA', 'EM_ANDAMENTO', 'PENDENTE'].map((s) => (
              <div
                key={s}
                className={{ CONCLUIDA: 'bg-emerald-500', EM_ANDAMENTO: 'bg-sky-500', PENDENTE: 'bg-amber-400' }[s]}
                style={{ width: resumo.total ? `${(resumo.porSituacao[s] / resumo.total) * 100}%` : 0 }}
                title={`${s}: ${resumo.porSituacao[s]}`}
              />
            ))}
          </div>
          <div className="mt-2 flex flex-wrap gap-4 text-xs text-slate-500">
            <Legenda cor="bg-emerald-500" texto={`Concluídas (${resumo.porSituacao.CONCLUIDA})`} />
            <Legenda cor="bg-sky-500" texto={`Em andamento (${resumo.porSituacao.EM_ANDAMENTO})`} />
            <Legenda cor="bg-amber-400" texto={`Pendentes (${resumo.porSituacao.PENDENTE})`} />
          </div>
        </div>
      </div>

      <div className="rounded-xl border border-slate-200 bg-white p-4">
        <p className="text-xs font-medium text-slate-500 uppercase">Por disciplina</p>
        {resumo.porDisciplina.length === 0 ? (
          <p className="mt-3 text-sm text-slate-400">Sem dados ainda.</p>
        ) : (
          <ul className="mt-3 space-y-2.5">
            {resumo.porDisciplina.slice(0, 5).map((d) => (
              <li key={d.disciplina}>
                <div className="flex justify-between text-sm">
                  <span className="truncate font-medium text-slate-700">{d.disciplina}</span>
                  <span className="text-slate-500">{d.concluidas}/{d.total}</span>
                </div>
                <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-slate-100">
                  <div className="h-full rounded-full bg-indigo-500" style={{ width: `${(d.concluidas / d.total) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}

function Stat({ titulo, valor, cor = 'text-slate-900', dica }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4">
      <p className="text-xs font-medium text-slate-500 uppercase">{titulo}</p>
      <p className={`mt-1 text-2xl font-bold ${cor}`}>{valor}</p>
      {dica && <p className="text-xs text-slate-400">{dica}</p>}
    </div>
  );
}

function Legenda({ cor, texto }) {
  return (
    <span className="flex items-center gap-1.5">
      <span className={`size-2.5 rounded-full ${cor}`} />
      {texto}
    </span>
  );
}
