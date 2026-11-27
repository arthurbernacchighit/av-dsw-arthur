import { Router } from 'express';
import { tarefaController } from '../controllers/tarefa.controller.js';
import { autenticar } from '../middlewares/auth.middleware.js';

const router = Router();

// Todas as rotas de tarefas exigem usuário autenticado
router.use(autenticar);

router.get('/', tarefaController.listar);
router.get('/resumo', tarefaController.resumo); // antes de /:id
router.get('/:id', tarefaController.buscar);
router.post('/', tarefaController.criar);
router.put('/:id', tarefaController.atualizar);
router.delete('/:id', tarefaController.excluir);

// Checklist da tarefa
router.post('/:id/itens', tarefaController.adicionarItem);
router.patch('/:id/itens/:itemId', tarefaController.atualizarItem);
router.delete('/:id/itens/:itemId', tarefaController.excluirItem);

export default router;
