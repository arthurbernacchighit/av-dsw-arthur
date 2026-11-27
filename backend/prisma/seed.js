// Cria (ou atualiza) o usuário administrador a partir das variáveis de ambiente.
// Uso: npx prisma db seed
import bcrypt from 'bcryptjs';
import { prisma } from '../src/lib/prisma.js';

const email = process.env.ADMIN_EMAIL;
const senha = process.env.ADMIN_PASSWORD;

if (!email || !senha) {
  console.error('Defina ADMIN_EMAIL e ADMIN_PASSWORD no .env para criar o administrador.');
  process.exit(1);
}

const senhaHash = await bcrypt.hash(senha, 10);
const admin = await prisma.usuario.upsert({
  where: { email: email.toLowerCase() },
  update: { senhaHash, role: 'ADMIN' },
  create: { nome: 'Administrador', email: email.toLowerCase(), senhaHash, role: 'ADMIN' },
});

console.log(`Administrador pronto: ${admin.email}`);
await prisma.$disconnect();
