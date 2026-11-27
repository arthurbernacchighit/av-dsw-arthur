import { AppError } from '../utils/AppError.js';

// Limitador simples em memória contra força bruta no login:
// no máximo `max` tentativas por IP a cada `janelaMs`. Retorna 429 quando excede.
export function limitarTentativas({ max = 10, janelaMs = 15 * 60 * 1000 } = {}) {
  const tentativas = new Map(); // ip -> { quantidade, expiraEm }

  return (req, res, next) => {
    const agora = Date.now();
    const chave = req.ip;
    let registro = tentativas.get(chave);

    if (!registro || registro.expiraEm < agora) {
      registro = { quantidade: 0, expiraEm: agora + janelaMs };
      tentativas.set(chave, registro);
    }

    registro.quantidade += 1;
    if (registro.quantidade > max) {
      const minutos = Math.ceil((registro.expiraEm - agora) / 60000);
      return next(new AppError(`Muitas tentativas. Tente novamente em ${minutos} minuto(s).`, 429));
    }

    // Login bem-sucedido zera o contador
    res.on('finish', () => {
      if (res.statusCode < 400) tentativas.delete(chave);
    });
    return next();
  };
}
