const UserService = require('../../app/services/user.service');

class UserController {
  constructor() {
    this.userService = new UserService();
  }

  /**
   * Request seller status
   * POST /api/users/request-seller
   */
  async requestSellerStatus(req, res) {
    try {
      // Get user ID from authenticated user (from middleware)
      const userId = req.user._id;
      
      const updatedUser = await this.userService.requestSellerStatus(userId);
      
      res.status(200).json({
        success: true,
        message: 'Seller status request submitted successfully',
        data: {
          user: updatedUser
        }
      });
    } catch (error) {
      console.error('Request seller status error:', error.message);
      
      if (error.message.includes('already a seller') || 
          error.message.includes('already pending')) {
        return res.status(400).json({
          success: false,
          message: error.message
        });
      }

      if (error.message.includes('not found')) {
        return res.status(404).json({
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

module.exports = UserController;