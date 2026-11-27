import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { usuarioRepository } from '../repositories/usuario.repository.js';
import { AppError } from '../utils/AppError.js';

const SALT_ROUNDS = 10;

function gerarToken(usuario) {
  // O payload carrega apenas o necessário para autorização: id e perfil.
  return jwt.sign({ sub: usuario.id, role: usuario.role }, env.jwtSecret, {
    expiresIn: env.jwtExpiresIn,
  });
}

export const authService = {
  async cadastrar({ nome, email, senha }) {
    const existente = await usuarioRepository.buscarPorEmailComSenha(email);
    if (existente) {
      throw new AppError('Já existe um usuário cadastrado com este e-mail.', 409, {
        email: 'E-mail já cadastrado.',
      });
    }

    const senhaHash = await bcrypt.hash(senha, SALT_ROUNDS);
    // Todo cadastro público recebe o perfil USER; administradores vêm do seed.
    const usuario = await usuarioRepository.criar({ nome, email, senhaHash, role: 'USER' });
    return { usuario, token: gerarToken(usuario) };
  },

  async login({ email, senha }) {
    const usuario = await usuarioRepository.buscarPorEmailComSenha(email);
    // Mesma mensagem para e-mail inexistente e senha errada (não revela quais e-mails existem).
    const senhaOk = usuario && (await bcrypt.compare(senha, usuario.senhaHash));
    if (!senhaOk) throw new AppError('E-mail ou senha incorretos.', 401);

    const { senhaHash, ...publico } = usuario;
    return { usuario: publico, token: gerarToken(usuario) };
  },

  async perfil(id) {
    const usuario = await usuarioRepository.buscarPorId(id);
    if (!usuario) throw new AppError('Usuário não encontrado.', 404);
    return usuario;
  },

  async atualizarPerfil(id, { nome, senhaAtual, novaSenha }) {
    const usuario = await usuarioRepository.buscarPorIdComSenha(id);
    if (!usuario) throw new AppError('Usuário não encontrado.', 404);

    const dados = {};
    if (nome) dados.nome = nome;
    if (novaSenha) {
      const confere = await bcrypt.compare(senhaAtual, usuario.senhaHash);
      if (!confere) throw new AppError('Senha atual incorreta.', 422, { senhaAtual: 'Senha atual incorreta.' });
      dados.senhaHash = await bcrypt.hash(novaSenha, SALT_ROUNDS);
    }
    return usuarioRepository.atualizar(id, dados);
  },
};
