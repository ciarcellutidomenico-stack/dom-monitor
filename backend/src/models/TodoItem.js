import { dbRun, dbGet, dbAll } from '../config/database.js';
import { v4 as uuidv4 } from 'uuid';

class TodoItem {
  static async getAll() {
    const sql = 'SELECT * FROM todo_items ORDER BY ordine ASC, data_creazione DESC';
    return await dbAll(sql);
  }

  static async getById(id) {
    const sql = 'SELECT * FROM todo_items WHERE id = ?';
    return await dbGet(sql, [id]);
  }

  static async getByProgetto(progettoId) {
    const sql = `
      SELECT * FROM todo_items 
      WHERE progetto_id = ? 
      ORDER BY completato ASC, ordine ASC, data_creazione DESC
    `;
    return await dbAll(sql, [progettoId]);
  }

  static async create(data) {
    const id = data.id || `todo_${uuidv4().slice(0, 8)}`;
    const now = new Date().toISOString();

    const sql = `
      INSERT INTO todo_items (
        id, progetto_id, titolo, descrizione, completato, 
        priorita, deadline, data_creazione, ordine
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
    `;

    const params = [
      id,
      data.progetto_id,
      data.titolo || '',
      data.descrizione || '',
      data.completato || 0,
      data.priorita || 'NORMALE',
      data.deadline || null,
      now,
      data.ordine || 0
    ];

    await dbRun(sql, params);
    return await this.getById(id);
  }

  static async update(id, data) {
    const existing = await this.getById(id);
    if (!existing) {
      throw new Error('Todo non trovato');
    }

    const updates = [];
    const params = [];

    const fields = [
      'titolo', 'descrizione', 'completato', 
      'priorita', 'deadline', 'ordine'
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

    // Se completato, aggiungi data_completamento
    if (data.completato === 1) {
      updates.push('data_completamento = ?');
      params.push(new Date().toISOString());
    } else if (data.completato === 0) {
      updates.push('data_completamento = ?');
      params.push(null);
    }

    params.push(id);

    const sql = `UPDATE todo_items SET ${updates.join(', ')} WHERE id = ?`;
    await dbRun(sql, params);

    return await this.getById(id);
  }

  static async toggleComplete(id) {
    const todo = await this.getById(id);
    if (!todo) {
      throw new Error('Todo non trovato');
    }
    
    const newCompletato = todo.completato === 1 ? 0 : 1;
    return await this.update(id, { completato: newCompletato });
  }

  static async delete(id) {
    const sql = 'DELETE FROM todo_items WHERE id = ?';
    const result = await dbRun(sql, [id]);
    return result.changes > 0;
  }

  static async reorder(items) {
    // items è un array di { id, ordine }
    for (const item of items) {
      await this.update(item.id, { ordine: item.ordine });
    }
    return true;
  }

  static async getStats(progettoId = null) {
    let sql = `
      SELECT 
        COUNT(*) as totale,
        SUM(CASE WHEN completato = 1 THEN 1 ELSE 0 END) as completati,
        SUM(CASE WHEN completato = 0 THEN 1 ELSE 0 END) as aperti,
        SUM(CASE WHEN completato = 0 AND priorita = 'ALTA' THEN 1 ELSE 0 END) as alta_priorita
      FROM todo_items
    `;

    const params = [];
    if (progettoId) {
      sql += ' WHERE progetto_id = ?';
      params.push(progettoId);
    }

    const stats = await dbGet(sql, params);
    return stats;
  }
}

export default TodoItem;


