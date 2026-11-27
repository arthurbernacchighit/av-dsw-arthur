import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import AuthCard from '../components/AuthCard.jsx';
import Campo from '../components/Campo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Login() {
  const { usuario, entrar, avisoSessao } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const location = useLocation();

  const [form, setForm] = useState({ email: '', senha: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/tarefas" replace />;

  const alterar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setErroGeral('');
    const v = {};
    if (!form.email.trim()) v.email = 'Informe o e-mail.';
    if (!form.senha) v.senha = 'Informe a senha.';
    setErros(v);
    if (Object.keys(v).length) return;

    setEnviando(true);
    try {
      await entrar(form.email, form.senha);
      toast.sucesso('Bem-vindo de volta!');
      navigate(location.state?.de || '/tarefas', { replace: true });
    } catch (erro) {
      setErroGeral(erro.message);
      setErros(erro.detalhes || {});
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AuthCard titulo="Entrar" subtitulo="Acesse seu organizador de tarefas e estudos">
      {avisoSessao && !erroGeral && (
        <div className="mb-4 rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">{avisoSessao}</div>
      )}
      {erroGeral && (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{erroGeral}</div>
      )}
      <form onSubmit={enviar} className="space-y-4" noValidate>
        <Campo label="E-mail" type="email" name="email" autoComplete="email" value={form.email} onChange={alterar} erro={erros.email} />
        <Campo label="Senha" type="password" name="senha" autoComplete="current-password" value={form.senha} onChange={alterar} erro={erros.senha} />
        <button type="submit" disabled={enviando} className="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
          {enviando ? 'Entrando...' : 'Entrar'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Não tem conta?{' '}
        <Link to="/cadastro" className="font-medium text-indigo-600 hover:underline">Cadastre-se</Link>
      </p>
    </AuthCard>
  );
}
