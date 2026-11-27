import { createContext, useCallback, useContext, useEffect, useState } from 'react';
import { registrarSessaoInvalida, tokenStorage } from '../api/client.js';
import { authApi } from '../api/tarefas.js';

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [usuario, setUsuario] = useState(null);
  const [carregando, setCarregando] = useState(true);
  const [avisoSessao, setAvisoSessao] = useState('');

  const logout = useCallback(() => {
    tokenStorage.clear();
    setUsuario(null);
  }, []);

  // Quando a API responder 401, encerra a sessão e mostra o motivo na tela de login
  useEffect(() => {
    registrarSessaoInvalida((mensagem) => {
      tokenStorage.clear();
      setUsuario(null);
      setAvisoSessao(mensagem);
    });
  }, []);

  // Ao abrir a aplicação, valida o token salvo consultando /auth/me
  useEffect(() => {
    if (!tokenStorage.get()) {
      setCarregando(false);
      return;
    }
    authApi
      .me()
      .then(setUsuario)
      .catch(() => tokenStorage.clear())
      .finally(() => setCarregando(false));
  }, []);

  const entrar = async (email, senha) => {
    const { usuario: u, token } = await authApi.login(email, senha);
    tokenStorage.set(token);
    setAvisoSessao('');
    setUsuario(u);
  };

  const cadastrar = async (nome, email, senha) => {
    const { usuario: u, token } = await authApi.cadastro(nome, email, senha);
    tokenStorage.set(token);
    setAvisoSessao('');
    setUsuario(u);
  };

  const valor = {
    usuario,
    carregando,
    isAdmin: usuario?.role === 'ADMIN',
    avisoSessao,
    atualizarUsuario: setUsuario,
    entrar,
    cadastrar,
    logout,
  };

  return <AuthContext.Provider value={valor}>{children}</AuthContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useAuth() {
  return useContext(AuthContext);
}
