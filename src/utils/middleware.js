const jwt = require('jsonwebtoken');
const Boom = require('@hapi/boom');

/**
 * Middleware untuk Authentication
 * Fungsi: Memverifikasi JWT token pada setiap request yang memerlukan auth
 * Pengaruh: Hanya user yang login yang bisa akses endpoint terproteksi
 */
const authMiddleware = {
  name: 'auth-middleware',
  register: async (server) => {
    // Authentication scheme
    server.auth.scheme('jwt', () => {
      return {
        authenticate: async (request, h) => {
          try {
            const authorization = request.headers.authorization;
            
            if (!authorization || !authorization.startsWith('Bearer ')) {
              throw Boom.unauthorized('Missing or invalid authorization header');
            }
            
            const token = authorization.substring(7); // Remove 'Bearer '
            const decoded = jwt.verify(token, process.env.JWT_SECRET);
            
            // Set user credentials untuk digunakan di handler
            return h.authenticated({ credentials: decoded });
            
          } catch (error) {
            if (error.name === 'JsonWebTokenError') {
              throw Boom.unauthorized('Invalid token');
            }
            if (error.name === 'TokenExpiredError') {
              throw Boom.unauthorized('Token expired');
            }
            throw error;
          }
        }
      };
    });

    // Register strategy
    server.auth.strategy('jwt', 'jwt');
  }
};

/**
 * Middleware untuk Request Logging
 * Fungsi: Log semua request masuk dengan detail waktu, method, path, dan response time
 * Pengaruh: Memudahkan debugging dan monitoring
 */
const loggingMiddleware = {
  name: 'logging-middleware',
  register: async (server) => {
    // Log request start
    server.ext('onRequest', (request, h) => {
      request.info.startTime = Date.now();
      console.log(`📥 ${new Date().toISOString()} - ${request.method.toUpperCase()} ${request.path}`);
      return h.continue;
    });

    // Log response
    server.ext('onPreResponse', (request, h) => {
      const responseTime = Date.now() - request.info.startTime;
      const statusCode = request.response.isBoom 
        ? request.response.output.statusCode 
        : request.response.statusCode;
      
      const logLevel = statusCode >= 400 ? '❌' : '✅';
      
      console.log(`${logLevel} ${new Date().toISOString()} - ${request.method.toUpperCase()} ${request.path} - ${statusCode} - ${responseTime}ms`);
      
      return h.continue;
    });
  }
};

/**
 * Middleware untuk Validation Error Handling
 * Fungsi: Menangani dan memformat error validation menjadi response yang user-friendly
 * Pengaruh: Error message lebih jelas dan konsisten
 */
const validationMiddleware = {
  name: 'validation-middleware',
  register: async (server) => {
    server.ext('onPreResponse', (request, h) => {
      const response = request.response;
      
      // Handle Joi validation errors
      if (response.isBoom && response.output.statusCode === 400) {
        if (response.data && response.data.isJoi) {
          const errorMessage = response.data.details
            .map(detail => detail.message)
            .join(', ');
          
          return h.response({
            error: 'Validation Error',
            message: errorMessage,
            statusCode: 400
          }).code(400);
        }
      }
      
      return h.continue;
    });
  }
};

module.exports = {
  authMiddleware,
  loggingMiddleware,
  validationMiddleware
};
