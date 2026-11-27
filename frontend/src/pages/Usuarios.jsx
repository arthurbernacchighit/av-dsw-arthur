import { useCallback, useEffect, useState } from 'react';
import { usuariosApi } from '../api/tarefas.js';
import Modal from '../components/Modal.jsx';
import Spinner from '../components/Spinner.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';

// Página exclusiva do ADMIN: lista usuários, altera perfil e exclui contas.
// Tabela responsiva adaptada das "Tables" do HyperUI (MIT).
export default function Usuarios() {
  const { usuario: eu } = useAuth();
  const toast = useToast();
  const [usuarios, setUsuarios] = useState([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState('');
  const [excluindo, setExcluindo] = useState(null);
  const [ocupado, setOcupado] = useState(false);

  const carregar = useCallback(() => {
    usuariosApi
      .listar()
      .then(setUsuarios)
      .catch((e) => setErro(e.message))
      .finally(() => setCarregando(false));
  }, []);

  useEffect(carregar, [carregar]);

  const alternarRole = async (u) => {
    const novo = u.role === 'ADMIN' ? 'USER' : 'ADMIN';
    try {
      await usuariosApi.alterarRole(u.id, novo);
      toast.sucesso(`${u.nome} agora é ${novo === 'ADMIN' ? 'administrador' : 'estudante'}.`);
      carregar();
    } catch (e) {
      toast.erro(e.message);
    }
  };

  const confirmarExclusao = async () => {
    setOcupado(true);
    try {
      await usuariosApi.excluir(excluindo.id);
      toast.sucesso('Usuário excluído.');
      setExcluindo(null);
      carregar();
    } catch (e) {
      toast.erro(e.message);
    } finally {
      setOcupado(false);
    }
  };

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">Usuários</h1>
      <p className="text-sm text-slate-500">Gerencie as contas cadastradas (somente administradores).</p>

      <div className="mt-6">
        {carregando ? (
          <Spinner texto="Carregando usuários..." />
        ) : erro ? (
          <p className="rounded-md border border-red-200 bg-red-50 p-4 text-sm text-red-700">{erro}</p>
        ) : usuarios.length === 0 ? (
          <p className="text-slate-500">Nenhum usuário cadastrado.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white">
            <table className="min-w-full divide-y divide-slate-200 text-sm">
              <thead className="bg-slate-50 text-left">
                <tr>
                  <th className="px-4 py-3 font-medium text-slate-900">Nome</th>
                  <th className="px-4 py-3 font-medium text-slate-900">E-mail</th>
                  <th className="px-4 py-3 font-medium text-slate-900">Perfil</th>
                  <th className="px-4 py-3 font-medium text-slate-900">Tarefas</th>
                  <th className="px-4 py-3 font-medium text-slate-900">Desde</th>
                  <th className="px-4 py-3 text-right font-medium text-slate-900">Ações</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {usuarios.map((u) => (
                  <tr key={u.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-medium whitespace-nowrap text-slate-900">
                      {u.nome} {u.id === eu.id && <span className="text-xs text-slate-400">(você)</span>}
                    </td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">{u.email}</td>
                    <td className="px-4 py-3">
                      <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${u.role === 'ADMIN' ? 'bg-indigo-100 text-indigo-700' : 'bg-slate-100 text-slate-700'}`}>
                        {u.role === 'ADMIN' ? 'Admin' : 'Estudante'}
                      </span>
                    </td>
                    <td className="px-4 py-3 text-slate-600">{u._count.tarefas}</td>
                    <td className="px-4 py-3 whitespace-nowrap text-slate-600">{new Date(u.criadoEm).toLocaleDateString('pt-BR')}</td>
                    <td className="px-4 py-3 text-right whitespace-nowrap">
                      {u.id !== eu.id && (
                        <>
                          <button onClick={() => alternarRole(u)} className="rounded-md px-2.5 py-1.5 text-xs font-medium text-indigo-600 hover:bg-indigo-50">
                            {u.role === 'ADMIN' ? 'Tornar estudante' : 'Tornar admin'}
                          </button>
                          <button onClick={() => setExcluindo(u)} className="rounded-md px-2.5 py-1.5 text-xs font-medium text-red-600 hover:bg-red-50">Excluir</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      <Modal aberto={!!excluindo} titulo="Excluir usuário" onFechar={() => setExcluindo(null)}>
        <p className="text-sm text-slate-600">
          Excluir <strong className="text-slate-900">{excluindo?.nome}</strong>? Todas as {excluindo?._count.tarefas} tarefa(s) desse usuário também serão removidas.
        </p>
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button onClick={() => setExcluindo(null)} className="rounded-md border border-slate-300 px-4 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100">Cancelar</button>
          <button onClick={confirmarExclusao} disabled={ocupado} className="rounded-md bg-red-600 px-4 py-2 text-sm font-medium text-white hover:bg-red-700 disabled:opacity-60">
            {ocupado ? 'Excluindo...' : 'Excluir'}
          </button>
        </div>
      </Modal>
    </div>
  );
}
