const express = require('express');
const ReviewController = require('../controllers/review.controller');
const AuthMiddleware = require('../middlewares/auth.middleware');

/**
 * Review Routes - Defines HTTP endpoints for review operations
 * Base path: /api/reviews
 */
const router = express.Router();
const reviewController = new ReviewController();
const authMiddleware = new AuthMiddleware();

/**
 * @route POST /
 * @description Create a new review
 * @access Private (buyer only)
 */
router.post(
    '/',
    authMiddleware.authenticate,
    authMiddleware.authorize(['buyer', 'admin']),
    (req, res) => reviewController.createReview(req, res)
);

/**
 * @route GET /
 * @description Get all reviews
 * @access Public
 */
router.get('/', (req, res) => reviewController.getAllReviews(req, res));

/**
 * @route GET /:id
 * @description Get review by ID
 * @param {string} id - Review ID
 * @access Public
 */
router.get('/:id', (req, res) => reviewController.findReviewById(req, res));

/**
 * @route PUT /:id
 * @description Update review by ID
 * @param {string} id - Review ID
 * @access Private (review owner or admin)
 */
router.put(
    '/:id',
    authMiddleware.authenticate,
    authMiddleware.authorize(['buyer', 'admin']),
    (req, res) => reviewController.updateReview(req, res)
);

/**
 * @route DELETE /:id
 * @description Delete review by ID
 * @param {string} id - Review ID
 * @access Private (review owner or admin)
 */
router.delete(
    '/:id',
    authMiddleware.authenticate,
    authMiddleware.authorize(['buyer', 'admin']),
    (req, res) => reviewController.deleteReview(req, res)
);

module.exports = router;
