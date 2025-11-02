/**
 * Product Repository Interface
 * Defines the contract for product data access operations
 */
class ProductRepository {
    /**
     * Creates a new product in the database
     * @param {Object} product - Product data to create
     * @param {string} product.name - Product name
     * @param {string} [product.description] - Product description
     * @param {number} product.price - Product price
     * @param {string} product.createdBy - User ID who created the product
     * @param {boolean} [product.isActive=true] - Product active status
     * @returns {Promise<Object>} Created product with generated ID
     * @throws {Error} When product creation fails
     */
    async create(product) {
        throw new Error('Method not implemented');
    }

    /**
     * Finds a product by its ID
     * @param {string} id - Product ID to search for
     * @returns {Promise<Object|null>} Product object if found, null otherwise
     * @throws {Error} When database query fails
     */
    async findById(id) {
        throw new Error('Method not implemented');
    }

    /**
     * Updates an existing product
     * @param {string} id - Product ID to update
     * @param {Object} updateData - Data to update
     * @param {string} [updateData.name] - New product name
     * @param {string} [updateData.description] - New product description
     * @param {number} [updateData.price] - New product price
     * @param {boolean} [updateData.isActive] - New active status
     * @returns {Promise<Object|null>} Updated product object if found, null otherwise
     * @throws {Error} When update operation fails
     */
    async update(id, updateData) {
        throw new Error('Method not implemented');
    }

    /**
     * Retrieves all products from the database
     * @returns {Promise<Array>} Array of all products
     * @throws {Error} When retrieval operation fails
     */
    async getAllProducts() {
        throw new Error('Method not implemented');
    }

    /**
     * Deletes a product by its ID (soft delete by setting isActive to false)
     * @param {string} id - Product ID to delete
     * @returns {Promise<boolean>} True if product was deleted, false if not found
     * @throws {Error} When delete operation fails
     */
    async delete(id) {
        throw new Error('Method not implemented');
    }

    /**
     * Search products using a text query
     * @param {string} query - Text to search for
     * @param {Object} [options] - Optional options like limit, skip, sort
     * @returns {Promise<Array>} Array of matching products
     * @throws {Error} When search operation fails
     */
    async search(query, options) {
        throw new Error('Method not implemented');
    }

    /**
     * Finds a product by its name and creator
     * @param {string} name - Product name
     * @param {string} createdBy - User ID of the product creator
     * @returns {Promise<Object|null>} Product object if found, null otherwise
     * @throws {Error} When database query fails
     */
    async findByNameAndCreator(name, createdBy) {
        throw new Error('Method not implemented');
    }
}

module.exports = ProductRepository;