import { Navigate, Outlet, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';
import Spinner from './Spinner.jsx';

// Protege rotas no frontend. Complementa (não substitui) a proteção da API.
// - Sem login: redireciona para /login
// - Com perfil exigido e usuário sem esse perfil: mostra "Acesso negado"
export default function RotaProtegida({ perfil }) {
  const { usuario, carregando } = useAuth();
  const location = useLocation();

  if (carregando) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        <Spinner texto="Verificando sessão..." />
      </div>
    );
  }

  if (!usuario) return <Navigate to="/login" replace state={{ de: location.pathname }} />;

  if (perfil && usuario.role !== perfil) {
    return (
      <div className="mx-auto max-w-md px-4 py-16 text-center">
        <p className="text-5xl">🔒</p>
        <h1 className="mt-4 text-xl font-bold text-slate-900">Acesso negado</h1>
        <p className="mt-2 text-slate-600">Esta página é exclusiva para administradores.</p>
      </div>
    );
  }

  return <Outlet />;
}
