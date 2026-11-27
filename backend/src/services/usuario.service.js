import { usuarioRepository } from '../repositories/usuario.repository.js';
import { AppError } from '../utils/AppError.js';

// Operações administrativas sobre usuários (rotas restritas ao perfil ADMIN).
// Regras: o admin não pode alterar o próprio perfil nem excluir a própria conta,
// e o sistema nunca pode ficar sem nenhum administrador.
async function obterOutroUsuario(id, adminId) {
  if (id === adminId) {
    throw new AppError('Você não pode alterar ou excluir a sua própria conta por aqui.', 422);
  }
  const usuario = await usuarioRepository.buscarPorId(id);
  if (!usuario) throw new AppError('Usuário não encontrado.', 404);
  return usuario;
}

export const usuarioService = {
  listar() {
    return usuarioRepository.listar();
  },

  async alterarRole(id, role, adminId) {
    const usuario = await obterOutroUsuario(id, adminId);
    if (usuario.role === 'ADMIN' && role === 'USER' && (await usuarioRepository.contarAdmins()) <= 1) {
      throw new AppError('O sistema precisa de pelo menos um administrador.', 422);
    }
    return usuarioRepository.atualizar(id, { role });
  },

  async excluir(id, adminId) {
    const usuario = await obterOutroUsuario(id, adminId);
    if (usuario.role === 'ADMIN' && (await usuarioRepository.contarAdmins()) <= 1) {
      throw new AppError('O sistema precisa de pelo menos um administrador.', 422);
    }
    // As tarefas do usuário são removidas junto (onDelete: Cascade)
    await usuarioRepository.excluir(id);
  },
};
