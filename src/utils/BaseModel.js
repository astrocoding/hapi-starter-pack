const { pool } = require('../config/database');

/**
 * Base Model Class - DRY principle untuk operasi database umum
 */
class BaseModel {
  constructor(tableName) {
    this.table = tableName;
  }

  // CREATE - Insert data
  async create(data) {
    const fields = Object.keys(data).join(', ');
    const placeholders = Object.keys(data).map(() => '?').join(', ');
    const values = Object.values(data);
    
    const query = `INSERT INTO ${this.table} (${fields}) VALUES (${placeholders})`;
    const [result] = await pool.execute(query, values);
    
    return { id: result.insertId, ...data };
  }

  // READ - Get all with optional conditions
  async findAll(conditions = {}, limit = null, offset = 0) {
    let query = `SELECT * FROM ${this.table}`;
    const values = [];

    if (Object.keys(conditions).length > 0) {
      const whereClause = Object.keys(conditions)
        .map(key => `${key} = ?`)
        .join(' AND ');
      query += ` WHERE ${whereClause}`;
      values.push(...Object.values(conditions));
    }

    if (limit) {
      query += ` LIMIT ? OFFSET ?`;
      values.push(limit, offset);
    }

    const [rows] = await pool.execute(query, values);
    return rows;
  }

  // READ - Get by ID
  async findById(id) {
    const query = `SELECT * FROM ${this.table} WHERE id = ?`;
    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  // UPDATE - Update by ID
  async updateById(id, data) {
    const fields = Object.keys(data).map(key => `${key} = ?`).join(', ');
    const values = [...Object.values(data), id];
    
    const query = `UPDATE ${this.table} SET ${fields} WHERE id = ?`;
    const [result] = await pool.execute(query, values);
    
    if (result.affectedRows === 0) {
      return null;
    }
    
    return this.findById(id);
  }

  // DELETE - Delete by ID
  async deleteById(id) {
    const query = `DELETE FROM ${this.table} WHERE id = ?`;
    const [result] = await pool.execute(query, [id]);
    
    return result.affectedRows > 0;
  }

  // COUNT - Count records
  async count(conditions = {}) {
    let query = `SELECT COUNT(*) as total FROM ${this.table}`;
    const values = [];

    if (Object.keys(conditions).length > 0) {
      const whereClause = Object.keys(conditions)
        .map(key => `${key} = ?`)
        .join(' AND ');
      query += ` WHERE ${whereClause}`;
      values.push(...Object.values(conditions));
    }

    const [rows] = await pool.execute(query, values);
    return rows[0].total;
  }
}

module.exports = BaseModel;
