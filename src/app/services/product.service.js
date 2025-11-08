const ProductRepositoryImpl = require('../../infraestructure/database/product.repository.impl');

/**
 * Product Service - Handles business logic for product operations
 */
class ProductService {
    /**
     * Initialize ProductService with repository dependency
     */
    constructor() {
        this.productRepository = new ProductRepositoryImpl();
    }

    /**
     * Creates a new product with business logic validation
     * @param {Object} productData - Product data to create
     * @param {string} productData.name - Product name
     * @param {string} [productData.description] - Product description
     * @param {number} productData.price - Product price
     * @param {number} productData.stock - Product stock quantity
     * @param {string} productData.createdBy - User ID who created the product
     * @param {boolean} [productData.isActive] - Product active status
     * @param {string} productData.category - Product category
     * @returns {Promise<Object>} Created product object
     * @throws {Error} When product creation fails or validation errors
     */
    async createProduct(productData) {
        try {
            const { name, description, price, stock, createdBy, isActive, category } = productData;
            const existingProduct = await this.productRepository.findByNameAndCreator(name, createdBy);
            if (existingProduct) {
                return {
                    success: false,
                    message: 'Product with the same name already exists for this user.'
                };
            }
            const newProduct = await this.productRepository.create({
                name,
                description,
                price,
                stock,
                createdBy,
                isActive,
                category
            });
            return {
                success: true,
                data: newProduct
            };
        } catch (error) {
            throw error;
        }
    };

    /**
     * Retrieves all products
     * @returns {Promise<Array>} Array of all products
     * @throws {Error} When retrieval operation fails
     */
    async getAllProducts() {
        try {
            const products = await this.productRepository.getAllProducts();
            return products;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Retrieves a product by its ID
     * @param {string} id - Product ID to search for
     * @returns {Promise<Object|null>} Product object if found, null otherwise
     * @throws {Error} When database query fails
     */
    async getProductById(id) {
        try {
            const product = await this.productRepository.findById(id);
            return product;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Updates an existing product with business logic validation
     * @param {string} id - Product ID to update
     * @param {Object} updateData - Data to update
     * @param {string} [updateData.name] - New product name
     * @param {string} [updateData.description] - New product description
     * @param {number} [updateData.price] - New product price
     * @param {number} [updateData.stock] - New product stock quantity
     * @param {boolean} [updateData.isActive] - New active status
     * @returns {Promise<Object|null>} Updated product object if found, null otherwise
     * @throws {Error} When update operation fails or validation errors
     */
    async updateProduct(id, updateData) {
        try {
            const { name, description, price, stock, isActive } = updateData;
            const updatedProduct = await this.productRepository.update(id, {
                name,
                description,
                price,
                stock,
                isActive
            });
            return updatedProduct;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Deletes a product by its ID
     * @param {string} id - Product ID to delete
     * @returns {Promise<boolean>} True if product was deleted, false if not found
     * @throws {Error} When delete operation fails
     */
    async deleteProduct(id) {
        try {
            const deleted = await this.productRepository.delete(id);
            return deleted;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Search products by a text query
     * @param {string} query - Text query to search
     * @param {Object} [options] - Optional pagination/sort options
     * @returns {Promise<Array>} Array of matching products
     */
    async searchProducts(query, options = {}) {
        try {
            const results = await this.productRepository.search(query, options);
            return results;
        } catch (error) {
            throw error;
        }
    };

    async listProducts(options = {}) {
        try {
            const page = parseInt(options.page, 10) || 1;
            const limit = parseInt(options.limit, 10) || 12;

            const validPage = page < 1 ? 1 : page;
            const validLimit = limit < 1 ? 12 : limit > 100 ? 100 : limit;
            const skip = (validPage - 1) * validLimit;

            const repoOptions = {
                ...options,
                limit: validLimit,
                skip
            };

            const { products, total } = await this.productRepository.findAll(repoOptions);
            const pages = total === 0 ? 0 : Math.ceil(total / validLimit);

            return {
                products,
                pagination: {
                    page: validPage,
                    limit: validLimit,
                    total,
                    pages
                }
            };
        } catch (error) {
            throw error;
        }
    }

    async getCategories() {
        try {
            const categories = await this.productRepository.getCategories();
            return categories;
        } catch (error) {
            throw error;
        }
    }
};

module.exports = ProductService;