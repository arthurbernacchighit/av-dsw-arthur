import { authService } from '../services/auth.service.js';
import { validarCadastro, validarLogin, validarPerfil } from '../validators/auth.validator.js';

// Controllers: recebem a requisição, chamam validação/serviço e montam a resposta HTTP.
export const authController = {
  async cadastrar(req, res) {
    const dados = validarCadastro(req.body);
    const resultado = await authService.cadastrar(dados);
    res.status(201).json(resultado);
  },

  async login(req, res) {
    const dados = validarLogin(req.body);
    const resultado = await authService.login(dados);
    res.json(resultado);
  },

  async perfil(req, res) {
    const usuario = await authService.perfil(req.usuario.id);
    res.json(usuario);
  },

  async atualizarPerfil(req, res) {
    const dados = validarPerfil(req.body);
    res.json(await authService.atualizarPerfil(req.usuario.id, dados));
  },
};
