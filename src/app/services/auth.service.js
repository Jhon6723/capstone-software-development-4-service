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
    this.FirebaseService = new FirebaseService();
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
        throw new Error('User with this email already exists');
      }

      // Validate password strength
      if (password.length < 6) {
        throw new Error('Password must be at least 6 characters long');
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
        throw new Error('Invalid email or password');
      }

      // Check if user is active
      if (!user.isActive) {
        throw new Error('Account is deactivated');
      }

      // Verify password
      const isPasswordValid = await bcrypt.compare(password, user.password);
      if (!isPasswordValid) {
        throw new Error('Invalid email or password');
      }

      // Convert to JSON to remove password
      const userWithoutPassword = user.toJSON();

      // Generate JWT token
      const token = this.generateToken(userWithoutPassword);

      return {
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
      return jwt.verify(token, this.jwtSecret);
    } catch (error) {
      throw new Error('Invalid or expired token');
    }
  }

  async loginWithFirebase(firebaseToken) {
    try {
      const decodedToken = await this.FirebaseService.verifyIdToken(firebaseToken);
      const { uid, email, name, email_verified } = decodedToken;
      if (!email_verified) {
        throw new Error('Email not verified in Firebase');
      }

      let user = await this.userRepository.findByFirebaseUid(uid);
      if (!user) {
        const existingUser = await this.userRepository.findByEmail(email);
        if (existingUser) {
          user = await this.userRepository.linkFirebaseUid(existingUser._id, uid);
        } else {
          
        }

      }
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
}

module.exports = AuthService;
