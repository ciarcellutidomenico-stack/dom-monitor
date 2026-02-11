import express from 'express';
import TodoItem from '../models/TodoItem.js';

const router = express.Router();

// GET /api/todos - Lista tutti i todos
router.get('/', async (req, res, next) => {
  try {
    const { progetto_id } = req.query;

    let todos;
    if (progetto_id) {
      todos = await TodoItem.getByProgetto(progetto_id);
    } else {
      todos = await TodoItem.getAll();
    }

    res.json(todos);
  } catch (error) {
    next(error);
  }
});

// GET /api/todos/stats - Statistiche todos
router.get('/stats', async (req, res, next) => {
  try {
    const { progetto_id } = req.query;
    const stats = await TodoItem.getStats(progetto_id);
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

// GET /api/todos/:id - Dettaglio singolo todo
router.get('/:id', async (req, res, next) => {
  try {
    const todo = await TodoItem.getById(req.params.id);

    if (!todo) {
      return res.status(404).json({ error: 'Todo non trovato' });
    }

    res.json(todo);
  } catch (error) {
    next(error);
  }
});

// POST /api/todos - Crea todo
router.post('/', async (req, res, next) => {
  try {
    const todo = await TodoItem.create(req.body);
    res.status(201).json(todo);
  } catch (error) {
    next(error);
  }
});

// PUT /api/todos/:id - Aggiorna todo
router.put('/:id', async (req, res, next) => {
  try {
    const todo = await TodoItem.update(req.params.id, req.body);
    res.json(todo);
  } catch (error) {
    if (error.message === 'Todo non trovato') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
});

// POST /api/todos/:id/toggle - Toggle completamento
router.post('/:id/toggle', async (req, res, next) => {
  try {
    const todo = await TodoItem.toggleComplete(req.params.id);
    res.json(todo);
  } catch (error) {
    if (error.message === 'Todo non trovato') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
});

// POST /api/todos/reorder - Riordina todos
router.post('/reorder', async (req, res, next) => {
  try {
    await TodoItem.reorder(req.body.items);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

// DELETE /api/todos/:id - Elimina todo
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await TodoItem.delete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: 'Todo non trovato' });
    }

    res.json({ success: true, message: 'Todo eliminato' });
  } catch (error) {
    next(error);
  }
});

export default router;


