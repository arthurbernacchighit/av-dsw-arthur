import { AppError } from '../utils/AppError.js';

export function rotaNaoEncontrada(req, res, next) {
  next(new AppError(`Rota não encontrada: ${req.method} ${req.originalUrl}`, 404));
}

// Middleware central de erros: toda exceção vira uma resposta JSON padronizada
// { erro: mensagem, detalhes?: {...} }
// eslint-disable-next-line no-unused-vars
export function tratarErros(err, req, res, next) {
  if (err instanceof AppError) {
    return res.status(err.statusCode).json({ erro: err.message, detalhes: err.detalhes });
  }

  // JSON malformado no corpo da requisição
  if (err.type === 'entity.parse.failed') {
    return res.status(400).json({ erro: 'JSON inválido no corpo da requisição.' });
  }

  // Erros conhecidos do Prisma
  if (err.code === 'P2002') return res.status(409).json({ erro: 'Registro duplicado.' });
  if (err.code === 'P2025') return res.status(404).json({ erro: 'Registro não encontrado.' });

  console.error(err);
  return res.status(500).json({ erro: 'Erro interno do servidor.' });
}
