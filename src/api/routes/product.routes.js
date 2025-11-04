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

/** * @route GET /
 * @description Get all products
 * @access Public
 */
router.get('/', (req, res) => productController.getAllProducts(req, res));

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
router.get('/',(req,res)=> productController.listProducts(req, res));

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


module.exports = router;
