const ReviewRepositoryImpl = require('../../infraestructure/database/review.repository.impl');

/**
 * Review Service - Handles business logic for review operations
 */
class ReviewService {
    /**
     * Initialize ReviewService with repository dependency
     */
    constructor() {
        this.reviewRepository = new ReviewRepositoryImpl();
    }

    /**
     * Creates a new review
     * @param {Object} reviewData - The review data
     * @returns {Promise<Object>} Result object with success status and data or error
     */
    async createReview(reviewData) {
        try {
            const newReview = await this.reviewRepository.create(reviewData);
            return {
                success: true,
                data: newReview
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        }
    };

    /**
     * Finds a review by ID
     * @param {string} id - The review ID
     * @returns {Promise<Object>} Result object with success status and review data or error
     */
    async findReviewById(id) {
        try {
            const review = await this.reviewRepository.findById(id);
            return {
                success: true,
                data: review
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        };
    };

    /**
     * Retrieves all reviews
     * @returns {Promise<Object>} Result object with success status and array of reviews or error
     */
    async getAllReviews() {
        try {
            const reviews = await this.reviewRepository.getAllReviews();
            return {
                success: true,
                data: reviews
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        };
    };

    /**
     * Updates an existing review
     * @param {string} id - The review ID
     * @param {Object} updateData - The data to update
     * @returns {Promise<Object>} Result object with success status and updated review or error
     */
    async updateReview(id, updateData) {
        try {
            const updatedReview = await this.reviewRepository.update(id, updateData);
            return {
                success: true,
                data: updatedReview
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        };
    };

    /**
     * Deletes a review by ID
     * @param {string} id - The review ID
     * @returns {Promise<Object>} Result object with success status and deleted review or error
     */
    async deleteReview(id) {
        try {
            const deletedReview = await this.reviewRepository.delete(id);
            return {
                success: true,
                data: deletedReview
            };
        } catch (error) {
            return {
                success: false,
                error: error.message
            };
        };
    };

}

module.exports = ReviewService;