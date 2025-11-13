const ReviewRepository = require('../../app/interfaces/review.repository');
const Review = require('../../domain/entities/review.entity');

/**
 * Implementation of the ReviewRepository interface using a database
 * @class ReviewRepositoryImpl
 * @extends ReviewRepository
 * @description Provides concrete implementations for review data access layer operations
 */
class ReviewRepositoryImpl extends ReviewRepository {
    /**
     * Creates a new review in the database
     * @param {Object} review - The review object to create
     * @returns {Promise<Object>} Promise that resolves to the created review object
     */
    async create(review) {
        try {
            const createReview = await Review.create(review);
            return createReview;
        } catch (error) {
            throw error;
        }
    }
    /** */
    /**
     * Finds a review by its unique identifier
     * @async
     * @method findById
     * @param {string} id - The unique identifier of the review
     * @returns {Promise<Object|null>} Promise that resolves to the review object or null if not found
     * @throws {Error} When method is not implemented
     */
    async findById(id) {
        try {
            const review = await Review.findById(id);
            return review;
        } catch (error) {
            throw error;
        }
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
        try {
            const updatedReview = await Review.findByIdAndUpdate(id, updateData, { new: true });
            return updatedReview;
        } catch (error) {
            throw error;
        }
    }
    /**
     * Retrieves all reviews from the database
     * @async
     * @method getAllReviews
     * @returns {Promise<Array<Object>>} Promise that resolves to an array of review objects
     * @throws {Error} When method is not implemented
     */
    async getAllReviews() {
        try {
            const reviews = await Review.find();
            return reviews;
        } catch (error) {
            throw error;
        }
    }
    /**
     * Deletes a review by its unique identifier
     * @async
     * @method delete
     * @param {string} id - The unique identifier of the review to delete
     * @returns {Promise<boolean>} Promise that resolves to true if the review was deleted, false otherwise
     * @throws {Error} When method is not implemented
     */
    async delete(id) {
        try {
            const result = await Review.findByIdAndDelete(id);
            return result ? true : false;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = ReviewRepositoryImpl;