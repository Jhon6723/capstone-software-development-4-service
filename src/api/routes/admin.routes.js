const express = require('express');
const AdminController = require('../controllers/admin.controller');
const AuthMiddleware = require('../middlewares/auth.middleware');

const router = express.Router();
const adminController = new AdminController();
const authMiddleware = new AuthMiddleware();

// All admin routes require authentication and admin role
router.use(authMiddleware.authenticate);
router.use(authMiddleware.adminOnly);

/**
 * @route   GET /api/admin/users
 * @desc    Get all users (admin only)
 * @access  Admin
 */
router.get('/users', (req, res) => adminController.getAllUsers(req, res));

/**
 * @route   PUT /api/admin/users/:id/role
 * @desc    Update user role (admin only)
 * @access  Admin
 * @body    { role }
 */
router.put('/users/:id/role', (req, res) => adminController.updateUserRole(req, res));

/**
 * @route   PUT /api/admin/seller-requests/:id
 * @desc    Update seller request status (approve/reject)
 * @access  Admin
 * @body    { status: 'approved' | 'rejected' }
 */
router.put('/seller-requests/:id', (req, res) => adminController.updateSellerStatus(req, res));

module.exports = router;