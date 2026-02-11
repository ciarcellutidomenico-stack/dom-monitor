import { dbRun, dbGet, dbAll } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

class Documento {
  static async getAll() {
    const sql = `
      SELECT d.*, p.cliente, p.bando
      FROM documenti d
      LEFT JOIN progetti p ON d.progetto_id = p.id
      ORDER BY d.data_upload DESC
    `;
    return await dbAll(sql);
  }

  static async getById(id) {
    const sql = `
      SELECT d.*, p.cliente, p.bando
      FROM documenti d
      LEFT JOIN progetti p ON d.progetto_id = p.id
      WHERE d.id = ?
    `;
    return await dbGet(sql, [id]);
  }

  static async getByProgetto(progettoId) {
    const sql = `
      SELECT * FROM documenti 
      WHERE progetto_id = ?
      ORDER BY data_upload DESC
    `;
    return await dbAll(sql, [progettoId]);
  }

  static async getByTipo(tipo) {
    const sql = `
      SELECT d.*, p.cliente, p.bando
      FROM documenti d
      LEFT JOIN progetti p ON d.progetto_id = p.id
      WHERE d.tipo = ?
      ORDER BY d.data_upload DESC
    `;
    return await dbAll(sql, [tipo]);
  }

  static async create(data) {
    const id = data.id || `doc_${uuidv4().slice(0, 8)}`;
    const now = new Date().toISOString();

    const sql = `
      INSERT INTO documenti (id, progetto_id, nome, tipo, path, data_upload, note)
      VALUES (?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      id,
      data.progetto_id,
      data.nome || '',
      data.tipo || 'ALTRO',
      data.path || '',
      data.data_upload || now,
      data.note || ''
    ];

    await dbRun(sql, params);
    return await this.getById(id);
  }

  static async update(id, data) {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Documento non trovato');
    }

    const updates = [];
    const params = [];

    if (data.nome !== undefined) {
      updates.push('nome = ?');
      params.push(data.nome);
    }
    if (data.tipo !== undefined) {
      updates.push('tipo = ?');
      params.push(data.tipo);
    }
    if (data.note !== undefined) {
      updates.push('note = ?');
      params.push(data.note);
    }

    if (updates.length === 0) {
      return existing;
    }

    params.push(id);

    const sql = `UPDATE documenti SET ${updates.join(', ')} WHERE id = ?`;
    await dbRun(sql, params);

    return await this.getById(id);
  }

  static async delete(id) {
    const sql = 'DELETE FROM documenti WHERE id = ?';
    const result = await dbRun(sql, [id]);
    return result.changes > 0;
  }

  static async deleteByProgetto(progettoId) {
    const sql = 'DELETE FROM documenti WHERE progetto_id = ?';
    const result = await dbRun(sql, [progettoId]);
    return result.changes;
  }

  static async getStats() {
    const stats = await dbAll(`
      SELECT 
        COUNT(*) as totale,
        tipo,
        COUNT(*) as count
      FROM documenti
      GROUP BY tipo
    `);

    const totale = await dbGet('SELECT COUNT(*) as count FROM documenti');

    return {
      totale: totale.count,
      perTipo: stats
    };
  }
}

export default Documento;

