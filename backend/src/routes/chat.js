import express from 'express';
import { dbRun, dbGet, dbAll } from '../config/database.js';
import DomAnalystService from '../services/domAnalyst.js';
import Project from '../models/Project.js';
import { v4 as uuidv4 } from 'uuid';

const router = express.Router();
const domAnalyst = new DomAnalystService();

// POST /api/chat - Chat con Dom Analyst
router.post('/', async (req, res, next) => {
  try {
    const { messaggio, progetto, context } = req.body;

    if (!messaggio) {
      return res.status(400).json({ error: 'Il campo messaggio è obbligatorio' });
    }

    // Carica tutti i progetti per contesto
    const tuttiProgetti = await Project.getAll();

    // Chiama Dom Analyst
    const { risposta, comandi } = await domAnalyst.chatWithDomAnalyst(
      messaggio,
      tuttiProgetti,
      progetto
    );

    // Salva messaggio in chat history
    await saveChatMessage(progetto?.id, messaggio, risposta, comandi);

    res.json({ risposta, comandi });
  } catch (error) {
    console.error('Errore chat:', error);
    next(error);
  }
});

// POST /api/chat/comandi - Esecuzione comandi Dom Analyst
router.post('/comandi', async (req, res, next) => {
  try {
    const comando = req.body;
    const progetti = await Project.getAll();

    const risultato = await domAnalyst.eseguiComando(comando, progetti);

    res.json({ success: true, risultato });
  } catch (error) {
    console.error('Errore esecuzione comando:', error);
    next(error);
  }
});

// GET /api/chat/history - Storia chat (opzionale: per progetto)
router.get('/history', async (req, res, next) => {
  try {
    const { progetto_id, limit } = req.query;
    
    let sql = `
      SELECT cm.*, p.cliente 
      FROM chat_messages cm
      LEFT JOIN progetti p ON cm.progetto_id = p.id
    `;
    const params = [];

    if (progetto_id) {
      sql += ' WHERE cm.progetto_id = ?';
      params.push(progetto_id);
    }

    sql += ' ORDER BY cm.timestamp DESC';

    if (limit) {
      sql += ' LIMIT ?';
      params.push(parseInt(limit));
    }

    const messages = await dbAll(sql, params);
    res.json(messages);
  } catch (error) {
    next(error);
  }
});

// GET /api/chat/history/:id - Singolo messaggio
router.get('/history/:id', async (req, res, next) => {
  try {
    const message = await dbGet(
      'SELECT * FROM chat_messages WHERE id = ?',
      [req.params.id]
    );

    if (!message) {
      return res.status(404).json({ error: 'Messaggio non trovato' });
    }

    res.json(message);
  } catch (error) {
    next(error);
  }
});

// DELETE /api/chat/history/:id - Elimina messaggio
router.delete('/history/:id', async (req, res, next) => {
  try {
    await dbRun('DELETE FROM chat_messages WHERE id = ?', [req.params.id]);
    res.json({ success: true, message: 'Messaggio eliminato' });
  } catch (error) {
    next(error);
  }
});

// Helper function to save chat message
async function saveChatMessage(progettoId, messaggio, risposta, comandi) {
  const id = `chat_${uuidv4().slice(0, 8)}`;
  const timestamp = new Date().toISOString();

  await dbRun(`
    INSERT INTO chat_messages (id, progetto_id, messaggio, risposta, timestamp, comando_eseguito)
    VALUES (?, ?, ?, ?, ?, ?)
  `, [
    id,
    progettoId || null,
    messaggio,
    risposta,
    timestamp,
    comandi ? JSON.stringify(comandi) : null
  ]);

  return id;
}

export default router;

