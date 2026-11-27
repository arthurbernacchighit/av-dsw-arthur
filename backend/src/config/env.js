import 'dotenv/config';

// Centraliza a leitura das variáveis de ambiente e falha cedo se faltar algo essencial.
const obrigatorias = ['DATABASE_URL', 'JWT_SECRET'];
for (const nome of obrigatorias) {
  if (!process.env[nome]) {
    throw new Error(`Variável de ambiente ${nome} não definida. Veja o arquivo .env.example.`);
  }
}

export const env = {
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  jwtExpiresIn: process.env.JWT_EXPIRES_IN || '2h',
  port: Number(process.env.PORT) || 3000,
  // Lista de origens permitidas no CORS, separadas por vírgula
  corsOrigins: (process.env.CORS_ORIGIN || 'http://localhost:5173')
    .split(',')
    .map((o) => o.trim())
    .filter(Boolean),
};
