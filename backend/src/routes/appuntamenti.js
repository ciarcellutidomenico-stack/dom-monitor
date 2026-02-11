import express from 'express';
import Appuntamento from '../models/Appuntamento.js';

const router = express.Router();

// GET /api/appuntamenti - Lista tutti gli appuntamenti
router.get('/', async (req, res, next) => {
  try {
    const { progetto_id, tipo } = req.query;

    let appuntamenti;

    if (progetto_id) {
      appuntamenti = await Appuntamento.getByProgetto(progetto_id);
    } else if (tipo === 'SICURO') {
      appuntamenti = await Appuntamento.getSicuri();
    } else if (tipo === 'PROBABILE') {
      appuntamenti = await Appuntamento.getProbabili();
    } else {
      appuntamenti = await Appuntamento.getAll();
    }

    res.json(appuntamenti);
  } catch (error) {
    next(error);
  }
});

// GET /api/appuntamenti/:id - Dettaglio singolo appuntamento
router.get('/:id', async (req, res, next) => {
  try {
    const appuntamento = await Appuntamento.getById(req.params.id);
    
    if (!appuntamento) {
      return res.status(404).json({ error: 'Appuntamento non trovato' });
    }

    res.json(appuntamento);
  } catch (error) {
    next(error);
  }
});

// POST /api/appuntamenti - Crea nuovo appuntamento
router.post('/', async (req, res, next) => {
  try {
    const appuntamento = await Appuntamento.create(req.body);
    res.status(201).json(appuntamento);
  } catch (error) {
    next(error);
  }
});

// PUT /api/appuntamenti/:id - Aggiorna appuntamento
router.put('/:id', async (req, res, next) => {
  try {
    const appuntamento = await Appuntamento.update(req.params.id, req.body);
    res.json(appuntamento);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/appuntamenti/:id - Elimina appuntamento
router.delete('/:id', async (req, res, next) => {
  try {
    await Appuntamento.delete(req.params.id);
    res.json({ success: true });
  } catch (error) {
    next(error);
  }
});

export default router;


