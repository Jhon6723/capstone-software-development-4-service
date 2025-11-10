const ProductRepositoryImpl = require('../../infraestructure/database/product.repository.impl');
const { validateMaxImages } = require('../validators/image.validator');

/**
 * Product Service - Handles business logic for product operations
 */
class ProductService {
    /**
     * Initialize ProductService with repository dependency
     */
    constructor() {
        this.productRepository = new ProductRepositoryImpl();
    }

    /**
     * Creates a new product with business logic validation
     * @param {Object} productData - Product data to create
     * @param {string} productData.name - Product name
     * @param {string} [productData.description] - Product description
     * @param {number} productData.price - Product price
     * @param {number} productData.stock - Product stock quantity
     * @param {string} productData.createdBy - User ID who created the product
     * @param {boolean} [productData.isActive] - Product active status
     * @param {string} productData.category - Product category
     * @returns {Promise<Object>} Created product object
     * @throws {Error} When product creation fails or validation errors
     */
    async createProduct(productData) {
        try {
            const { name, description, price, stock, createdBy, isActive, category } = productData;
            const existingProduct = await this.productRepository.findByNameAndCreator(name, createdBy);
            if (existingProduct) {
                return {
                    success: false,
                    message: 'Product with the same name already exists for this user.'
                };
            }
            const newProduct = await this.productRepository.create({
                name,
                description,
                price,
                stock,
                createdBy,
                isActive,
                category
            });
            return {
                success: true,
                data: newProduct
            };
        } catch (error) {
            throw error;
        }
    };

    /**
     * Retrieves all products
     * @returns {Promise<Array>} Array of all products
     * @throws {Error} When retrieval operation fails
     */
    async getAllProducts() {
        try {
            const products = await this.productRepository.getAllProducts();
            return products;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Retrieves a product by its ID
     * @param {string} id - Product ID to search for
     * @returns {Promise<Object|null>} Product object if found, null otherwise
     * @throws {Error} When database query fails
     */
    async getProductById(id) {
        try {
            const product = await this.productRepository.findById(id);
            return product;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Updates an existing product with business logic validation
     * @param {string} id - Product ID to update
     * @param {Object} updateData - Data to update
     * @param {string} [updateData.name] - New product name
     * @param {string} [updateData.description] - New product description
     * @param {number} [updateData.price] - New product price
     * @param {number} [updateData.stock] - New product stock quantity
     * @param {boolean} [updateData.isActive] - New active status
     * @returns {Promise<Object|null>} Updated product object if found, null otherwise
     * @throws {Error} When update operation fails or validation errors
     */
    async updateProduct(id, updateData) {
        try {
            const { name, description, price, stock, isActive } = updateData;
            const updatedProduct = await this.productRepository.update(id, {
                name,
                description,
                price,
                stock,
                isActive
            });
            return updatedProduct;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Deletes a product by its ID
     * @param {string} id - Product ID to delete
     * @returns {Promise<boolean>} True if product was deleted, false if not found
     * @throws {Error} When delete operation fails
     */
    async deleteProduct(id) {
        try {
            const deleted = await this.productRepository.delete(id);
            return deleted;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Search products by a text query
     * @param {string} query - Text query to search
     * @param {Object} [options] - Optional pagination/sort options
     * @returns {Promise<Array>} Array of matching products
     */
    async searchProducts(query, options = {}) {
        try {
            const results = await this.productRepository.search(query, options);
            return results;
        } catch (error) {
            throw error;
        }
    };

    async listProducts(options = {}) {
        try {
            const page = parseInt(options.page, 10) || 1;
            const limit = parseInt(options.limit, 10) || 12;

            const validPage = page < 1 ? 1 : page;
            const validLimit = limit < 1 ? 12 : limit > 100 ? 100 : limit;
            const skip = (validPage - 1) * validLimit;

            const repoOptions = {
                ...options,
                limit: validLimit,
                skip
            };

            const { products, total } = await this.productRepository.findAll(repoOptions);
            const pages = total === 0 ? 0 : Math.ceil(total / validLimit);

            return {
                products,
                pagination: {
                    page: validPage,
                    limit: validLimit,
                    total,
                    pages
                }
            };
        } catch (error) {
            throw error;
        }
    }

    async getCategories() {
        try {
            const categories = await this.productRepository.getCategories();
            return categories;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Uploads images to a product
     * @param {string} productId - Product ID
     * @param {Array} files - Array of uploaded files from Multer
     * @param {string} baseUrl - Base URL for constructing image URLs (e.g., http://localhost:3000)
     * @returns {Promise<Object>} Result with updated product or error
     */
    async uploadProductImages(productId, files, baseUrl) {
        try {
            // Check if product exists
            const product = await this.productRepository.findById(productId);
            if (!product) {
                return {
                    success: false,
                    message: 'Product not found'
                };
            }

            // Validate maximum images limit
            validateMaxImages(product.images, files.length);

            // Generate image URLs and save files
            const imageUrls = files.map(file => {
                const imageUrl = `${baseUrl}/uploads/products/${productId}/${file.filename}`;
                return imageUrl;
            });

            // Add images to product in database
            const updatedProduct = await this.productRepository.addImagesToProduct(productId, imageUrls);
            
            return {
                success: true,
                message: `${files.length} image(s) uploaded successfully`,
                data: updatedProduct
            };
        } catch (error) {
            // Clean up uploaded files if there was an error
            if (files && files.length > 0) {
                files.forEach(file => {
                    try {
                        this.productRepository.deleteImageFile(productId, file.filename);
                    } catch (cleanupError) {
                        console.error('Error cleaning up uploaded file:', cleanupError);
                    }
                });
            }
            throw error;
        }
    }

    /**
     * Deletes an image from a product
     * @param {string} productId - Product ID
     * @param {string} imageUrl - Image URL to delete
     * @returns {Promise<Object>} Result with success status or error
     */
    async deleteProductImage(productId, imageUrl) {
        try {
            // Check if product exists
            const product = await this.productRepository.findById(productId);
            if (!product) {
                return {
                    success: false,
                    message: 'Product not found'
                };
            }

            // Check if image exists in product
            if (!product.images.includes(imageUrl)) {
                return {
                    success: false,
                    message: 'Image not found in product'
                };
            }

            // Extract filename from URL for physical deletion
            const filename = imageUrl.split('/').pop();
            
            // Remove image from database
            const updatedProduct = await this.productRepository.removeImageFromProduct(productId, imageUrl);
            
            // Delete physical file
            await this.productRepository.deleteImageFile(productId, filename);

            return {
                success: true,
                message: 'Image deleted successfully',
                data: updatedProduct
            };
        } catch (error) {
            throw error;
        }
    }

    /**
     * Gets all images for a product
     * @param {string} productId - Product ID
     * @returns {Promise<Object>} Result with image information
     */
    async getProductImages(productId) {
        try {
            // Check if product exists
            const product = await this.productRepository.findById(productId);
            if (!product) {
                return {
                    success: false,
                    message: 'Product not found'
                };
            }

            // Get physical files to verify they exist
            const physicalFiles = this.productRepository.getProductImageFiles(productId);
            
            return {
                success: true,
                data: {
                    images: product.images,
                    physicalFiles: physicalFiles,
                    count: product.images.length
                }
            };
        } catch (error) {
            throw error;
        }
    }

    /**
     * Verifies product ownership
     * @param {string} productId - Product ID
     * @param {string} userId - User ID to verify ownership
     * @returns {Promise<boolean>} True if user owns the product
     */
    async verifyProductOwnership(productId, userId) {
        try {
            const product = await this.productRepository.findById(productId);
            if (!product) {
                return false;
            }
            return product.createdBy.toString() === userId;
        } catch (error) {
            throw error;
        }
    }
};

module.exports = ProductService;