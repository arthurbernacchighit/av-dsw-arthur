import { prisma } from '../lib/prisma.js';

// Camada de acesso aos dados (Model) dos usuários.
// O hash da senha só é retornado pelos métodos "ComSenha" (login e troca de senha).
const camposPublicos = { id: true, nome: true, email: true, role: true, criadoEm: true };

export const usuarioRepository = {
  buscarPorEmailComSenha(email) {
    return prisma.usuario.findUnique({ where: { email } });
  },

  buscarPorIdComSenha(id) {
    return prisma.usuario.findUnique({ where: { id } });
  },

  buscarPorId(id) {
    return prisma.usuario.findUnique({ where: { id }, select: camposPublicos });
  },

  criar({ nome, email, senhaHash, role }) {
    return prisma.usuario.create({ data: { nome, email, senhaHash, role }, select: camposPublicos });
  },

  atualizar(id, dados) {
    return prisma.usuario.update({ where: { id }, data: dados, select: camposPublicos });
  },

  excluir(id) {
    return prisma.usuario.delete({ where: { id } });
  },

  contarAdmins() {
    return prisma.usuario.count({ where: { role: 'ADMIN' } });
  },

  listar() {
    return prisma.usuario.findMany({
      select: { ...camposPublicos, _count: { select: { tarefas: true } } },
      orderBy: { nome: 'asc' },
    });
  },
};
