const ProductController = require('../../src/api/controllers/product.controller');

describe('ProductController', () => {
  let controller;
  let req;
  let res;

  beforeEach(() => {
    controller = new ProductController();
    // inject a fake service
    controller.productService = {
      createProduct: jest.fn(),
      getAllProducts: jest.fn(),
      getProductById: jest.fn(),
      searchProducts: jest.fn(),
      listProducts: jest.fn(),
      getCategories: jest.fn(),
      updateProduct: jest.fn(),
      deleteProduct: jest.fn(),
      verifyProductOwnership: jest.fn(),
      uploadProductImages: jest.fn(),
      deleteProductImage: jest.fn(),
      getProductImages: jest.fn()
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis()
    };
    req = { params: {}, body: {}, query: {}, files: [], protocol: 'http', get: () => 'host.test', user: { id: 'u1' } };
  });

  test('createProduct returns 400 on invalid payload', async () => {
    req.body = {}; // invalid
    await controller.createProduct(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('createProduct returns 409 when service signals conflict', async () => {
    req.body = { name: 'P', price: 1, stock: 1 };
    controller.productService.createProduct.mockResolvedValue({ success: false, message: 'exists' });
    await controller.createProduct(req, res);
    expect(res.status).toHaveBeenCalledWith(409);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('createProduct returns 201 when successful', async () => {
    req.body = { name: 'P', price: 1, stock: 1 };
    controller.productService.createProduct.mockResolvedValue({ success: true, data: { id: 'p1' } });
    await controller.createProduct(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  test('getProductById validates id and returns 400 for invalid id', async () => {
    req.params = { id: 'bad' };
    await controller.getProductById(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getProductById returns 404 when product not found', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.productService.getProductById.mockResolvedValue(null);
    await controller.getProductById(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('getProductById returns 200 when product found', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    const p = { id: '0123456789abcdef01234567', name: 'X' };
    controller.productService.getProductById.mockResolvedValue(p);
    await controller.getProductById(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(p);
  });

  test('searchProducts returns 400 for empty search', async () => {
    req.query = { search: '   ' };
    await controller.searchProducts(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('searchProducts returns 200 with results', async () => {
    req.query = { search: 'term' };
    controller.productService.searchProducts.mockResolvedValue([{ id: 'a' }]);
    await controller.searchProducts(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true }));
  });

  test('uploadProductImages returns 400 for invalid id param', async () => {
    req.params = { id: 'bad' };
    await controller.uploadProductImages(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('uploadProductImages returns 403 when not owner', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.productService.verifyProductOwnership.mockResolvedValue(false);
    await controller.uploadProductImages(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  test('uploadProductImages returns 400 when no files uploaded', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.productService.verifyProductOwnership.mockResolvedValue(true);
    req.files = [];
    await controller.uploadProductImages(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('uploadProductImages returns 400 when file validation fails', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.productService.verifyProductOwnership.mockResolvedValue(true);
    // file missing mimetype will trigger validateImageFile to throw
    req.files = [{ filename: 'a', mimetype: 'text/plain', size: 10 }];
    await controller.uploadProductImages(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('uploadProductImages returns 200 when successful', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.productService.verifyProductOwnership.mockResolvedValue(true);
    req.files = [{ filename: 'a.jpg', mimetype: 'image/jpeg', size: 1024 }];
    controller.productService.uploadProductImages.mockResolvedValue({ success: true, data: { id: 'p' } });
    await controller.uploadProductImages(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('deleteProductImage returns 400 for invalid params', async () => {
    req.params = { id: 'bad', imageId: '1-2.jpg' };
    await controller.deleteProductImage(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('deleteProductImage returns 403 when not owner', async () => {
    req.params = { id: '0123456789abcdef01234567', imageId: '1-2.jpg' };
    controller.productService.verifyProductOwnership.mockResolvedValue(false);
    await controller.deleteProductImage(req, res);
    expect(res.status).toHaveBeenCalledWith(403);
  });

  test('deleteProductImage returns 200 when success', async () => {
    req.params = { id: '0123456789abcdef01234567', imageId: '1-2.jpg' };
    controller.productService.verifyProductOwnership.mockResolvedValue(true);
    controller.productService.deleteProductImage.mockResolvedValue({ success: true });
    await controller.deleteProductImage(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('getProductImages returns 400 for invalid params', async () => {
    req.params = { id: 'bad' };
    await controller.getProductImages(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('getProductImages returns 404 when not found', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.productService.getProductImages.mockResolvedValue({ success: false });
    await controller.getProductImages(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('getProductImages returns 200 when found', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.productService.getProductImages.mockResolvedValue({ success: true, data: { images: [] } });
    await controller.getProductImages(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });
});
