const ProductRepository = require('../../app/interfaces/product.repository');
const Product = require('../../domain/entities/product.entity');
const fs = require('fs');
const path = require('path');

/**
 * MongoDB implementation of ProductRepository
 */
class ProductRepositoryImpl extends ProductRepository {
    /**
     * Creates a new product in the database
     * @param {Object} productData - Product data to create
     * @returns {Promise<Object>} Created product with generated ID
     */
    async create(productData) {
        try {
            const product = new Product(productData);
            const savedProduct = await product.save();
            return savedProduct;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Retrieves all products from the database
     * @returns {Promise<Array>} Array of all products
     */
    async getAllProducts() {
        try {
            const products = await Product.find({});
            return products;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Finds a product by its ID
     * @param {string} id - Product ID to search for
     * @returns {Promise<Object|null>} Product object if found, null otherwise
     */
    async findById(id) {
        try {
            const product = await Product.findById(id);
            return product;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Finds a product by its name and creator
     * @param {string} name - Product name to search for
     * @param {string} createdBy - User ID of the product creator
     * @returns {Promise<Object|null>} Product object if found, null otherwise
     * @throws {Error} When database query fails
     */
    async findByNameAndCreator(name, createdBy) {
        try {
            const product = await Product.findOne({ name, createdBy });
            return product;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Search products using MongoDB text index
     * @param {string} query - Text to search for
     * @param {Object} [options] - Optional options like limit, skip, sort
     * @returns {Promise<Array>} Array of matching products
     */
    async search(query, options = {}) {
        try {
            if (!query || typeof query !== 'string' || query.trim() === '') return [];
            
            const { limit = 20, skip = 0 } = options;
            const searchedText = query.trim();
            
            const results = await Product.find(
                { 
                    $text: { $search: searchedText },
                    isActive: true
                },
                { 
                    name: 1,
                    description: 1,
                    price: 1,
                    stock: 1,
                    category: 1,
                    images: 1,
                    createdBy: 1,
                    createdAt: 1,
                    updatedAt: 1
                }
            )
            .sort({ relevanceScore: { $meta: 'textScore' } })
            .skip(parseInt(skip, 10))
            .limit(parseInt(limit, 10));
            
            return results;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Updates an existing product
     * @param {string} id - Product ID to update
     * @param {Object} updateData - Data to update
     * @returns {Promise<Object|null>} Updated product object if found, null otherwise
     */
    async update(id, updateData) {
        try {
            const updatedProduct = await Product.findByIdAndUpdate(id, updateData, { new: true, runValidators: true });
            return updatedProduct;
        } catch (error) {
            throw error;
        }
    };

    /**
     * Deletes a product by its ID (hard delete)
     * @param {string} id - Product ID to delete
     * @returns {Promise<boolean>} True if product was deleted, false if not found
     */
    async delete(id) {
        try {
            const result = await Product.findByIdAndDelete(id);
            return !!result;
        } catch (error) {
            throw error;    
        }
    };

    async findAll(options = {}) {
        try {
            const {
                sort = { createdAt: -1 },
                limit = 24,
                skip = 0,
                category,
                minPrice,
                maxPrice
            } = options;

            const parsedLimit = parseInt(limit, 10);
            const parsedSkip = parseInt(skip, 10);

            const query = { isActive: true };

            if (category) {
                query.category = category.toLowerCase();
            }

            if (minPrice !== undefined || maxPrice !== undefined) {
                query.price = {};

                if (minPrice !== undefined && !Number.isNaN(minPrice)) {
                    query.price.$gte = parseFloat(minPrice);
                }

                if (maxPrice !== undefined && !Number.isNaN(maxPrice)) {
                    query.price.$lte = parseFloat(maxPrice);
                }
            }

            const [products, total] = await Promise.all([
                Product.find(query)
                    .sort(sort)
                    .skip(parsedSkip)
                    .limit(parsedLimit),
                Product.countDocuments(query)
            ]);

            return { products, total };
        } catch (error) {
            throw error;
        }
    }

    async getCategories() {
        try {
            const categories = await Product.aggregate([
                { $match: { isActive: true } },
                { 
                 $group: { 
                        _id: '$category',
                        count: { $sum: 1 }
                    }
                },
                { $sort: { _id: 1 } }
            ]);
            return categories.map(category => ({
                name: category._id,
                count: category.count
            }));
        } catch (error) {
            throw error;
        }
    }

    /**
     * Adds images to a product
     * @param {string} productId - Product ID
     * @param {Array} imageUrls - Array of image URLs to add
     * @returns {Promise<Object|null>} Updated product object if found, null otherwise
     */
    async addImagesToProduct(productId, imageUrls) {
        try {
            const updatedProduct = await Product.findByIdAndUpdate(
                productId,
                { 
                    $push: { 
                        images: { 
                            $each: imageUrls 
                        } 
                    } 
                },
                { new: true, runValidators: true }
            );
            return updatedProduct;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Removes an image from a product
     * @param {string} productId - Product ID
     * @param {string} imageUrl - Image URL to remove
     * @returns {Promise<Object|null>} Updated product object if found, null otherwise
     */
    async removeImageFromProduct(productId, imageUrl) {
        try {
            const updatedProduct = await Product.findByIdAndUpdate(
                productId,
                { 
                    $pull: { 
                        images: imageUrl 
                    } 
                },
                { new: true }
            );
            return updatedProduct;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Gets the full path of an image file
     * @param {string} productId - Product ID
     * @param {string} imageFilename - Image filename
     * @returns {string} Full path to the image file
     */
    getImagePath(productId, imageFilename) {
        return path.join(process.cwd(), 'uploads', 'products', productId, imageFilename);
    }

    /**
     * Deletes physical image file from filesystem
     * @param {string} productId - Product ID
     * @param {string} imageFilename - Image filename to delete
     * @returns {Promise<boolean>} True if file was deleted, false if not found
     */
    async deleteImageFile(productId, imageFilename) {
        try {
            const imagePath = this.getImagePath(productId, imageFilename);
            
            if (fs.existsSync(imagePath)) {
                fs.unlinkSync(imagePath);
                return true;
            }
            return false;
        } catch (error) {
            throw error;
        }
    }

    /**
     * Gets all image files for a product
     * @param {string} productId - Product ID
     * @returns {Array} Array of image filenames
     */
    getProductImageFiles(productId) {
        try {
            const productDir = path.join(process.cwd(), 'uploads', 'products', productId);
            
            if (!fs.existsSync(productDir)) {
                return [];
            }
            
            const files = fs.readdirSync(productDir);
            return files.filter(file => {
                const ext = path.extname(file).toLowerCase();
                return ['.jpg', '.jpeg', '.png', '.webp'].includes(ext);
            });
        } catch (error) {
            throw error;
        }
    }
};

module.exports = ProductRepositoryImpl;