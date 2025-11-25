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
            const { id } = req.params;
            const { role } = req.body;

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

    /**
     * Update seller request status (admin only)
     * @param {Object} req - Express request object
     * @param {Object} req.params.id - Seller request ID
     * @param {Object} req.body.status - New status ('approved' or 'rejected')
     * @param {Object} res - Express response object
     */
    async updateSellerStatus(req, res) {
        try {
            const { id } = req.params;      // ✅ ID desde la ruta
            const { status } = req.body;    // ✅ Status desde el body

            if (!status) {
                return res.status(400).json({
                    success: false,
                    message: 'Status is required'
                });
            }

            // Validar que el status sea válido
            if (!['approved', 'rejected'].includes(status)) {
                return res.status(400).json({
                    success: false,
                    message: 'Status must be "approved" or "rejected"'
                });
            }

            const result = await this.authService.updateSellerStatus(id, status);
            
            if (!result.success) {
                return res.status(400).json({
                    success: false,
                    message: result.message
                });
            }

            res.status(200).json({
                success: true,
                message: 'Seller status updated successfully',
                data: { user: result.user }
            });
        } catch (error) {
            console.error('Update seller status error:', error.message);
            res.status(500).json({
                success: false,
                message: 'Internal server error'
            });
        }
    }
}

module.exports = AdminController;
