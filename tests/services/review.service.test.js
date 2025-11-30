const ReviewService = require('../../src/app/services/review.service');

describe('ReviewService', () => {
  let service;

  beforeEach(() => {
    service = new ReviewService();
    service.reviewRepository = {
      create: jest.fn(),
      findById: jest.fn(),
      getAllReviews: jest.fn(),
      update: jest.fn(),
      delete: jest.fn()
    };
  });

  test('createReview returns success object when repository creates', async () => {
    const obj = { id: 'r1', text: 'ok' };
    service.reviewRepository.create.mockResolvedValue(obj);
    const res = await service.createReview({ text: 'ok' });
    expect(res.success).toBe(true);
    expect(res.data).toBe(obj);
  });

  test('createReview returns failure when repository throws', async () => {
    service.reviewRepository.create.mockRejectedValue(new Error('boom'));
    const res = await service.createReview({});
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/boom/);
  });

  test('findReviewById returns data when found', async () => {
    const r = { id: 'r1' };
    service.reviewRepository.findById.mockResolvedValue(r);
    const res = await service.findReviewById('r1');
    expect(res.success).toBe(true);
    expect(res.data).toBe(r);
  });

  test('findReviewById returns failure when repository throws', async () => {
    service.reviewRepository.findById.mockRejectedValue(new Error('nope'));
    const res = await service.findReviewById('r1');
    expect(res.success).toBe(false);
    expect(res.error).toMatch(/nope/);
  });

  test('getAllReviews returns results', async () => {
    const arr = [{ id: 1 }];
    service.reviewRepository.getAllReviews.mockResolvedValue(arr);
    const res = await service.getAllReviews();
    expect(res.success).toBe(true);
    expect(res.data).toBe(arr);
  });

  test('updateReview returns updated result', async () => {
    const upd = { id: 'r1', text: 'updated' };
    service.reviewRepository.update.mockResolvedValue(upd);
    const res = await service.updateReview('r1', { text: 'updated' });
    expect(res.success).toBe(true);
    expect(res.data).toBe(upd);
  });

  test('deleteReview returns deleted result', async () => {
    const d = { id: 'r1' };
    service.reviewRepository.delete.mockResolvedValue(d);
    const res = await service.deleteReview('r1');
    expect(res.success).toBe(true);
    expect(res.data).toBe(d);
  });
});
