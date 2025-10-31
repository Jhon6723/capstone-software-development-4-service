const AuthService = require('../../app/services/auth.service');
const UserRepositoryImpl = require('../../infraestructure/database/user.repository.impl');

/**
 * Authentication Middleware
 * Protects routes by verifying JWT tokens
 */
class AuthMiddleware {
  constructor() {
    this.authService = new AuthService();
    this.userRepository = new UserRepositoryImpl();
  }

  /**
   * Authenticate user using JWT token
   * Middleware function to protect routes
   */
  authenticate = async (req, res, next) => {
    try {
      // Get token from Authorization header
      const authHeader = req.headers.authorization;
      
      if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. No token provided or invalid format.'
        });
      }

      const token = authHeader.substring(7); // Remove 'Bearer ' prefix

      const {user, source} = await this.authService.verifyAnyToken(token);
      
      if (!user) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. User not found.'
        });
      }

      if (!user.isActive) {
        return res.status(401).json({
          success: false,
          message: 'Access denied. Account is deactivated.'
        });
      }

      // Attach user to request object
      req.user = user;
      req.token = token;
      req.source = source;

      next();
    } catch (error) {
      console.error('Authentication error:', error.message);
      
      return res.status(401).json({
        success: false,
        message: 'Access denied. Invalid token.'
      });
    }
  };

  /**
   * Authorize user based on roles
   * @param {Array} allowedRoles - Array of allowed roles
   */
  authorize = (allowedRoles = []) => {
    return (req, res, next) => {
      try {
        // Check if user is authenticated
        if (!req.user) {
          return res.status(401).json({
            success: false,
            message: 'Access denied. Authentication required.'
          });
        }

        // For admin routes, ensure strict role checking
        if (allowedRoles.includes('admin')) {
          if (req.user.role !== 'admin') {
            return res.status(403).json({
              success: false,
              message: 'Access denied. Admin privileges required.'
            });
          }
        } else if (allowedRoles.length > 0 && !allowedRoles.includes(req.user.role)) {
          return res.status(403).json({
            success: false,
            message: 'Access denied. Insufficient permissions.'
          });
        }

        next();
      } catch (error) {
        console.error('Authorization error:', error.message);
        
        return res.status(500).json({
          success: false,
          message: 'Internal server error during authorization.'
        });
      }
    };
  };

  /**
   * Admin-only middleware - strict admin role checking
   */
  adminOnly = (req, res, next) => {
    return this.authorize(['admin'])(req, res, next);
  };
}

module.exports = AuthMiddleware;
