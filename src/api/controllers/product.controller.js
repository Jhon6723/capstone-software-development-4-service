const ProductService = require('../../app/services/product.service');
const { idParamSchema, createProductSchema, updateProductSchema, formatErrors, priceFilterSchema } = require('../../app/validators/product.validator');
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
     * Query params: q (string), limit (number), skip (number)
     */
    async searchProducts(req, res) {
        try {
            const { q, limit, skip } = req.query;
            const options = {};
            if (limit) options.limit = parseInt(limit, 10);
            if (skip) options.skip = parseInt(skip, 10);
            const results = await this.productService.searchProducts(q, options);
            res.status(200).json(results);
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
};

module.exports = ProductController;