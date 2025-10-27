const UserRepositoryImpl = require('../../infraestructure/database/user.repository.impl');

/**
 * Service class for handling user-related business logic
 * @class UserService
 */
class UserService {
    /**
     * Creates an instance of UserService
     * @constructor
     */
    constructor() {
        this.userRepository = new UserRepositoryImpl();
    }

    /**
     * Allows a registered user to request seller status
     * Validates business rules before updating the request status
     * 
     * @async
     * @method requestSellerStatus
     * @param {string} userId - The ID of the user requesting seller status
     * @returns {Promise<Object>} The updated user object with pending seller request
     * @throws {Error} When user is not found
     * @throws {Error} When user is already a seller
     * @throws {Error} When seller request is already pending
     */
    async requestSellerStatus(userId) {
        try {
            // Find the user by ID
            const user = await this.userRepository.findById(userId);
            if (!user) {
                throw new Error('User not found');
            };

            // Validate: Cannot request if already a seller
            if (user.role === 'seller') {
                throw new Error('User is already a seller');
            }

            // Validate: Cannot request if already has pending request
            if (user.requestSeller === 'pending') {
                throw new Error('Seller request is already pending');   
            }

            // Update user's seller request status to pending
            const updatedUser = await this.userRepository.updateSellerRequest(userId, 'pending');
            return updatedUser;
        } catch (error) {
            throw error;
        }
    }
}

module.exports = UserService;