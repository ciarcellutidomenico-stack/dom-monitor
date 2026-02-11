import sqlite3 from 'sqlite3';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = process.env.DATABASE_PATH || path.join(__dirname, '../../dom_monitor.db');

// Database instance
let db = null;

// Promisify database methods
function promisify(method) {
  return (...args) => {
    return new Promise((resolve, reject) => {
      method.call(db, ...args, function(err, result) {
        if (err) reject(err);
        else resolve(result);
      });
    });
  };
}

// Initialize database connection
export async function initDatabase() {
  return new Promise((resolve, reject) => {
    db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Errore connessione database:', err);
        reject(err);
      } else {
        console.log(`Database connesso: ${dbPath}`);
        resolve(db);
      }
    });
  });
}

// Get database instance
export function getDb() {
  if (!db) {
    throw new Error('Database non inizializzato. Chiama initDatabase() prima.');
  }
  return db;
}

// Query helpers
export async function dbRun(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.run(sql, params, function(err) {
      if (err) reject(err);
      else resolve({ lastID: this.lastID, changes: this.changes });
    });
  });
}

export async function dbGet(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.get(sql, params, (err, row) => {
      if (err) reject(err);
      else resolve(row);
    });
  });
}

export async function dbAll(sql, params = []) {
  return new Promise((resolve, reject) => {
    db.all(sql, params, (err, rows) => {
      if (err) reject(err);
      else resolve(rows || []);
    });
  });
}

// Close database connection
export async function closeDatabase() {
  return new Promise((resolve, reject) => {
    if (db) {
      db.close((err) => {
        if (err) reject(err);
        else resolve();
      });
    } else {
      resolve();
    }
  });
}

export default {
  initDatabase,
  getDb,
  dbRun,
  dbGet,
  dbAll,
  closeDatabase
};

