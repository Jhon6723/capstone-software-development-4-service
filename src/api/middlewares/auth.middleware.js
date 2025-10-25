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

      // Verify token
      const decoded = this.authService.verifyToken(token);

      // Get user from database (to ensure user still exists and is active)
      const user = await this.userRepository.findById(decoded.id);
      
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

        // Check if specific roles are required
        if (allowedRoles.length === 0) {
          return next(); // No specific roles required
        }

        // Check if user has required role
        if (!allowedRoles.includes(req.user.role)) {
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
   * Optional authentication middleware
   * Attaches user if token is provided but doesn't require it
   */
  optionalAuth = async (req, res, next) => {
    try {
      const authHeader = req.headers.authorization;
      
      if (authHeader && authHeader.startsWith('Bearer ')) {
        const token = authHeader.substring(7);
        
        try {
          const decoded = this.authService.verifyToken(token);
          const user = await this.userRepository.findById(decoded.id);
          
          if (user && user.isActive) {
            req.user = user;
            req.token = token;
          }
        } catch (error) {
          // Silently ignore token errors for optional auth
        }
      }

      next();
    } catch (error) {
      // Continue without authentication for optional auth
      next();
    }
  };
}

module.exports = AuthMiddleware;
