import { createContext, useCallback, useContext, useState } from 'react';

// Notificações (toasts) de sucesso/erro exibidas no canto da tela.
// Estrutura visual adaptada do componente "Alerts/Toasts" do HyperUI (MIT).
const ToastContext = createContext(null);

const estilos = {
  sucesso: 'border-emerald-500 bg-emerald-50 text-emerald-800',
  erro: 'border-red-500 bg-red-50 text-red-800',
};

export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);

  const remover = useCallback((id) => setToasts((lista) => lista.filter((t) => t.id !== id)), []);

  const mostrar = useCallback(
    (tipo, mensagem) => {
      const id = crypto.randomUUID();
      setToasts((lista) => [...lista, { id, tipo, mensagem }]);
      setTimeout(() => remover(id), 4500);
    },
    [remover],
  );

  const toast = {
    sucesso: (msg) => mostrar('sucesso', msg),
    erro: (msg) => mostrar('erro', msg),
  };

  return (
    <ToastContext.Provider value={toast}>
      {children}
      <div className="fixed inset-x-4 bottom-4 z-50 flex flex-col gap-2 sm:left-auto sm:w-96" aria-live="polite">
        {toasts.map((t) => (
          <div
            key={t.id}
            role="alert"
            className={`flex items-start gap-3 rounded-lg border-l-4 p-4 shadow-lg ${estilos[t.tipo]}`}
          >
            <p className="flex-1 text-sm font-medium">{t.mensagem}</p>
            <button
              onClick={() => remover(t.id)}
              className="text-current opacity-60 hover:opacity-100"
              aria-label="Fechar"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

// eslint-disable-next-line react-refresh/only-export-components
export function useToast() {
  return useContext(ToastContext);
}
