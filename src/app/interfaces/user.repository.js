/**
 * User Repository Interface
 * Defines the contract for user data operations
 */
class UserRepository {
  /**
   * Create a new user
   * @param {Object} userData - User data to create
   * @returns {Promise<Object>} Created user
   */
  async create(userData) {
    throw new Error('Method not implemented');
  }

  /**
   * Find user by Firebase UID
   * @param {string} firebaseUid - Firebase UID
   * @returns {Promise<Object|null>} User or null if not found
   */
  async findByFirebaseUid(firebaseUid) {
    throw new Error('Method not implemented');
  }

  /**
   * Link Firebase UID to existing user
   * @param {string} userId - User ID
   * @param {string} firebaseUid - Firebase UID
   * @returns {Promise<Object>} Updated user
   */
  async linkFirebaseUid(userId, firebaseUid) {
    throw new Error('Method not implemented');
  }

  /**
   * Update user role
   * @param {string} id - User ID
   * @param {string} role - New role
   * @returns {Promise<Object>} Updated user
   */
  async updateRole(id, role) {
    throw new Error('Method not implemented');
  }
  
  /**
   * update seller status
   * @param {string} id 
   * @param {string} status 
   */
  async updateSellerStatus(id, status) {
    throw new Error('Method not implemented');
  }

  /**
   * Find user by email
   * @param {string} email - User email
   * @returns {Promise<Object|null>} User or null if not found
   */
  async findByEmail(email) {
    throw new Error('Method not implemented');
  }

  /**
   * Update user's seller request status
   * @param {string} id - User ID   
   * @param {string} status - New status ('pending', 'approved', 'rejected')
   * @returns {Promise<Object>} Updated user
   */
  async requestSeller(id, status) {
    throw new Error('Method not implemented');
  }

  /**
   * Find user by email including password (for authentication)
   * @param {string} email - User email
   * @returns {Promise<Object|null>} User with password or null if not found
   */
  async findByEmailWithPassword(email) {
    throw new Error('Method not implemented');
  }

  /**
   * Find user by ID
   * @param {string} id - User ID
   * @returns {Promise<Object|null>} User or null if not found
   */
  async findById(id) {
    throw new Error('Method not implemented');
  }

  /**
   * Find all users (without passwords)
   * @returns {Promise<Array>} List of users
   */
  async findAll() {
    throw new Error('Method not implemented');
  }

  /**
   * Update user
   * @param {string} id - User ID
   * @param {Object} updateData - Data to update
   * @returns {Promise<Object>} Updated user
   */
  async update(id, updateData) {
    throw new Error('Method not implemented');
  }

  /**
   * Delete user
   * @param {string} id - User ID
   * @returns {Promise<boolean>} Success status
   */
  async delete(id) {
    throw new Error('Method not implemented');
  }
}

module.exports = UserRepository;
