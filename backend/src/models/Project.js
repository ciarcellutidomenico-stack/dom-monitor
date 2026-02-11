import { dbRun, dbGet, dbAll } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

class Project {
  static async getAll() {
    const sql = `
      SELECT p.*, 
             COUNT(DISTINCT s.id) as scadenze_count,
             COUNT(DISTINCT d.id) as documenti_count
      FROM progetti p
      LEFT JOIN scadenze s ON p.id = s.progetto_id
      LEFT JOIN documenti d ON p.id = d.progetto_id
      GROUP BY p.id
      ORDER BY p.data_creazione DESC
    `;
    return await dbAll(sql);
  }

  static async getById(id) {
    const sql = 'SELECT * FROM progetti WHERE id = ?';
    return await dbGet(sql, [id]);
  }

  static async getByFase(fase) {
    const sql = 'SELECT * FROM progetti WHERE fase = ? ORDER BY data_creazione DESC';
    return await dbAll(sql, [fase]);
  }

  static async getByStatus(status) {
    const sql = 'SELECT * FROM progetti WHERE status = ? ORDER BY data_creazione DESC';
    return await dbAll(sql, [status]);
  }

  static async create(data) {
    const id = data.id || `proj_${uuidv4().slice(0, 8)}`;
    const now = new Date().toISOString();

    const sql = `
      INSERT INTO progetti (
        id, cliente, descrizione, bando, capo, tipologia, ateco,
        investimento_totale, opere_murarie, macchinari, software, consulenze,
        fondo_perduto, mutuo_agevolato,
        regione, provincia, comune,
        fase, data_creazione, data_scadenza, data_colloquio_1, data_colloquio_2,
        ultima_attivita, requisiti_soddisfatti, vincoli_attivi,
        note, priority, status
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      id,
      data.cliente || '',
      data.descrizione || '',
      data.bando || 'ON',
      data.capo || 'III',
      data.tipologia || '',
      data.ateco || '',
      data.investimento_totale || 0,
      data.opere_murarie || 0,
      data.macchinari || 0,
      data.software || 0,
      data.consulenze || 0,
      data.fondo_perduto || 0,
      data.mutuo_agevolato || 0,
      data.regione || '',
      data.provincia || '',
      data.comune || '',
      data.fase || 'KICKOFF',
      data.data_creazione || now,
      data.data_scadenza || null,
      data.data_colloquio_1 || null,
      data.data_colloquio_2 || null,
      now,
      data.requisiti_soddisfatti || '',
      data.vincoli_attivi || '',
      data.note || '',
      data.priority || 'NORMALE',
      data.status || 'ATTIVO'
    ];

    await dbRun(sql, params);
    return await this.getById(id);
  }

  static async update(id, data) {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Progetto non trovato');
    }

    const updates = [];
    const params = [];

    const fields = [
      'cliente', 'descrizione', 'bando', 'capo', 'tipologia', 'ateco',
      'investimento_totale', 'opere_murarie', 'macchinari', 'software', 'consulenze',
      'fondo_perduto', 'mutuo_agevolato',
      'regione', 'provincia', 'comune',
      'fase', 'data_scadenza', 'data_colloquio_1', 'data_colloquio_2',
      'requisiti_soddisfatti', 'vincoli_attivi',
      'note', 'priority', 'status'
    ];

    for (const field of fields) {
      if (data[field] !== undefined) {
        updates.push(`${field} = ?`);
        params.push(data[field]);
      }
    }

    if (updates.length === 0) {
      return existing;
    }

    // Always update ultima_attivita
    updates.push('ultima_attivita = ?');
    params.push(new Date().toISOString());

    params.push(id);

    const sql = `UPDATE progetti SET ${updates.join(', ')} WHERE id = ?`;
    await dbRun(sql, params);

    return await this.getById(id);
  }

  static async updateFase(id, fase) {
    return await this.update(id, { fase });
  }

  static async delete(id) {
    const sql = 'DELETE FROM progetti WHERE id = ?';
    const result = await dbRun(sql, [id]);
    return result.changes > 0;
  }

  static async getStats() {
    const stats = await dbAll(`
      SELECT 
        COUNT(*) as totale,
        SUM(CASE WHEN status = 'ATTIVO' THEN 1 ELSE 0 END) as attivi,
        SUM(CASE WHEN status = 'COMPLETATO' THEN 1 ELSE 0 END) as completati,
        SUM(CASE WHEN status = 'SOSPESO' THEN 1 ELSE 0 END) as sospesi,
        SUM(investimento_totale) as investimento_totale,
        SUM(fondo_perduto) as fondo_perduto_totale,
        SUM(mutuo_agevolato) as mutuo_totale
      FROM progetti
    `);

    const perFase = await dbAll(`
      SELECT fase, COUNT(*) as count
      FROM progetti
      WHERE status = 'ATTIVO'
      GROUP BY fase
    `);

    const perBando = await dbAll(`
      SELECT bando, COUNT(*) as count
      FROM progetti
      GROUP BY bando
    `);

    return {
      ...stats[0],
      perFase,
      perBando
    };
  }

  static async search(query) {
    const sql = `
      SELECT * FROM progetti 
      WHERE cliente LIKE ? 
         OR descrizione LIKE ? 
         OR bando LIKE ?
         OR comune LIKE ?
      ORDER BY data_creazione DESC
    `;
    const searchTerm = `%${query}%`;
    return await dbAll(sql, [searchTerm, searchTerm, searchTerm, searchTerm]);
  }
}

export default Project;

