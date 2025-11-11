
/**
 * Repository interface for managing review operations
 * @class ReviewRepository
 * @description Defines the contract for review data access layer operations
 */
class ReviewRepository {
    /**
     * Creates a new review in the repository
     * @async
     * @method create
     * @param {Object} review - The review object to create
     * @returns {Promise<Object>} Promise that resolves to the created review object
     * @throws {Error} When method is not implemented
     */
    async create(review) {
        throw new Error('Method not implemented');
    }

    /**
     * Finds a review by its unique identifier
     * @async
     * @method findById
     * @param {string} id - The unique identifier of the review
     * @returns {Promise<Object|null>} Promise that resolves to the review object or null if not found
     * @throws {Error} When method is not implemented
     */
    async findById(id) {
        throw new Error('Method not implemented');
    }

    /**
     * Updates an existing review with new data
     * @async
     * @method update
     * @param {string} id - The unique identifier of the review to update
     * @param {Object} updateData - The data to update
     * @returns {Promise<Object|null>} Promise that resolves to the updated review object or null if not found
     * @throws {Error} When method is not implemented
     */
    async update(id, updateData) {
        throw new Error('Method not implemented');
    }

    /**
     * Retrieves all reviews from the repository
     * @async
     * @method getAllReviews
     * @returns {Promise<Array<Object>>} Promise that resolves to an array of review objects
     * @throws {Error} When method is not implemented
     */
    async getAllReviews() {
        throw new Error('Method not implemented');
    }

    /**
     * Deletes a review from the repository
     * @async
     * @method delete
     * @param {string} id - The unique identifier of the review to delete
     * @returns {Promise<boolean>} Promise that resolves to true if deletion was successful
     * @throws {Error} When method is not implemented
     */
    async delete(id) {
        throw new Error('Method not implemented');
    }
}

module.exports = ReviewRepository;