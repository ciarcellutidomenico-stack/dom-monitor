import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const dbPath = path.join(__dirname, '../dom_monitor.db');

const db = new sqlite3.Database(dbPath, (err) => {
  if (err) {
    console.error('Errore connessione database:', err);
    process.exit(1);
  }
  console.log('✅ Database connesso');
});

// Verifica se la tabella esiste già
db.get("SELECT name FROM sqlite_master WHERE type='table' AND name='appuntamenti'", (err, row) => {
  if (err) {
    console.error('Errore verifica tabella:', err);
    db.close();
    process.exit(1);
  }

  if (row) {
    console.log('✅ Tabella appuntamenti già esistente');
    db.close();
    process.exit(0);
  }

  // Crea la tabella
  const sql = `
    CREATE TABLE IF NOT EXISTS appuntamenti (
      id TEXT PRIMARY KEY,
      progetto_id TEXT,
      titolo TEXT NOT NULL,
      tipo TEXT NOT NULL,
      data TEXT,
      note TEXT,
      data_creazione TEXT,
      FOREIGN KEY (progetto_id) REFERENCES progetti (id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_appuntamenti_progetto ON appuntamenti(progetto_id);
    CREATE INDEX IF NOT EXISTS idx_appuntamenti_tipo ON appuntamenti(tipo);
  `;

  db.exec(sql, (err) => {
    if (err) {
      console.error('❌ Errore creazione tabella:', err);
      db.close();
      process.exit(1);
    }
    console.log('✅ Tabella appuntamenti creata con successo');
    db.close();
    process.exit(0);
  });
});


