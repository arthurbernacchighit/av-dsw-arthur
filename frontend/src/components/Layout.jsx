import { useState } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

// Barra de navegação responsiva. Estrutura adaptada do componente "Headers" do HyperUI (MIT).
export default function Layout() {
  const { usuario, isAdmin, logout } = useAuth();
  const toast = useToast();
  const navigate = useNavigate();
  const [menuAberto, setMenuAberto] = useState(false);

  const sair = () => {
    logout();
    toast.sucesso('Você saiu da sua conta.');
    navigate('/login');
  };

  const link = ({ isActive }) =>
    `rounded-md px-3 py-2 text-sm font-medium transition ${
      isActive ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <div className="min-h-screen">
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/90 backdrop-blur">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4">
          <NavLink to="/tarefas" className="flex items-center gap-2 font-bold text-slate-900">
            <span className="grid size-8 place-items-center rounded-lg bg-indigo-600 text-white">✓</span>
            <span className="hidden sm:inline">Organizador de Estudos</span>
          </NavLink>

          <nav className="hidden items-center gap-1 md:flex">
            <NavLink to="/tarefas" className={link}>Tarefas</NavLink>
            {isAdmin && <NavLink to="/usuarios" className={link}>Usuários</NavLink>}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <NavLink to="/perfil" className="flex items-center gap-3 rounded-lg px-2 py-1 hover:bg-slate-100" title="Meu perfil">
              <div className="text-right">
                <p className="text-sm font-medium text-slate-900">{usuario.nome}</p>
                <p className="text-xs text-slate-500">{isAdmin ? 'Administrador' : 'Estudante'}</p>
              </div>
              <span className="grid size-9 place-items-center rounded-full bg-indigo-600 text-sm font-bold text-white">{usuario.nome.charAt(0).toUpperCase()}</span>
            </NavLink>
            <button
              onClick={sair}
              className="rounded-md border border-slate-300 px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100"
            >
              Sair
            </button>
          </div>

          <button
            className="rounded-md p-2 text-slate-600 hover:bg-slate-100 md:hidden"
            onClick={() => setMenuAberto((v) => !v)}
            aria-label="Abrir menu"
          >
            {menuAberto ? '✕' : '☰'}
          </button>
        </div>

        {menuAberto && (
          <div className="border-t border-slate-200 px-4 py-3 md:hidden">
            <p className="mb-2 text-sm text-slate-500">
              {usuario.nome} · {isAdmin ? 'Administrador' : 'Estudante'}
            </p>
            <nav className="flex flex-col gap-1" onClick={() => setMenuAberto(false)}>
              <NavLink to="/tarefas" className={link}>Tarefas</NavLink>
              {isAdmin && <NavLink to="/usuarios" className={link}>Usuários</NavLink>}
              <NavLink to="/perfil" className={link}>Meu perfil</NavLink>
              <button onClick={sair} className="rounded-md px-3 py-2 text-left text-sm font-medium text-red-600 hover:bg-red-50">
                Sair
              </button>
            </nav>
          </div>
        )}
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </div>
  );
}
