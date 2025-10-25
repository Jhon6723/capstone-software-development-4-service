const ProductService = require('../../app/services/product.service');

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
            const productData = req.body;
            const newProduct = await this.productService.createProduct(productData);
            res.status(201).json(newProduct);
        } catch (error) {
            res.status(500).json({ error: error.message });
        };
    };

    /**
     * Retrieves a product by ID
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async getProductById(req, res) {
        try {
            const { id } = req.params;
            const product = await this.productService.getProductById(id);
            if (product) {
                res.status(200).json(product);
            } else {
                res.status(404).json({ message: 'Product not found' });
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        };
    };

    /**
     * Updates an existing product
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async updateProduct(req, res) {
        try {
            const { id } = req.params;
            const updateData = req.body;
            const updatedProduct = await this.productService.updateProduct(id, updateData);
            if (updatedProduct) {
                res.status(200).json(updatedProduct);
            } else {
                res.status(404).json({ message: 'Product not found' });
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        };
    };

    /**
     * Deletes a product by ID
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async deleteProduct(req, res) {
        try {
            const { id } = req.params;
            const deleted = await this.productService.deleteProduct(id);
            if (deleted) {
                res.status(204).send();
            } else {
                res.status(404).json({ message: 'Product not found' });
            }
        } catch (error) {
            res.status(500).json({ error: error.message });
        };
    };
};

module.exports = ProductController;