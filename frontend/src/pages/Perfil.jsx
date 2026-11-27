import { useState } from 'react';
import { authApi } from '../api/tarefas.js';
import Campo from '../components/Campo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

// Edição do próprio perfil (PUT /api/auth/me): nome e troca de senha.
export default function Perfil() {
  const { usuario, atualizarUsuario } = useAuth();
  const toast = useToast();

  const [nome, setNome] = useState(usuario.nome);
  const [senhas, setSenhas] = useState({ senhaAtual: '', novaSenha: '', confirmar: '' });
  const [erros, setErros] = useState({});
  const [salvando, setSalvando] = useState('');

  const salvarNome = async (e) => {
    e.preventDefault();
    setErros({});
    setSalvando('nome');
    try {
      atualizarUsuario(await authApi.atualizarPerfil({ nome }));
      toast.sucesso('Nome atualizado!');
    } catch (erro) {
      setErros(erro.detalhes);
      toast.erro(erro.message);
    } finally {
      setSalvando('');
    }
  };

  const trocarSenha = async (e) => {
    e.preventDefault();
    if (senhas.novaSenha !== senhas.confirmar) {
      setErros({ confirmar: 'As senhas não conferem.' });
      return;
    }
    setErros({});
    setSalvando('senha');
    try {
      await authApi.atualizarPerfil({ senhaAtual: senhas.senhaAtual, novaSenha: senhas.novaSenha });
      setSenhas({ senhaAtual: '', novaSenha: '', confirmar: '' });
      toast.sucesso('Senha alterada com sucesso!');
    } catch (erro) {
      setErros(erro.detalhes);
      toast.erro(erro.message);
    } finally {
      setSalvando('');
    }
  };

  const alterarSenha = (e) => setSenhas({ ...senhas, [e.target.name]: e.target.value });
  const botao = 'rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60';

  return (
    <div className="mx-auto max-w-2xl">
      <div className="flex items-center gap-4">
        <span className="grid size-14 place-items-center rounded-full bg-indigo-600 text-xl font-bold text-white">{usuario.nome.charAt(0).toUpperCase()}</span>
        <div>
          <h1 className="text-2xl font-bold text-slate-900">Meu perfil</h1>
          <p className="text-sm text-slate-500">{usuario.email} · {usuario.role === 'ADMIN' ? 'Administrador' : 'Estudante'}</p>
        </div>
      </div>

      <form onSubmit={salvarNome} className="mt-6 space-y-4 rounded-xl border border-slate-200 bg-white p-5" noValidate>
        <h2 className="font-semibold text-slate-900">Dados pessoais</h2>
        <Campo label="Nome" value={nome} onChange={(e) => setNome(e.target.value)} erro={erros.nome} maxLength={100} />
        <div className="flex justify-end">
          <button disabled={salvando === 'nome' || nome.trim() === usuario.nome} className={botao}>{salvando === 'nome' ? 'Salvando...' : 'Salvar nome'}</button>
        </div>
      </form>

      <form onSubmit={trocarSenha} className="mt-4 space-y-4 rounded-xl border border-slate-200 bg-white p-5" noValidate>
        <h2 className="font-semibold text-slate-900">Alterar senha</h2>
        <Campo label="Senha atual" type="password" name="senhaAtual" autoComplete="current-password" value={senhas.senhaAtual} onChange={alterarSenha} erro={erros.senhaAtual} />
        <div className="grid gap-4 sm:grid-cols-2">
          <Campo label="Nova senha" type="password" name="novaSenha" autoComplete="new-password" value={senhas.novaSenha} onChange={alterarSenha} erro={erros.novaSenha} />
          <Campo label="Confirmar nova senha" type="password" name="confirmar" autoComplete="new-password" value={senhas.confirmar} onChange={alterarSenha} erro={erros.confirmar} />
        </div>
        <p className="text-xs text-slate-500">Mínimo de 6 caracteres, com letras e números.</p>
        <div className="flex justify-end">
          <button disabled={salvando === 'senha' || !senhas.senhaAtual || !senhas.novaSenha} className={botao}>{salvando === 'senha' ? 'Alterando...' : 'Alterar senha'}</button>
        </div>
      </form>
    </div>
  );
}
