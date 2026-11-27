// Utilitários de data. O prazo vem da API como meia-noite UTC (ex.: 2026-12-05T00:00:00.000Z),
// então comparamos apenas a parte AAAA-MM-DD para evitar erros de fuso horário.
export function hojeISO() {
  return new Date().toLocaleDateString('en-CA');
}

export function formatarData(iso) {
  return new Date(iso).toLocaleDateString('pt-BR', { timeZone: 'UTC' });
}

function diasAte(iso) {
  const alvo = Date.UTC(...iso.slice(0, 10).split('-').map((n, i) => (i === 1 ? n - 1 : +n)));
  const hoje = Date.UTC(...hojeISO().split('-').map((n, i) => (i === 1 ? n - 1 : +n)));
  return Math.round((alvo - hoje) / 86400000);
}

// Retorna { texto, cor } descrevendo o prazo em relação a hoje
export function prazoRelativo(tarefa) {
  if (tarefa.situacao === 'CONCLUIDA') return { texto: formatarData(tarefa.prazo), cor: 'text-slate-500' };
  const d = diasAte(tarefa.prazo);
  if (d < 0) return { texto: `Atrasada há ${-d} dia${d === -1 ? '' : 's'}`, cor: 'text-red-600 font-semibold', atrasada: true };
  if (d === 0) return { texto: 'Vence hoje', cor: 'text-orange-600 font-semibold' };
  if (d === 1) return { texto: 'Vence amanhã', cor: 'text-orange-500 font-medium' };
  if (d <= 7) return { texto: `Vence em ${d} dias`, cor: 'text-amber-600' };
  return { texto: formatarData(tarefa.prazo), cor: 'text-slate-600' };
}
