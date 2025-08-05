const handler = require('./handler');
const validator = require('./validator');

module.exports = [
  {
    method: 'POST',
    path: '/products',
    handler: handler.createProduct,
    options: {
      validate: validator.createProductSchema,
      auth: 'jwt',
      tags: ['api', 'products'],
      description: 'Create new product'
    }
  },
  {
    method: 'GET',
    path: '/products',
    handler: handler.getAllProducts,
    options: {
      validate: validator.getProductsSchema,
      auth: false,
      tags: ['api', 'products'],
      description: 'Get all products with pagination'
    }
  },
  {
    method: 'GET',
    path: '/products/{id}',
    handler: handler.getProductById,
    options: {
      validate: validator.productParamsSchema,
      auth: false,
      tags: ['api', 'products'],
      description: 'Get product by ID'
    }
  },
  {
    method: 'PUT',
    path: '/products/{id}',
    handler: handler.updateProduct,
    options: {
      validate: {
        ...validator.updateProductSchema,
        ...validator.productParamsSchema
      },
      auth: 'jwt',
      tags: ['api', 'products'],
      description: 'Update product'
    }
  },
  {
    method: 'DELETE',
    path: '/products/{id}',
    handler: handler.deleteProduct,
    options: {
      validate: validator.productParamsSchema,
      auth: 'jwt',
      tags: ['api', 'products'],
      description: 'Delete product'
    }
  },
  {
    method: 'GET',
    path: '/products/my',
    handler: handler.getMyProducts,
    options: {
      validate: validator.getProductsSchema,
      auth: 'jwt',
      tags: ['api', 'products'],
      description: 'Get current user products'
    }
  }
];
