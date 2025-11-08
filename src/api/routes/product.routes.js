const express = require('express');
const ProductController = require('../controllers/product.controller');
const AuthMiddleware = require('../middlewares/auth.middleware');

/**
 * Product Routes - Defines HTTP endpoints for product operations
 * Base path: /api/products
 */
const router = express.Router();
const productController = new ProductController();
const authMiddleware = new AuthMiddleware();


/**
 * @route POST /
 * @description Create a new product
 * @access Private
 */
router.post(
    '/', authMiddleware.authenticate,
    authMiddleware.authorize(['seller', 'admin']),
    (req, res) => productController.createProduct(req, res)
)

/**
 * @route GET /
 * @description List products with optional filters (?category, ?limit, ?skip, ?sortBy, ?order)
 * @access Public
 */
router.get('/', (req, res) => productController.listProducts(req, res));

/**
 * @route GET /categories
 * @description Get all product categories with count
 * @access Public
 */
router.get('/categories', (req, res) => productController.getCategories(req, res));

/**
 * @route GET /search
 * @description Search products by text query
 * @access Public
 */
router.get('/search', (req, res) => productController.searchProducts(req, res));

/**
 * @route GET /:id
 * @description Get product by ID
 * @param {string} id - Product ID
 * @access Private
 */
router.get('/:id',authMiddleware.authenticate, (req, res) => productController.getProductById(req, res));

/**
 * @route PUT /:id
 * @description Update product by ID
 * @param {string} id - Product ID
 * @access Private
 */
router.put(
    '/:id',authMiddleware.authenticate,
    authMiddleware.authorize(['seller','admin']),
    (req, res) => productController.updateProduct(req, res)
)


/**
 * @route DELETE /:id
 * @description Delete product by ID
 * @param {string} id - Product ID
 * @access Private
 */

router.delete(
    '/:id',authMiddleware.authenticate,
    authMiddleware.authorize(['seller','admin']),
    (req, res) => productController.deleteProduct(req, res)
)

/**
 * @route POST /:id/images
 * @description Upload images to a product
 * @param {string} id - Product ID
 * @access Private
 */
router.post(
    '/:id/images',
    authMiddleware.authenticate,
    authMiddleware.authorize(['seller', 'admin']),
    ProductController.upload.array('images', 5), // 'images' field name, max 5 files
    (req, res) => productController.uploadProductImages(req, res),
    (error, req, res, next) => productController.handleUploadError(error, req, res, next)
);

/**
 * @route GET /:id/images
 * @description Get all images for a product
 * @param {string} id - Product ID
 * @access Public
 */
router.get('/:id/images', (req, res) => productController.getProductImages(req, res));

/**
 * @route DELETE /:id/images/:imageId
 * @description Delete a specific image from a product
 * @param {string} id - Product ID
 * @param {string} imageId - Image filename (e.g., 1234567890-image.jpg)
 * @access Private
 */
router.delete(
    '/:id/images/:imageId',
    authMiddleware.authenticate,
    authMiddleware.authorize(['seller', 'admin']),
    (req, res) => productController.deleteProductImage(req, res)
);

module.exports = router;
