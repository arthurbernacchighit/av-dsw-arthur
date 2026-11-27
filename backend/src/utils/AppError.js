// Erro de aplicação com código HTTP. Lançado pelas camadas internas e
// convertido em resposta JSON pelo middleware de erros.
export class AppError extends Error {
  constructor(message, statusCode = 400, detalhes = undefined) {
    super(message);
    this.name = 'AppError';
    this.statusCode = statusCode;
    this.detalhes = detalhes;
  }
}
