const Hapi = require('@hapi/hapi');
const modules = require('../modules');
const { testConnection } = require('./database');
const { authMiddleware, loggingMiddleware, validationMiddleware } = require('../utils/middleware');

const init = async () => {
  // Test database connection first
  const dbConnected = await testConnection();
  if (!dbConnected) {
    console.error('❌ Cannot start server without database connection');
    process.exit(1);
  }

  const server = Hapi.server({ 
    port: process.env.PORT || 3000, 
    host: 'localhost',
    routes: {
      cors: {
        origin: ['*'], // Allow all origins in development
        headers: ['Accept', 'Authorization', 'Content-Type', 'If-None-Match'],
        additionalHeaders: ['cache-control', 'x-requested-with']
      }
    }
  });

  // Register middleware plugins
  await server.register([
    loggingMiddleware,
    validationMiddleware,
    authMiddleware
  ]);

  // Register modules
  await server.register(modules);

  await server.start();
  console.log(`🚀 Server running at ${server.info.uri}`);
  console.log(`📚 Available endpoints:`);
  console.log(`   POST /auth/register - Register new user`);
  console.log(`   POST /auth/login - Login user`);
  console.log(`   GET  /auth/profile - Get user profile (auth required)`);
  console.log(`   PUT  /auth/profile - Update user profile (auth required)`);
  console.log(`   GET  /products - Get all products`);
  console.log(`   POST /products - Create product (auth required)`);
  console.log(`   GET  /products/{id} - Get product by ID`);
  console.log(`   PUT  /products/{id} - Update product (auth required)`);
  console.log(`   DELETE /products/{id} - Delete product (auth required)`);
  console.log(`   GET  /products/my - Get my products (auth required)`);
  console.log(`   GET  /hello - Hello endpoint`);
};

module.exports = { init };