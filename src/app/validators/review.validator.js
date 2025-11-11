const Joi = require('joi');

/**
 * Validates MongoDB ObjectId in request params
 */
const idParamSchema = Joi.object({
  id: Joi.string().hex().length(24).required(),
});

/**
 * Validates review creation request body
 */
const createReviewSchema = Joi.object({
  productId: Joi.string().hex().length(24).required(),
  sellerId: Joi.string().hex().length(24).required(),
  ratingProduct: Joi.number().integer().min(1).max(5).required(),
  ratingSeller: Joi.number().integer().min(1).max(5).required(),
}).options({ abortEarly: false, allowUnknown: false });

/**
 * Validates review update request body
 */
const updateReviewSchema = Joi.object({
  ratingProduct: Joi.number().integer().min(1).max(5),
  ratingSeller: Joi.number().integer().min(1).max(5),
}).min(1).options({ abortEarly: false, allowUnknown: false });

/**
 * Formats Joi validation errors into a consistent structure
 * @param {Object} error - Joi validation error object
 * @returns {Array} Array of formatted error objects
 */
function formatErrors(error) {
  return error.details.map(d => ({
    field: d.path.join('.'),
    message: d.message,
  }));
}

module.exports = {
  idParamSchema,
  createReviewSchema,
  updateReviewSchema,
  formatErrors,
};
