const AuthService = require('../../app/services/auth.service');

/**
 * Admin Controller
 * Handles admin-only HTTP requests
 */

class AdminController {
    constructor() {
        this.authService = new AuthService();
    }

    /**
   * Get all users (admin only)
   * GET /api/admin/users
   */
    async getAllUsers(req, res) {
        try {
            const users = await this.authService.getAllUsers(req.user.id);

            res.status(200).json({
                success: true,
                message: 'Users retrieved successfully',
                data: { users }
            });
        } catch (error) {
            console.error('Get all users error:', error.message);
            
            if (error.message.includes('Only administrators')) {
                return res.status(403).json({
                success: false,
                message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }

    /**
   * Update user role (admin only)
   * PUT /api/admin/users/:id/role
   */
    async updateUserRole(req, res) {
        try {
            const { id, role } = req.body;

            if (!role) {
                return res.status(400).json({
                    success: false,
                    message: 'New role is required'
                });
            }

            const result = await this.authService.updateUserRole(id, role, req.user._id);

            res.status(200).json({
                success: true,
                message: result.message,
                data: { user: result.user }
            });
        } catch (error) {
            console.error('Update user role error:', error.message);
            
            if (error.message.includes('Only administrators') || 
                error.message.includes('cannot change their own role')) {
                return res.status(403).json({
                success: false,
                message: error.message
                });
            }

            if (error.message.includes('Invalid role') || 
                error.message.includes('User not found')) {
                return res.status(400).json({
                success: false,
                message: error.message
                });
            }

            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
}

module.exports = AdminController;
