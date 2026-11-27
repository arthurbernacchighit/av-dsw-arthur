import { tarefaService } from '../services/tarefa.service.js';
import { validarFiltros, validarId, validarItem, validarTarefa } from '../validators/tarefa.validator.js';

export const tarefaController = {
  async listar(req, res) {
    const filtros = validarFiltros(req.query);
    res.json(await tarefaService.listar(req.usuario, filtros));
  },

  async resumo(req, res) {
    res.json(await tarefaService.resumo(req.usuario));
  },

  async buscar(req, res) {
    res.json(await tarefaService.buscar(validarId(req.params.id), req.usuario));
  },

  async criar(req, res) {
    const dados = validarTarefa(req.body);
    res.status(201).json(await tarefaService.criar(dados, req.usuario));
  },

  async atualizar(req, res) {
    const id = validarId(req.params.id);
    const dados = validarTarefa(req.body, { parcial: true });
    res.json(await tarefaService.atualizar(id, dados, req.usuario));
  },

  async excluir(req, res) {
    await tarefaService.excluir(validarId(req.params.id), req.usuario);
    res.status(204).send();
  },

  // ===== Checklist =====
  async adicionarItem(req, res) {
    const dados = validarItem(req.body);
    res.status(201).json(await tarefaService.adicionarItem(validarId(req.params.id), dados, req.usuario));
  },

  async atualizarItem(req, res) {
    const dados = validarItem(req.body, { parcial: true });
    const item = await tarefaService.atualizarItem(
      validarId(req.params.id),
      validarId(req.params.itemId),
      dados,
      req.usuario,
    );
    res.json(item);
  },

  async excluirItem(req, res) {
    await tarefaService.excluirItem(validarId(req.params.id), validarId(req.params.itemId), req.usuario);
    res.status(204).send();
  },
};
