const Boom = require('@hapi/boom');
const productModel = require('./model');

/**
 * Create new product
 */
const createProduct = async (request, h) => {
  try {
    const userId = request.auth.credentials.id;
    const { name, description, price, stock } = request.payload;
    
    const product = await productModel.create({
      name,
      description,
      price,
      stock: stock || 0,
      user_id: userId
    });
    
    return h.response({
      message: 'Product created successfully',
      data: product
    }).code(201);
    
  } catch (error) {
    throw Boom.internal('Failed to create product');
  }
};

/**
 * Get all products with pagination
 */
const getAllProducts = async (request, h) => {
  try {
    const { page = 1, limit = 10 } = request.query;
    const offset = (page - 1) * limit;
    
    const products = await productModel.findAllWithUser({}, limit, offset);
    const total = await productModel.count();
    
    return {
      message: 'Products retrieved successfully',
      data: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
    
  } catch (error) {
    throw Boom.internal('Failed to get products');
  }
};

/**
 * Get product by ID
 */
const getProductById = async (request, h) => {
  try {
    const { id } = request.params;
    const product = await productModel.findByIdWithUser(id);
    
    if (!product) {
      throw Boom.notFound('Product not found');
    }
    
    return {
      message: 'Product retrieved successfully',
      data: product
    };
    
  } catch (error) {
    if (error.isBoom) throw error;
    throw Boom.internal('Failed to get product');
  }
};

/**
 * Update product
 */
const updateProduct = async (request, h) => {
  try {
    const { id } = request.params;
    const userId = request.auth.credentials.id;
    const updateData = request.payload;
    
    // Check if product exists and belongs to user
    const existingProduct = await productModel.findById(id);
    if (!existingProduct) {
      throw Boom.notFound('Product not found');
    }
    
    if (existingProduct.user_id !== userId) {
      throw Boom.forbidden('You can only update your own products');
    }
    
    const updatedProduct = await productModel.updateById(id, updateData);
    
    return {
      message: 'Product updated successfully',
      data: updatedProduct
    };
    
  } catch (error) {
    if (error.isBoom) throw error;
    throw Boom.internal('Failed to update product');
  }
};

/**
 * Delete product
 */
const deleteProduct = async (request, h) => {
  try {
    const { id } = request.params;
    const userId = request.auth.credentials.id;
    
    // Check if product exists and belongs to user
    const existingProduct = await productModel.findById(id);
    if (!existingProduct) {
      throw Boom.notFound('Product not found');
    }
    
    if (existingProduct.user_id !== userId) {
      throw Boom.forbidden('You can only delete your own products');
    }
    
    const deleted = await productModel.deleteById(id);
    
    if (!deleted) {
      throw Boom.internal('Failed to delete product');
    }
    
    return h.response({
      message: 'Product deleted successfully'
    }).code(204);
    
  } catch (error) {
    if (error.isBoom) throw error;
    throw Boom.internal('Failed to delete product');
  }
};

/**
 * Get current user's products
 */
const getMyProducts = async (request, h) => {
  try {
    const userId = request.auth.credentials.id;
    const { page = 1, limit = 10 } = request.query;
    const offset = (page - 1) * limit;
    
    const products = await productModel.findByUserId(userId, limit, offset);
    const total = await productModel.count({ user_id: userId });
    
    return {
      message: 'Your products retrieved successfully',
      data: products,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        totalPages: Math.ceil(total / limit)
      }
    };
    
  } catch (error) {
    throw Boom.internal('Failed to get your products');
  }
};

module.exports = {
  createProduct,
  getAllProducts,
  getProductById,
  updateProduct,
  deleteProduct,
  getMyProducts
};
