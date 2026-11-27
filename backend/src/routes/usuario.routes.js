import { Router } from 'express';
import { usuarioController } from '../controllers/usuario.controller.js';
import { autenticar, autorizar } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas as rotas de usuários são restritas ao perfil ADMIN
router.use(autenticar, autorizar('ADMIN'));

router.get('/', usuarioController.listar);
router.patch('/:id/role', usuarioController.alterarRole);
router.delete('/:id', usuarioController.excluir);

export default router;
