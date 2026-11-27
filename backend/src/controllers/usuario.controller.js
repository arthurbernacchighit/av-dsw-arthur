import { usuarioService } from '../services/usuario.service.js';
import { validarRole } from '../validators/auth.validator.js';
import { validarId } from '../validators/tarefa.validator.js';

// Somente ADMIN (garantido pelo middleware autorizar nas rotas)
export const usuarioController = {
  async listar(req, res) {
    res.json(await usuarioService.listar());
  },

  async alterarRole(req, res) {
    const role = validarRole(req.body);
    res.json(await usuarioService.alterarRole(validarId(req.params.id), role, req.usuario.id));
  },

  async excluir(req, res) {
    await usuarioService.excluir(validarId(req.params.id), req.usuario.id);
    res.status(204).send();
  },
};
