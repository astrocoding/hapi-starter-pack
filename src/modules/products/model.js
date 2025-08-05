const BaseModel = require('../../utils/BaseModel');
const { pool } = require('../../config/database');

class ProductModel extends BaseModel {
  constructor() {
    super('products');
  }

  // Get products with user information
  async findAllWithUser(conditions = {}, limit = null, offset = 0) {
    let query = `
      SELECT p.*, u.name as owner_name, u.email as owner_email
      FROM ${this.table} p
      LEFT JOIN users u ON p.user_id = u.id
    `;
    
    const values = [];

    if (Object.keys(conditions).length > 0) {
      const whereClause = Object.keys(conditions)
        .map(key => `p.${key} = ?`)
        .join(' AND ');
      query += ` WHERE ${whereClause}`;
      values.push(...Object.values(conditions));
    }

    query += ` ORDER BY p.created_at DESC`;

    if (limit) {
      query += ` LIMIT ? OFFSET ?`;
      values.push(limit, offset);
    }

    const [rows] = await pool.execute(query, values);
    return rows;
  }

  // Get product by ID with user information
  async findByIdWithUser(id) {
    const query = `
      SELECT p.*, u.name as owner_name, u.email as owner_email
      FROM ${this.table} p
      LEFT JOIN users u ON p.user_id = u.id
      WHERE p.id = ?
    `;
    
    const [rows] = await pool.execute(query, [id]);
    return rows[0] || null;
  }

  // Get user's products
  async findByUserId(userId, limit = null, offset = 0) {
    return this.findAll({ user_id: userId }, limit, offset);
  }
}

module.exports = new ProductModel();
