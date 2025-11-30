const UserController = require('../../src/api/controllers/user.controller');

describe('UserController.requestSellerStatus', () => {
  let controller; let req; let res;

  beforeEach(()=>{
    controller = new UserController();
    controller.userService = { requestSellerStatus: jest.fn() };

    res = {
      status: jest.fn().mockReturnThis(),
      json: jest.fn().mockReturnThis()
    };

    req = { user: { _id: 'u1' } };
  });

  test('responds 200 with success and user data when service succeeds', async () => {
    const updated = { id: 'u1', requestSeller: 'pending' };
    controller.userService.requestSellerStatus.mockResolvedValue(updated);
    await controller.requestSellerStatus(req, res);
    expect(res.status).toHaveBeenCalledWith(200);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: true, data: { user: updated } }));
  });

  test('returns 400 when service throws "already a seller"', async () => {
    controller.userService.requestSellerStatus.mockRejectedValue(new Error('User is already a seller'));
    await controller.requestSellerStatus(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
    expect(res.json).toHaveBeenCalledWith(expect.objectContaining({ success: false }));
  });

  test('returns 400 when service throws "already pending"', async () => {
    controller.userService.requestSellerStatus.mockRejectedValue(new Error('Seller request is already pending'));
    await controller.requestSellerStatus(req, res);
    expect(res.status).toHaveBeenCalledWith(400);
  });

  test('returns 404 when service throws not found error', async () => {
    controller.userService.requestSellerStatus.mockRejectedValue(new Error('User not found'));
    await controller.requestSellerStatus(req, res);
    expect(res.status).toHaveBeenCalledWith(404);
  });

  test('returns 500 for unexpected errors', async () => {
    controller.userService.requestSellerStatus.mockRejectedValue(new Error('something bad'));
    await controller.requestSellerStatus(req, res);
    expect(res.status).toHaveBeenCalledWith(500);
  });
});
