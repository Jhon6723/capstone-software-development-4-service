const ProductService = require('../../src/app/services/product.service');

describe('ProductService', () => {
  let service;

  beforeEach(() => {
    service = new ProductService();
    // replace repository with a mock object
    service.productRepository = {
      findByNameAndCreator: jest.fn(),
      create: jest.fn(),
      getAllProducts: jest.fn(),
      findById: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
      search: jest.fn(),
      findAll: jest.fn(),
      getCategories: jest.fn(),
      addImagesToProduct: jest.fn(),
      deleteImageFile: jest.fn(),
      removeImageFromProduct: jest.fn(),
      getProductImageFiles: jest.fn()
    };
  });

  test('createProduct returns failure when product exists', async () => {
    service.productRepository.findByNameAndCreator.mockResolvedValue({ id: 'x' });
    const result = await service.createProduct({ name: 'p', createdBy: 'u' });
    expect(result.success).toBe(false);
    expect(result.message).toMatch(/already exists/);
  });

  test('createProduct returns success and data when new', async () => {
    service.productRepository.findByNameAndCreator.mockResolvedValue(null);
    const newObj = { id: '1', name: 'p' };
    service.productRepository.create.mockResolvedValue(newObj);

    const result = await service.createProduct({ name: 'p', createdBy: 'u' });
    expect(result.success).toBe(true);
    expect(result.data).toBe(newObj);
  });

  test('getAllProducts delegates to repository', async () => {
    const arr = [{ id: '1' }, { id: '2' }];
    service.productRepository.getAllProducts.mockResolvedValue(arr);
    const result = await service.getAllProducts();
    expect(result).toBe(arr);
  });

  test('getProductById returns product', async () => {
    const p = { id: 'x' };
    service.productRepository.findById.mockResolvedValue(p);
    const result = await service.getProductById('x');
    expect(result).toBe(p);
  });

  test('updateProduct returns updated product', async () => {
    const updated = { id: 'x', name: 'updated' };
    service.productRepository.update.mockResolvedValue(updated);
    const result = await service.updateProduct('x', { name: 'updated' });
    expect(result).toBe(updated);
  });

  test('deleteProduct returns boolean from repo', async () => {
    service.productRepository.delete.mockResolvedValue(true);
    const result = await service.deleteProduct('x');
    expect(result).toBe(true);
  });

  test('searchProducts delegates to repository', async () => {
    const res = [{ id: 1 }];
    service.productRepository.search.mockResolvedValue(res);
    const result = await service.searchProducts('q');
    expect(result).toBe(res);
  });

  test('listProducts returns zero pages when total is zero', async () => {
    service.productRepository.findAll.mockResolvedValue({ products: [], total: 0 });
    const result = await service.listProducts({ page: 1, limit: 12 });
    expect(result.pagination.pages).toBe(0);
    expect(result.products).toEqual([]);
  });

  test('listProducts computes pages and pagination correctly', async () => {
    const products = Array.from({ length: 12 }, (_, i) => ({ id: i }));
    service.productRepository.findAll.mockResolvedValue({ products, total: 25 });
    const result = await service.listProducts({ page: 2, limit: 12 });
    expect(result.pagination.page).toBe(2);
    expect(result.pagination.limit).toBe(12);
    expect(result.pagination.total).toBe(25);
    expect(result.pagination.pages).toBe(Math.ceil(25 / 12));
  });

  test('getCategories delegates to repository', async () => {
    const cats = ['a', 'b'];
    service.productRepository.getCategories.mockResolvedValue(cats);
    const result = await service.getCategories();
    expect(result).toBe(cats);
  });

  test('uploadProductImages returns not found when product missing', async () => {
    service.productRepository.findById.mockResolvedValue(null);
    const res = await service.uploadProductImages('pid', [], 'http://host');
    expect(res.success).toBe(false);
    expect(res.message).toMatch(/Product not found/);
  });

  test('uploadProductImages success and returns updated product', async () => {
    const product = { id: 'pid', images: [] };
    service.productRepository.findById.mockResolvedValue(product);
    const files = [{ filename: 'a.jpg' }, { filename: 'b.jpg' }];
    const updated = { id: 'pid', images: ['x', 'y'] };
    service.productRepository.addImagesToProduct.mockResolvedValue(updated);

    const res = await service.uploadProductImages('pid', files, 'http://host');
    expect(res.success).toBe(true);
    expect(res.data).toBe(updated);
    expect(res.message).toMatch(/image\(s\) uploaded/);
  });

  test('uploadProductImages cleans up when addImagesToProduct fails', async () => {
    const product = { id: 'pid', images: [] };
    service.productRepository.findById.mockResolvedValue(product);
    const files = [{ filename: 'a.jpg' }, { filename: 'b.jpg' }];
    service.productRepository.addImagesToProduct.mockRejectedValue(new Error('db fail'));
    service.productRepository.deleteImageFile = jest.fn();

    await expect(service.uploadProductImages('pid', files, 'http://host')).rejects.toThrow('db fail');
    expect(service.productRepository.deleteImageFile).toHaveBeenCalled();
  });

  test('deleteProductImage handles not found and missing image cases', async () => {
    service.productRepository.findById.mockResolvedValue(null);
    const r1 = await service.deleteProductImage('pid', 'url');
    expect(r1.success).toBe(false);

    service.productRepository.findById.mockResolvedValue({ id: 'pid', images: [] });
    const r2 = await service.deleteProductImage('pid', 'url');
    expect(r2.success).toBe(false);
    expect(r2.message).toMatch(/Image not found/);
  });

  test('deleteProductImage success path', async () => {
    const imageUrl = 'http://host/uploads/products/pid/a.jpg';
    const product = { id: 'pid', images: [imageUrl] };
    service.productRepository.findById.mockResolvedValue(product);
    const updated = { id: 'pid', images: [] };
    service.productRepository.removeImageFromProduct.mockResolvedValue(updated);
    service.productRepository.deleteImageFile.mockResolvedValue(true);

    const res = await service.deleteProductImage('pid', imageUrl);
    expect(res.success).toBe(true);
    expect(res.data).toBe(updated);
  });

  test('getProductImages returns not found when missing', async () => {
    service.productRepository.findById.mockResolvedValue(null);
    const res = await service.getProductImages('pid');
    expect(res.success).toBe(false);
  });

  test('getProductImages returns images and physical files', async () => {
    const product = { id: 'pid', images: ['a', 'b'] };
    service.productRepository.findById.mockResolvedValue(product);
    service.productRepository.getProductImageFiles.mockReturnValue(['a', 'b']);
    const res = await service.getProductImages('pid');
    expect(res.success).toBe(true);
    expect(res.data.images).toEqual(product.images);
    expect(res.data.physicalFiles).toEqual(['a', 'b']);
  });

  test('verifyProductOwnership returns false when not found', async () => {
    service.productRepository.findById.mockResolvedValue(null);
    const res = await service.verifyProductOwnership('pid', 'uid');
    expect(res).toBe(false);
  });

  test('verifyProductOwnership returns boolean based on createdBy', async () => {
    service.productRepository.findById.mockResolvedValue({ createdBy: 'u1' });
    const res1 = await service.verifyProductOwnership('pid', 'u1');
    expect(res1).toBe(true);
    const res2 = await service.verifyProductOwnership('pid', 'u2');
    expect(res2).toBe(false);
  });
});
