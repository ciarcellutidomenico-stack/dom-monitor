import express from 'express';
import Project from '../models/Project.js';
import { calcolaAgevolazioni } from '../utils/calculations.js';

const router = express.Router();

// GET /api/progetti - Lista tutti i progetti
router.get('/', async (req, res, next) => {
  try {
    const { status, fase, bando, search } = req.query;
    
    let progetti;
    
    if (search) {
      progetti = await Project.search(search);
    } else if (status) {
      progetti = await Project.getByStatus(status);
    } else if (fase) {
      progetti = await Project.getByFase(fase);
    } else {
      progetti = await Project.getAll();
    }

    // Filter by bando if provided
    if (bando) {
      progetti = progetti.filter(p => p.bando && p.bando.includes(bando));
    }

    res.json(progetti);
  } catch (error) {
    next(error);
  }
});

// GET /api/progetti/stats - Statistiche progetti
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await Project.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

// GET /api/progetti/:id - Dettaglio singolo progetto
router.get('/:id', async (req, res, next) => {
  try {
    const progetto = await Project.getById(req.params.id);
    
    if (!progetto) {
      return res.status(404).json({ error: 'Progetto non trovato' });
    }
    
    res.json(progetto);
  } catch (error) {
    next(error);
  }
});

// POST /api/progetti - Crea nuovo progetto
router.post('/', async (req, res, next) => {
  try {
    const { cliente, investimento_totale, macchinari, software } = req.body;

    if (!cliente) {
      return res.status(400).json({ error: 'Il campo cliente è obbligatorio' });
    }

    // Calcola agevolazioni automaticamente se ci sono i dati
    let data = { ...req.body };
    if (investimento_totale && macchinari) {
      const agevolazioni = calcolaAgevolazioni(investimento_totale, macchinari, software || 0);
      data.fondo_perduto = agevolazioni.fondo_perduto;
      data.mutuo_agevolato = agevolazioni.mutuo_agevolato;
    }

    const progetto = await Project.create(data);
    res.status(201).json(progetto);
  } catch (error) {
    next(error);
  }
});

// PUT /api/progetti/:id - Aggiorna progetto
router.put('/:id', async (req, res, next) => {
  try {
    const { investimento_totale, macchinari, software } = req.body;

    // Ricalcola agevolazioni se modificati gli investimenti
    let data = { ...req.body };
    if (investimento_totale !== undefined && macchinari !== undefined) {
      const agevolazioni = calcolaAgevolazioni(investimento_totale, macchinari, software || 0);
      data.fondo_perduto = agevolazioni.fondo_perduto;
      data.mutuo_agevolato = agevolazioni.mutuo_agevolato;
    }

    const progetto = await Project.update(req.params.id, data);
    res.json(progetto);
  } catch (error) {
    if (error.message === 'Progetto non trovato') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
});

// PATCH /api/progetti/:id/fase - Aggiorna solo la fase
router.patch('/:id/fase', async (req, res, next) => {
  try {
    const { fase } = req.body;

    if (!fase) {
      return res.status(400).json({ error: 'Il campo fase è obbligatorio' });
    }

    const progetto = await Project.updateFase(req.params.id, fase);
    res.json(progetto);
  } catch (error) {
    if (error.message === 'Progetto non trovato') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
});

// DELETE /api/progetti/:id - Elimina progetto
router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await Project.delete(req.params.id);
    
    if (!deleted) {
      return res.status(404).json({ error: 'Progetto non trovato' });
    }
    
    res.json({ success: true, message: 'Progetto eliminato' });
  } catch (error) {
    next(error);
  }
});

// POST /api/progetti/calcola-agevolazioni - Calcolo agevolazioni standalone
router.post('/calcola-agevolazioni', async (req, res, next) => {
  try {
    const { investimento_totale, macchinari, software, capo } = req.body;

    if (!investimento_totale || !macchinari) {
      return res.status(400).json({ 
        error: 'Campi investimento_totale e macchinari obbligatori' 
      });
    }

    const agevolazioni = calcolaAgevolazioni(
      investimento_totale, 
      macchinari, 
      software || 0,
      capo || 'III'
    );

    res.json(agevolazioni);
  } catch (error) {
    next(error);
  }
});

export default router;

