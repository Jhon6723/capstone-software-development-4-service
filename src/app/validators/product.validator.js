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

// Scheme for validating price filters
const priceFilterSchema = Joi.object({
  minPrice: Joi.number().greater(0).optional().allow(''),
  maxPrice: Joi.number().greater(0).optional().allow(''),
}).custom((value, helpers) => {
  const { minPrice, maxPrice } = value;
  
  // If both are present, validate that minPrice <= maxPrice
  if (minPrice && maxPrice && parseFloat(minPrice) > parseFloat(maxPrice)) {
    return helpers.error('any.invalid', {
      message: 'minPrice must be less than or equal to maxPrice'
    });
  }
  
  return value;
}).options({ abortEarly: false, allowUnknown: false });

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
  priceFilterSchema,
  formatErrors,
};