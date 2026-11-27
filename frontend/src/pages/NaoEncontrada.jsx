import { Link } from 'react-router-dom';

export default function NaoEncontrada() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center px-4 text-center">
      <p className="text-6xl font-bold text-indigo-600">404</p>
      <h1 className="mt-4 text-xl font-bold text-slate-900">Página não encontrada</h1>
      <Link to="/tarefas" className="mt-6 rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700">
        Voltar para as tarefas
      </Link>
    </div>
  );
}
