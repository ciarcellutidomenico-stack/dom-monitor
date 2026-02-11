import express from 'express';
import Scadenza from '../models/Scadenza.js';

const router = express.Router();

// GET /api/scadenze - Lista tutte le scadenze
router.get('/', async (req, res, next) => {
  try {
    const { progetto_id, upcoming, overdue } = req.query;

    let scadenze;

    if (progetto_id) {
      scadenze = await Scadenza.getByProgetto(progetto_id);
    } else if (upcoming) {
      scadenze = await Scadenza.getUpcoming(parseInt(upcoming) || 7);
    } else if (overdue === 'true') {
      scadenze = await Scadenza.getOverdue();
    } else {
      scadenze = await Scadenza.getAll();
    }

    res.json(scadenze);
  } catch (error) {
    next(error);
  }
});

// GET /api/scadenze/stats - Statistiche scadenze
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await Scadenza.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

// GET /api/scadenze/:id - Dettaglio singola scadenza
router.get('/:id', async (req, res, next) => {
  try {
    const scadenza = await Scadenza.getById(req.params.id);

    if (!scadenza) {
      return res.status(404).json({ error: 'Scadenza non trovata' });
    }

    res.json(scadenza);
  } catch (error) {
    next(error);
  }
});

// POST /api/scadenze - Crea nuova scadenza
router.post('/', async (req, res, next) => {
  try {
    const { progetto_id, data, task } = req.body;

    if (!progetto_id || !data || !task) {
      return res.status(400).json({ 
        error: 'Campi progetto_id, data e task sono obbligatori' 
      });
    }

    const scadenza = await Scadenza.create(req.body);
    res.status(201).json(scadenza);
  } catch (error) {
    next(error);
  }
});

// PUT /api/scadenze/:id - Aggiorna scadenza
router.put('/:id', async (req, res, next) => {
  try {
    const scadenza = await Scadenza.update(req.params.id, req.body);
    res.json(scadenza);
  } catch (error) {
    if (error.message === 'Scadenza non trovata') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
});

// PATCH /api/scadenze/:id/toggle - Toggle completato
router.patch('/:id/toggle', async (req, res, next) => {
  try {
    const scadenza = await Scadenza.toggleComplete(req.params.id);
    res.json(scadenza);
  } catch (error) {
    if (error.message === 'Scadenza non trovata') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
});

// DELETE /api/scadenze/:id - Elimina scadenza
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Scadenza.delete(req.params.id);

    if (!deleted) {
      return res.status(404).json({ error: 'Scadenza non trovata' });
    }

    res.json({ success: true, message: 'Scadenza eliminata' });
  } catch (error) {
    next(error);
  }
});

export default router;

