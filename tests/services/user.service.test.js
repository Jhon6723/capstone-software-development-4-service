const UserService = require('../../src/app/services/user.service');

describe('UserService', () => {
  let service;

  beforeEach(() => {
    service = new UserService();
    service.userRepository = {
      findById: jest.fn(),
      updateSellerRequest: jest.fn()
    };
  });

  test('requestSellerStatus returns not found when user missing', async () => {
    service.userRepository.findById.mockResolvedValue(null);
    const res = await service.requestSellerStatus('uid');
    expect(res.success).toBe(false);
    expect(res.message).toMatch(/User not found/);
  });

  test('requestSellerStatus returns error when user already seller', async () => {
    service.userRepository.findById.mockResolvedValue({ id: 'u1', role: 'seller' });
    const res = await service.requestSellerStatus('u1');
    expect(res.success).toBe(false);
    expect(res.message).toMatch(/already a seller/);
  });

  test('requestSellerStatus returns error when request is pending', async () => {
    service.userRepository.findById.mockResolvedValue({ id: 'u1', role: 'user', requestSeller: 'pending' });
    const res = await service.requestSellerStatus('u1');
    expect(res.success).toBe(false);
    expect(res.message).toMatch(/already pending/);
  });

  test('requestSellerStatus updates request when valid', async () => {
    const user = { id: 'u1', role: 'user', requestSeller: 'none' };
    service.userRepository.findById.mockResolvedValue(user);
    const updated = { ...user, requestSeller: 'pending' };
    service.userRepository.updateSellerRequest.mockResolvedValue(updated);

    const res = await service.requestSellerStatus('u1');
    expect(res.success).toBe(true);
    expect(res.data).toBe(updated);
    expect(res.message).toMatch(/submitted successfully/);
  });
});
