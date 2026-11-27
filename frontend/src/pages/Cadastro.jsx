import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import AuthCard from '../components/AuthCard.jsx';
import Campo from '../components/Campo.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

export default function Cadastro() {
  const { usuario, cadastrar } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();

  const [form, setForm] = useState({ nome: '', email: '', senha: '', confirmar: '' });
  const [erros, setErros] = useState({});
  const [erroGeral, setErroGeral] = useState('');
  const [enviando, setEnviando] = useState(false);

  if (usuario) return <Navigate to="/tarefas" replace />;

  const alterar = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const enviar = async (e) => {
    e.preventDefault();
    setErroGeral('');
    const v = {};
    if (form.nome.trim().length < 3) v.nome = 'Informe seu nome (mínimo 3 caracteres).';
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) v.email = 'Informe um e-mail válido.';
    if (form.senha.length < 6) v.senha = 'A senha deve ter no mínimo 6 caracteres.';
    else if (!/[a-zA-Z]/.test(form.senha) || !/\d/.test(form.senha)) v.senha = 'A senha deve conter letras e números.';
    if (form.senha !== form.confirmar) v.confirmar = 'As senhas não conferem.';
    setErros(v);
    if (Object.keys(v).length) return;

    setEnviando(true);
    try {
      await cadastrar(form.nome, form.email, form.senha);
      toast.sucesso('Conta criada com sucesso!');
      navigate('/tarefas', { replace: true });
    } catch (erro) {
      setErroGeral(erro.message);
      setErros(erro.detalhes || {});
    } finally {
      setEnviando(false);
    }
  };

  return (
    <AuthCard titulo="Criar conta" subtitulo="Comece a organizar seus estudos">
      {erroGeral && (
        <div role="alert" className="mb-4 rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700">{erroGeral}</div>
      )}
      <form onSubmit={enviar} className="space-y-4" noValidate>
        <Campo label="Nome" name="nome" autoComplete="name" value={form.nome} onChange={alterar} erro={erros.nome} />
        <Campo label="E-mail" type="email" name="email" autoComplete="email" value={form.email} onChange={alterar} erro={erros.email} />
        <Campo label="Senha" type="password" name="senha" autoComplete="new-password" value={form.senha} onChange={alterar} erro={erros.senha} />
        <Campo label="Confirmar senha" type="password" name="confirmar" autoComplete="new-password" value={form.confirmar} onChange={alterar} erro={erros.confirmar} />
        <button type="submit" disabled={enviando} className="w-full rounded-md bg-indigo-600 px-4 py-2.5 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
          {enviando ? 'Criando conta...' : 'Cadastrar'}
        </button>
      </form>
      <p className="mt-6 text-center text-sm text-slate-500">
        Já tem conta?{' '}
        <Link to="/login" className="font-medium text-indigo-600 hover:underline">Entrar</Link>
      </p>
    </AuthCard>
  );
}
