const Joi = require('joi');

exports.sayHelloSchema = {
  query: Joi.object({
    name: Joi.string().min(1).max(50).optional()
  })
};