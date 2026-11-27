// Badges de situação e prioridade. Estilo adaptado dos "Badges" do HyperUI (MIT).
export const SITUACOES = {
  PENDENTE: { rotulo: 'Pendente', cor: 'bg-amber-100 text-amber-800' },
  EM_ANDAMENTO: { rotulo: 'Em andamento', cor: 'bg-sky-100 text-sky-800' },
  CONCLUIDA: { rotulo: 'Concluída', cor: 'bg-emerald-100 text-emerald-800' },
};

export const PRIORIDADES = {
  BAIXA: { rotulo: 'Baixa', cor: 'bg-slate-100 text-slate-700' },
  MEDIA: { rotulo: 'Média', cor: 'bg-violet-100 text-violet-800' },
  ALTA: { rotulo: 'Alta', cor: 'bg-red-100 text-red-700' },
};

function Badge({ cor, children }) {
  return (
    <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-medium whitespace-nowrap ${cor}`}>
      {children}
    </span>
  );
}

export function SituacaoBadge({ valor }) {
  const s = SITUACOES[valor];
  return <Badge cor={s.cor}>{s.rotulo}</Badge>;
}

export function PrioridadeBadge({ valor }) {
  const p = PRIORIDADES[valor];
  return <Badge cor={p.cor}>Prioridade {p.rotulo.toLowerCase()}</Badge>;
}

export function AtrasadaBadge() {
  return <Badge cor="bg-red-600 text-white">Atrasada</Badge>;
}
