import { dbRun, dbGet, dbAll } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

class Scadenza {
  static async getAll() {
    const sql = `
      SELECT s.*, p.cliente, p.bando
      FROM scadenze s
      LEFT JOIN progetti p ON s.progetto_id = p.id
      ORDER BY s.data ASC
    `;
    return await dbAll(sql);
  }

  static async getById(id) {
    const sql = `
      SELECT s.*, p.cliente, p.bando
      FROM scadenze s
      LEFT JOIN progetti p ON s.progetto_id = p.id
      WHERE s.id = ?
    `;
    return await dbGet(sql, [id]);
  }

  static async getByProgetto(progettoId) {
    const sql = `
      SELECT * FROM scadenze 
      WHERE progetto_id = ?
      ORDER BY data ASC
    `;
    return await dbAll(sql, [progettoId]);
  }

  static async getUpcoming(days = 7) {
    const sql = `
      SELECT s.*, p.cliente, p.bando
      FROM scadenze s
      LEFT JOIN progetti p ON s.progetto_id = p.id
      WHERE s.completato = 0
        AND date(s.data) <= date('now', '+' || ? || ' days')
        AND date(s.data) >= date('now')
      ORDER BY s.data ASC
    `;
    return await dbAll(sql, [days]);
  }

  static async getOverdue() {
    const sql = `
      SELECT s.*, p.cliente, p.bando
      FROM scadenze s
      LEFT JOIN progetti p ON s.progetto_id = p.id
      WHERE s.completato = 0
        AND date(s.data) < date('now')
      ORDER BY s.data ASC
    `;
    return await dbAll(sql);
  }

  static async create(data) {
    const id = data.id || `scad_${uuidv4().slice(0, 8)}`;

    const sql = `
      INSERT INTO scadenze (id, progetto_id, data, task, tipo, completato, note)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      id,
      data.progetto_id,
      data.data,
      data.task || '',
      data.tipo || 'FOLLOW_UP',
      data.completato ? 1 : 0,
      data.note || ''
    ];

    await dbRun(sql, params);
    return await this.getById(id);
  }

  static async update(id, data) {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Scadenza non trovata');
    }

    const updates = [];
    const params = [];

    if (data.data !== undefined) {
      updates.push('data = ?');
      params.push(data.data);
    }
    if (data.task !== undefined) {
      updates.push('task = ?');
      params.push(data.task);
    }
    if (data.tipo !== undefined) {
      updates.push('tipo = ?');
      params.push(data.tipo);
    }
    if (data.completato !== undefined) {
      updates.push('completato = ?');
      params.push(data.completato ? 1 : 0);
    }
    if (data.note !== undefined) {
      updates.push('note = ?');
      params.push(data.note);
    }

    if (updates.length === 0) {
      return existing;
    }

    params.push(id);

    const sql = `UPDATE scadenze SET ${updates.join(', ')} WHERE id = ?`;
    await dbRun(sql, params);

    return await this.getById(id);
  }

  static async toggleComplete(id) {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Scadenza non trovata');
    }

    const sql = 'UPDATE scadenze SET completato = ? WHERE id = ?';
    await dbRun(sql, [existing.completato ? 0 : 1, id]);

    return await this.getById(id);
  }

  static async delete(id) {
    const sql = 'DELETE FROM scadenze WHERE id = ?';
    const result = await dbRun(sql, [id]);
    return result.changes > 0;
  }

  static async deleteByProgetto(progettoId) {
    const sql = 'DELETE FROM scadenze WHERE progetto_id = ?';
    const result = await dbRun(sql, [progettoId]);
    return result.changes;
  }

  static async getStats() {
    const stats = await dbAll(`
      SELECT 
        COUNT(*) as totale,
        SUM(CASE WHEN completato = 1 THEN 1 ELSE 0 END) as completate,
        SUM(CASE WHEN completato = 0 AND date(data) < date('now') THEN 1 ELSE 0 END) as scadute,
        SUM(CASE WHEN completato = 0 AND date(data) >= date('now') AND date(data) <= date('now', '+7 days') THEN 1 ELSE 0 END) as prossimi_7_giorni
      FROM scadenze
    `);

    return stats[0];
  }
}

export default Scadenza;

