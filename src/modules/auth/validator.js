const Joi = require('joi');

const registerSchema = {
  payload: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).max(50).required()
  })
};

const loginSchema = {
  payload: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required()
  })
};

const updateProfileSchema = {
  payload: Joi.object({
    name: Joi.string().min(2).max(100).optional(),
    email: Joi.string().email().optional()
  }).min(1) // At least one field required
};

module.exports = {
  registerSchema,
  loginSchema,
  updateProfileSchema
};
