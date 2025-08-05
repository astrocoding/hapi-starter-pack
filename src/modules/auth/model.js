const BaseModel = require('../../utils/BaseModel');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');

class UserModel extends BaseModel {
  constructor() {
    super('users');
  }

  // Hash password sebelum create
  async create(data) {
    const hashedPassword = await bcrypt.hash(data.password, 10);
    return super.create({
      ...data,
      password: hashedPassword
    });
  }

  // Find user by email
  async findByEmail(email) {
    const users = await this.findAll({ email });
    return users[0] || null;
  }

  // Verify password
  async verifyPassword(plainPassword, hashedPassword) {
    return bcrypt.compare(plainPassword, hashedPassword);
  }

  // Generate JWT token
  generateToken(user) {
    const payload = {
      id: user.id,
      email: user.email,
      name: user.name
    };
    
    return jwt.sign(payload, process.env.JWT_SECRET, {
      expiresIn: '24h'
    });
  }

  // Update password
  async updatePassword(id, newPassword) {
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    return this.updateById(id, { password: hashedPassword });
  }
}

module.exports = new UserModel();
