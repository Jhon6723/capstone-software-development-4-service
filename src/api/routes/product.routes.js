const express = require('express');
const ProductController = require('../controllers/product.controller');

/**
 * Product Routes - Defines HTTP endpoints for product operations
 * Base path: /api/products
 */

const router = express.Router();
const productController = new ProductController();

/**
 * @route POST /
 * @description Create a new product
 * @access Public
 */
router.post('/', (req, res) => productController.createProduct(req, res));

/**
 * @route GET /:id
 * @description Get product by ID
 * @param {string} id - Product ID
 * @access Public
 */
router.get('/:id', (req, res) => productController.getProductById(req, res));

/**
 * @route PUT /:id
 * @description Update product by ID
 * @param {string} id - Product ID
 * @access Public
 */
router.put('/:id', (req, res) => productController.updateProduct(req, res));

/**
 * @route DELETE /:id
 * @description Delete product by ID
 * @param {string} id - Product ID
 * @access Public
 */
router.delete('/:id', (req, res) => productController.deleteProduct(req, res));

module.exports = router;
