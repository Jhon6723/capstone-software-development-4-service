const ReviewController = require('../../src/api/controllers/review.controller');

describe('ReviewController', () => {
  let controller;
  let req;
  let res;

  beforeEach(() => {
    controller = new ReviewController();
    controller.reviewService = {
      createReview: jest.fn(),
      findReviewById: jest.fn(),
      getAllReviews: jest.fn(),
      updateReview: jest.fn(),
      deleteReview: jest.fn()
    };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis(),
      send: jest.fn().mockReturnThis()
    };

    req = { params: {}, body: {}, query: {}, user: { id: 'u1' } };
  });

  test('createReview returns 400 for invalid body', async () => {
    req.body = {};
    await controller.createReview(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('createReview returns 409 when service fails', async () => {
    req.body = { productId: '0123456789abcdef01234567', sellerId: '0123456789abcdef01234567', ratingProduct: 5, ratingSeller: 4 };
    controller.reviewService.createReview.mockResolvedValue({ success: false, error: 'err' });
    await controller.createReview(req, res);
    expect(res.status).toHaveBeenCalledWith(409);
  });

  test('createReview returns 201 on success', async () => {
    req.body = { productId: '0123456789abcdef01234567', sellerId: '0123456789abcdef01234567', ratingProduct: 5, ratingSeller: 4 };
    controller.reviewService.createReview.mockResolvedValue({ success: true, data: { id: 'r1' } });
    await controller.createReview(req, res);
    expect(res.status).toHaveBeenCalledWith(201);
  });

  test('findReviewById returns 400 for invalid id', async () => {
    req.params = { id: 'bad' };
    await controller.findReviewById(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('findReviewById returns 404 when service says not found', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.reviewService.findReviewById.mockResolvedValue({ success: false, error: 'not found' });
    await controller.findReviewById(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('findReviewById returns 200 when found', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.reviewService.findReviewById.mockResolvedValue({ success: true, data: { id: 'r' } });
    await controller.findReviewById(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('getAllReviews returns 500 when service fails', async () => {
    controller.reviewService.getAllReviews.mockResolvedValue({ success: false, error: 'db' });
    await controller.getAllReviews(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });

  test('getAllReviews returns 200 when success', async () => {
    controller.reviewService.getAllReviews.mockResolvedValue({ success: true, data: [] });
    await controller.getAllReviews(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('updateReview returns 400 for invalid params', async () => {
    req.params = { id: 'bad' };
    req.body = { rating: 4 };
    await controller.updateReview(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('updateReview returns 404 when service fails update', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    req.body = { ratingProduct: 4 };
    controller.reviewService.updateReview.mockResolvedValue({ success: false, error: 'no' });
    await controller.updateReview(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('updateReview returns 200 when success', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    req.body = { ratingProduct: 4 };
    controller.reviewService.updateReview.mockResolvedValue({ success: true, data: { id: 'r' } });
    await controller.updateReview(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
  });

  test('deleteReview returns 400 for invalid id', async () => {
    req.params = { id: 'bad' };
    await controller.deleteReview(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('deleteReview returns 404 when service cannot delete', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.reviewService.deleteReview.mockResolvedValue({ success: false, error: 'not' });
    await controller.deleteReview(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('deleteReview returns 204 when successful', async () => {
    req.params = { id: '0123456789abcdef01234567' };
    controller.reviewService.deleteReview.mockResolvedValue({ success: true });
    await controller.deleteReview(req, res);
    expect(res.send).toHaveBeenCalled();
    expect(res.status).toHaveBeenCalledWith(204);
  });
});
