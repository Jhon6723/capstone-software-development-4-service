const ProductRepository = require('../../app/interfaces/product.repository');
const Product = require('../../domain/entities/product.entity');

/**
 * MongoDB implementation of ProductRepository
 */
class ProductRepositoryImpl extends ProductRepository {
    /**
     * Creates a new product in the database
     * @param {Object} productData - Product data to create
     * @returns {Promise<Object>} Created product with generated ID
     */
    async create(productData) {
        try {
            const product = new Product(productData);
            const savedProduct = await product.save();
            return savedProduct;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Finds a product by its ID
     * @param {string} id - Product ID to search for
     * @returns {Promise<Object|null>} Product object if found, null otherwise
     */
    async findById(id) {
        try {
            const product = await Product.findById(id);
            return product;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Updates an existing product
     * @param {string} id - Product ID to update
     * @param {Object} updateData - Data to update
     * @returns {Promise<Object|null>} Updated product object if found, null otherwise
     */
    async update(id, updateData) {
        try {
            const updatedProduct = await Product.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
            return updatedProduct;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Deletes a product by its ID (hard delete)
     * @param {string} id - Product ID to delete
     * @returns {Promise<boolean>} True if product was deleted, false if not found
     */
    async delete(id) {
        try {
            const result = await Product.findByIdAndDelete(id);
            return !!result;
        } catch (error) {
            throw error;    
        }
    };
};

module.exports = ProductRepositoryImpl;