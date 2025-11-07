const Joi = require('joi');

const idParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

const createProductSchema = Joi.object({
  name: Joi.string().min(1).required(),
  description: Joi.string().allow('').optional(),
  price: Joi.number().greater(0).required(),
  stock: Joi.number().integer().min(0).required(),
  category: Joi.string().min(1).optional(),
}).options({ abortEarly: false, allowUnknown: false });

const updateProductSchema = Joi.object({
  name: Joi.string().min(1),
  description: Joi.string().allow(''),
  price: Joi.number().greater(0),
  stock: Joi.number().integer().min(0),
}).min(1).options({ abortEarly: false, allowUnknown: false });

function formatErrors(error) {
  return error.details.map(d => ({
    field: d.path.join('.'),
    message: d.message,
  }));
}

module.exports = {
  idParamSchema,
  createProductSchema,
  updateProductSchema,
  formatErrors,
};