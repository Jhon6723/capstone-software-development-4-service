const ReviewService = require('../../app/services/review.service');
const { idParamSchema, createReviewSchema, updateReviewSchema, formatErrors } = require('../../app/validators/review.validator');

/**
 * Review Controller - Handles HTTP requests for review operations
 */
class ReviewController {
    /**
     * Initialize ReviewController with service dependency
     */
    constructor() {
        this.reviewService = new ReviewService();
    }

    /**
     * Creates a new review
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async createReview(req, res) {
        try {
            const { error, value } = createReviewSchema.validate(req.body);
            if (error) {
                return res.status(400).json({ success: false, errors: formatErrors(error) });
            }

            const reviewData = { ...value, buyerId: req.user.id };
            const newReview = await this.reviewService.createReview(reviewData);
            if (!newReview.success) {
                return res.status(409).json({ success: false, message: newReview.error });
            }
            return res.status(201).json(newReview);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    /**
     * Retrieves a review by ID
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async findReviewById(req, res) {
        try {
            const { error } = idParamSchema.validate(req.params);
            if (error) {
                return res.status(400).json({ success: false, errors: formatErrors(error) });
            }

            const { id } = req.params;
            const review = await this.reviewService.findReviewById(id);
            if (!review.success) {
                return res.status(404).json({ success: false, message: review.error });
            }
            return res.status(200).json(review);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    /**
     * Retrieves all reviews
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async getAllReviews(req, res) {
        try {
            const reviews = await this.reviewService.getAllReviews();
            if (!reviews.success) {
                return res.status(500).json({ success: false, message: reviews.error });
            }
            return res.status(200).json(reviews);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    /**
     * Updates an existing review
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async updateReview(req, res) {
        try {
            const paramResult = idParamSchema.validate(req.params);
            if (paramResult.error) {
                return res.status(400).json({ success: false, errors: formatErrors(paramResult.error) });
            }

            const bodyResult = updateReviewSchema.validate(req.body);
            if (bodyResult.error) {
                return res.status(400).json({ success: false, errors: formatErrors(bodyResult.error) });
            }

            const { id } = req.params;
            const updateData = bodyResult.value;
            const updatedReview = await this.reviewService.updateReview(id, updateData);
            if (!updatedReview.success) {
                return res.status(404).json({ success: false, message: updatedReview.error });
            }
            return res.status(200).json(updatedReview);
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }

    /**
     * Deletes a review by ID
     * @param {Object} req - Express request object
     * @param {Object} res - Express response object
     */
    async deleteReview(req, res) {
        try {
            const { error } = idParamSchema.validate(req.params);
            if (error) {
                return res.status(400).json({ success: false, errors: formatErrors(error) });
            }

            const { id } = req.params;
            const deletionResult = await this.reviewService.deleteReview(id);
            if (!deletionResult.success) {
                return res.status(404).json({ success: false, message: deletionResult.error });
            }
            return res.status(204).send();
        } catch (error) {
            return res.status(500).json({ error: error.message });
        }
    }
}

module.exports = ReviewController;