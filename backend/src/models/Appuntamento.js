import { dbRun, dbGet, dbAll } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

class Appuntamento {
  static async getAll() {
    const sql = `
      SELECT a.*, p.cliente, p.bando
      FROM appuntamenti a
      LEFT JOIN progetti p ON a.progetto_id = p.id
      ORDER BY a.data ASC, a.data_creazione DESC
    `;
    return await dbAll(sql);
  }

  static async getById(id) {
    const sql = `
      SELECT a.*, p.cliente, p.bando
      FROM appuntamenti a
      LEFT JOIN progetti p ON a.progetto_id = p.id
      WHERE a.id = ?
    `;
    return await dbGet(sql, [id]);
  }

  static async getByProgetto(progettoId) {
    const sql = `
      SELECT * FROM appuntamenti
      WHERE progetto_id = ?
      ORDER BY 
        CASE WHEN tipo = 'SICURO' THEN 0 ELSE 1 END,
        data ASC,
        data_creazione DESC
    `;
    return await dbAll(sql, [progettoId]);
  }

  static async getSicuri() {
    const sql = `
      SELECT a.*, p.cliente, p.bando
      FROM appuntamenti a
      LEFT JOIN progetti p ON a.progetto_id = p.id
      WHERE a.tipo = 'SICURO' AND a.data IS NOT NULL
      ORDER BY a.data ASC
    `;
    return await dbAll(sql);
  }

  static async getProbabili() {
    const sql = `
      SELECT a.*, p.cliente, p.bando
      FROM appuntamenti a
      LEFT JOIN progetti p ON a.progetto_id = p.id
      WHERE a.tipo = 'PROBABILE'
      ORDER BY a.data_creazione DESC
    `;
    return await dbAll(sql);
  }

  static async create(data) {
    const id = data.id || `app_${uuidv4().slice(0, 8)}`;
    const now = new Date().toISOString();

    const sql = `
      INSERT INTO appuntamenti (id, progetto_id, titolo, tipo, data, note, data_creazione)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      id,
      data.progetto_id || null,
      data.titolo || '',
      data.tipo || 'PROBABILE',
      data.data || null,
      data.note || '',
      data.data_creazione || now
    ];

    await dbRun(sql, params);
    return await this.getById(id);
  }

  static async update(id, data) {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Appuntamento non trovato');
    }

    const sql = `
      UPDATE appuntamenti
      SET titolo = ?,
          tipo = ?,
          data = ?,
          note = ?
      WHERE id = ?
    `;

    const params = [
      data.titolo !== undefined ? data.titolo : existing.titolo,
      data.tipo !== undefined ? data.tipo : existing.tipo,
      data.data !== undefined ? data.data : existing.data,
      data.note !== undefined ? data.note : existing.note,
      id
    ];

    await dbRun(sql, params);
    return await this.getById(id);
  }

  static async delete(id) {
    const sql = `DELETE FROM appuntamenti WHERE id = ?`;
    await dbRun(sql, [id]);
    return true;
  }
}

export default Appuntamento;


