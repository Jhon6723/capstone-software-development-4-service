const UserRepository = require('../../app/interfaces/user.repository');
const User = require('../../domain/entities/user.entity');

/**
 * MongoDB implementation of UserRepository
 */
class UserRepositoryImpl extends UserRepository {
  /**
   * Create a new user
   * @param {Object} userData - User data to create
   * @returns {Promise<Object>} Created user (without password)
   */
  async create(userData) {
    try {
      const user = new User(userData);
      const savedUser = await user.save();
      return savedUser.toJSON(); // Automatically excludes password due to toJSON transform
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Email already exists');
      }
      throw error;
    }
  }

  /**
   * @param {string} id - User ID
   * @param {string} role - New role
   * @returns {Promise<Object>} Updated user
   */
  async updateRole(id, role) {
    try {
      const user = await User.findByIdAndUpdate(
        id,
        { role },
        { new: true, runValidators: true }
      ).select('-password');
      
      if (!user) {
        throw new Error('User not found');
      }
      
      return user;
    } catch (error) {
      throw new Error(`Error updating user role: ${error.message}`);
    }
  }

  /**
   * Update user's seller request status
   * @param {string} id - User ID
   * @param {string} status - Seller request status
   * @returns {Promise<Object>} Updated user
   */
  async updateSellerRequest(id, status) {
    try {
      const user = await User.findByIdAndUpdate(
        id,
        { requestSeller: status },
        { new: true, runValidators: true }
      ).select('-password');
      
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * @param {string} firebaseUid - Firebase UID
   * @returns {Promise<Object|null>} User or null if not found
   */
  async findByFirebaseUid(firebaseUid) {
    try {
      const user = await User.findOne({ firebaseUid }).select('-password');
      return user;
    } catch (error) {
      throw new Error(`Error finding user by Firebase UID: ${error.message}`);
    }
  }

  /**
   * @param {string} userId - MongoDB user ID
   * @param {string} firebaseUid - Firebase UID
   * @returns {Promise<Object>} Updated user
   */
  
  async linkFirebaseUid(userId, firebaseUid) {
    try {
      const user = await User.findByIdAndUpdate(
        userId,
        { firebaseUid },
        { new: true, runValidators: true }
      ).select('-password');
      
      if (!user) {
        throw new Error('User not found');
      }
      
      return user;
    } catch (error) {
      if (error.code === 11000) {
        throw new Error('Firebase UID already linked to another user');
      }
      throw new Error(`Error linking Firebase UID: ${error.message}`);
    }
  }

  /**
   * Find user by email (without password)
   * @param {string} email - User email
   * @returns {Promise<Object|null>} User or null if not found
   */
  async findByEmail(email) {
    try {
      const user = await User.findOne({ email }).select('-password');
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find user by email including password (for authentication)
   * @param {string} email - User email
   * @returns {Promise<Object|null>} User with password or null if not found
   */
  async findByEmailWithPassword(email) {
    try {
      const user = await User.findOne({ email });
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find user by ID (without password)
   * @param {string} id - User ID
   * @returns {Promise<Object|null>} User or null if not found
   */
  async findById(id) {
    try {
      const user = await User.findById(id).select('-password');
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Find all users (without passwords)
   * @returns {Promise<Array>} List of users
   */
  async findAll() {
    try {
      const users = await User.find().select('-password');
      return users;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Update user
   * @param {string} id - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated user (without password)
   */
  async update(id, updateData) {
    try {
      // Remove password from update data to prevent accidental password updates
      const { password, ...safeUpdateData } = updateData;
      
      const user = await User.findByIdAndUpdate(
        id, 
        safeUpdateData, 
        { new: true, runValidators: true }
      ).select('-password');
      
      return user;
    } catch (error) {
      throw error;
    }
  }

  /**
   * Delete user
   * @param {string} id - User ID
   * @returns {Promise<boolean>} Success status
   */
  async delete(id) {
    try {
      const result = await User.findByIdAndDelete(id);
      return !!result;
    } catch (error) {
      throw error;
    }
  }
}

module.exports = UserRepositoryImpl;
