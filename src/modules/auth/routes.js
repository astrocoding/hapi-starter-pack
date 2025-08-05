const handler = require('./handler');
const validator = require('./validator');

module.exports = [
  {
    method: 'POST',
    path: '/auth/register',
    handler: handler.register,
    options: {
      validate: validator.registerSchema,
      auth: false,
      tags: ['api', 'auth'],
      description: 'Register new user'
    }
  },
  {
    method: 'POST',
    path: '/auth/login',
    handler: handler.login,
    options: {
      validate: validator.loginSchema,
      auth: false,
      tags: ['api', 'auth'],
      description: 'Login user'
    }
  },
  {
    method: 'GET',
    path: '/auth/profile',
    handler: handler.getProfile,
    options: {
      auth: 'jwt',
      tags: ['api', 'auth'],
      description: 'Get current user profile'
    }
  },
  {
    method: 'PUT',
    path: '/auth/profile',
    handler: handler.updateProfile,
    options: {
      validate: validator.updateProfileSchema,
      auth: 'jwt',
      tags: ['api', 'auth'],
      description: 'Update user profile'
    }
  }
];
