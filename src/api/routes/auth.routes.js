const express = require('express');
const AuthController = require('../controllers/auth.controller');
const AuthMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();
const authController = new AuthController();
const authMiddleware = new AuthMiddleware();

/**
 * @route   POST /api/auth/register
 * @desc    Register a new user
 * @access  Public
 * @body    { email, password, firstName, lastName }
 */
router.post('/register', (req, res) => {
  authController.register(req, res);
});

/**
 * @route   POST /api/auth/login
 * @desc    Login user
 * @access  Public
 * @body    { email, password }
 */
router.post('/login', (req, res) => {
  authController.login(req, res);
});

/**
 * @route   POST /api/auth/firebase-login
 * @desc    Login with Firebase token
 * @access  Public
 * @body    { firebaseToken }
 */
router.post('/firebase-login', (req, res) => {
  authController.loginWithFirebase(req, res);
});

/**
 * @route   GET /api/auth/profile
 * @desc    Get current user profile
 * @access  Private
 * @header  Authorization: Bearer <token>
 */
router.get('/profile', authMiddleware.authenticate, (req, res) => {
  authController.getProfile(req, res);
});

/**
 * @route   POST /api/auth/logout
 * @desc    Logout user (for client-side token removal)
 * @access  Private
 * @header  Authorization: Bearer <token>
 */
router.post('/logout', authMiddleware.authenticate, (req, res) => {
  authController.logout(req, res);
});

module.exports = router;
