const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const UserRepositoryImpl = require('../../infraestructure/database/user.repository.impl');
const FirebaseService = require('./firebase.service');

/**
 * Authentication Service
 * Handles user registration, login, and token management
 */
class AuthService {
  constructor() {
    this.userRepository = new UserRepositoryImpl();
    this.firebaseService = new FirebaseService();
    this.jwtSecret = process.env.JWT_SECRET;
    this.jwtExpiresIn = process.env.JWT_EXPIRES_IN;
    this.saltRounds = 12;
  }

  /**
   * Register a new user
   * @param {Object} userData - User registration data
   * @returns {Promise<Object>} Created user and token
   */
  async register(userData) {
    try {
      const { email, password, firstName, lastName } = userData;

      // Check if user already exists
      const existingUser = await this.userRepository.findByEmail(email);
      if (existingUser) {
        return {
          success: false,
          message: 'Email is already registered'
        };
      }

      // Validate password strength
      if (password.length < 6) {
        return {
          success: false,
          message: 'Password must be at least 6 characters long'
        };
      }

      // Hash password
      const hashedPassword = await bcrypt.hash(password, this.saltRounds);

      // Create user
      const newUser = await this.userRepository.create({
        email,
        password: hashedPassword,
        firstName,
        lastName
      });

      // Generate JWT token
      const token = this.generateToken(newUser);

      return {
        success: true,
        user: newUser,
        token,
        message: 'User registered successfully'
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Login user
   * @param {Object} credentials - Login credentials
   * @returns {Promise<Object>} User data and token
   */
  async login(credentials) {
    try {
      const { email, password } = credentials;

      // Find user with password
      const user = await this.userRepository.findByEmailWithPassword(email);
      if (!user) {
        return {
          success: false,
          message: 'Invalid email or password'
        };
      }

      // Check if user is active
      if (!user.isActive) {
        return {
          success: false,
          message: 'Account is deactivated'
        };
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        return {
          success: false,
          message: 'Invalid email or password'
        };
      }

      // Convert to JSON to remove password
      const userWithoutPassword = user.toJSON();

      // Generate JWT token
      const token = this.generateToken(userWithoutPassword);

      return {
        success: true,
        user: userWithoutPassword,
        token,
        message: 'Login successful'
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Generate JWT token
   * @param {Object} user - User data
   * @returns {string} JWT token
   */
  generateToken(user) {
    const payload = {
      id: user._id,
      email: user.email,
      role: user.role
    };

    return jwt.sign(payload, this.jwtSecret, {
      expiresIn: this.jwtExpiresIn
    });
  }

  /**
   * Verify JWT token
   * @param {string} token - JWT token
   * @returns {Object} Decoded token payload
   */
  verifyToken(token) {
    try {
      console.log('🔐 JWT Verification - Input token:', {
        tokenLength: token?.length,
        first50: token?.substring(0, 50) + '...',
        secret: this.jwtSecret ? 'PRESENT' : 'MISSING',
        secretLength: this.jwtSecret?.length
      });
      
      const decoded = jwt.verify(token, this.jwtSecret);
      
      console.log('✅ JWT Verification - Success:', {
        userId: decoded.id,
        email: decoded.email,
        role: decoded.role
      });
      
      return decoded;
    } catch (error) {
      console.log('❌ JWT Verification - Failed:', {
        error: error.message,
        tokenIssuedAt: jwt.decode(token)?.iat,
        tokenExpiresAt: jwt.decode(token)?.exp
      });
      throw new Error('Invalid JWT token');
    }
  }

  /**
   * Verify any token (JWT or Firebase) - this is what you want
   * @param {string} token - JWT or Firebase token
   * @returns {Promise<Object>} User and token source
   */
  async verifyAnyToken(token) {
    try {
      console.log('🔄 verifyAnyToken called with token length:', token?.length);

      // First try JWT
      try {
        console.log('🔐 Attempting JWT verification...');
        const decoded = this.verifyToken(token);
        const user = await this.userRepository.findById(decoded.id);
        
        console.log('👤 User found via JWT:', user ? user._id : 'NOT FOUND');
        
        if (!user) {
          return {
            success: false,
            message: 'Access denied. User not found.'
          };
        }

        return { success: true, user, source: 'jwt' };
      } catch (jwtError) {
        console.log('❌ JWT verification failed, trying Firebase...:', jwtError.message);

        // If JWT fails, try Firebase
        try {
          console.log('🔥 Attempting Firebase verification...');
          const decodedFirebaseToken = await this.firebaseService.verifyIdToken(token);
          let user = await this.userRepository.findByFirebaseUid(decodedFirebaseToken.uid);
          
          console.log('👤 Firebase user found:', user ? user._id : 'NOT FOUND');
          
          if (!user) {
            const result = await this.loginWithFirebase(token);
            return { user: result.user, source: 'firebase' };
          }
          
          return { user, source: 'firebase' };
        } catch (firebaseError) {
          console.log('❌ Both JWT and Firebase failed:', firebaseError.message);
          throw new Error('Invalid token - neither JWT nor Firebase');
        }
      }
    } catch (error) {
      console.log('💥 verifyAnyToken completely failed:', error.message);
      throw error;
    }
  }

  /**
   * Login or register user with Firebase token
   * @param {string} firebaseToken - Firebase ID token
   * @returns {Promise<Object>} User data and tokens
   */
  async loginWithFirebase(firebaseToken) {
    try {
      const decodedToken = await this.firebaseService.verifyIdToken(firebaseToken);
      const { uid, email, name, email_verified } = decodedToken.token;
      if (!email_verified) {
        return {
          success: false,
          message: 'Email not verified in Firebase'
        };  
      }

      let user = await this.userRepository.findByFirebaseUid(uid);

      if (!user) {
        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
          user = await this.userRepository.linkFirebaseUid(existingUser._id, uid);
        } else {
          const [firstName, ...lastNameParts] = (name || email.split('@')[0]).split(' ');

          user = await this.userRepository.create({
            email,
            firebaseUid: uid,
            firstName: firstName || 'User',
            lastName: lastNameParts.join(' ') || 'Name',
            role: 'user'
          });
        }
      } 

      if (!user.isActive) {
        return {
          success: false,
          message: 'Account is deactivated'
        };
      }

      await this.firebaseService.setCustomUserClaims(uid, {
        role: user.role,
        mongoId: user._id.toString()
      });

      const token = this.generateToken(user);

      return {
        success: true,
        user,
        token,
        firebaseToken,
        message: 'Firebase login successful'
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * (admin only operation)
   * Get all users  
   * @param {Object} adminUser - Admin user performing the operation
   * @returns {Promise<Array>} List of users
   */
  async getAllUsers(adminUserId) {
    try {
      const adminUser = await this.userRepository.findById(adminUserId);
      if (!adminUser) {
        return {
          success: false,
          message: 'Admin user not found'
        };
      }

      if (adminUser.role !== 'admin') {
        return {
          success: false,
          message: 'Only administrators can view all users'
        };
      }

      const users = await this.userRepository.findAll();
      return {
        success: true,
        data: users
      };
    } catch (error) {
      throw error;
    }
  }

  /**
   * Validate registration data
   * @param {Object} data - Registration data
   * @returns {Object} Validation result
   */
  validateRegistrationData(data) {
    const errors = [];

    if (!data.email || !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(data.email)) {
      errors.push('Valid email is required');
    }

    if (!data.password || data.password.length < 6) {
      errors.push('Password must be at least 6 characters long');
    }

    if (!data.firstName || data.firstName.trim().length === 0) {
      errors.push('First name is required');
    }

    if (!data.lastName || data.lastName.trim().length === 0) {
      errors.push('Last name is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  /**
   * (admin only operation)
   * @param {string} userId - User ID to update
   * @param {string} newRole - New role ('user', 'admin', 'seller')
   * @param {Object} adminUser - Admin user performing the operation
   * @returns {Promise<Object>} Updated user
   */
  async updateUserRole(userId, newRole) {
    try {
      
      // Validate new role
      const validRoles = ['user', 'admin', 'seller'];
      if (!validRoles.includes(newRole)) {
        return {
          success: false,
          message: 'Invalid role. Must be: user, admin, or seller'
        };
      }

      // Prevent admin from demoting themselves
      if (userId === adminUser._id.toString() && newRole !== 'admin') {
        return {
          success: false,
          message: 'Administrators cannot change their own role'
        };
      }

      // Get current user to check requestSeller status
      const currentUser = await this.userRepository.findById(userId);
      if (!currentUser) {
        return {
          success: false,
          message: 'User not found'
        };
      }

      // Update user role
      let finalUser = await this.userRepository.updateRole(userId, newRole);
      
      if (!finalUser) {
        return {
          success: false,
          message: 'User not found'
        };
      }

      // If approving as seller, also update requestSeller status
      if (newRole === 'seller') {
        const User = require('../../domain/entities/user.entity');
        
        finalUser = await User.findByIdAndUpdate(
          userId,
          { 
            $set: { 
              requestSeller: 'approved',
              sellerApprovedAt: new Date()
            }
          },
          { new: true }
        );
      }
      // Else update requestSeller to rejected
      else{
        const User = require('../../domain/entities/user.entity');
        
        finalUser = await User.findByIdAndUpdate(
          userId,
          { 
            $set: { 
              requestSeller: 'rejected',
              sellerApprovedAt: new Date()
            }
          },
          { new: true }
        );
      }

      // Sync role to Firebase if user has Firebase UID
      if (finalUser.firebaseUid) {
        await this.firebaseService.setCustomUserClaims(finalUser.firebaseUid, {
          role: finalUser.role,
          mongoId: finalUser._id.toString()
        });
      }

      return {
        success: true,
        user: finalUser,
        message: `User role updated to ${newRole} successfully`
      };
    } catch (error) {
      console.error('Update user role error:', error);
      throw error;
    }
  }

  /**
   * Validate login data
   * @param {Object} data - Login data
   * @returns {Object} Validation result
   */
  validateLoginData(data) {
    const errors = [];

    if (!data.email || !/^\w+([.-]?\w+)*@\w+([.-]?\w+)*(\.\w{2,3})+$/.test(data.email)) {
      errors.push('Valid email is required');
    }

    if (!data.password) {
      errors.push('Password is required');
    }

    return {
      isValid: errors.length === 0,
      errors
    };
  }

  async updateSellerStatus(id, status) {
    try {
      const updatedUser = await this.userRepository.updateSellerRequest(id, status);
      if (!updatedUser) {
        return {
          success: false,
          message: 'User not found'
        };
      }
      if (!['none', 'pending', 'approved', 'rejected'].includes(status)) {
        return {
          success: false,
          message: 'Invalid status. Must be: none, pending, approved, or rejected'
        };
      }
      return {
        success: true,
        message: 'Seller status updated successfully',
        user: updatedUser
      }
    } catch (error) {
      throw error;
    }
  }
}

module.exports = AuthService;