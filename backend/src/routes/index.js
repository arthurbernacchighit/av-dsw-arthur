import { Router } from 'express';
import authRoutes from './auth.routes.js';
import tarefaRoutes from './tarefa.routes.js';
import usuarioRoutes from './usuario.routes.js';

const router = Router();

router.get('/health', (req, res) => res.json({ status: 'ok' }));
router.use('/auth', authRoutes);
router.use('/tarefas', tarefaRoutes);
router.use('/usuarios', usuarioRoutes);

export default router;
