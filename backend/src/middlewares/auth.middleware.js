import jwt from 'jsonwebtoken';
import { env } from '../config/env.js';
import { AppError } from '../utils/AppError.js';

// Valida o JWT enviado no cabeçalho "Authorization: Bearer <token>".
// Se válido, disponibiliza { id, role } em req.usuario para as próximas camadas.
export function autenticar(req, res, next) {
  const header = req.headers.authorization || '';
  const [tipo, token] = header.split(' ');

  if (tipo !== 'Bearer' || !token) {
    return next(new AppError('Token de autenticação não informado.', 401, { codigo: 'TOKEN_AUSENTE' }));
  }

  try {
    const payload = jwt.verify(token, env.jwtSecret);
    req.usuario = { id: Number(payload.sub), role: payload.role };
    return next();
  } catch (erro) {
    if (erro.name === 'TokenExpiredError') {
      return next(new AppError('Sessão expirada. Faça login novamente.', 401, { codigo: 'TOKEN_EXPIRADO' }));
    }
    return next(new AppError('Token inválido.', 401, { codigo: 'TOKEN_INVALIDO' }));
  }
}

// Restringe a rota a determinados perfis. Uso: autorizar('ADMIN')
export function autorizar(...perfis) {
  return (req, res, next) => {
    if (!req.usuario || !perfis.includes(req.usuario.role)) {
      return next(new AppError('Acesso negado: operação não permitida para o seu perfil.', 403));
    }
    return next();
  };
}
