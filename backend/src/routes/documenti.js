import express from 'express';
import multer from 'multer';
import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import Documento from '../models/Documento.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const router = express.Router();

// Configure multer for file uploads
const uploadDir = path.join(__dirname, '../../uploads');

// Ensure upload directory exists
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    const progettoDir = path.join(uploadDir, req.body.progetto_id || 'general');
    if (!fs.existsSync(progettoDir)) {
      fs.mkdirSync(progettoDir, { recursive: true });
    }
    cb(null, progettoDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const ext = path.extname(file.originalname);
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  }
});

const upload = multer({
  storage,
  limits: { fileSize: 50 * 1024 * 1024 }, // 50MB max
  fileFilter: (req, file, cb) => {
    const allowedTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
      'application/vnd.ms-excel',
      'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
      'application/vnd.ms-excel.sheet.macroEnabled.12', // .xlsm
      'application/vnd.ms-excel.sheet.binary.macroEnabled.12', // .xlsb
      'application/vnd.ms-powerpoint',
      'application/vnd.openxmlformats-officedocument.presentationml.presentation',
      'image/jpeg',
      'image/png',
      'text/plain'
    ];

    // Estensioni permesse come fallback (per quando il MIME type non è riconosciuto)
    const allowedExtensions = ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.xlsm', '.xlsb', '.ppt', '.pptx', '.jpg', '.jpeg', '.png', '.txt'];
    const fileExt = path.extname(file.originalname).toLowerCase();
    
    // Accetta se MIME type è valido O se estensione è valida
    if (allowedTypes.includes(file.mimetype) || allowedExtensions.includes(fileExt)) {
      cb(null, true);
    } else {
      cb(new Error(`Tipo file non supportato. Tipi permessi: PDF, Word, Excel, immagini, testo. Ricevuto: ${file.mimetype || fileExt}`), false);
    }
  }
});

// GET /api/documenti - Lista tutti i documenti
router.get('/', async (req, res, next) => {
  try {
    const { progetto_id, tipo } = req.query;

    let documenti;

    if (progetto_id) {
      documenti = await Documento.getByProgetto(progetto_id);
    } else if (tipo) {
      documenti = await Documento.getByTipo(tipo);
    } else {
      documenti = await Documento.getAll();
    }

    res.json(documenti);
  } catch (error) {
    next(error);
  }
});

// GET /api/documenti/stats - Statistiche documenti
router.get('/stats', async (req, res, next) => {
  try {
    const stats = await Documento.getStats();
    res.json(stats);
  } catch (error) {
    next(error);
  }
});

// GET /api/documenti/:id - Dettaglio singolo documento
router.get('/:id', async (req, res, next) => {
  try {
    const documento = await Documento.getById(req.params.id);

    if (!documento) {
      return res.status(404).json({ error: 'Documento non trovato' });
    }

    res.json(documento);
  } catch (error) {
    next(error);
  }
});

// POST /api/documenti/upload - Upload documento
router.post('/upload', upload.single('file'), async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ error: 'Nessun file caricato' });
    }

    const { progetto_id, tipo, note } = req.body;

    if (!progetto_id) {
      return res.status(400).json({ error: 'progetto_id è obbligatorio' });
    }

    const documento = await Documento.create({
      progetto_id,
      nome: req.file.originalname,
      tipo: tipo || 'ALTRO',
      path: req.file.path,
      note: note || ''
    });

    res.status(201).json(documento);
  } catch (error) {
    next(error);
  }
});

// PUT /api/documenti/:id - Aggiorna documento
router.put('/:id', async (req, res, next) => {
  try {
    const documento = await Documento.update(req.params.id, req.body);
    res.json(documento);
  } catch (error) {
    if (error.message === 'Documento non trovato') {
      return res.status(404).json({ error: error.message });
    }
    next(error);
  }
});

// DELETE /api/documenti/:id - Elimina documento
router.delete('/:id', async (req, res, next) => {
  try {
    // Get document to delete file
    const documento = await Documento.getById(req.params.id);
    
    if (!documento) {
      return res.status(404).json({ error: 'Documento non trovato' });
    }

    // Delete file from filesystem
    if (documento.path && fs.existsSync(documento.path)) {
      fs.unlinkSync(documento.path);
    }

    const deleted = await Documento.delete(req.params.id);

    res.json({ success: true, message: 'Documento eliminato' });
  } catch (error) {
    next(error);
  }
});

// GET /api/documenti/:id/download - Download documento
router.get('/:id/download', async (req, res, next) => {
  try {
    const documento = await Documento.getById(req.params.id);

    if (!documento) {
      return res.status(404).json({ error: 'Documento non trovato' });
    }

    if (!documento.path || !fs.existsSync(documento.path)) {
      return res.status(404).json({ error: 'File non trovato' });
    }

    res.download(documento.path, documento.nome);
  } catch (error) {
    next(error);
  }
});

export default router;

