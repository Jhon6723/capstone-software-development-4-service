const ProductService = require('../../app/services/product.service');
const { idParamSchema, createProductSchema, updateProductSchema, formatErrors, priceFilterSchema } = require('../../app/validators/product.validator');
const { uploadImagesSchema, deleteImageSchema, validateImageFile, formatErrors: formatImageErrors } = require('../../app/validators/image.validator');
const upload = require('../middlewares/upload.middleware');

/**
 * Product Controller - Handles HTTP requests for product operations
 */
class ProductController {
    /**
     * Initialize ProductController with service dependency
     */
    constructor() {
        this.productService = new ProductService();
    }

    /**
     * Creates a new product
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async createProduct(req, res) {
        try {
          const {error, value} = createProductSchema.validate(req.body);
          if (error){
            return res.status(400).json({success: false, errors: formatErrors(error)});
          }

          const productData = {...value, createdBy: req.user.id};
          const newProduct = await this.productService.createProduct(productData);
          if (!newProduct.success){
            return res.status(409).json({ success: false, message: newProduct.message });
          }
          return res.status(201).json(newProduct);
        } catch (error) {
          return res.status(500).json({ error: error.message });
        };
    };

    /**
     * Retrieves all products
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async getAllProducts(req, res) {
        try {
            const products = await this.productService.getAllProducts();
            return res.status(200).json(products);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    };

    /**
     * Retrieves a product by ID
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async getProductById(req, res) {
        try {
          const { error } = idParamSchema.validate(req.params);
          if(error) {
            return res.status(400).json({ success: false, errors: formatErrors(error)});
          }  
            const { id } = req.params;
            const product = await this.productService.getProductById(id);
            if (product) {
            return res.status(200).json(product);
            } else {
              return res.status(404).json({ message: 'Product not found' });
            }
        } catch (error) {
          return res.status(500).json({ error: error.message });
        };
    };

    /**
     * Search products by text query
     * Query params: search (string), limit (number), skip (number)
     */
    async searchProducts(req, res) {
        try {
            const { search, limit, skip } = req.query;
            if (!search || search.trim() === '') {
                return res.status(400).json({ 
                    success: false, 
                    message: 'search term is required' 
                });
            }

            const options = {};
            if (limit) options.limit = parseInt(limit, 10);
            if (skip) options.skip = parseInt(skip, 10);
            
            const results = await this.productService.searchProducts(search, options);
            
            return res.status(200).json({
                success: true,
                data: results,
                count: results.length,
                query: search.trim()
            });
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    };

    async listProducts(req, res) {
        try {
            const { page, limit, sortBy, order, category, minPrice, maxPrice } = req.query;

            const priceValidation = priceFilterSchema.validate({ minPrice, maxPrice });
            if (priceValidation.error) {
                return res.status(400).json({ success: false, errors: formatErrors(priceValidation.error) });
            }

            const options = {};

            if (page) options.page = parseInt(page, 10);
            if (limit) options.limit = parseInt(limit, 10);
            if (category) options.category = category;

            const parsedMin = minPrice !== undefined ? parseFloat(minPrice) : undefined;
            const parsedMax = maxPrice !== undefined ? parseFloat(maxPrice) : undefined;
            if (!Number.isNaN(parsedMin)) options.minPrice = parsedMin;
            if (!Number.isNaN(parsedMax)) options.maxPrice = parsedMax;

            if (sortBy) {
                const sortOrder = order === 'asc' ? 1 : -1;
                options.sort = { [sortBy]: sortOrder };
            }

            const result = await this.productService.listProducts(options);

            return res.status(200).json({
                data: result.products,
                pagination: result.pagination
            });
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    async getCategories(req, res) {
        try {
            const categories = await this.productService.getCategories();
            res.status(200).json(categories);
        } catch (error) {
            res.status(500).json({ error: error.message });
        }
    }

    /**
     * Updates an existing product
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async updateProduct(req, res) {
        try {
          const paramResult = idParamSchema.validate(req.params);
          if (paramResult.error){
            return res.status(400).json({success: false, errors: formatErrors(paramResult.error)});
          }

          const bodyResult = updateProductSchema.validate(req.body);
          if (bodyResult.error) {
            return res.status(400).json ({success: false, errors:formatErrors(bodyResult.error)});
          }
            const { id } = req.params;
            const updateData = bodyResult.value;
            const updatedProduct = await this.productService.updateProduct(id, updateData);
            if (updatedProduct) {
             return res.status(200).json(updatedProduct);
            } else {
             return res.status(404).json({ message: 'Product not found' });
            }
        } catch (error) {
             return res.status(500).json({ error: error.message });
        };
    };

    /**
     * Deletes a product by ID
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async deleteProduct(req, res) {
        try {
          const {error} = idParamSchema.validate(req.params);
          if (error){
            return res.status(400).json({success: false, errors: formatErrors(error) });
          }
            const { id } = req.params;
            const deleted = await this.productService.deleteProduct(id);
            if (deleted) {
             return res.status(204).send();
            } else {
             return res.status(404).json({ message: 'Product not found' });
            }
        } catch (error) {
          return res.status(500).json({ error: error.message });
        };
    };

    /**
     * Upload images to a product
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async uploadProductImages(req, res) {
        try {
            // Validate product ID
            const { error } = uploadImagesSchema.validate(req.params);
            if (error) {
                return res.status(400).json({ success: false, errors: formatImageErrors(error) });
            }

            const { id } = req.params;

            // Verify product ownership
            const isOwner = await this.productService.verifyProductOwnership(id, req.user.id);
            if (!isOwner) {
                return res.status(403).json({ 
                    success: false, 
                    message: 'Access denied. You can only upload images to your own products.' 
                });
            }

            // Check if files were uploaded
            if (!req.files || req.files.length === 0) {
                return res.status(400).json({ 
                    success: false, 
                    message: 'No files uploaded. Please select at least one image.' 
                });
            }

            // Validate each file
            for (const file of req.files) {
                try {
                    validateImageFile(file);
                } catch (validationError) {
                    return res.status(400).json({ 
                        success: false, 
                        message: validationError.message 
                    });
                }
            }

            // Get base URL for constructing image URLs
            const baseUrl = `${req.protocol}://${req.get('host')}`;

            // Upload images
            const result = await this.productService.uploadProductImages(id, req.files, baseUrl);
            
            if (!result.success) {
                return res.status(404).json(result);
            }

            return res.status(200).json(result);
        } catch (error) {
            if (error.message.includes('Maximum')) {
                return res.status(400).json({ 
                    success: false, 
                    message: error.message 
                });
            }
            return res.status(500).json({ error: error.message });
        }
    }

    /**
     * Delete an image from a product
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async deleteProductImage(req, res) {
        try {
            // Validate parameters
            const { error } = deleteImageSchema.validate(req.params);
            if (error) {
                return res.status(400).json({ success: false, errors: formatImageErrors(error) });
            }

            const { id, imageId } = req.params;

            // Verify product ownership
            const isOwner = await this.productService.verifyProductOwnership(id, req.user.id);
            if (!isOwner) {
                return res.status(403).json({ 
                    success: false, 
                    message: 'Access denied. You can only delete images from your own products.' 
                });
            }

            // Construct full image URL from imageId (filename)
            const baseUrl = `${req.protocol}://${req.get('host')}`;
            const imageUrl = `${baseUrl}/uploads/products/${id}/${imageId}`;

            // Delete image
            const result = await this.productService.deleteProductImage(id, imageUrl);
            
            if (!result.success) {
                return res.status(404).json(result);
            }

            return res.status(200).json(result);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    /**
     * Get all images for a product
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async getProductImages(req, res) {
        try {
            // Validate product ID
            const { error } = uploadImagesSchema.validate(req.params);
            if (error) {
                return res.status(400).json({ success: false, errors: formatImageErrors(error) });
            }

            const { id } = req.params;

            // Get product images
            const result = await this.productService.getProductImages(id);
            
            if (!result.success) {
                return res.status(404).json(result);
            }

            return res.status(200).json(result);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    /**
     * Multer error handler middleware
     */
    handleUploadError(error, req, res, next) {
        if (error instanceof multer.MulterError) {
            if (error.code === 'LIMIT_FILE_SIZE') {
                return res.status(400).json({
                    success: false,
                    message: 'File too large. Maximum size is 5MB.'
                });
            }
            if (error.code === 'LIMIT_FILE_COUNT') {
                return res.status(400).json({
                    success: false,
                    message: 'Too many files. Maximum 5 images allowed.'
                });
            }
            if (error.code === 'LIMIT_UNEXPECTED_FILE') {
                return res.status(400).json({
                    success: false,
                    message: 'Unexpected field name for file upload.'
                });
            }
        }
        
        if (error.message.includes('Invalid file type')) {
            return res.status(400).json({
                success: false,
                message: error.message
            });
        }

        return res.status(500).json({
            success: false,
            message: 'Upload failed due to server error.'
        });
    }
};

// Export upload middleware for use in routes
ProductController.upload = upload;

module.exports = ProductController;