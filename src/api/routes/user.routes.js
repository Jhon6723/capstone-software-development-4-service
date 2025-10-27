const express = require('express');
const userController = require('../controllers/user.controller');
const authMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();
const controller = new userController();
const auth = new authMiddleware();

/**
 * @route   POST /api/users/request-seller
 * @desc    Request seller status
 * @access  Private
 */
router.post('/request-seller', auth.authenticate, (req, res) => controller.requestSellerStatus(req, res));

module.exports = router;