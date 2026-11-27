import { Router } from 'express';
import { authController } from '../controllers/auth.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';
import { limitarTentativas } from '../middlewares/rateLimit.middleware.js';

const router = Router();

router.post('/cadastro', limitarTentativas({ max: 20 }), authController.cadastrar);
router.post('/login', limitarTentativas({ max: 10 }), authController.login);
router.get('/me', autenticar, authController.perfil);
router.put('/me', autenticar, authController.atualizarPerfil);

export default router;
