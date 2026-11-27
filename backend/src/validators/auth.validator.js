import { AppError } from '../utils/AppError.js';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function texto(valor) {
  return typeof valor === 'string' ? valor.trim() : '';
}

function validarSenha(senha) {
  if (senha.length < 6) return 'A senha deve ter no mínimo 6 caracteres.';
  if (senha.length > 72) return 'A senha deve ter no máximo 72 caracteres.';
  if (!/[a-zA-Z]/.test(senha) || !/\d/.test(senha)) return 'A senha deve conter letras e números.';
  return null;
}

function validarNome(nome) {
  if (nome.length < 3) return 'Informe o nome (mínimo de 3 caracteres).';
  if (nome.length > 100) return 'O nome deve ter no máximo 100 caracteres.';
  return null;
}

// Validações de formato/obrigatoriedade. Lançam 400 com os erros por campo.
export function validarCadastro(body = {}) {
  const erros = {};
  const nome = texto(body.nome);
  const email = texto(body.email).toLowerCase();
  const senha = typeof body.senha === 'string' ? body.senha : '';

  const erroNome = validarNome(nome);
  if (erroNome) erros.nome = erroNome;
  if (!EMAIL_REGEX.test(email)) erros.email = 'Informe um e-mail válido.';
  const erroSenha = validarSenha(senha);
  if (erroSenha) erros.senha = erroSenha;

  if (Object.keys(erros).length) throw new AppError('Dados inválidos.', 400, erros);
  return { nome, email, senha };
}

export function validarLogin(body = {}) {
  const erros = {};
  const email = texto(body.email).toLowerCase();
  const senha = typeof body.senha === 'string' ? body.senha : '';

  if (!email) erros.email = 'Informe o e-mail.';
  if (!senha) erros.senha = 'Informe a senha.';

  if (Object.keys(erros).length) throw new AppError('Dados inválidos.', 400, erros);
  return { email, senha };
}

// Atualização do próprio perfil: nome e/ou troca de senha (exige a senha atual)
export function validarPerfil(body = {}) {
  const erros = {};
  const dados = {};

  if (body.nome !== undefined) {
    const nome = texto(body.nome);
    const erroNome = validarNome(nome);
    if (erroNome) erros.nome = erroNome;
    else dados.nome = nome;
  }

  if (body.novaSenha) {
    const novaSenha = String(body.novaSenha);
    const erroSenha = validarSenha(novaSenha);
    if (erroSenha) erros.novaSenha = erroSenha;
    if (!body.senhaAtual) erros.senhaAtual = 'Informe a senha atual para trocar a senha.';
    dados.novaSenha = novaSenha;
    dados.senhaAtual = String(body.senhaAtual || '');
  }

  if (Object.keys(erros).length) throw new AppError('Dados inválidos.', 400, erros);
  if (!Object.keys(dados).length) throw new AppError('Nenhum dado para atualizar.', 400);
  return dados;
}

export function validarRole(body = {}) {
  if (!['USER', 'ADMIN'].includes(body.role)) {
    throw new AppError('Perfil inválido. Use USER ou ADMIN.', 400, { role: 'Use USER ou ADMIN.' });
  }
  return body.role;
}
