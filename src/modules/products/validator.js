const Joi = require('joi');

const createProductSchema = {
  payload: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    description: Joi.string().max(1000).optional(),
    price: Joi.number().positive().precision(2).required(),
    stock: Joi.number().integer().min(0).optional().default(0)
  })
};

const updateProductSchema = {
  payload: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    description: Joi.string().max(1000).optional(),
    price: Joi.number().positive().precision(2).optional(),
    stock: Joi.number().integer().min(0).optional()
  }).min(1) // At least one field required
};

const getProductsSchema = {
  query: Joi.object({
    page: Joi.number().integer().min(1).optional().default(1),
    limit: Joi.number().integer().min(1).max(100).optional().default(10)
  })
};

const productParamsSchema = {
  params: Joi.object({
    id: Joi.number().integer().positive().required()
  })
};

module.exports = {
  createProductSchema,
  updateProductSchema,
  getProductsSchema,
  productParamsSchema
};
