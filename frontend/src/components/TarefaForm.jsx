import { useState } from 'react';
import { PRIORIDADES, SITUACOES } from './Badges.jsx';
import Campo from './Campo.jsx';

function hoje() {
  return new Date().toLocaleDateString('en-CA'); // AAAA-MM-DD
}

const vazio = { titulo: '', disciplina: '', descricao: '', prazo: '', prioridade: 'MEDIA', situacao: 'PENDENTE' };

// Formulário de criação/edição de tarefa.
// Faz validação básica no navegador; as regras de negócio são verificadas pela API
// e os erros retornados (por campo ou gerais) são exibidos aqui.
export default function TarefaForm({ tarefa, onSalvar, onCancelar }) {
  const [form, setForm] = useState(
    tarefa
      ? {
          titulo: tarefa.titulo,
          disciplina: tarefa.disciplina,
          descricao: tarefa.descricao || '',
          prazo: tarefa.prazo.slice(0, 10),
          prioridade: tarefa.prioridade,
          situacao: tarefa.situacao,
        }
      : vazio,
  );
  const [itensTexto, setItensTexto] = useState('');
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [salvando, setSalvando] = useState(false);

  const alterar = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErros({ ...erros, [e.target.name]: undefined });
  };

  const validar = () => {
    const e = {};
    if (form.titulo.trim().length < 3) e.titulo = 'Informe um título com pelo menos 3 caracteres.';
    if (form.disciplina.trim().length < 2) e.disciplina = 'Informe a disciplina.';
    if (!form.prazo) e.prazo = 'Informe o prazo.';
    setErros(e);
    return Object.keys(e).length === 0;
  };

  const enviar = async (e) => {
    e.preventDefault();
    setErroGeral('');
    if (!validar()) return;
    setSalvando(true);
    try {
      const itens = itensTexto.split('\n').map((i) => i.trim()).filter(Boolean);
      await onSalvar(tarefa ? form : { ...form, itens });
    } catch (erro) {
      setErroGeral(erro.message);
      setErros(erro.detalhes || {});
    } finally {
      setSalvando(false);
    }
  };

  return (
    <form onSubmit={enviar} className="space-y-4" noValidate>
      {erroGeral && (
        <div role="alert" className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {erroGeral}
        </div>
      )}

      <Campo label="Título *" name="titulo" value={form.titulo} onChange={alterar} erro={erros.titulo} maxLength={120} autoFocus />
      <Campo label="Disciplina *" name="disciplina" value={form.disciplina} onChange={alterar} erro={erros.disciplina} maxLength={60} placeholder="Ex.: Matemática" />
      <Campo label="Descrição" as="textarea" rows={3} name="descricao" value={form.descricao} onChange={alterar} erro={erros.descricao} maxLength={1000} />

      <div className="grid gap-4 sm:grid-cols-3">
        <Campo label="Prazo *" type="date" name="prazo" value={form.prazo} onChange={alterar} erro={erros.prazo} min={tarefa ? undefined : hoje()} />
        <Campo label="Prioridade" as="select" name="prioridade" value={form.prioridade} onChange={alterar} erro={erros.prioridade}>
          {Object.entries(PRIORIDADES).map(([valor, { rotulo }]) => (
            <option key={valor} value={valor}>{rotulo}</option>
          ))}
        </Campo>
        <Campo label="Situação" as="select" name="situacao" value={form.situacao} onChange={alterar} erro={erros.situacao}>
          {Object.entries(SITUACOES).map(([valor, { rotulo }]) => (
            <option key={valor} value={valor}>{rotulo}</option>
          ))}
        </Campo>
      </div>

      {!tarefa && (
        <Campo
          label="Checklist (opcional, um item por linha)"
          as="textarea"
          rows={3}
          value={itensTexto}
          onChange={(e) => setItensTexto(e.target.value)}
          erro={erros.itens}
          placeholder={'Ler capítulo 3\nFazer resumo\nResolver exercícios'}
        />
      )}

      <div className="flex flex-col-reverse gap-2 pt-2 sm:flex-row sm:justify-end">
        <button type="button" onClick={onCancelar} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">
          Cancelar
        </button>
        <button type="submit" disabled={salvando} className="rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
          {salvando ? 'Salvando...' : 'Salvar tarefa'}
        </button>
      </div>
    </form>
  );
}
