const Joi = require('joi');

/**
 * Validator for image upload operations
 */

// Schema for validating image upload requests
const uploadImagesSchema = Joi.object({
  id: Joi.string().hex().length(24).required().messages({
    'string.hex': 'Product ID must be a valid hexadecimal string',
    'string.length': 'Product ID must be 24 characters long',
    'any.required': 'Product ID is required'
  })
}).options({ abortEarly: false, allowUnknown: false });

// Schema for validating image deletion requests
const deleteImageSchema = Joi.object({
  id: Joi.string().hex().length(24).required().messages({
    'string.hex': 'Product ID must be a valid hexadecimal string',
    'string.length': 'Product ID must be 24 characters long',
    'any.required': 'Product ID is required'
  }),
  imageId: Joi.string().pattern(/^[0-9]+-[0-9]+\.(jpg|jpeg|png|webp)$/).required().messages({
    'string.pattern.base': 'Image ID must be in format: timestamp-randomId.extension',
    'any.required': 'Image ID is required'
  })
}).options({ abortEarly: false, allowUnknown: false });

// Validation for maximum images per product
const validateMaxImages = (currentImages, newImagesCount) => {
  const maxImages = 5;
  const totalAfterUpload = currentImages.length + newImagesCount;
  
  if (totalAfterUpload > maxImages) {
    throw new Error(`Maximum ${maxImages} images allowed per product. Currently have ${currentImages.length}, trying to add ${newImagesCount}.`);
  }
  
  return true;
};

// Validation for image file properties (to use with Multer errors)
const validateImageFile = (file) => {
  if (!file) {
    throw new Error('No file provided');
  }

  const allowedMimes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp'];
  if (!allowedMimes.includes(file.mimetype)) {
    throw new Error('Invalid file type. Only JPEG, JPG, PNG and WebP are allowed.');
  }

  const maxSize = 5 * 1024 * 1024; // 5MB
  if (file.size > maxSize) {
    throw new Error('File size exceeds 5MB limit.');
  }

  return true;
};

// Format validation errors consistently
function formatErrors(error) {
  if (error.details) {
    return error.details.map(d => ({
      field: d.path.join('.'),
      message: d.message,
    }));
  }
  
  // For custom errors
  return [{ field: 'image', message: error.message }];
}

module.exports = {
  uploadImagesSchema,
  deleteImageSchema,
  validateMaxImages,
  validateImageFile,
  formatErrors
};